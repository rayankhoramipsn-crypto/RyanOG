import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
export async function restrictionCases({db,as,one,check,identities,local,api,room,listing,flag,buyer,seller}){
 const sql=await readFile(new URL('../supabase/migrations/20261208110000_marketplace_restrictions_correction.sql',import.meta.url),'utf8');
 const corpus=JSON.parse(await readFile(new URL('./fixtures/marketplace-chat-corpus.json',import.meta.url),'utf8'));
 const detect=body=>one(db,'select market_chat_violation($1)',[body]);
 await check('reproduce old detector misses and marketplace-wide suspension gap before correction',async()=>{
  for(const s of ['Send the money to my wallet outside the platform','پول را به کیف پول من بفرست، بیرون سایت معامله کنیم'])assert.equal(await detect(s),null);
  assert.equal(await detect('Please do not send payments on Telegram'),'off_platform_payment');
 });
 const counts=async()=>{const r=[];for(const t of ['market_messages','market_listings','tc42_orders','market_chat_actions','market_chat_flags','market_chat_restrictions'])r.push(await one(db,'select count(*)::int from '+t));return r};
 await check('corrective migration rolls back atomically and preserves historical business/evidence data',async()=>{
  const before=await counts();await db.query('begin');await db.query(sql.replace(/^BEGIN;$/m,'').replace(/^COMMIT;$/m,''));await db.query('rollback');assert.deepEqual(await counts(),before);assert.equal(await one(db,"select to_regprocedure('market_account_status()') is null"),true);
  await db.query(sql);assert.deepEqual(await counts(),before);
 });
 await check('EN/FA/AR explicit solicitation is detected while warnings and ordinary questions are allowed',async()=>{
  for(const s of corpus.block)assert.equal(await detect(s),'off_platform_payment',s);
  for(const s of corpus.allow)assert.equal(await detect(s),null,s);
  for(const s of ['0x'+'a'.repeat(40),'bc1'+'a'.repeat(38)])assert.equal(await detect(s),'wallet_address');
  assert.equal(await detect('0x'+'a'.repeat(64)),null,'full TXID must not match an address prefix');
  assert.equal(await detect('Password: synthetic-secret'),'credential_sharing');
 });
 const moderate=(action,hours=24,who='admin')=>as(who,c=>c.query('select market_chat_moderate($1,$2,$3,$4)',[flag,action,'Isolated restriction acceptance',hours]));
 const status=who=>as(who,c=>one(c,'select market_account_status()'));
 const request=await as('buyer',c=>one(c,"select market_request_purchase($1,'CONTACT_SUPPORT',null)",[listing]));
 const order=await as('buyer',c=>one(c,'select phase1_market_order($1)',[request]));
 const own=await one(db,"insert into market_listings(seller_id,title,platform,description,price,status) values($1,'Pending restriction fixture','Gaming Gear','Synthetic restriction workflow description',10,'pending') returning id",[seller]);
 const path=seller+'/'+own+'/'+crypto.randomUUID()+'.png';await db.query("insert into storage.objects(bucket_id,name) values('market-gallery',$1)",[path]);
 const media=await as('seller',c=>one(c,'insert into market_listing_media(listing_id,seller_id,object_path,sort_order) values($1,$2,$3,0) returning id',[own,seller,path]));
 const second=await one(db,"insert into market_listings(seller_id,title,platform,description,price,status) values($1,'Unbridged fixture','Gaming Gear','Synthetic unbridged request description',10,'approved') returning id",[seller]);
 const unbridged=await as('buyer',c=>one(c,"select market_request_purchase($1,'CONTACT_SUPPORT',null)",[second]));
 const cachedKey=crypto.randomUUID(),cachedBody='Cached corrected guard fixture';
 const cachedMessage=await as('seller',c=>one(c,'select market_send_message_once($1,$2,$3)',[room,cachedBody,cachedKey]));
 const mutations=[
  ["select market_submit('A new listing','Gaming Gear','A new synthetic listing description',10,null)",[]],
  ["select market_edit_listing($1,'Changed listing','Gaming Gear','Changed synthetic listing description',10)",[own]],
  ['select market_start_chat($1)',[listing]],
  ["select market_send_message($1,'A normal message')",[room]],
  ["select market_send_message_once($1,'A normal message',$2)",[room,crypto.randomUUID()]],
  ['select market_send_message_once($1,$2,$3)',[room,cachedBody,cachedKey]],
  ["insert into market_listing_media(listing_id,seller_id,object_path,sort_order) values($1,$2,$3,0)",[own,seller,path]],
  ['delete from market_listing_media where id=$1',[media]],
  ["delete from storage.objects where bucket_id='market-gallery' and name=$1",[path]],
  ["insert into market_seller_public_profiles(user_id,display_name) values($1,'Restricted profile') on conflict(user_id) do update set display_name=excluded.display_name",[seller]],
  ["insert into storage.objects(bucket_id,name) values('market-gallery',$1)",[seller+'/'+own+'/blocked.png']]
 ];
 await check('temporary suspension applies marketplace-wide immediately, across RPCs and granted direct operations',async()=>{
  await moderate('suspend');assert.equal((await status('seller')).state,'suspended');assert.equal((await status('seller')).marketplace_allowed,false);
  for(const [query,args]of mutations){
   if(query.startsWith('delete')){const table=query.match(/^delete from ([a-z_.]+)/)[1],before=await one(db,'select count(*)::int from '+table);try{const result=await as('seller',c=>c.query(query,args));assert.equal(result.rowCount,0,'RLS-filtered DELETE must remove no rows')}catch(e){const expected=local&&table==='storage.objects'?/Marketplace participation restricted|^Direct deletion from storage tables is not allowed[.] Use the Storage API instead[.]$/:/Marketplace participation restricted/;assert.match(e.message,expected)}assert.equal(await one(db,'select count(*)::int from '+table),before)}
   else await assert.rejects(as('seller',c=>c.query(query,args)),/Marketplace participation restricted/,query);
  }
  // An active buyer cannot open a new trade/request with a restricted seller, including retry paths.
  await assert.rejects(as('buyer',c=>c.query("select market_request_purchase($1,'CONTACT_SUPPORT',null)",[listing])),/Marketplace participation restricted/);
  await assert.rejects(as('buyer',c=>c.query('select market_start_chat($1)',[listing])),/Marketplace participation restricted/);
  await assert.rejects(as('buyer',c=>c.query('select phase1_market_order($1)',[unbridged])),/Marketplace participation restricted/);
  // The canonical existing order remains readable and manageable; its retry is a read, not new trading.
  assert.equal(await as('buyer',c=>one(c,'select phase1_market_order($1)',[request])),order);
  assert.equal(await as('seller',c=>one(c,'select triso_active_user()')),true);
  assert.equal(await as('seller',c=>one(c,'select count(*)::int from tc42_orders where id=$1',[order])),1);
  assert(await as('seller',c=>one(c,'select count(*)::int from market_messages where conversation_id=$1',[room])));
 });
 await check('existing order cancellation and support remain available while parties are suspended',async()=>{
  assert.equal(await as('buyer',c=>one(c,"select phase1_transition($1,'cancelled',null)",[order])),'cancelled');
  assert.equal(await one(db,'select status from market_purchase_requests where id=$1',[request]),'cancelled');
  // Support authorization does not use marketplace restrictions; identity/session remains active.
  const ticket=await as('seller',c=>one(c,"select support_create('Restriction appeal','Synthetic support appeal body',$1,null,false)",[crypto.randomUUID()]));assert(ticket);assert(await as('seller',c=>one(c,"select support_reply($1,'Synthetic appeal reply',$2)",[ticket,crypto.randomUUID()])));
  assert.equal(await as('seller',c=>one(c,'select support_is_staff()')),false);
  assert.equal(await as('support',c=>one(c,'select support_is_staff()')),true);
 });
 await check('restoration works in the same sessions and expired suspensions unblock without logout',async()=>{
  await moderate('restore');assert.equal((await status('seller')).state,'active');const messageCount=await one(db,'select count(*)::int from market_messages');assert.equal(await as('seller',c=>one(c,'select market_send_message_once($1,$2,$3)',[room,cachedBody,cachedKey])),cachedMessage);assert.equal(await one(db,'select count(*)::int from market_messages'),messageCount);assert(await as('seller',c=>one(c,"select market_send_message($1,'Restored without logout')",[room])));
  await moderate('suspend',1);await db.query("update market_chat_restrictions set until_at=statement_timestamp()-interval '1 second' where user_id=$1",[seller]);assert.equal((await status('seller')).marketplace_allowed,true);
  assert(await as('seller',c=>one(c,"select market_send_message($1,'Expired suspension without logout')",[room])));
 });
 await check('permanent bans persist, cannot be downgraded by suspend, and manual restore retains evidence',async()=>{
  const before=await one(db,'select count(*)::int from market_chat_actions');await moderate('ban');assert.equal((await status('seller')).state,'banned');assert.equal((await status('seller')).until_at,null);
  await assert.rejects(moderate('suspend',1),/Restore the marketplace ban/);
  await assert.rejects(as('seller',c=>c.query("select market_send_message($1,'A normal banned message')",[room])),/Marketplace participation restricted/);
  await moderate('restore');assert.equal((await status('seller')).state,'active');assert.equal(await one(db,'select count(*)::int from market_chat_actions'),before+2);
  assert.equal(await one(db,'select count(*)::int from market_chat_flags where id=$1',[flag]),1);
 });
 await check('restricted buyers cannot use cached request retries or create new canonical orders, but retain existing orders',async()=>{
  const buyerFlag=await one(db,"select id from market_chat_flags where subject_id=$1 order by id limit 1",[buyer]);
  await as('admin',c=>c.query("select market_chat_moderate($1,'suspend','Restricted buyer acceptance',24)",[buyerFlag]));
  await assert.rejects(as('buyer',c=>c.query("select market_request_purchase($1,'CONTACT_SUPPORT',null)",[second])),/Marketplace participation restricted/);
  await assert.rejects(as('buyer',c=>c.query('select phase1_market_order($1)',[unbridged])),/Marketplace participation restricted/);
  assert.equal(await as('buyer',c=>one(c,'select phase1_market_order($1)',[request])),order);
  await as('buyer',c=>c.query('select market_cancel_request($1)',[unbridged]));
  await as('admin',c=>c.query("select market_chat_moderate($1,'restore','Restore isolated buyer fixture')",[buyerFlag]));
 });
 await check('private helpers and moderation reject unauthorized, forged-admin and cross-account operations',async()=>{
  for(const who of ['buyer','seller','other','support'])await assert.rejects(moderate('suspend',24,who),/Admin only/);
  await assert.rejects(as('buyer',c=>c.query("select market_require_active(array[$1]::uuid[])",[seller])),/permission denied/);
  await assert.rejects(as('anon',c=>c.query('select market_account_status()')),/permission denied/);
  await assert.rejects(as('other',c=>c.query('select market_chat_status($1)',[room])),/Conversation unavailable/);
  await assert.rejects(as('other',c=>c.query('select * from market_chat_restrictions')),/permission denied/);
 });
 await check('suspension serializes against an already waiting send and concurrent participants do not deadlock',async()=>{
  let pending;await as('admin',async c=>{await c.query("select market_chat_moderate($1,'suspend','Concurrent corrected guard',1)",[flag]);pending=as('buyer',c=>one(c,"select market_send_message_once($1,'Pending peer message',$2)",[room,crypto.randomUUID()]));pending.catch(()=>{});await new Promise(r=>setTimeout(r,60))});await assert.rejects(pending,/Marketplace participation restricted/);await moderate('restore');
  const results=await Promise.all(['buyer','seller'].map(who=>as(who,c=>one(c,"select market_send_message_once($1,'Concurrent ordinary message',$2)",[room,crypto.randomUUID()]))));assert(results.every(Boolean));
 });
 if(local)await check('native JWT/REST suspension, empty void success, denial and same-token restoration',async()=>{
  const rpc=(name,body,who='seller')=>api('/rest/v1/rpc/'+name,{name:who,body});
  await db.query("NOTIFY pgrst, 'reload schema'");
  for(let n=0;;n++){try{assert.equal((await rpc('market_account_status',{})).enforced,true);break}catch(e){if(e.status!==404||n>=10)throw e;await new Promise(r=>setTimeout(r,100))}}
  const uploadPath=seller+'/'+own+'/'+crypto.randomUUID()+'.png',protectedPath=seller+'/'+own+'/'+crypto.randomUUID()+'.png',bytes=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl6neQAAAAASUVORK5CYII=','base64');
  const headers={apikey:local.ANON_KEY,Authorization:'Bearer '+identities.seller.token};
  const upload=(path=uploadPath)=>fetch(local.API_URL+'/storage/v1/object/market-gallery/'+path,{method:'POST',headers:{...headers,'Content-Type':'image/png'},body:bytes});
  if(process.env.TRISO_STORAGE_TESTS==='1'){const created=await upload(protectedPath);assert(created.ok,'active same-token upload precondition: HTTP '+created.status);await api('/rest/v1/market_listing_media',{name:'seller',body:{listing_id:own,seller_id:seller,object_path:protectedPath,sort_order:1}})}
  await rpc('market_chat_moderate',{p_flag:flag,p_action:'suspend',p_reason:'Native REST acceptance',p_hours:24},'admin');
  assert.equal((await rpc('market_account_status',{})).marketplace_allowed,false);
  await assert.rejects(rpc('market_send_message',{p_conversation:room,p_body:'Native denied message'}),/restricted/);
  await assert.rejects(api('/rest/v1/market_listing_media',{name:'seller',body:{listing_id:own,seller_id:seller,object_path:path,sort_order:0}}),/restricted/);
  if(process.env.TRISO_STORAGE_TESTS==='1'){
   const denied=await upload();assert(!denied.ok,'real binary upload must be denied');assert.match(JSON.stringify(await denied.json()),/restricted|row.level.security|Unauthorized/i);
   const removed=await fetch(local.API_URL+'/storage/v1/object/market-gallery',{method:'DELETE',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({prefixes:[protectedPath]})});
   if(removed.ok)assert.deepEqual(await removed.json(),[],'RLS-filtered API delete removes nothing');else assert.match(JSON.stringify(await removed.json()),/restricted|row.level.security|Unauthorized/i);
   assert.equal(await one(db,"select count(*)::int from storage.objects where bucket_id='market-gallery' and name=$1",[protectedPath]),1);
   const retained=await fetch(local.API_URL+'/storage/v1/object/authenticated/market-gallery/'+protectedPath,{headers});assert(retained.ok,'restricted users retain private historical image reads');assert.deepEqual(Buffer.from(await retained.arrayBuffer()),bytes);
  }
  await rpc('market_chat_moderate',{p_flag:flag,p_action:'restore',p_reason:'Native REST acceptance',p_hours:24},'admin');assert.equal((await rpc('market_account_status',{})).marketplace_allowed,true);
  assert(await rpc('market_send_message',{p_conversation:room,p_body:'Native restored message'}));
  if(process.env.TRISO_STORAGE_TESTS==='1'){const restored=await upload();assert(restored.ok,'same-token binary upload must resume after restore: HTTP '+restored.status)}
 });
}
