-- Approval-required. Marketplace only; preserves historical messages and all support/Auth data.
BEGIN;
CREATE TABLE public.market_chat_flags (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 conversation_id bigint NOT NULL REFERENCES public.market_conversations(id),
 message_id bigint REFERENCES public.market_messages(id),
 subject_id uuid NOT NULL REFERENCES auth.users(id),
 reporter_id uuid REFERENCES auth.users(id),
 source text NOT NULL CHECK(source IN ('blocked','report')),
 reason text NOT NULL CHECK(char_length(reason) BETWEEN 1 AND 500),
 evidence text NOT NULL CHECK(char_length(evidence)<=2000),
 state text NOT NULL DEFAULT 'open' CHECK(state IN ('open','reviewed','dismissed')),
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX market_chat_flag_dedupe ON public.market_chat_flags
 (conversation_id,subject_id,source,coalesce(reporter_id,'00000000-0000-0000-0000-000000000000'::uuid),md5(evidence));
CREATE INDEX market_chat_flag_queue ON public.market_chat_flags(state,id DESC);
CREATE TABLE public.market_chat_restrictions (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id),
 state text NOT NULL CHECK(state IN ('suspended','banned')),
 until_at timestamptz,
 CHECK((state='suspended' AND until_at IS NOT NULL) OR (state='banned' AND until_at IS NULL))
);
CREATE TABLE public.market_chat_actions (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 flag_id bigint NOT NULL REFERENCES public.market_chat_flags(id),
 subject_id uuid NOT NULL REFERENCES auth.users(id),
 actor_id uuid NOT NULL REFERENCES auth.users(id),
 action text NOT NULL CHECK(action IN ('warn','suspend','ban','restore','dismiss','reopen')),
 reason text NOT NULL CHECK(char_length(trim(reason)) BETWEEN 5 AND 500),
 until_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX market_chat_action_history ON public.market_chat_actions(subject_id,id DESC);
ALTER TABLE public.market_chat_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_chat_restrictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.market_chat_actions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.market_chat_flags,public.market_chat_restrictions,public.market_chat_actions FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON SEQUENCE public.market_chat_flags_id_seq,public.market_chat_actions_id_seq FROM PUBLIC,anon,authenticated,service_role;
-- No public/direct evidence access. Definer read RPCs re-check the live persisted admin role.
CREATE FUNCTION public.market_chat_can_send(p_user uuid) RETURNS boolean
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path='' AS $$
 SELECT NOT EXISTS(SELECT 1 FROM public.market_chat_restrictions WHERE user_id=p_user AND (state='banned' OR until_at>now()))
$$;
CREATE FUNCTION public.market_chat_violation(p_body text) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE b text:=lower(translate(normalize(coalesce(p_body,''),NFKC),U&'\200B\200C\200D\200E\200F\FEFF',''));
BEGIN
 IF b ~ '(password|seed phrase|recovery code|رمز عبور|کد بازیابی|كلمة المرور)[[:space:]]*[:=][[:space:]]*[^[:space:]]{4,}' THEN RETURN 'credential_sharing'; END IF;
 IF b ~ '(\m0x[0-9a-f]{40}\M|\m(bc1|ltc1)[a-z0-9]{20,87}\M|\m[13lm][1-9a-z]{25,34}|\mt[1-9a-z]{33}\M)' THEN RETURN 'wallet_address'; END IF;
 IF b ~ '(telegram|discord|whatsapp|t[.]me/|discord[.]gg/|تلگرام|تلغرام|دیسکورد|ديسكورد|واتساب)'
 AND b ~ '(pay|payment|send funds|transfer|wallet|dm me|message me|contact me|buy directly|پرداخت|واریز|واريز|بیا|پیام بده|تواصل|ادفع|دفع|تحويل)' THEN RETURN 'off_platform_payment'; END IF;
 IF b ~ '(pay me directly|pay outside|outside trisocmd|bypass.{0,20}(checkout|fee|escrow)|avoid.{0,15}fees|بدون کارمزد|خارج از تریسو|خارج المنصة|تجنب الرسوم)' THEN RETURN 'off_platform_payment'; END IF;
 RETURN NULL;
END $$;
CREATE FUNCTION public.market_chat_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE why text;
BEGIN
 IF current_setting('role',true) NOT IN ('anon','authenticated') THEN RETURN NEW; END IF;
 IF NOT public.triso_active_user() THEN RAISE EXCEPTION 'Active session required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 IF NOT public.market_chat_can_send(auth.uid()) THEN RAISE EXCEPTION 'Marketplace messaging restricted' USING ERRCODE='42501'; END IF;
 IF TG_TABLE_NAME='market_messages' THEN
  IF TG_OP='UPDATE' THEN RAISE EXCEPTION 'Marketplace messages are immutable'; END IF;
  IF NEW.sender_id<>auth.uid() OR NOT EXISTS(SELECT 1 FROM public.market_conversations WHERE id=NEW.conversation_id AND auth.uid() IN (buyer_id,seller_id)) THEN RAISE EXCEPTION 'Conversation unavailable'; END IF;
  why:=public.market_chat_violation(NEW.body);
  IF why IS NOT NULL THEN
   INSERT INTO public.market_chat_flags(conversation_id,subject_id,source,reason,evidence)
    VALUES(NEW.conversation_id,auth.uid(),'blocked',why,CASE WHEN why='credential_sharing' THEN '[Sensitive credential removed]' ELSE left(NEW.body,2000) END)
    ON CONFLICT DO NOTHING;
   -- Return no delivered row, WITHOUT an exception which would roll back the private audit.
   RETURN NULL;
  END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER market_chat_enforcement BEFORE INSERT OR UPDATE ON public.market_messages FOR EACH ROW EXECUTE FUNCTION public.market_chat_guard();
CREATE TRIGGER market_chat_enforcement BEFORE INSERT OR UPDATE ON public.market_conversations FOR EACH ROW EXECUTE FUNCTION public.market_chat_guard();
-- Ban means marketplace participation only. Existing orders, reads, Auth and support remain available for appeals.
CREATE FUNCTION public.market_account_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF TG_TABLE_NAME='tc42_orders' THEN
  IF NEW.listing_id IS NULL THEN RETURN NEW; END IF;
 END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 IF current_setting('role',true) IN ('anon','authenticated') AND EXISTS(SELECT 1 FROM public.market_chat_restrictions WHERE user_id=auth.uid() AND state='banned') THEN
  RAISE EXCEPTION 'Marketplace account banned' USING ERRCODE='42501';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER market_account_enforcement BEFORE INSERT OR UPDATE ON public.market_listings FOR EACH ROW EXECUTE FUNCTION public.market_account_guard();
CREATE TRIGGER market_account_enforcement BEFORE INSERT OR UPDATE ON public.market_purchase_requests FOR EACH ROW EXECUTE FUNCTION public.market_account_guard();
CREATE TRIGGER market_account_enforcement BEFORE INSERT ON public.tc42_orders FOR EACH ROW EXECUTE FUNCTION public.market_account_guard();
CREATE FUNCTION public.market_chat_status(p_conversation bigint) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT public.triso_active_user() OR NOT EXISTS(SELECT 1 FROM public.market_conversations WHERE id=p_conversation AND auth.uid() IN (buyer_id,seller_id)) THEN RAISE EXCEPTION 'Conversation unavailable' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('schema_version',1,'enforced',true,'can_send',public.market_chat_can_send(auth.uid()),
  'warnings',(SELECT count(*) FROM public.market_chat_actions WHERE subject_id=auth.uid() AND action='warn'));
END $$;
-- Keep the existing retry-safe contract. Restrictions apply BEFORE its idempotent fast path too.
CREATE OR REPLACE FUNCTION public.market_send_message_once(p_conversation bigint,p_body text,p_key uuid)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE m public.market_messages;
BEGIN
 IF NOT public.triso_active_user() OR p_key IS NULL THEN RAISE EXCEPTION 'Active session and retry key required'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 IF NOT public.market_chat_can_send(auth.uid()) THEN RAISE EXCEPTION 'Marketplace messaging restricted' USING ERRCODE='42501'; END IF;
 IF char_length(trim(coalesce(p_body,''))) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Invalid message'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.market_conversations WHERE id=p_conversation AND auth.uid() IN (buyer_id,seller_id)) THEN RAISE EXCEPTION 'Conversation unavailable'; END IF;
 PERFORM pg_advisory_xact_lock(hashtext(auth.uid()::text),hashtext(p_key::text));
 SELECT * INTO m FROM public.market_messages WHERE sender_id=auth.uid() AND client_key=p_key;
 IF FOUND THEN
  IF m.conversation_id<>p_conversation OR m.body<>trim(p_body) THEN RAISE EXCEPTION 'Message retry mismatch'; END IF;
  RETURN m.id;
 END IF;
 INSERT INTO public.market_messages(conversation_id,sender_id,body,client_key) VALUES(p_conversation,auth.uid(),trim(p_body),p_key) RETURNING id INTO m.id;
 RETURN m.id;
END $$;
CREATE FUNCTION public.market_chat_report(p_conversation bigint,p_message bigint,p_reason text) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.market_conversations; m public.market_messages; subject uuid; result bigint; proof text;
BEGIN
 IF NOT public.triso_active_user() THEN RAISE EXCEPTION 'Active session required'; END IF;
 SELECT * INTO STRICT c FROM public.market_conversations WHERE id=p_conversation AND auth.uid() IN (buyer_id,seller_id);
 IF char_length(trim(coalesce(p_reason,''))) NOT BETWEEN 5 AND 500 THEN RAISE EXCEPTION 'Report reason must be 5 to 500 characters'; END IF;
 subject:=CASE WHEN auth.uid()=c.buyer_id THEN c.seller_id ELSE c.buyer_id END;
 IF p_message IS NOT NULL THEN
  SELECT * INTO STRICT m FROM public.market_messages WHERE id=p_message AND conversation_id=c.id AND sender_id=subject;
  proof:=m.body;
 ELSE proof:='User report (no selected message)'; END IF;
 SELECT id INTO result FROM public.market_chat_flags WHERE conversation_id=c.id AND subject_id=subject AND reporter_id=auth.uid() AND source='report' AND evidence=proof;
 IF FOUND THEN RETURN result; END IF;
 IF (SELECT count(*) FROM public.market_chat_flags WHERE reporter_id=auth.uid() AND created_at>now()-interval '1 day')>=10 THEN RAISE EXCEPTION 'Report limit reached'; END IF;
 INSERT INTO public.market_chat_flags(conversation_id,message_id,subject_id,reporter_id,source,reason,evidence)
 VALUES(c.id,p_message,subject,auth.uid(),'report',trim(p_reason),left(proof,2000)) ON CONFLICT DO NOTHING RETURNING id INTO result;
 RETURN result;
END $$;
CREATE FUNCTION public.market_chat_queue(p_state text DEFAULT 'open',p_before bigint DEFAULT NULL) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT public.phase1_is_admin() THEN RAISE EXCEPTION 'Admin only' USING ERRCODE='42501'; END IF;
 IF p_state NOT IN ('open','reviewed','dismissed') THEN RAISE EXCEPTION 'Invalid flag state'; END IF;
 RETURN coalesce((SELECT jsonb_agg(to_jsonb(f) ORDER BY f.id DESC) FROM
  (SELECT * FROM public.market_chat_flags WHERE state=p_state AND (p_before IS NULL OR id<p_before) ORDER BY id DESC LIMIT 50) f),'[]'::jsonb);
END $$;
CREATE FUNCTION public.market_chat_history(p_user uuid) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NOT public.phase1_is_admin() THEN RAISE EXCEPTION 'Admin only' USING ERRCODE='42501'; END IF;
 RETURN jsonb_build_object('restriction',(SELECT to_jsonb(r) FROM public.market_chat_restrictions r WHERE user_id=p_user AND (state='banned' OR until_at>now())),
 'actions',coalesce((SELECT jsonb_agg(to_jsonb(a) ORDER BY a.id DESC) FROM (SELECT * FROM public.market_chat_actions WHERE subject_id=p_user ORDER BY id DESC LIMIT 50) a),'[]'::jsonb));
END $$;
CREATE FUNCTION public.market_chat_moderate(p_flag bigint,p_action text,p_reason text,p_hours integer DEFAULT 24) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE f public.market_chat_flags; expiry timestamptz;
BEGIN
 IF NOT public.phase1_is_admin() THEN RAISE EXCEPTION 'Admin only' USING ERRCODE='42501'; END IF;
 IF p_action NOT IN ('warn','suspend','ban','restore','dismiss','reopen') OR char_length(trim(coalesce(p_reason,''))) NOT BETWEEN 5 AND 500 THEN RAISE EXCEPTION 'Invalid moderation action or reason'; END IF;
 SELECT * INTO STRICT f FROM public.market_chat_flags WHERE id=p_flag;
 PERFORM pg_advisory_xact_lock(hashtextextended(f.subject_id::text,0));
 SELECT * INTO STRICT f FROM public.market_chat_flags WHERE id=p_flag FOR UPDATE;
 IF f.subject_id=auth.uid() THEN RAISE EXCEPTION 'Another administrator must review this account'; END IF;
 IF p_action IN ('warn','suspend','ban') AND EXISTS(SELECT 1 FROM auth.users WHERE id=f.subject_id AND raw_app_meta_data->>'role'='admin') THEN RAISE EXCEPTION 'Cannot restrict an administrator'; END IF;
 IF p_action='suspend' THEN
  IF p_hours IS NULL OR p_hours<1 OR p_hours>720 THEN RAISE EXCEPTION 'Suspension must be 1 to 720 hours'; END IF;
  IF EXISTS(SELECT 1 FROM public.market_chat_restrictions WHERE user_id=f.subject_id AND state='banned') THEN RAISE EXCEPTION 'Restore the marketplace ban before suspending'; END IF;
  expiry:=now()+make_interval(hours=>p_hours);
 END IF;
 IF p_action IN ('suspend','ban') THEN
  INSERT INTO public.market_chat_restrictions(user_id,state,until_at) VALUES(f.subject_id,CASE p_action WHEN 'ban' THEN 'banned' ELSE 'suspended' END,expiry)
  ON CONFLICT(user_id) DO UPDATE SET state=excluded.state,until_at=excluded.until_at;
 ELSIF p_action='restore' THEN DELETE FROM public.market_chat_restrictions WHERE user_id=f.subject_id;
 END IF;
 UPDATE public.market_chat_flags SET state=CASE p_action WHEN 'dismiss' THEN 'dismissed' WHEN 'reopen' THEN 'open' ELSE 'reviewed' END WHERE id=f.id;
 INSERT INTO public.market_chat_actions(flag_id,subject_id,actor_id,action,reason,until_at) VALUES(f.id,f.subject_id,auth.uid(),p_action,trim(p_reason),expiry);
END $$;
REVOKE ALL ON FUNCTION public.market_chat_can_send(uuid),public.market_chat_violation(text),public.market_chat_guard(),public.market_account_guard(),public.market_chat_status(bigint),public.market_chat_report(bigint,bigint,text),public.market_chat_queue(text,bigint),public.market_chat_history(uuid),public.market_chat_moderate(bigint,text,text,integer) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.market_chat_status(bigint),public.market_chat_report(bigint,bigint,text),public.market_chat_queue(text,bigint),public.market_chat_history(uuid),public.market_chat_moderate(bigint,text,text,integer) TO authenticated;
COMMIT;
