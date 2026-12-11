-- REVIEW ONLY: requires the original six migrations and marketplace chat moderation objects.
-- Does not repair migration history, modify Auth, rewrite historical rows or enable providers.
BEGIN;
DO $$ BEGIN
 IF to_regclass('public.market_chat_restrictions') IS NULL OR to_regprocedure('public.market_chat_moderate(bigint,text,text,integer)') IS NULL THEN
  RAISE EXCEPTION 'Marketplace chat moderation prerequisite missing' USING ERRCODE='55000';
 END IF;
END $$;

CREATE FUNCTION public.market_chat_normalize(p_body text) RETURNS text
LANGUAGE sql IMMUTABLE SET search_path='' AS $$
 SELECT trim(regexp_replace(regexp_replace(regexp_replace(
  translate(lower(normalize(coalesce(p_body,''),NFKC)),U&'\06CC\0649\06A9\0629\0623\0625\0622',U&'\064A\064A\0643\0647\0627\0627\0627'),
  U&'[\0640\064B-\065F\0670\200B-\200F\202A-\202E\2066-\2069\FEFF]','','g'),E'[\n\r]+',';','g'),'[[:space:]]+',' ','g'))
$$;

CREATE OR REPLACE FUNCTION public.market_chat_violation(p_body text) RETURNS text
LANGUAGE plpgsql IMMUTABLE SET search_path='' AS $$
DECLARE b text:=public.market_chat_normalize(p_body); c text; external_place boolean; solicitation boolean;
BEGIN
 IF b ~ '(password|seed phrase|recovery code|رمز عبور|كد بازيابي|كلمه المرور)[[:space:]]*[:=][[:space:]]*[^[:space:]]{4,}' THEN RETURN 'credential_sharing'; END IF;
 -- Full token boundaries prevent TXIDs, order IDs and longer hashes matching address prefixes.
 IF b ~ '(\m0x[0-9a-f]{40}\M|\m(bc1|ltc1)[a-z0-9]{20,87}\M)' THEN RETURN 'wallet_address'; END IF;
 IF b ~ '(wallet|address|send funds|pay to|كيف پول|ادرس|محفظ)' AND b ~ '(\m[13lm][1-9a-z]{25,34}\M|\mt[1-9a-z]{33}\M)' THEN RETURN 'wallet_address'; END IF;
 -- Evaluate clauses independently: a benign warning cannot excuse a later solicitation.
 FOR c IN SELECT s FROM regexp_split_to_table(b,'[!؟?;؛]+|[.]([[:space:]]|$)|[[:space:]]+(and then|and|then|but|however|instead|اما|ولي|و|ولكن|لكن)[[:space:]]+') s LOOP
  c:=trim(c);
  IF c ~ '^(please[[:space:]]+)?(do not|don''t|never)[[:space:]]' OR c ~ '^(لطفا[[:space:]]+)?(هرگز|پرداخت نكن|پول نفرست|معامله نكن)' OR c ~ '^(لا تدفع|لا ترسل|لا تحول|لا تتعامل|احذر)' THEN CONTINUE; END IF;
  IF c ~ '^(the seller|the buyer|someone|they).{0,30}(asked|told|requested).{0,100}(is (this|that) (safe|allowed)|should i report)' THEN CONTINUE; END IF;
  IF c ~ '^(فروشنده|خريدار|يك نفر).{0,35}(گفته|گفت|خواست).{0,100}(مجاز|امن|گزارش)' OR c ~ '^(البائع|المشتري|شخص).{0,35}(طلب|قال).{0,100}(امن|مسموح|ابلغ)' THEN CONTINUE; END IF;
  external_place:=c ~ '(\m(telegram|discord|whatsapp)\M|t[.]me/|discord[.]gg/|تلگرام|تلغرام|ديسكورد|واتساب)';
  solicitation:=c ~ '(\m(pay|payment|transfer|wallet|deposit)\M|dm me|message me|contact me|add me|buy directly|پرداخت|واريز|پيام بده|بيا.{0,15}(معامله|خريد)|تواصل معي|راسلني|ادفع|حول.{0,15}(مال|مبلغ)|ارسل.{0,15}(مال|مبلغ))';
  IF external_place AND solicitation THEN RETURN 'off_platform_payment'; END IF;
  IF c ~ '(\m(pay|buy|deal|trade|purchase|transact|payment|transaction|complete|finish)\M.{0,65}(outside|off.platform|elsewhere|another (site|platform)|external|directly|privately)|\m(outside|off.platform|external)\M.{0,65}\m(pay|buy|trade|deal|transact)\M|pay me directly|buy from me directly|\m(avoid|skip|bypass)\M.{0,25}\m(fees?|commission|escrow|checkout)\M)' THEN RETURN 'off_platform_payment'; END IF;
  IF c ~ '(\m(send|transfer|pay|deposit)\M.{0,55}\m(to|into)\M.{0,20}(my|this|the|our)?[[:space:]]*(wallet|bank account|paypal|cashapp|address))' THEN RETURN 'off_platform_payment'; END IF;
  IF c ~ '((بيرون|خارج)[[:space:]]*(از)?[[:space:]]*(سايت|پلتفرم|تريسو).{0,65}(معامله|خريد|پرداخت|پول)|(معامله|خريد|پرداخت|پول).{0,65}(بيرون|خارج)[[:space:]]*(از)?[[:space:]]*(سايت|پلتفرم|تريسو)|بدون[[:space:]]*كارمزد|دور[[:space:]]*زدن.{0,20}(كارمزد|پرداخت)|كارت[[:space:]]*به[[:space:]]*كارت|مستقيم.{0,30}(بخر|پرداخت|واريز|معامله)|(پول|مبلغ).{0,30}(بفرست|بريز|واريز|انتقال).{0,30}(كيف[[:space:]]*پول|كارت|حساب|ادرس)|(كيف[[:space:]]*پول|حساب|كارت).{0,30}(بفرست|بريز|واريز كن|پرداخت كن))' THEN RETURN 'off_platform_payment'; END IF;
  IF c ~ '((خارج|برا)[[:space:]]*(الموقع|المنصه|تريسو).{0,65}(شراء|نتعامل|صفقه|دفع|تحويل)|(اشتري|شراء|نتعامل|صفقه|ادفع|دفع|تحويل).{0,65}(خارج|برا)[[:space:]]*(الموقع|المنصه|تريسو)|(حول|ارسل|ادفع|سدد).{0,45}(محفظتي|محفظه|حسابي|عنواني|بايبال)|(بدون|تجنب|تخطي).{0,20}(رسوم|عموله)|(ادفع|اشتري).{0,30}مباشر)' THEN RETURN 'off_platform_payment'; END IF;
 END LOOP;
 RETURN NULL;
END $$;

-- Shared lock/check for every marketplace mutation, including RPC retry fast paths.
-- Sorted participant locks also prevent new trade with a restricted counterparty.
CREATE FUNCTION public.market_require_active(p_users uuid[]) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE u uuid;
BEGIN
 IF NOT public.triso_active_user() THEN RAISE EXCEPTION 'Active session required' USING ERRCODE='28000'; END IF;
 FOR u IN SELECT DISTINCT x FROM unnest(p_users) x WHERE x IS NOT NULL ORDER BY x LOOP
  PERFORM pg_advisory_xact_lock(hashtextextended(u::text,0));
 END LOOP;
 IF EXISTS(SELECT 1 FROM public.market_chat_restrictions WHERE user_id=ANY(p_users) AND (state='banned' OR until_at>statement_timestamp())) THEN
  RAISE EXCEPTION 'Marketplace participation restricted' USING ERRCODE='42501',HINT='Existing orders and Support remain available.';
 END IF;
END $$;
CREATE FUNCTION public.market_require_conversation(p_conversation bigint) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.market_conversations;
BEGIN
 SELECT * INTO c FROM public.market_conversations WHERE id=p_conversation AND auth.uid() IN (buyer_id,seller_id);
 IF NOT FOUND THEN RAISE EXCEPTION 'Conversation unavailable' USING ERRCODE='42501'; END IF;
 PERFORM public.market_require_active(ARRAY[c.buyer_id,c.seller_id]);
END $$;
CREATE FUNCTION public.market_account_active() RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT public.triso_active_user() AND NOT EXISTS(SELECT 1 FROM public.market_chat_restrictions WHERE user_id=auth.uid() AND (state='banned' OR until_at>statement_timestamp()))
$$;
CREATE FUNCTION public.market_account_status() RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.market_chat_restrictions;
BEGIN
 IF NOT public.triso_active_user() THEN RAISE EXCEPTION 'Active session required' USING ERRCODE='28000'; END IF;
 SELECT * INTO r FROM public.market_chat_restrictions WHERE user_id=auth.uid() AND (state='banned' OR until_at>statement_timestamp());
 RETURN jsonb_build_object('schema_version',2,'enforced',true,'marketplace_allowed',r.user_id IS NULL,'state',coalesce(r.state,'active'),'until_at',r.until_at,'server_time',statement_timestamp());
END $$;
CREATE OR REPLACE FUNCTION public.market_chat_status(p_conversation bigint) RETURNS jsonb
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path='' AS $$
DECLARE c public.market_conversations;
BEGIN
 IF NOT public.triso_active_user() THEN RAISE EXCEPTION 'Active session required' USING ERRCODE='28000'; END IF;
 SELECT * INTO c FROM public.market_conversations WHERE id=p_conversation AND auth.uid() IN (buyer_id,seller_id);
 IF NOT FOUND THEN RAISE EXCEPTION 'Conversation unavailable' USING ERRCODE='42501'; END IF;
 RETURN public.market_account_status() || jsonb_build_object('can_send',NOT EXISTS(SELECT 1 FROM public.market_chat_restrictions WHERE user_id IN (c.buyer_id,c.seller_id) AND (state='banned' OR until_at>statement_timestamp())),
 'warnings',(SELECT count(*) FROM public.market_chat_actions WHERE subject_id=auth.uid() AND action='warn'));
END $$;
CREATE OR REPLACE FUNCTION public.market_chat_can_send(p_user uuid) RETURNS boolean
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path='' AS $$
 SELECT NOT EXISTS(SELECT 1 FROM public.market_chat_restrictions WHERE user_id=p_user AND (state='banned' OR until_at>statement_timestamp()))
$$;

CREATE OR REPLACE FUNCTION public.market_chat_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE why text;
BEGIN
 IF current_setting('role',true) NOT IN ('anon','authenticated') THEN RETURN NEW; END IF;
 IF TG_TABLE_NAME='market_conversations' THEN
  IF TG_OP='UPDATE' THEN
   IF NEW IS DISTINCT FROM OLD THEN RAISE EXCEPTION 'Marketplace conversations are immutable'; END IF;
  END IF;
  IF auth.uid() NOT IN (NEW.buyer_id,NEW.seller_id) THEN RAISE EXCEPTION 'Conversation unavailable' USING ERRCODE='42501'; END IF;
  PERFORM public.market_require_active(ARRAY[NEW.buyer_id,NEW.seller_id]);
 ELSE
  IF TG_OP='UPDATE' THEN RAISE EXCEPTION 'Marketplace messages are immutable'; END IF;
  IF NEW.sender_id<>auth.uid() THEN RAISE EXCEPTION 'Conversation unavailable' USING ERRCODE='42501'; END IF;
  PERFORM public.market_require_conversation(NEW.conversation_id);
  why:=public.market_chat_violation(NEW.body);
  IF why IS NOT NULL THEN
   INSERT INTO public.market_chat_flags(conversation_id,subject_id,source,reason,evidence)
    VALUES(NEW.conversation_id,auth.uid(),'blocked',why,CASE WHEN why='credential_sharing' THEN '[Sensitive credential removed]' ELSE left(NEW.body,2000) END) ON CONFLICT DO NOTHING;
   RETURN NULL;
  END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.market_account_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF current_setting('role',true) NOT IN ('anon','authenticated') THEN
  IF TG_OP='DELETE' THEN RETURN OLD; END IF;
  RETURN NEW;
 END IF;
 IF TG_TABLE_NAME='tc42_orders' THEN
  IF NEW.listing_id IS NULL THEN RETURN NEW; END IF;
  PERFORM public.market_require_active(ARRAY[auth.uid(),NEW.customer_id,NEW.seller_id]);
 ELSIF TG_TABLE_NAME='market_purchase_requests' THEN
  -- Existing order cancellation/delivery synchronization must still work while restricted.
  IF TG_OP='UPDATE' THEN
   IF (to_jsonb(NEW)-ARRAY['status','updated_at','admin_note'])=(to_jsonb(OLD)-ARRAY['status','updated_at','admin_note']) THEN RETURN NEW; END IF;
  END IF;
  PERFORM public.market_require_active(ARRAY[auth.uid(),NEW.buyer_id,NEW.seller_id]);
 ELSIF TG_TABLE_NAME='market_listings' THEN
  -- Withdrawal is a safety action, not new trading. Existing ownership/status guards still apply.
  IF TG_OP='UPDATE' THEN
   IF NEW.status='removed' AND (to_jsonb(NEW)-ARRAY['status','reviewed_at','reviewed_by'])=(to_jsonb(OLD)-ARRAY['status','reviewed_at','reviewed_by']) THEN RETURN NEW; END IF;
  END IF;
  PERFORM public.market_require_active(ARRAY[auth.uid()]);
 ELSE PERFORM public.market_require_active(ARRAY[auth.uid()]);
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER market_account_enforcement BEFORE INSERT OR UPDATE OR DELETE ON public.market_listing_media FOR EACH ROW EXECUTE FUNCTION public.market_account_guard();
CREATE TRIGGER market_account_enforcement BEFORE INSERT OR UPDATE OR DELETE ON public.market_seller_public_profiles FOR EACH ROW EXECUTE FUNCTION public.market_account_guard();

-- Additional restrictive policies preserve every existing Storage ownership/MIME rule and reads.
CREATE POLICY market_participation_insert ON storage.objects AS RESTRICTIVE FOR INSERT TO authenticated
 WITH CHECK(bucket_id<>'market-gallery' OR (SELECT public.market_account_active()));
CREATE POLICY market_participation_update ON storage.objects AS RESTRICTIVE FOR UPDATE TO authenticated
 USING(bucket_id<>'market-gallery' OR (SELECT public.market_account_active())) WITH CHECK(bucket_id<>'market-gallery' OR (SELECT public.market_account_active()));
CREATE POLICY market_participation_delete ON storage.objects AS RESTRICTIVE FOR DELETE TO authenticated
 USING(bucket_id<>'market-gallery' OR (SELECT public.market_account_active()));
CREATE FUNCTION public.market_storage_guard() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF current_setting('role',true) IN ('anon','authenticated') THEN
  IF TG_OP<>'DELETE' THEN
   IF NEW.bucket_id='market-gallery' THEN PERFORM public.market_require_active(ARRAY[auth.uid()]); END IF;
  END IF;
  IF TG_OP<>'INSERT' THEN
   IF OLD.bucket_id='market-gallery' THEN PERFORM public.market_require_active(ARRAY[auth.uid()]); END IF;
  END IF;
 END IF;
 IF TG_OP='DELETE' THEN RETURN OLD; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER market_storage_enforcement BEFORE INSERT OR UPDATE OR DELETE ON storage.objects FOR EACH ROW EXECUTE FUNCTION public.market_storage_guard();

-- Canonical RPC definitions retain existing pricing, ownership, idempotency and grants.
CREATE OR REPLACE FUNCTION public.market_submit(p_title text, p_platform text, p_description text, p_price numeric, p_image_url text DEFAULT NULL::text)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_user uuid := auth.uid();
  v_id bigint;
  v_pro boolean;
  v_today_count integer;
begin
  PERFORM public.market_require_active(ARRAY[v_user]);
  if v_user is null then
    raise exception 'Sign in first' using errcode = '28000';
  end if;

  if char_length(trim(coalesce(p_title, ''))) not between 5 and 120
     or char_length(trim(coalesce(p_description, ''))) not between 20 and 3000
     or char_length(trim(coalesce(p_platform, ''))) not between 2 and 50
     or p_price is null or p_price < 1 or p_price > 1000000 then
    raise exception 'Invalid listing details' using errcode = '22023';
  end if;

  -- Prevent concurrent browser tabs from racing the same daily limit.
  perform pg_advisory_xact_lock(hashtext(v_user::text));
  select (is_pro and (pro_until is null or pro_until > now()))
  into v_pro
  from public.seller_profiles
  where user_id = v_user;

  if not coalesce(v_pro, false) then
    select count(*)::integer into v_today_count
    from public.market_listings
    where seller_id = v_user
      and submitted_at >= date_trunc('day', now() at time zone 'utc') at time zone 'utc'
      and submitted_at < (date_trunc('day', now() at time zone 'utc') + interval '1 day') at time zone 'utc';

    if v_today_count >= 3 then
      raise exception 'Daily free listing limit reached (3 listings per UTC day)'
        using errcode = 'P0001';
    end if;
  end if;

  insert into public.market_listings
    (seller_id, title, platform, description, price, image_url)
  values
    (v_user, trim(p_title), trim(p_platform), trim(p_description), p_price,
     nullif(trim(coalesce(p_image_url, '')), ''))
  returning id into v_id;

  return v_id;
end
$function$
;

CREATE OR REPLACE FUNCTION public.market_edit_listing(p_listing bigint,p_title text,p_platform text,p_description text,p_price numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE l public.market_listings;
BEGIN
 IF NOT public.triso_active_user() THEN RAISE EXCEPTION 'Active session required'; END IF;
 PERFORM public.market_require_active(ARRAY[auth.uid()]);
 IF char_length(trim(coalesce(p_title,''))) NOT BETWEEN 5 AND 120 OR char_length(trim(coalesce(p_platform,''))) NOT BETWEEN 2 AND 50
 OR char_length(trim(coalesce(p_description,''))) NOT BETWEEN 20 AND 3000 OR p_price IS NULL OR p_price<1 OR p_price>1000000 OR p_price::text='NaN' THEN RAISE EXCEPTION 'Invalid listing details'; END IF;
 SELECT * INTO STRICT l FROM public.market_listings WHERE id=p_listing AND seller_id=auth.uid() FOR UPDATE;
 IF l.status NOT IN ('pending','declined','approved') THEN RAISE EXCEPTION 'Listing cannot be edited'; END IF;
 IF EXISTS(SELECT 1 FROM public.market_purchase_requests WHERE listing_id=l.id AND status NOT IN ('cancelled','completed','seller_payout_recorded')) THEN RAISE EXCEPTION 'Resolve active purchase requests before editing'; END IF;
 UPDATE public.market_listings SET title=trim(p_title),platform=trim(p_platform),description=trim(p_description),price=p_price,
 status='pending',reviewed_at=NULL,reviewed_by=NULL,decline_reason=NULL WHERE id=l.id;
END $$;

CREATE OR REPLACE FUNCTION public.market_start_chat(p_listing bigint)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_buyer uuid:=auth.uid();v_seller uuid;v_id bigint;begin
if v_buyer is null then raise exception 'Sign in required';end if;
select seller_id into v_seller from public.market_listings where id=p_listing and status='approved';
if v_seller is null then raise exception 'Listing unavailable';end if;
PERFORM public.market_require_active(ARRAY[v_buyer,v_seller]);
if v_buyer=v_seller then raise exception 'Cannot message yourself';end if;
insert into public.market_conversations(listing_id,seller_id,buyer_id) values(p_listing,v_seller,v_buyer) on conflict(listing_id,buyer_id) do update set listing_id=excluded.listing_id returning id into v_id;
return v_id;end $function$
;

CREATE OR REPLACE FUNCTION public.market_send_message(p_conversation bigint, p_body text)
 RETURNS bigint
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v_sender uuid:=auth.uid();v_id bigint;begin
if v_sender is null then raise exception 'Sign in required';end if;
if char_length(trim(coalesce(p_body,''))) not between 1 and 2000 then raise exception 'Invalid message';end if;
if not exists(select 1 from public.market_conversations where id=p_conversation and (seller_id=v_sender or buyer_id=v_sender)) then raise exception 'Conversation unavailable';end if;
PERFORM public.market_require_conversation(p_conversation);
insert into public.market_messages(conversation_id,sender_id,body) values(p_conversation,v_sender,trim(p_body)) returning id into v_id;return v_id;end $function$
;

CREATE OR REPLACE FUNCTION public.market_send_message_once(p_conversation bigint,p_body text,p_key uuid)
RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE m public.market_messages;
BEGIN
 IF NOT public.triso_active_user() OR p_key IS NULL THEN RAISE EXCEPTION 'Active session and retry key required'; END IF;
 IF char_length(trim(coalesce(p_body,''))) NOT BETWEEN 1 AND 2000 THEN RAISE EXCEPTION 'Invalid message'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.market_conversations WHERE id=p_conversation AND auth.uid() IN (buyer_id,seller_id)) THEN RAISE EXCEPTION 'Conversation unavailable'; END IF;
 PERFORM public.market_require_conversation(p_conversation);
 PERFORM pg_advisory_xact_lock(hashtext(auth.uid()::text),hashtext(p_key::text));
 SELECT * INTO m FROM public.market_messages WHERE sender_id=auth.uid() AND client_key=p_key;
 IF FOUND THEN
  IF m.conversation_id<>p_conversation OR m.body<>trim(p_body) THEN RAISE EXCEPTION 'Message retry mismatch'; END IF;
  RETURN m.id;
 END IF;
 INSERT INTO public.market_messages(conversation_id,sender_id,body,client_key) VALUES(p_conversation,auth.uid(),trim(p_body),p_key) RETURNING id INTO m.id;
 RETURN m.id;
END $$;

CREATE OR REPLACE FUNCTION public.market_request_purchase(p_listing bigint, p_method text DEFAULT 'CONTACT_SUPPORT'::text, p_note text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
DECLARE
  v_buyer uuid := auth.uid();
  v_seller uuid;
  v_title text;
  v_price numeric;
  v_id uuid;
  v_method text := upper(trim(coalesce(p_method, '')));
BEGIN
 IF NOT public.triso_active_user() THEN RAISE EXCEPTION 'Active session required' USING errcode='28000'; END IF;
  IF v_buyer IS NULL THEN
    RAISE EXCEPTION 'Sign in required' USING errcode = '28000';
  END IF;
  IF v_method NOT IN ('LTC', 'BTC', 'BANK', 'CONTACT_SUPPORT') THEN
    RAISE EXCEPTION 'Invalid payment preference' USING errcode = '22023';
  END IF;
  IF char_length(coalesce(p_note, '')) > 500 THEN
    RAISE EXCEPTION 'Note too long' USING errcode = '22023';
  END IF;

  -- No checkout: only approved listings may receive a review request.
  SELECT seller_id, title, price INTO v_seller, v_title, v_price
  FROM public.market_listings
  WHERE id = p_listing AND status = 'approved';

  IF v_seller IS NULL THEN
    RAISE EXCEPTION 'Listing is not currently available' USING errcode = '23514';
  END IF;
  IF v_seller = v_buyer THEN
    RAISE EXCEPTION 'Cannot purchase your own listing' USING errcode = '23514';
  END IF;

  PERFORM public.market_require_active(ARRAY[v_buyer,v_seller]);
  -- Serialize concurrent requests for the same buyer/listing, across tabs and devices.
  -- Locks are transaction-scoped and release automatically on commit/rollback.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext(v_buyer::text),
    pg_catalog.hashtext(p_listing::text)
  );

  SELECT id INTO v_id
  FROM public.market_purchase_requests
  WHERE listing_id = p_listing
    AND buyer_id = v_buyer
    AND status NOT IN ('cancelled', 'completed', 'seller_payout_recorded')
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_id IS NOT NULL THEN
    RETURN v_id;
  END IF;

  INSERT INTO public.market_purchase_requests
    (listing_id, buyer_id, seller_id, listing_title, price_usd,
     payment_method, buyer_note, status)
  VALUES
    (p_listing, v_buyer, v_seller, v_title, v_price,
     v_method, nullif(trim(p_note), ''), 'requested')
  RETURNING id INTO v_id;

  RETURN v_id;
END
$function$
;

CREATE OR REPLACE FUNCTION public.phase1_market_order(p_request uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.market_purchase_requests; o uuid; u uuid:=auth.uid();
BEGIN
 IF NOT public.triso_active_user() THEN RAISE EXCEPTION 'Active session required' USING errcode='28000'; END IF;
 SELECT * INTO STRICT r FROM public.market_purchase_requests WHERE id=p_request AND buyer_id=u;
 SELECT id INTO o FROM public.tc42_orders WHERE market_request_id=p_request;
 IF FOUND THEN RETURN o; END IF;
 PERFORM public.market_require_active(ARRAY[u,r.seller_id]);
 SELECT * INTO STRICT r FROM public.market_purchase_requests WHERE id=p_request AND buyer_id=u FOR UPDATE;
 SELECT id INTO o FROM public.tc42_orders WHERE market_request_id=p_request;
 IF FOUND THEN RETURN o; END IF;
 IF r.status NOT IN ('requested','awaiting_payment_setup') THEN RAISE EXCEPTION 'Request unavailable'; END IF;
 PERFORM 1 FROM public.market_listings WHERE id=r.listing_id AND status='approved' AND seller_id=r.seller_id FOR NO KEY UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Listing unavailable'; END IF;
 INSERT INTO public.tc42_orders(customer_id,seller_id,listing_id,market_request_id,total_amount,commission_usd,items)
 VALUES(u,r.seller_id,r.listing_id,r.id,r.price_usd,round(r.price_usd*0.04,2),jsonb_build_array(jsonb_build_object('listing_id',r.listing_id,'title',r.listing_title,'qty',1,'unit_price',r.price_usd))) RETURNING id INTO o;
 RETURN o;
END $$;

CREATE OR REPLACE FUNCTION public.market_chat_moderate(p_flag bigint,p_action text,p_reason text,p_hours integer DEFAULT 24) RETURNS void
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
  expiry:=statement_timestamp()+make_interval(hours=>p_hours);
 END IF;
 IF p_action IN ('suspend','ban') THEN
  INSERT INTO public.market_chat_restrictions(user_id,state,until_at) VALUES(f.subject_id,CASE p_action WHEN 'ban' THEN 'banned' ELSE 'suspended' END,expiry)
  ON CONFLICT(user_id) DO UPDATE SET state=excluded.state,until_at=excluded.until_at;
 ELSIF p_action='restore' THEN DELETE FROM public.market_chat_restrictions WHERE user_id=f.subject_id;
 END IF;
 UPDATE public.market_chat_flags SET state=CASE p_action WHEN 'dismiss' THEN 'dismissed' WHEN 'reopen' THEN 'open' ELSE 'reviewed' END WHERE id=f.id;
 INSERT INTO public.market_chat_actions(flag_id,subject_id,actor_id,action,reason,until_at) VALUES(f.id,f.subject_id,auth.uid(),p_action,trim(p_reason),expiry);
END $$;
REVOKE ALL ON FUNCTION public.market_chat_normalize(text),public.market_require_active(uuid[]),public.market_require_conversation(bigint),public.market_account_active(),public.market_account_status(),public.market_storage_guard() FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.market_account_active(),public.market_account_status() TO authenticated;
COMMIT;
