import EmbeddedPostgres from 'embedded-postgres';
import { readFile, mkdtemp, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir=await mkdtemp(join(tmpdir(),'triso-phase1-'));
const pg=new EmbeddedPostgres({databaseDir:join(dir,'db'),user:'postgres',password:'test-only',port:15439,persistent:false,onLog:()=>{},onError:()=>{}});
let db;let count=0;
const buyer='00000000-0000-4000-8000-000000000001',seller='00000000-0000-4000-8000-000000000002',other='00000000-0000-4000-8000-000000000003',admin='00000000-0000-4000-8000-000000000004';
async function check(name,fn){await fn();count++;console.log('PASS '+name);}
async function as(role,user,fn){const c=pg.getPgClient();await c.connect();try{await c.query('BEGIN');await c.query('SET LOCAL ROLE '+role);await c.query("SELECT set_config('request.jwt.claim.sub',$1,true)",[user||'']);const result=await fn(c);await c.query('COMMIT');return result;}catch(e){await c.query('ROLLBACK');throw e;}finally{await c.end();}}
const one=async(c,sql,args=[])=>Object.values((await c.query(sql,args)).rows[0])[0];
const order=(who=buyer,id=1,key=crypto.randomUUID())=>as('authenticated',who,c=>one(c,'SELECT public.phase1_create_order($1,$2)',[JSON.stringify([{id,qty:1}]),key]));
const invoice=(o,who=buyer,providerId=crypto.randomUUID())=>as('service_role',null,c=>one(c,"SELECT to_jsonb(public.phase1_issue_invoice($1,$2,'LTC',('test-address-'||($2::uuid)::text),100000,'mock',$3,now()+interval '20 minutes'))",[who,o,providerId]));
const claim=(o,tx='a'.repeat(64),who=buyer)=>as('authenticated',who,c=>one(c,"SELECT public.phase1_submit_claim($1,'LTC',$2)",[o,tx]));
function evidence(i,changes={}){return {provider_invoice_id:i.provider_invoice_id,chain:i.chain,network:i.network,address:i.address,units:String(i.units),txid:'a'.repeat(64),double_spend:false,confirmations:6,seen_at:new Date(Date.parse(i.issued_at)+100).toISOString(),...changes};}
const verify=(o,e,event=crypto.randomUUID(),who=buyer)=>as('service_role',null,c=>one(c,'SELECT public.phase1_record_verification($1,$2,$3,$4)',[who,o,event,e]));
const transition=(o,state,who=buyer,note=null)=>as('authenticated',who,c=>one(c,'SELECT public.phase1_transition($1,$2,$3)',[o,state,note]));
try{
 await pg.initialise();await pg.start();db=pg.getPgClient();await db.connect();
 await db.query(await readFile(new URL('./fixtures/phase1-baseline.sql',import.meta.url),'utf8'));
 const production=await readFile(new URL('../docs/production-store-checkout.sql',import.meta.url),'utf8');
 await db.query(production.split('create table public.store_crypto_invoice')[0]);
 for(const path of ['marketplace-v18-moderation-order-requests.sql','marketplace-v27-idempotent-review-request.sql','marketplace-v34-notifications.sql','v35-transaction-claims-email-optin.sql','store-crypto-invoices.sql'])await db.query(await readFile(new URL('../docs/'+path,import.meta.url),'utf8'));
 await db.query('GRANT SELECT,INSERT,UPDATE ON ALL TABLES IN SCHEMA public TO service_role; GRANT USAGE,SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;');
 await db.query(await readFile(new URL('../supabase/migrations/20261108214609_phase1_checkout.sql',import.meta.url),'utf8'));
 await db.query('INSERT INTO auth.users(id,raw_app_meta_data) VALUES($1,$5),($2,$5),($3,$5),($4,$6)',[buyer,seller,other,admin,{}, {role:'admin'}]);
 await db.query("INSERT INTO products(id,title,price,stock,status) VALUES(1,'Test product',25.50,30,'available'),(2,'Last item',10,1,'available'); INSERT INTO market_listings VALUES(1,'"+seller+"','Test listing',100,'approved')");
 let o,i;
 await check('server product prices and invoice identity',async()=>{o=await order();const total=await one(db,'SELECT total_amount FROM tc42_orders WHERE id=$1',[o]);assert.equal(total,'25.50');i=await invoice(o);assert.match(i.id,/^[0-9a-f-]{36}$/);assert.equal(i.network,'LTC');});
 await check('retry key is idempotent under concurrent requests',async()=>{const key=crypto.randomUUID();const ids=await Promise.all([order(buyer,1,key),order(buyer,1,key)]);assert.equal(ids[0],ids[1]);await assert.rejects(order(buyer,2,key),/different cart/);});
 await check('same invoice retry is idempotent',async()=>{assert.equal((await invoice(o)).id,i.id);});
 await check('invalid transaction and wrong network rejected by SQL',async()=>{await assert.rejects(claim(o,'bad'),/Invalid TXID/);await assert.rejects(as('authenticated',buyer,c=>one(c,"SELECT phase1_submit_claim($1,'BTC',$2)",[o,'b'.repeat(64)])),/Wrong payment network/);});
 await check('client cannot edit invoice amount or settle itself',async()=>{await assert.rejects(as('authenticated',buyer,c=>c.query('UPDATE store_crypto_invoice SET units=1 WHERE order_id=$1',[o])),/permission denied/);await assert.rejects(as('authenticated',buyer,c=>c.query('SELECT phase1_record_verification($1,$2,$3,$4)',[buyer,o,'forged',evidence(i)])),/permission denied/);});
 await check('claims normalize TXID and retries do not duplicate notifications',async()=>{const id=await claim(o,' A'.trim().repeat(64));const n=await one(db,'SELECT count(*)::int FROM market_notifications');assert.equal(await claim(o),id);assert.equal(await one(db,'SELECT count(*)::int FROM market_notifications'),n);});
 await check('cross-account TXID reuse prevented',async()=>{const otherOrder=await order(other);await invoice(otherOrder,other);await assert.rejects(claim(otherOrder,'a'.repeat(64),other),/already registered|duplicate key/);});
 await check('wrong recipient, wrong network and incomplete evidence rejected',async()=>{await assert.rejects(verify(o,evidence(i,{address:'wrong'})),/mismatch/);await assert.rejects(verify(o,evidence(i,{network:'BTC'})),/mismatch/);await assert.rejects(verify(o,evidence(i,{txid:null})),/Incomplete/);await assert.rejects(verify(o,evidence(i,{double_spend:true})),/mismatch/);});
 await check('underpayment and insufficient confirmations never pay',async()=>{assert.equal(await verify(o,evidence(i,{units:'99999'})),'partial');assert.equal(await verify(o,evidence(i,{confirmations:5})),'pending_confirmations');assert.equal(await one(db,'SELECT status FROM tc42_orders WHERE id=$1',[o]),'payment_submitted');});
 await check('verified payment commits stock once under concurrent callbacks',async()=>{const before=await one(db,'SELECT stock FROM products WHERE id=1');const e=evidence(i),id=crypto.randomUUID();const statuses=await Promise.all([verify(o,e,id),verify(o,e,id)]);assert.deepEqual(statuses,['paid','paid']);assert.equal(await one(db,'SELECT stock FROM products WHERE id=1'),before-1);await verify(o,e);assert.equal(await one(db,'SELECT stock FROM products WHERE id=1'),before-1);await assert.rejects(verify(o,evidence(i,{units:'100001'}),id),/replay mismatch/);});
 await check('unauthorized order access and seller privacy',async()=>{assert.equal(await as('authenticated',other,c=>one(c,'SELECT count(*)::int FROM tc42_orders WHERE id=$1',[o])),0);await assert.rejects(transition(o,'fulfilled',other,'forged'));assert.equal(await as('authenticated',seller,c=>one(c,'SELECT count(*)::int FROM store_payment_claims WHERE order_id=$1',[o])),0);});
 await check('non-admin cannot review claims or award payment',async()=>{const id=await one(db,'SELECT id FROM store_payment_claims WHERE order_id=$1',[o]);await assert.rejects(as('authenticated',other,c=>c.query('SELECT phase1_review_claim($1,false,$2)',[id,'forged'])),/Admin only/);const unpaid=await order();await assert.rejects(transition(unpaid,'paid',buyer),/not authorized/);});
 await check('fulfillment is admin-authorized and idempotent',async()=>{await transition(o,'fulfillment_pending',admin);await transition(o,'fulfilled',admin,'Delivery reference test-only');const n=await one(db,'SELECT count(*)::int FROM market_notifications');await transition(o,'fulfilled',admin,'duplicate');assert.equal(await one(db,'SELECT count(*)::int FROM market_notifications'),n);assert.equal(await one(db,'SELECT delivery_note FROM tc42_orders WHERE id=$1',[o]),'Delivery reference test-only');await assert.rejects(transition(o,'refunded',admin),/not authorized/);});
 await check('buyer cancellation releases inventory and is idempotent',async()=>{const c=await order();const ci=await invoice(c);await transition(c,'cancelled');await transition(c,'cancelled');assert.equal(await one(db,"SELECT count(*)::int FROM store_inventory_reservations WHERE order_id=$1 AND state='active'",[c]),0);assert.equal(await one(db,'SELECT state FROM store_crypto_invoice WHERE order_id=$1',[c]),'cancelled');const before=await one(db,'SELECT stock FROM products WHERE id=1');assert.equal(await verify(c,evidence(ci,{txid:'f'.repeat(64)})),'cancelled');assert.equal(await one(db,'SELECT stock FROM products WHERE id=1'),before);});
 await check('expired invoices release reservations once; late verification requires review',async()=>{const c=await order(),ci=await invoice(c);await claim(c,'c'.repeat(64));await db.query("UPDATE store_inventory_reservations SET expires_at=now()-interval '1 second' WHERE order_id=$1",[c]);await db.query("UPDATE store_crypto_invoice SET expires_at=now()-interval '1 millisecond' WHERE order_id=$1",[c]);const before=await one(db,'SELECT stock FROM products WHERE id=1');await as('service_role',null,c=>c.query('SELECT phase1_expire_invoices()'));const n=await one(db,'SELECT count(*)::int FROM market_notifications');await as('service_role',null,c=>c.query('SELECT phase1_expire_invoices()'));assert.equal(await one(db,'SELECT count(*)::int FROM market_notifications'),n);const late=evidence(ci,{txid:'c'.repeat(64),seen_at:ci.issued_at});assert.equal(await verify(c,late),'payment_review');assert.equal(await one(db,'SELECT stock FROM products WHERE id=1'),before);});
 await check('simultaneous purchases of last product reserve at most one',async()=>{const a=await order(buyer,2),b=await order(other,2);const result=await Promise.allSettled([invoice(a),invoice(b,other)]);assert.equal(result.filter(x=>x.status==='fulfilled').length,1);assert.match(result.find(x=>x.status==='rejected').reason.message,/Inventory unavailable/);});
 let mo,mi;
 await check('market request bridge, commission and seller permissions',async()=>{const request=await as('authenticated',buyer,c=>one(c,"SELECT market_request_purchase(1,'LTC',NULL)"));mo=await as('authenticated',buyer,c=>one(c,'SELECT phase1_market_order($1)',[request]));assert.equal(await as('authenticated',buyer,c=>one(c,'SELECT phase1_market_order($1)',[request])),mo);assert.equal(await one(db,'SELECT commission_usd FROM tc42_orders WHERE id=$1',[mo]),'4.00');assert.equal(await as('authenticated',seller,c=>one(c,'SELECT count(*)::int FROM tc42_orders WHERE id=$1',[mo])),1);await assert.rejects(as('authenticated',other,c=>one(c,'SELECT phase1_market_order($1)',[request])));mi=await invoice(mo);});
 await check('simultaneous marketplace reservation cannot sell one listing twice',async()=>{const request=await as('authenticated',other,c=>one(c,"SELECT market_request_purchase(1,'LTC',NULL)"));const oo=await as('authenticated',other,c=>one(c,'SELECT phase1_market_order($1)',[request]));await assert.rejects(invoice(oo,other),/Inventory unavailable/);assert.equal(await one(db,'SELECT status FROM market_listings WHERE id=1'),'approved');await claim(mo,'d'.repeat(64));await verify(mo,evidence(mi,{txid:'d'.repeat(64)}));assert.equal(await one(db,'SELECT status FROM market_listings WHERE id=1'),'sold');await transition(mo,'fulfilled',seller,'Delivery fixture');});
 await check('truly concurrent marketplace checkouts reserve a single listing',async()=>{
 await db.query("INSERT INTO market_listings VALUES(2,'"+seller+"','Race listing',80,'approved')");
 const orders=await Promise.all([buyer,other].map(who=>as('authenticated',who,async c=>{const request=await one(c,"SELECT market_request_purchase(2,'LTC',NULL)");return one(c,'SELECT phase1_market_order($1)',[request]);})));
 const race=await Promise.allSettled([invoice(orders[0],buyer),invoice(orders[1],other)]);assert.equal(race.filter(r=>r.status==='fulfilled').length,1);
});
 await check('legacy status changes cannot conflict with a bridged order',async()=>{const request=await one(db,'SELECT market_request_id FROM tc42_orders WHERE id=$1',[mo]);await assert.rejects(as('authenticated',admin,c=>one(c,"SELECT market_admin_update_purchase($1,'cancelled','conflicting')",[request])),/canonical order/);});
 await check('verified callback can record a receipt without a customer claim',async()=>{const co=await order(),ci=await invoice(co);assert.equal(await verify(co,evidence(ci,{txid:'e'.repeat(64)})),'paid');});
 await check('manual claim review never confirms payment',async()=>{const co=await order();const id=await as('authenticated',buyer,c=>one(c,"SELECT phase1_submit_claim($1,'BANK','manual-test')",[co]));await as('authenticated',admin,c=>one(c,"SELECT phase1_review_claim($1,false,'Need independent bank evidence')",[id]));assert.equal(await one(db,'SELECT status FROM tc42_orders WHERE id=$1',[co]),'payment_review');await assert.rejects(transition(co,'cancelled',admin),/not authorized/);await as('authenticated',admin,c=>one(c,"SELECT phase1_review_claim($1,true,'No matching receipt found')",[id]));assert.equal(await transition(co,'cancelled',admin),'cancelled');});
 await check('disputes preserve paid history, cannot silently refund',async()=>{await transition(mo,'disputed');assert.equal(await one(db,'SELECT status FROM tc42_orders WHERE id=$1',[mo]),'disputed');await assert.rejects(transition(mo,'refunded',admin),/not authorized/);});
 await check('current admin revocation takes effect without waiting for JWT refresh',async()=>{assert.equal(await as('authenticated',admin,c=>one(c,'SELECT phase1_is_admin()')),true);await db.query("UPDATE auth.users SET raw_app_meta_data='{}' WHERE id=$1",[admin]);assert.equal(await as('authenticated',admin,c=>one(c,'SELECT phase1_is_admin()')),false);});
 await check('new RLS tables and RPC grants have no anonymous mutation path',async()=>{const result=await db.query("SELECT proname,has_function_privilege('anon',p.oid,'EXECUTE') AS anon FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace WHERE n.nspname='public' AND p.proname LIKE 'phase1_%'");assert(result.rows.every(r=>r.anon===false));assert.equal(await one(db,"SELECT has_function_privilege('service_role','public.store_settle_crypto(uuid,uuid,text)','EXECUTE')"),false);});
 // Match hosted authenticated approved-listing SELECT for the invoker quote.
 await db.query("GRANT SELECT ON public.market_listings TO authenticated; ALTER TABLE public.market_listings ENABLE ROW LEVEL SECURITY; CREATE POLICY quote_fixture_approved_read ON public.market_listings FOR SELECT TO authenticated USING(status='approved')");
 // Minimal active-session stand-in for this Phase 1-only fixture; native JWT is tested separately.
 await db.query("CREATE FUNCTION public.triso_active_user() RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path='' AS $$SELECT auth.uid() IS NOT NULL$$; REVOKE ALL ON FUNCTION public.triso_active_user() FROM PUBLIC; GRANT EXECUTE ON FUNCTION public.triso_active_user() TO authenticated");
 await db.query(await readFile(new URL('../supabase/migrations/20261123195010_marketplace_checkout_quote.sql',import.meta.url),'utf8'));
 await check('canonical CONTACT_SUPPORT order snapshot supports nonpayable discount quote without repricing',async()=>{
  await db.query("INSERT INTO market_listings VALUES(3,$1,'Synthetic promotion fixture',30,'approved')",[seller]);
  const request=await as('authenticated',buyer,c=>one(c,"SELECT market_request_purchase(3,'CONTACT_SUPPORT',NULL)"));
  const id=await as('authenticated',buyer,c=>one(c,'SELECT phase1_market_order($1)',[request]));
  const before=await one(db,'SELECT count(*)::int FROM store_crypto_invoice');
  const q=await as('authenticated',buyer,c=>one(c,"SELECT market_checkout_quote($1,'crypto')",[id]));
  assert.equal(q.total_cents,'2700');assert.equal(q.payable,false);assert.equal(q.seller_entitlement_cents,'2880');
  assert.equal(await one(db,'SELECT total_amount FROM tc42_orders WHERE id=$1',[id]),'30.00');
  assert.equal(await one(db,'SELECT count(*)::int FROM store_crypto_invoice'),before);
 });
 await check('Order Center detail reads preserve private event and reference boundaries',async()=>{
  const id=await order();await as('authenticated',buyer,c=>one(c,"SELECT phase1_submit_claim($1,'CONTACT_SUPPORT','synthetic-reference-only')",[id]));
  assert.equal(await as('authenticated',buyer,c=>one(c,'SELECT count(*)::int FROM store_order_events WHERE order_id=$1',[id])),1);
  assert.equal(await as('authenticated',other,c=>one(c,'SELECT count(*)::int FROM store_order_events WHERE order_id=$1',[id])),0);
  assert.equal(await as('authenticated',seller,c=>one(c,'SELECT count(*)::int FROM store_payment_claims WHERE order_id=$1',[id])),0);
  assert.equal(await as('authenticated',other,c=>one(c,'SELECT count(*)::int FROM tc42_orders WHERE id=$1',[id])),0);
  assert.equal(await as('authenticated',buyer,c=>one(c,'SELECT count(*)::int FROM store_payment_claims WHERE order_id=$1',[id])),1);
  // Existing revocation scenario removed the admin role; restore it only in this disposable fixture.
  await db.query("UPDATE auth.users SET raw_app_meta_data='{\"role\":\"admin\"}' WHERE id=$1",[admin]);
  assert.deepEqual(await as('authenticated',admin,async c=>(await c.query('SELECT kind FROM store_order_events WHERE order_id=$1 ORDER BY kind',[id])).rows.map(r=>r.kind)),['order_created','payment_claim','status_changed']);
 });
 if(process.env.RUN_ADVISORS==='1'){
  await mkdir('work',{recursive:true});
  try{const result=await promisify(execFile)('node_modules/.bin/supabase',['db','advisors','--db-url','postgresql://postgres:test-only@127.0.0.1:15439/postgres?sslmode=disable','--type','security'],{timeout:30000,maxBuffer:1024*1024});await writeFile('work/phase1-advisors.log',result.stdout+result.stderr);console.log('Advisors completed; see local log');}
  catch(e){await writeFile('work/phase1-advisors.log',(e.stdout||'')+(e.stderr||'')+e.message);console.log('Advisors could not complete against fixture; see local log');}
 }
 console.log(`PASS ${count} PostgreSQL integration scenarios (real independent connections; fixture schema, no remote writes)`);
}finally{if(db)await db.end();await pg.stop().catch(()=>{});await rm(dir,{recursive:true,force:true});}
