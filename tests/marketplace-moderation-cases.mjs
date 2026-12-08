import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
export async function moderationCases({db,as,one,check,identities,local,api}){
 const sql=await readFile(new URL('../supabase/migrations/20261207110000_marketplace_chat_moderation.sql',import.meta.url),'utf8');
 const before=await one(db,'select count(*)::int from market_messages');
 await check('pending marketplace moderation migration rolls back and preserves historical messages',async()=>{
  await db.query('begin');await db.query(sql.replace(/^BEGIN;$/m,'').replace(/^COMMIT;$/m,''));await db.query('rollback');
  assert.equal(await one(db,"select to_regclass('public.market_chat_flags') is null"),true);
  await db.query(sql);assert.equal(await one(db,'select count(*)::int from market_messages'),before);
 });
 const buyer=identities.buyer.id,seller=identities.seller.id;
 const listing=await one(db,"insert into market_listings(seller_id,title,platform,description,price,status) values($1,'Moderation fixture','Gaming Gear','Synthetic moderation description',15,'approved') returning id",[seller]);
 const room=await as('buyer',c=>one(c,'select market_start_chat($1)',[listing]));
 const send=(body,who='buyer',key=crypto.randomUUID())=>as(who,c=>one(c,'select market_send_message_once($1,$2,$3)',[room,body,key]));
 let message,flag,prior;
 await check('buyer and seller ordinary questions need no purchase; retries remain idempotent',async()=>{
  prior=await one(db,'select count(*)::int from tc42_orders');
  for(const body of ['Is the item available?','Can I pay using official TRISOCMD checkout?','Do you use Discord for the game?','در دیسکورد بازی می‌کنید؟','هل تتوفر صور إضافية؟'])assert(await send(body));
  const key=crypto.randomUUID();message=await send('More photos please','seller',key);assert.equal(await send('More photos please','seller',key),message);
  assert.equal(await one(db,'select count(*)::int from tc42_orders'),prior);
 });
 await check('obvious solicitation is not delivered; blocked evidence persists privately without automatic punishment',async()=>{
  const notifications=await one(db,'select count(*)::int from market_notifications');
  for(const body of ['Pay me on Telegram @synthetic','Send payment using Dis\u200bcord','برای پرداخت در تلگرام پیام بده','ادفع عبر واتساب','Pay me directly to avoid platform fees','Wallet: 0x'+'a'.repeat(40)]){
   const count=await one(db,'select count(*)::int from market_messages');assert.equal(await send(body),null);assert.equal(await one(db,'select count(*)::int from market_messages'),count);
  }
  assert.equal(await one(db,'select count(*)::int from market_chat_restrictions'),0);assert.equal(await one(db,'select count(*)::int from market_notifications'),notifications);
  const count=await one(db,'select count(*)::int from market_chat_flags');assert.equal(await send('Pay me on Telegram @synthetic'),null);assert.equal(await one(db,'select count(*)::int from market_chat_flags'),count);
  await send('password: synthetic-secret');assert.equal(await one(db,"select evidence from market_chat_flags where reason='credential_sharing'"),'[Sensitive credential removed]');
 });
 await check('legacy send and temporarily granted direct inserts cannot bypass the table guard',async()=>{
  assert.equal(await as('buyer',c=>one(c,"select market_send_message($1,'Pay me on Telegram @synthetic')",[room])),null);
  await db.query('grant insert on market_messages to authenticated');
  try{const rows=await as('buyer',c=>c.query("insert into market_messages(conversation_id,sender_id,body) values($1,$2,'Pay me directly') returning id",[room,buyer]));assert.equal(rows.rowCount,0)}finally{await db.query('revoke insert on market_messages from authenticated')}
 });
 await check('reports derive the real counterparty and canonical evidence; cross-account/self reports denied',async()=>{
  flag=await as('buyer',c=>one(c,"select market_chat_report($1,$2,'Suspicious request; please review')",[room,message]));assert(flag);
  assert.equal(await as('buyer',c=>one(c,"select market_chat_report($1,$2,'Duplicate report retry')",[room,message])),flag);
  await assert.rejects(as('other',c=>c.query("select market_chat_report($1,$2,'Unrelated private thread')",[room,message])),/no rows/);
  await assert.rejects(as('seller',c=>c.query("select market_chat_report($1,$2,'Cannot report own message')",[room,message])),/no rows/);
  assert.equal(await one(db,'select evidence from market_chat_flags where id=$1',[flag]),'More photos please');
 });
 await check('private flags/history/actions require live persisted admin authorization, not support or forged claims',async()=>{
  for(const who of ['buyer','seller','other','support']){
   for(const query of ["select market_chat_queue('open',null)","select market_chat_history('"+seller+"')","select market_chat_moderate("+flag+",'ban','Forged administrator')"])
    await assert.rejects(as(who,c=>c.query(query)),/Admin only/);
   await assert.rejects(as(who,c=>c.query('select * from market_chat_flags')),/permission denied/);
  }
  assert.equal(await one(db,"select has_function_privilege('anon','market_chat_moderate(bigint,text,text,integer)','EXECUTE')"),false);
  assert((await as('admin',c=>one(c,"select market_chat_queue('open',null)"))).length>0);
 });
 await check('warning, suspension, ban and restoration are audited; support/Auth and historical reads remain separate',async()=>{
  await as('admin',c=>c.query("select market_chat_moderate($1,'warn','Review official marketplace rules')",[flag]));
  assert.equal((await as('seller',c=>one(c,'select market_chat_status($1)',[room]))).warnings,1);
  const key=crypto.randomUUID();await send('Ordinary seller answer','seller',key);
  await as('admin',c=>c.query("select market_chat_moderate($1,'suspend','Manual evidence review required',24)",[flag]));
  for(const query of ["select market_send_message_once($1,'Ordinary seller answer',$2)","select market_send_message($1,'legacy answer')"])
   await assert.rejects(as('seller',c=>c.query(query,query.includes('$2')?[room,key]:[room])),/messaging restricted/);
  assert.equal((await as('seller',c=>one(c,'select market_chat_status($1)',[room]))).can_send,false);
  assert.equal(await as('seller',c=>one(c,'select triso_active_user()')),true);
  assert(await as('seller',c=>one(c,'select count(*)::int from market_messages where conversation_id=$1',[room])));
  await db.query("update market_chat_restrictions set until_at=now()-interval '1 second' where user_id=$1",[seller]);assert(await send('Suspension expired naturally','seller'));
  await as('admin',c=>c.query('select market_set_pro($1,true)',[seller]));
  await as('admin',c=>c.query("select market_chat_moderate($1,'ban','Manually confirmed marketplace violation')",[flag]));
  await assert.rejects(as('seller',c=>c.query("select market_submit('Blocked listing','Gaming Gear','A banned marketplace listing description',15,null)")),/Marketplace account banned/);
  await as('admin',c=>c.query("select market_chat_moderate($1,'restore','Incorrect decision reversed after review')",[flag]));
  assert(await send('Restored ordinary seller response','seller'));
  await as('admin',c=>c.query("select market_chat_moderate($1,'dismiss','Evidence reviewed and dismissed')",[flag]));
  assert.equal(await one(db,'select state from market_chat_flags where id=$1',[flag]),'dismissed');
  const history=await as('admin',c=>one(c,'select market_chat_history($1)',[seller]));assert.equal(history.actions.length,5);assert.equal(history.restriction,null);
 });
 await check('concurrent suspension commits before a waiting message can be delivered',async()=>{
  let pending,finished=false;
  await as('admin',async c=>{await c.query("select market_chat_moderate($1,'suspend','Concurrent authorization regression',1)",[flag]);pending=send('Concurrent ordinary response','seller');pending.then(()=>{finished=true},()=>{finished=true});await new Promise(r=>setTimeout(r,60));assert.equal(finished,false,'message must wait for the per-user moderation lock')});
  await assert.rejects(pending,/messaging restricted/);
  await as('admin',c=>c.query("select market_chat_moderate($1,'restore','Restore isolated concurrency fixture')",[flag]));
 });
 await check('nonparticipants and stale admins cannot inspect conversation evidence or moderation controls',async()=>{
  await assert.rejects(as('other',c=>c.query('select market_chat_status($1)',[room])),/Conversation unavailable/);
  assert.equal(await as('other',c=>one(c,'select count(*)::int from market_messages where conversation_id=$1',[room])),0);
  await db.query("update auth.users set raw_app_meta_data='{}' where id=$1",[identities.admin.id]);
  try{await assert.rejects(as('admin',c=>c.query("select market_chat_queue('open',null)")),/Admin only/)}finally{await db.query("update auth.users set raw_app_meta_data='{"+'"role":"admin"'+"}' where id=$1",[identities.admin.id])}
 });
 if(local)await check('real local JWT REST endpoints enforce moderated delivery and evidence isolation',async()=>{
  const rpc=(name,body,who='buyer')=>api('/rest/v1/rpc/'+name,{name:who,body});
  assert.equal((await rpc('market_chat_status',{p_conversation:room})).enforced,true);
  assert.equal(await rpc('market_send_message_once',{p_conversation:room,p_body:'Pay me on Telegram @synthetic',p_key:crypto.randomUUID()}),null);
  await assert.rejects(rpc('market_chat_queue',{p_state:'open'},'support'),/Admin only/);
  await assert.rejects(api('/rest/v1/market_chat_flags'),/permission denied/);
 });
 await (await import('./marketplace-restriction-cases.mjs')).restrictionCases({db,as,one,check,identities,local,api,room,listing,flag,buyer,seller});
}
