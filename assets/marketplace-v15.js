/* TRISOCMD Marketplace v15: listing browse, mandatory seller photos, moderated messaging */
(()=>{'use strict';
const API='https://cxtytbjvdlngahytfilr.supabase.co';
const KEY='sb_publishable_AqZWjpgyZ_h6-EKwOySyGQ_0LE8bcRm';
const $=id=>document.getElementById(id);
const S={sendBusy:false,chatBusy:false,actionVersion:0,session:null,admin:false,items:[],photos:new Map(),signed:new Map(),category:'all',sort:'new',query:'',minPrice:null,maxPrice:null,browseOffset:0,browseMore:false,browseBusy:false,browseSequence:0,browseLegacy:false,selected:null,threads:[],active:null,lastKey:'',timer:null,rt:null,inboxChannel:null,inboxTimer:null,inboxOwner:null,inboxBusy:null,inboxInitialized:false,inboxConnected:false,readMarks:new Map(),lang:'en',dailyCount:0,pro:false,threadQuery:'',unreadOnly:false,purchaseRows:[],txidClaims:[],purchaseBusy:false,purchaseFilter:'all'};
const i18n={en:{sellerProfile:'Seller profile',editListing:'Edit listing',minPrice:'Minimum price (USD)',maxPrice:'Maximum price (USD)',previous:'Previous',next:'Next',all:'All listings',fortnite:'Fortnite',roblox:'Roblox',steam:'Steam',gear:'Gaming gear',other:'Other',browse:'Explore listings',sell:'Sell an item',messages:'Messages',rules:'Marketplace rules',noresults:'No approved listings match your search.',details:'View details',contact:'Chat with seller',login:'Sign in',logout:'Sign out'},
fa:{sellerProfile:'پروفایل فروشنده',editListing:'ویرایش آگهی',minPrice:'حداقل قیمت (دلار)',maxPrice:'حداکثر قیمت (دلار)',previous:'قبلی',next:'بعدی',all:'تمام آگهی‌ها',fortnite:'فورتنایت',roblox:'روبلاکس',steam:'استیم',gear:'تجهیزات گیمینگ',other:'سایر',browse:'آگهی‌های مارکت‌پلیس',sell:'ثبت آگهی',messages:'پیام‌ها',rules:'قوانین بازار',noresults:'آگهی تأییدشده‌ای پیدا نشد.',details:'مشاهده جزئیات',contact:'چت با فروشنده',login:'ورود',logout:'خروج'},
ar:{sellerProfile:'ملف البائع',editListing:'تعديل الإعلان',minPrice:'السعر الأدنى (دولار)',maxPrice:'السعر الأقصى (دولار)',previous:'السابق',next:'التالي',all:'كل الإعلانات',fortnite:'فورتنايت',roblox:'روبلوكس',steam:'ستيم',gear:'معدات الألعاب',other:'أخرى',browse:'تصفح السوق',sell:'نشر إعلان',messages:'الرسائل',rules:'قواعد السوق',noresults:'لا توجد إعلانات مطابقة.',details:'عرض التفاصيل',contact:'مراسلة البائع',login:'تسجيل الدخول',logout:'تسجيل الخروج'}};
const tr=k=>i18n[S.lang]?.[k]||i18n.en[k]||k;
const make=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e};
const empty=e=>e.replaceChildren();
const money=x=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(x)||0);
const date=x=>x?new Date(x).toLocaleString(S.lang==='fa'?'fa-IR':S.lang==='ar'?'ar':'en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
const errorText=e=>e?.message||String(e||'Unknown error');
function note(msg){$('notice').textContent=String(msg||'');if(msg&&!document.querySelector('dialog[open]'))$('notice').scrollIntoView({block:'nearest'})}
function marketFeedback(id,message,kind='error'){
 const e=$(id);if(!e)return;
 e.textContent=String(message||'');
 e.dataset.state=message?kind:'';
 e.setAttribute('role',kind==='error'?'alert':'status');
 e.setAttribute('aria-live',kind==='error'?'assertive':'polite');
 if(message&&kind==='error')e.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function sellStatus(message,kind='error'){marketFeedback('sell-status',message,kind)}
function authStatus(message,kind='error'){marketFeedback('auth-note',message,kind)}
function retryStatus(message,kind='error'){marketFeedback('retry-note',message,kind)}
const utcDay=date=>new Date(date).toISOString().slice(0,10);
function quotaDisplay(){
 const today=S.dailyCount;
 const count=$('seller-quota-count'),identity=$('seller-identity');
 if(identity)identity.textContent=S.session?.user?.email?'Posting as '+S.session.user.email:'Sign in to post';
 if(count)count.textContent=S.pro?'Pro seller: unlimited daily listings':today+' of 3 free listings submitted today (UTC) · '+Math.max(0,3-today)+' remaining';
}
function dialog(id){const d=$(id);if(!d.open)d.showModal()}
function close(id){if($(id).open)$(id).close()}
function saveSession(session){if(session){window.TrisoAuth.write(session);syncMarketplaceSession();S.session=window.TrisoAuth.read()||session;}else{window.TrisoAuth.clear();syncMarketplaceSession();S.session=null}}
function headers(json=true){const h={'apikey':KEY,Authorization:'Bearer '+(S.session?.access_token||KEY)};if(json)h['Content-Type']='application/json';return h}
async function req(path,opts={}){const json=('json'in opts);const r=await fetch(API+path,{method:opts.method||'GET',headers:{...headers(json),...(opts.headers||{})},body:json?JSON.stringify(opts.json):opts.body,signal:opts.signal});const data=await r.json().catch(()=>null);if(!r.ok)throw Object.assign(Error(data?.message||data?.error_description||data?.msg||data?.error||'Request failed ('+r.status+')'),{code:data?.code,status:r.status});return data}
const rpc=(name,json={},signal)=>req('/rest/v1/rpc/'+name,{method:'POST',json,signal});
async function marketSafetyRPC(name,json={},signal){
 const current=window.TrisoAuth.read();if(!current?.user?.id||!current.access_token)throw Error('Sign in required');
 const data=await req('/rest/v1/rpc/'+name,{method:'POST',json,signal,headers:{Authorization:'Bearer '+current.access_token}});
 const fresh=window.TrisoAuth.read();if(current.user.id!==fresh?.user?.id||current.access_token!==fresh?.access_token)throw Error('Account changed');
 return data;
}
const chatSafety=window.TrisoMarketChatSafety.create({rpc:marketSafetyRPC,who:()=>window.TrisoAuth.read()?.user?.id,room:()=>String(S.active),sendButton:$('chat-send')});
async function allRows(path,size=100){const owner=S.session?.user?.id,rows=[];for(let offset=0;;offset+=size){const page=await req(path+'&limit='+size+'&offset='+offset);if(S.session?.user?.id!==owner)throw Error('Account changed');if(!Array.isArray(page))throw Error('Invalid page');rows.push(...page);if(page.length<size)return rows}}
async function compatibleRPC(name,args,legacy,oldArgs=args){try{return await rpc(name,args)}catch(e){if(e.code!=='PGRST202')throw e;return rpc(legacy,oldArgs)}}

async function refresh(){
 try{S.session=await window.TrisoAuth.refresh(token=>req('/auth/v1/token?grant_type=refresh_token',{method:'POST',json:{refresh_token:token}}))}
 catch(e){S.session=window.TrisoAuth.read();console.warn('Session refresh delayed; retry when online')}
}

async function adminCheck(){if(!S.session?.user)return false;try{return (await rpc('is_admin'))===true}catch{return false}}
function sessionUI(){
 const on=!!S.session?.user;
 if($('tc35-email-optin'))$('tc35-email-optin').disabled=!on;
 const adminLink=$('nav-admin');
 if(adminLink)adminLink.classList.toggle('hidden',!on||!S.admin);
 $('nav-login').textContent=on?(S.session.user.email||'Account').split('@')[0]:tr('login');
 $('seller-auth').classList.toggle('hidden',on);
 $('seller-panel').classList.toggle('hidden',!on);
 $('mine-wrap').classList.toggle('hidden',!on);
 $('logout').classList.toggle('hidden',!on);
 $('chat-guest').classList.toggle('hidden',on);
 quotaDisplay();
}
function translate(){document.documentElement.lang=S.lang;document.documentElement.dir=['fa','ar'].includes(S.lang)?'rtl':'ltr';window.TrisoLanguage.syncSelect($('language'));document.querySelectorAll('[data-t]').forEach(e=>{e.textContent=tr(e.dataset.t)});$('search').placeholder=S.lang==='fa'?'جست‌وجوی اکانت، تجهیزات و بازی...':S.lang==='ar'?'ابحث عن الحسابات والألعاب...':'Search accounts, games, gear...';sessionUI();renderItems()}
function categoryOf(p){const v=((p.platform||'')+' '+(p.title||'')).toLowerCase();if(/fortnite|فورتنایت/.test(v))return 'fortnite';if(/roblox|روبلاکس/.test(v))return 'roblox';if(/steam|استیم/.test(v))return 'steam';if(/gear|mouse|keyboard|headset|controller|monitor|کیبورد|هدست|موس|تجهیز/.test(v))return 'gear';return 'other'}
function filtered(){let rows=S.items.filter(p=>(S.minPrice===null||+p.price>=S.minPrice)&&(S.maxPrice===null||+p.price<=S.maxPrice)&&(S.category==='all'||categoryOf(p)===S.category)&&[p.platform,p.title,p.description].join(' ').toLowerCase().includes(S.query));if(S.sort==='low')rows.sort((a,b)=>+a.price-+b.price);else if(S.sort==='high')rows.sort((a,b)=>+b.price-+a.price);else rows.sort((a,b)=>Number(b.is_pro)-Number(a.is_pro)||new Date(b.submitted_at)-new Date(a.submitted_at));return rows}
async function signed(path){if(!path)return null;const cached=S.signed.get(path);if(cached&&cached.until>Date.now())return cached.url;try{const safe=path.split('/').map(encodeURIComponent).join('/');const d=await req('/storage/v1/object/sign/market-gallery/'+safe,{method:'POST',json:{expiresIn:3600}});const u=d.signedURL||d.signedUrl;if(!u)return null;const url=u.startsWith('http')?u:API+'/storage/v1'+(u.startsWith('/')?u:'/'+u);S.signed.set(path,{url,until:Date.now()+2400000});return url}catch{return null}}
function art(p){const wrap=make('div',null,'item-cover');wrap.append(make('span',categoryOf(p).toUpperCase(),'placeholder'));wrap.append(make('span',p.is_pro?'PRO SELLER':'APPROVED','flag'));const photos=S.photos.get(String(p.id))||[];if(photos.length)signed(photos[0].object_path).then(url=>{if(url&&wrap.isConnected){const img=make('img');img.src=url;img.alt=p.title;img.loading='lazy';img.onerror=()=>img.remove();wrap.prepend(img)}});return wrap}
function card(p){const c=make('article',null,'item-card');const main=make('div',null,'item-main'),foot=make('div',null,'item-foot');const b=make('button',tr('details'),'btn small primary');b.type='button';b.onclick=()=>details(p);foot.append(make('span',money(p.price),'item-price'),b);main.append(make('div',p.platform,'item-category'),make('h3',p.title,'item-title'),make('p',p.description,'item-desc'),foot);c.append(art(p),main);return c}
function renderItems(){const root=$('cards');empty(root);const rows=filtered();$('count').textContent=rows.length?(S.browseOffset+1)+'–'+(S.browseOffset+rows.length)+' listings':'0 listings';browseControls();if(!rows.length)root.append(make('div',tr('noresults'),'empty'));else rows.forEach(p=>root.append(card(p)));document.querySelectorAll('[data-cat]').forEach(b=>b.classList.toggle('active',b.dataset.cat===S.category))}
async function readPhotos(ids){
 const valid=[...new Set(ids.map(Number).filter(Number.isSafeInteger))];
 for(let offset=0;offset<valid.length;offset+=75){
  const batch=valid.slice(offset,offset+75);
  try{const data=await req('/rest/v1/market_listing_media?select=id,listing_id,object_path,sort_order&listing_id=in.('+batch.join(',')+')&order=sort_order.asc&limit=500');for(const id of batch)S.photos.set(String(id),data.filter(m=>+m.listing_id===id))}
  catch(e){console.warn('Gallery unavailable',errorText(e))}
 }
}
function browseControls(){
 $('browse-prev').disabled=S.browseBusy||S.browseOffset===0||S.browseLegacy;
 $('browse-next').disabled=S.browseBusy||!S.browseMore||S.browseLegacy;
 $('cards').setAttribute('aria-busy',String(S.browseBusy));
}
async function browse(offset=0){
 const sequence=++S.browseSequence;
 S.browseBusy=true;browseControls();
 $('browse-status').textContent='Loading listings…';
 empty($('cards'));
 try{
  const filters={p_offset:offset,p_query:S.query,p_category:S.category,p_sort:S.sort,p_min_price:S.minPrice,p_max_price:S.maxPrice};
  let data;
  try{data=await rpc('market_browse_page',filters)}catch(e){
   // Only missing-function errors permit compatibility fallback, never network,
   // authorization or validation failures. Do not silently advertise full search.
   if(e.code!=='PGRST202'&&e.code!=='42883')throw e;
   data={items:await rpc('market_browse')||[],has_more:false,legacy:true};
  }
  if(sequence!==S.browseSequence)return;
  await readPhotos(data.items.map(p=>p.id));
  if(sequence!==S.browseSequence)return;
  S.items=data.items;S.browseOffset=offset;S.browseMore=data.has_more===true;S.browseLegacy=!!data.legacy;
  $('browse-status').textContent=S.browseLegacy?'Limited results: expanded browsing is temporarily unavailable; search covers only the first 100 listings.':'';
  renderItems();
 }catch(e){
  if(sequence!==S.browseSequence)return;
  S.items=[];S.browseMore=false;renderItems();
  empty($('cards'));const retry=make('button','Retry','btn');retry.type='button';retry.onclick=()=>browse(offset);
  $('cards').append(make('div','Listings unavailable: '+errorText(e),'empty'),retry);
  $('browse-status').textContent='Listings unavailable. Retry to load results.';
 }finally{if(sequence===S.browseSequence){S.browseBusy=false;browseControls()}}
}
let browseTimer;
function scheduleBrowse(delay=0){
 clearTimeout(browseTimer);++S.browseSequence;S.items=[];S.browseBusy=true;browseControls();empty($('cards'));$('count').textContent='…';
 const min=$('price-min'),max=$('price-max');
 max.setCustomValidity('');
 if(min.value!==''&&max.value!==''&&+min.value>+max.value)max.setCustomValidity('Maximum price must be at least the minimum price.');
 if(!min.checkValidity()||!max.checkValidity()){
  S.browseBusy=false;S.browseMore=false;S.browseOffset=0;browseControls();
  $('count').textContent='0 listings';$('browse-status').textContent='Enter a valid price range.';return;
 }
 S.minPrice=min.value===''?null:Number(min.value);S.maxPrice=max.value===''?null:Number(max.value);
 $('browse-status').textContent='Loading listings…';browseTimer=setTimeout(()=>browse(),delay);
}
const tc27OpenStatuses=['requested','awaiting_payment_setup','disputed','payment_reported','payment_verified','delivery_reported'];
function tc27ActiveRequest(listingId){
 return S.purchaseRows.find(r=>String(r.listing_id)===String(listingId)&&r.buyer_id===S.session?.user?.id&&tc27OpenStatuses.includes(r.status));
}
function tc27PurchaseFeedback(message='',kind='info'){
 const node=$('purchase-status');node.textContent=message;node.dataset.state=message?kind:'';
 node.setAttribute('role',kind==='error'?'alert':'status');
 node.setAttribute('aria-live',kind==='error'?'assertive':'polite');
}
const detailT=(text,values)=>window.TrisoMarketDetails.t(text,values);
let tc33DetailSeq=0;
function tc27UpdatePurchaseButton(){
 const p=S.selected,own=!!S.session?.user?.id&&p?.seller_id===S.session.user.id,existing=p&&tc27ActiveRequest(p.id),unavailable=p?._unavailable===true;
 $('request-purchase').disabled=!p||!$('accept').checked||S.purchaseBusy||own||unavailable;
 $('request-purchase').textContent=detailT(existing?'Open existing checkout':'Continue to checkout');
 $('chat-seller').disabled=S.chatBusy||!p||own||unavailable;
 $('chat-seller').textContent=detailT(S.chatBusy?'Opening conversation…':'Chat with seller');
 $('detail-buy-shortcut').disabled=!p||own||unavailable;
 $('detail-availability').textContent=detailT(unavailable?'Unavailable':'Available');
 $('tc33-request-hint').textContent=detailT(own?'You cannot message or buy from yourself.':unavailable?'Listing is no longer available.':existing?'Your existing request keeps its original saved amount. Review it on the next step.':!$('accept').checked?'Accept the marketplace rules to continue.':'Review your unpaid order on the next step. Payment providers are unavailable on staging.');
}
function details(p){
 const sequence=++tc33DetailSeq;S.selected={...p};tc27PurchaseFeedback('');
 $('detail-title').textContent=p.title;$('detail-platform').textContent=p.platform||tr(categoryOf(p));$('detail-desc').textContent=p.description||'';$('detail-price').textContent=money(p.price);$('detail-date').textContent=detailT('Posted {date}',{date:date(p.submitted_at)});$('accept').checked=false;
 const seller=$('detail-seller-name');seller.dataset.detailCopy='Seller profile';seller.textContent=detailT('Seller profile');
 window.TrisoMarketDetails.show(p,S.photos.get(String(p.id))||[],signed);tc27UpdatePurchaseButton();dialog('detail-dialog');
 $('detail-dialog').querySelector('.dialog-content').scrollTop=0;
 rpc('market_seller_profile',{p_listing:p.id}).then(profile=>{if(sequence!==tc33DetailSeq)return;if(profile?.display_name){delete seller.dataset.detailCopy;seller.textContent=profile.display_name}}).catch(()=>{});
}
const intentKey='triso_market_listing_intent';
function intended(){try{const x=JSON.parse(sessionStorage.getItem(intentKey)||'null');return x&&Number.isSafeInteger(x.listing)&&x.listing>0&&['chat','checkout'].includes(x.action)&&Number.isFinite(x.at)&&Date.now()>=x.at&&Date.now()-x.at<900000?x:null}catch{return null}}
function clearIntent(){try{sessionStorage.removeItem(intentKey)}catch{}}
function signInFor(action){if(!S.selected)return;try{sessionStorage.setItem(intentKey,JSON.stringify({listing:Number(S.selected.id),action,preview:location.pathname.includes('/preview/'),at:Date.now()}))}catch{}close('detail-dialog');dialog('auth-dialog');authStatus(detailT('Sign in to continue with this listing.'),'info')}
async function freshListing(id){const data=await rpc('market_browse_page',{p_listing:Number(id)});const listing=data?.items?.find(row=>Number(row.id)===Number(id));if(!listing)throw Error('Listing is no longer available.');return listing}
function sameActor(owner,version){if(S.session?.user?.id!==owner||window.TrisoAuth.read()?.user?.id!==owner||version!==S.actionVersion)throw Error('Account changed. Please sign in again.')}
async function contact(){
 const p=S.selected;if(!p||S.chatBusy)return;if(!S.session?.user){signInFor('chat');return}if(p.seller_id===S.session.user.id){tc27PurchaseFeedback(detailT('You cannot message or buy from yourself.'),'error');return}
 const owner=S.session.user.id,version=S.actionVersion;S.chatBusy=true;tc27UpdatePurchaseButton();
 try{await refreshIfNeeded();sameActor(owner,version);const id=await rpc('market_start_chat',{p_listing:Number(p.id)});sameActor(owner,version);if(!Number.isSafeInteger(Number(id))||Number(id)<1)throw Error();close('detail-dialog');await showChats(id);sameActor(owner,version)}
 catch(e){if(version===S.actionVersion){if(e.status===401)signInFor('chat');else tc27PurchaseFeedback(detailT(e.message==='Account changed. Please sign in again.'?e.message:'Unable to continue. Please retry.'),'error')}}
 finally{if(version===S.actionVersion){S.chatBusy=false;tc27UpdatePurchaseButton()}}
}
async function resumeIntent(intent=intended()){if(!intent||!S.session?.user)return;clearIntent();try{const p=await freshListing(intent.listing);await readPhotos([p.id]);details(p);if(intent.action==='chat')await contact();else tc27PurchaseFeedback(detailT('Signed in. Review the listing and accept the rules to continue.'),'info')}catch{note(detailT('Listing is no longer available.'))}}
async function refreshIfNeeded(){const session=window.TrisoAuth.read();if(session?.refresh_token&&(!session.expires_at||session.expires_at*1000<Date.now()+120000))await refresh()}
window.tc42AccessToken=async()=>{await refreshIfNeeded();return window.TrisoAuth.read()?.access_token||null};
async function login(signup){const email=$('auth-email').value.trim(),password=$('auth-password').value;if(!email||password.length<8){authStatus('Enter email and a password of at least 8 characters.');return}const btn=$('auth-signin');btn.disabled=true;try{const data=await req('/auth/v1/'+(signup?'signup':'token?grant_type=password'),{method:'POST',json:{email,password}});if(!data.access_token){authStatus('Account created. Confirm your email to sign in.','success');return}saveSession(data);S.admin=await adminCheck();const intent=intended();clearIntent();close('auth-dialog');sessionUI();authStatus('');startInbox();await Promise.allSettled([mine(),threads(),purchases()]);note('Signed in');await resumeIntent(intent)}catch(e){authStatus(errorText(e))}finally{btn.disabled=false}}
function logout(){const token=S.session?.access_token;if(token)fetch(API+'/auth/v1/logout',{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+token}}).catch(()=>{});stopPolling();stopInbox();close('edit-dialog');close('profile-edit-dialog');$('profile-form').reset();S.editId=null;saveSession(null);S.admin=false;S.active=null;S.threads=[];S.purchaseRows=[];S.purchaseBusy=false;S.dailyCount=0;S.pro=false;close('chat-dialog');$('purchase-requests-wrap').classList.add('hidden');empty($('purchase-requests'));sessionUI();note('Signed out')}
const mime={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
function checkFiles(files){if(!files.length)throw Error('At least one photo is required.');if(files.length>4)throw Error('Maximum four photos per listing.');for(const f of files)if(!mime[f.type]||f.size>5*1024*1024||f.size===0)throw Error('Use JPG, PNG or WebP photos under 5 MB each.')}
async function validatePhoto(file){const b=new Uint8Array(await file.slice(0,12).arrayBuffer());const valid=file.type==='image/png'?b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71:file.type==='image/jpeg'?b[0]===255&&b[1]===216&&b[2]===255:file.type==='image/webp'?String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP':false;if(!valid)throw Error('The file contents do not match its image type.')}
async function uploadPhoto(id,file,pos){await validatePhoto(file);const owner=S.session.user.id;const path=owner+'/'+id+'/'+crypto.randomUUID()+'.'+mime[file.type];const response=await fetch(API+'/storage/v1/object/market-gallery/'+path,{method:'POST',headers:{...headers(false),'Content-Type':file.type,'x-upsert':'false'},body:file});if(!response.ok){const data=await response.json().catch(()=>({}));throw Error(data.message||data.error||'Photo upload failed');}if(S.session?.user?.id!==owner)throw Error('Account changed during upload');await req('/rest/v1/market_listing_media',{method:'POST',json:{listing_id:id,seller_id:S.session.user.id,object_path:path,alt_text:'Seller item photo',sort_order:pos},headers:{Prefer:'return=minimal'}})}
async function submit(e){
 e.preventDefault();
 sellStatus('');
 const files=Array.from($('photos').files||[]);
 try{checkFiles(files)}catch(err){sellStatus(err.message);return}
 if(!S.session?.user){sellStatus('Please sign in to post an item.');return}
 const b=$('post');
 b.disabled=true;
 let id=null;
 try{
  for(const file of files)await validatePhoto(file);
  // The backend is authoritative: free sellers may submit 3 listings per UTC day.
  // Never trust a cached client-side count to reject submissions; the server enforces 3/day.
  const payload={p_title:$('title').value.trim(),p_platform:$('platform').value,p_description:$('description').value.trim(),p_price:Number($('price').value),p_image_url:null};
  if(payload.p_title.length<5||payload.p_description.length<20||!payload.p_platform||!Number.isFinite(payload.p_price)||payload.p_price<1)
    throw Error('Enter an item title, game/category, description (at least 20 characters), valid price and 1–4 photos.');
  sellStatus('Saving listing and uploading '+files.length+' photo(s)…','info');
  id=await rpc('market_submit',payload);
  for(let i=0;i<files.length;i++){
    $('upload-status').textContent='Uploading photo '+(i+1)+' of '+files.length;
    await uploadPhoto(id,files[i],i);
  }
  $('listing-form').reset();
  empty($('photo-preview'));
  $('upload-status').textContent='';
  sellStatus('');
  close('sell-dialog');
  note('Listing #'+id+' submitted with photos. It will appear in the admin approval queue, not publicly, until reviewed.');
  await mine();
  $('mine-wrap').scrollIntoView({block:'start',behavior:'smooth'});
 }catch(e){
  const msg=errorText(e);
  const info=id?
   'Your listing #'+id+' is saved as pending, but the photo upload did not finish. It will NOT be approved without a photo. Use My listings → Upload required photos (or Add more photos) to complete it. This submission counts toward today’s limit. Details: '+msg:
   msg;
  sellStatus(info);
  if(id)await mine();
 }finally{b.disabled=false}
}
function previewFiles(){const root=$('photo-preview');empty(root);const files=Array.from($('photos').files||[]);try{checkFiles(files);marketFeedback('upload-status',files.length+' valid image(s) selected','success')}catch(e){marketFeedback('upload-status',e.message,'error');return}for(const file of files){const url=URL.createObjectURL(file);const img=make('img');img.src=url;img.alt=file.name;img.onload=()=>URL.revokeObjectURL(url);root.append(img)}}
async function mine(){
 if(!S.session?.user)return;
 const root=$('mine');
 try{
  const userId=S.session.user.id;
  const [rows,profiles]=await Promise.all([
    allRows('/rest/v1/market_listings?select=id,title,platform,description,status,price,decline_reason,submitted_at&seller_id=eq.'+encodeURIComponent(userId)+'&order=submitted_at.desc,id.desc'),
    req('/rest/v1/seller_profiles?select=is_pro,pro_until&user_id=eq.'+encodeURIComponent(userId)+'&limit=1').catch(()=>[])
  ]);
  if(!S.session?.user||S.session.user.id!==userId)return;
  const today=utcDay(new Date());
  S.dailyCount=rows.filter(p=>p.submitted_at&&utcDay(p.submitted_at)===today).length;
  S.pro=!!profiles?.[0]?.is_pro&&(!profiles[0].pro_until||new Date(profiles[0].pro_until)>new Date());
  quotaDisplay();
  await readPhotos(rows.map(x=>x.id));
  if(S.session?.user?.id!==userId)return;
  empty(root);
  if(!rows.length)root.append(make('p','No submissions yet. You can post up to 3 listings per UTC day.','fine'));
  for(const p of rows){
    const row=make('div',null,'submission'),count=(S.photos.get(String(p.id))||[]).length;
    row.append(make('strong',p.title),make('span',p.status,'status-chip '+p.status),make('span',count+' photos','fine'));
    if(p.status==='pending'&&count<4){
      const btn=make('button',count?'Add more photos':'Upload required photos','btn small secondary');
      btn.onclick=()=>{S.retryId=p.id;$('retry-input').value='';retryStatus('');dialog('retry-dialog')};
      row.append(btn);
    }
    if(['pending','declined','approved'].includes(p.status)){
      const edit=make('button',tr('editListing'),'btn small secondary');edit.type='button';edit.dataset.t='editListing';edit.onclick=()=>editListing(p);row.append(edit);
    }
    if(!['removed','sold'].includes(p.status)){
      const remove=make('button','Remove listing','btn small warn');
      remove.type='button';remove.onclick=()=>removeMyListing(p);row.append(remove);
    }
    if(p.status==='pending')for(const photo of S.photos.get(String(p.id))||[]){const remove=make('button','Remove photo '+(photo.sort_order+1),'btn small');remove.onclick=async()=>{if(!confirm('Remove this pending photo?'))return;try{await req('/rest/v1/market_listing_media?id=eq.'+encodeURIComponent(photo.id),{method:'DELETE'});await req('/storage/v1/object/market-gallery',{method:'DELETE',json:{prefixes:[photo.object_path]}});await mine()}catch(e){note(errorText(e))}};row.append(remove)}
    if(p.decline_reason)row.append(make('span',p.decline_reason,'fine'));
    root.append(row);
  }
 }catch(e){root.textContent='My listings unavailable: '+errorText(e)}
}
async function removeMyListing(p){
 if(!S.session?.user)return;
 if(!confirm('Remove listing #'+p.id+'? It will disappear from public search, but existing messages and purchase requests will be retained.'))return;
 try{
  await rpc('market_remove_listing',{p_listing:Number(p.id)});
  note('Listing #'+p.id+' removed from the marketplace.');
  await Promise.allSettled([mine(),browse(),purchases()]);
 }catch(e){note('Could not remove this listing: '+errorText(e));}
}
function editListing(p){S.editId=p.id;$('edit-title').value=p.title;$('edit-platform').value=p.platform;$('edit-description').value=p.description;$('edit-price').value=p.price;$('edit-status').textContent='';dialog('edit-dialog')}
$('edit-form').onsubmit=async e=>{e.preventDefault();const button=$('edit-save');button.disabled=true;try{await rpc('market_edit_listing',{p_listing:S.editId,p_title:$('edit-title').value,p_platform:$('edit-platform').value,p_description:$('edit-description').value,p_price:Number($('edit-price').value)});close('edit-dialog');note('Changes saved for administrator review.');await Promise.all([mine(),browse()])}catch(e){$('edit-status').textContent=errorText(e)}finally{button.disabled=false}};
$('seller-profile-edit').onclick=async()=>{if(!S.session?.user){dialog('auth-dialog');return}const owner=S.session.user.id;try{const rows=await req('/rest/v1/market_seller_public_profiles?select=display_name,bio,is_public&user_id=eq.'+S.session.user.id);if(S.session?.user?.id!==owner)return;const p=rows[0]||{};$('profile-name').value=p.display_name||'';$('profile-bio').value=p.bio||'';$('profile-public').checked=!!p.is_public;$('profile-status').textContent='';dialog('profile-edit-dialog')}catch(e){note(errorText(e))}};
$('profile-form').onsubmit=async e=>{e.preventDefault();const owner=S.session?.user?.id;if(!owner)return;const button=$('profile-save');button.disabled=true;try{await req('/rest/v1/market_seller_public_profiles',{method:'POST',json:{user_id:owner,display_name:$('profile-name').value.trim(),bio:$('profile-bio').value.trim(),is_public:$('profile-public').checked,updated_at:new Date().toISOString()},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});close('profile-edit-dialog');note('Seller profile saved.')}catch(e){$('profile-status').textContent=errorText(e)}finally{button.disabled=false}};
$('view-seller-profile').onclick=async()=>{try{const p=await rpc('market_seller_profile',{p_listing:S.selected.id});$('public-seller-name').textContent=p?.display_name||'Seller profile is private';$('public-seller-bio').textContent=p?.bio||'';$('public-seller-pro').textContent=p?.is_pro?'Pro seller':'';dialog('profile-dialog')}catch(e){note(errorText(e))}};
function tc35TxidOptions(){
 const select=$('tc35-txid-request');if(!select)return;
 const remembered=select.value;
 select.replaceChildren();
 const emptyChoice=make('option','Choose a crypto request');emptyChoice.value='';select.append(emptyChoice);
 const owner=S.session?.user?.id;
 for(const req of S.purchaseRows.filter(r=>r.buyer_id===owner&&['LTC','BTC'].includes(r.payment_method)
    &&['requested','awaiting_payment_setup','disputed'].includes(r.status)
    &&!S.txidClaims.some(c=>c.request_id===r.id))){
  const option=make('option','#'+String(req.id).slice(0,8)+' · '+req.listing_title+' · '+req.payment_method);
  option.value=req.id;select.append(option);
 }
 if([...select.options].some(o=>o.value===remembered))select.value=remembered;
}
async function tc35SubmitTxid(e){
 e.preventDefault();
 if(!S.session?.user){$('tc35-txid-feedback').textContent='Sign in to submit a reference.';return;}
 const button=$('tc35-txid-send'),reference=$('tc35-txid-value').value.trim().toLowerCase(),id=$('tc35-txid-request').value;
 const out=$('tc35-txid-feedback');
 if(!id||!/^[0-9a-f]{64}$/.test(reference)){out.textContent='Choose a crypto request and enter a 64-character hexadecimal TXID.';return}
 if(!confirm('Submit this transaction reference for manual review? It will not confirm funds, complete an order or mark an item Sold.'))return;
 button.disabled=true;out.textContent='Submitting transaction reference…';
 try{
  await rpc('market_submit_txid',{p_request:id,p_txid:reference});
  await purchases();
  out.textContent='Reference received for manual review. No payment was verified, no item was sold.';
  $('tc35-txid-value').value='';
 }catch(error){out.textContent='Reference not accepted: '+errorText(error)}
 finally{button.disabled=false}
}
function tc35SetOptinMessage(value){const p=$('tc35-optin-feedback');if(p)p.textContent=value}
async function tc35LoadPreference(){
 if(!S.session?.user)return;
 try{
  const current=await window.TrisoNotifications?.readEmailOptin?.();
  if(typeof current==='boolean'&&$('tc35-email-optin'))$('tc35-email-optin').checked=current;
 }catch{}
}
function tc27RenderPurchases(){
 const root=$('purchase-requests'),owner=S.session?.user?.id,filter=S.purchaseFilter;
 if(!owner)return;
 const visible=S.purchaseRows.filter(r=>filter==='all'||(filter==='buyer'&&r.buyer_id===owner)||(filter==='seller'&&r.seller_id===owner)
   ||(filter==='open'&&tc27OpenStatuses.includes(r.status))||(filter==='cancelled'&&r.status==='cancelled'));
 empty(root);
 $('tc27-my-count').textContent=visible.length+' of '+S.purchaseRows.length+' requests';
 if(!visible.length){root.append(make('p',S.purchaseRows.length?'No requests match this filter.':'No purchase requests yet.','fine'));return}
 for(const p of visible){
  const card=make('article',null,'request-row tc27-request-card');
  const canonical=S.canonicalRequests?.get(String(p.id));
  const role=p.buyer_id===owner?'Buyer':'Seller',state=String(canonical?.status||p.status||'requested');
  card.append(make('strong',role+' · '+p.listing_title+' · '+money(p.price_usd)));
  card.append(make('span',state.replaceAll('_',' '),'tc27-request-tag '+state));
  card.append(make('span','Request #'+p.id+' · Listing #'+p.listing_id+' · Preferred: '+p.payment_method+' · '+date(p.created_at),'tc27-request-meta'));
  if(p.admin_note)card.append(make('p','Administrator note: '+p.admin_note,'fine'));
  const claim=S.txidClaims.find(c=>String(c.request_id)===String(p.id));
  if(claim)card.append(make('div','TXID submitted ('+claim.network+') · Unverified. Listing is NOT sold.','tc27-request-warning'));
  card.append(make('div',canonical?'The canonical order center shows the authoritative payment and fulfillment state.':'Review only — no payment, delivery confirmation or escrow is active.','tc27-request-warning'));
  if(p.buyer_id===owner && ['requested','awaiting_payment_setup'].includes(p.status)){
   const orderButton=make('button',({en:'Open order center',fa:'مرکز سفارش‌ها',ar:'مركز الطلبات'})[S.lang]);
   const cancel=make('button','Cancel review request','btn small');cancel.onclick=async()=>{cancel.disabled=true;try{await rpc('market_cancel_request',{p_request:p.id});await purchases()}catch(e){note(errorText(e))}finally{cancel.disabled=false}};if(!canonical)card.append(cancel);
   orderButton.type='button';orderButton.onclick=async()=>{orderButton.disabled=true;try{if(!window.TrisoOrders)throw Error('Order center unavailable');await window.TrisoOrders.market(p.id)}catch(e){note(errorText(e))}finally{orderButton.disabled=false}};card.append(orderButton);
  }
  root.append(card);
 }
}
async function purchases(){
 if(!S.session?.user){S.purchaseRows=[];$('purchase-requests-wrap').classList.add('hidden');return}
 const owner=S.session.user.id;
 $('purchase-requests-wrap').classList.remove('hidden');
 try{
  const rows=await allRows('/rest/v1/market_purchase_requests?select=id,listing_id,listing_title,price_usd,payment_method,status,buyer_id,seller_id,created_at,admin_note&order=created_at.desc,id.desc');
  if(S.session?.user?.id!==owner)return;
  if(!Array.isArray(rows))throw Error('Unexpected request list from server');
  S.purchaseRows=rows;
  let canonical=[];try{canonical=await allRows('/rest/v1/tc42_orders?select=id,market_request_id,status&market_request_id=not.is.null&order=created_at.desc,id.desc')}catch{}
  if(S.session?.user?.id!==owner)return;S.canonicalRequests=new Map(canonical.filter(o=>o.market_request_id).map(o=>[String(o.market_request_id),o]));
  try{
   S.txidClaims=await allRows('/rest/v1/market_txid_claims?select=id,request_id,network,status,created_at&order=created_at.desc,id.desc');
  }catch{S.txidClaims=[]}
  if(S.session?.user?.id!==owner)return;
  tc27RenderPurchases();tc35TxidOptions();
  if(S.selected)tc27UpdatePurchaseButton();
 }catch(e){$('purchase-requests').textContent='Purchase requests unavailable: '+errorText(e)}
}
async function requestPurchase(){
 const p=S.selected;if(!p||S.purchaseBusy||!$('accept').checked)return;
 if(!S.session?.user){signInFor('checkout');return}if(p.seller_id===S.session.user.id){tc27PurchaseFeedback(detailT('You cannot message or buy from yourself.'),'error');return}
 const owner=S.session.user.id,version=S.actionVersion;S.purchaseBusy=true;tc27UpdatePurchaseButton();tc27PurchaseFeedback(detailT('Checking listing availability…'),'info');
 try{
  await refreshIfNeeded();sameActor(owner,version);const fresh=await freshListing(p.id);sameActor(owner,version);
  if(fresh.seller_id!==p.seller_id||Number(fresh.price)!==Number(p.price)){details(fresh);tc27PurchaseFeedback(detailT('The price changed. Review the updated price and accept the rules again.'),'error');return}
  let id=tc27ActiveRequest(p.id)?.id;
  if(!id)id=await rpc('market_request_purchase',{p_listing:Number(p.id),p_method:'CONTACT_SUPPORT',p_note:null});sameActor(owner,version);
  tc27PurchaseFeedback(detailT('Opening your unpaid order…'),'info');if(!window.TrisoOrders)throw Error();
  const order=await window.TrisoOrders.market(id);sameActor(owner,version);if(!/^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(order||''))throw Error();
  const url=new URL(location.pathname.includes('/preview/')?'../marketplace-checkout.html':'marketplace-checkout.html',location.href);url.searchParams.set('order',order);url.searchParams.set('listing',String(p.id));if(location.pathname.includes('/preview/'))url.searchParams.set('return','preview');location.assign(url.href);
 }catch(e){if(version===S.actionVersion){if(e.message==='Listing is no longer available.')S.selected._unavailable=true;tc27PurchaseFeedback(detailT(['Listing is no longer available.','Account changed. Please sign in again.'].includes(e.message)?e.message:'Unable to continue. Please retry.'),'error')}}
 finally{if(version===S.actionVersion){S.purchaseBusy=false;tc27UpdatePurchaseButton()}}
}
async function retry(){
 const files=Array.from($('retry-input').files||[]);
 const button=$('retry-save');
 try{
  checkFiles(files);
  const used=new Set((S.photos.get(String(S.retryId))||[]).map(p=>p.sort_order));
  const slots=[0,1,2,3].filter(i=>!used.has(i)),n=used.size;
  if(n+files.length>4)throw Error('Maximum four photos total.');
  button.disabled=true;
  retryStatus('Uploading '+files.length+' photo(s)…','info');
  for(let i=0;i<files.length;i++)await uploadPhoto(S.retryId,files[i],slots[i]);
  close('retry-dialog');
  retryStatus('');
  note('Photos saved. Your listing remains pending until an administrator approves it.');
 }catch(e){
  retryStatus('Upload not completed: '+errorText(e),'error');
 }finally{
  button.disabled=false;
  // Refresh media counts even after partial failures so retry never shows stale counts.
  if(S.session?.user)await mine().catch(()=>{});
 }
}

function chatFeedback(message,problem=false){
 const line=$('chat-state');
 line.textContent=String(message||'');
 line.classList.toggle('chat-error',!!problem);
 line.setAttribute('role',problem?'alert':'status');
 line.setAttribute('aria-live',problem?'assertive':'polite');
}
function chatConnection(message,connected=false){
 const el=$('chat-connection');
 if(!el)return;
 el.textContent=String(message||'');
 el.classList.toggle('connection-fallback',!connected);
 S.inboxConnected=!!connected;
}
const tc26DocumentTitle=document.title;
function updateUnreadBadges(total){
 const number=Math.max(0,Number(total)||0),label=number>99?'99+':String(number);
 document.title=number?'('+label+') '+tc26DocumentTitle:tc26DocumentTitle;
 for(const id of ['nav-unread','hero-unread']){
   const el=$(id);
   if(!el)continue;
   el.textContent=label;
   el.classList.toggle('hidden',!number);
 }
 const button=$('nav-messages');
 if(button)button.setAttribute('aria-label',number?number+' unread marketplace messages':'Marketplace conversations');
}
function clearChatView(){
 $('chat-topic').textContent='Select a conversation';
 $('chat-sub').textContent='Your conversations stay private between the buyer, seller and authorized moderators.';
 $('chat-form').classList.add('hidden');$('chat-buy-item').hidden=true;chatSafety.clear();
 empty($('bubbles'));
 $('bubbles').append(make('div','Choose a conversation to read and reply.','chat-placeholder'));
}
function renderThreads(){
 const root=$('thread-list');empty(root);
 const query=S.threadQuery.toLowerCase().trim();
 const rows=S.threads.filter(row=>(!S.unreadOnly||row.unread_count>0)
   &&(!query||[row.listing_title,row.listing_id,row.last_message_preview,row.seller_id,row.buyer_id]
     .some(value=>String(value??'').toLowerCase().includes(query))));
 const unread=S.threads.reduce((n,row)=>n+row.unread_count,0);
 const summary=$('tc26-inbox-summary');
 if(summary)summary.textContent=rows.length+' of '+S.threads.length+' conversations · '+unread+' unread message'+(unread===1?'':'s');
 const h=make('div',null,'thread-heading');
 h.append(make('h3','Your conversations'),make('span',String(S.threads.length),'thread-total'));
 root.append(h);
 if(!rows.length){
  root.append(make('div',S.threads.length?'No conversations match this filter. Clear search or turn off Unread only.':'No conversations yet. Open an approved listing and choose Chat with seller to get started.','thread-empty'));
  return;
 }
 for(const row of rows){
  const id=String(row.id);
  const item=make('button',null,'thread-button'+(String(S.active)===id?' active':''));
  item.type='button';item.classList.toggle('tc26-has-unread',row.unread_count>0);
  item.setAttribute('aria-label','Conversation about '+(row.listing_title||'Listing #'+row.listing_id)+(row.unread_count?' · '+row.unread_count+' unread messages':''));
  item.setAttribute('aria-current',String(S.active)===id?'true':'false');
  const top=make('span',null,'thread-top');
  top.append(make('strong',row.listing_title||'Listing #'+row.listing_id));
  if(Number(row.unread_count)>0){
   const badge=make('span',String(Math.min(99,Number(row.unread_count)))+(Number(row.unread_count)>99?'+':''),'thread-unread');
   badge.setAttribute('aria-label',row.unread_count+' unread messages');
   top.append(badge);
  }
  item.append(top);
  item.append(make('small',row.seller_id===S.session?.user?.id?'Buyer inquiry':'Seller conversation','thread-role'));
  if(row.last_message_preview)item.append(make('span',row.last_message_preview,'thread-preview'));
  else item.append(make('span','New conversation — say hello','thread-preview'));
  if(row.last_message_at||row.created_at)item.append(make('time',date(row.last_message_at||row.created_at),'thread-date'));
  item.onclick=()=>selectThread(row);
  root.append(item);
 }
}
async function threads(){
 if(!S.session?.user){S.threads=[];updateUnreadBadges(0);renderThreads();return []}
 if(S.inboxBusy)return S.inboxBusy;
 const owner=S.session.user.id;
 S.inboxBusy=(async()=>{
  const result=[];for(let offset=0;;offset+=100){let page,legacy=false;try{page=await rpc('market_inbox_page',{p_offset:offset})}catch(e){if(e.code!=='PGRST202')throw e;page=await rpc('market_inbox');legacy=true}result.push(...page);if(legacy||page.length<100)break;if(S.session?.user?.id!==owner)return []}
  if(!Array.isArray(result))throw Error('Inbox returned an unexpected response');
  if(S.session?.user?.id!==owner)return [];
  S.threads=result.map(row=>({
   ...row,id:String(row.id),listing_id:String(row.listing_id),
   unread_count:Math.max(0,Number(row.unread_count)||0)
  }));
  updateUnreadBadges(S.threads.reduce((count,row)=>count+row.unread_count,0));
  if(S.active&&!S.threads.some(t=>String(t.id)===String(S.active))){S.active=null;stopPolling();clearChatView()}
  S.inboxInitialized=true;
  renderThreads();
  return S.threads;
 })().catch(e=>{
  if(S.session?.user?.id===owner){
   chatFeedback('Unable to refresh conversations: '+errorText(e),true);
   if($('chat-dialog').open&&!S.threads.length){
    empty($('thread-list'));
    $('thread-list').append(make('div','Inbox unavailable. Check your connection and reopen messages.','thread-empty'));
   }
  }
  throw e;
 }).finally(()=>{S.inboxBusy=null});
 return S.inboxBusy;
}
async function showChats(id=null){
 if(!S.session?.user){dialog('auth-dialog');return}
 dialog('chat-dialog');
 if(!S.active)clearChatView();
 chatFeedback('Loading your conversations…');
 try{
  await threads();
  if(!$('chat-dialog').open)return;
  let selected=null;
  if(id!==null&&id!==undefined){
   // Never silently route to another seller if a freshly created thread
   // cannot be loaded yet.
   selected=S.threads.find(c=>String(c.id)===String(id));
   if(!selected){
    chatFeedback('Your conversation is being prepared. Close and reopen Messages in a moment.',true);
    return;
   }
  }else{
   // Do not auto-open the first unread conversation when merely opening Inbox.
   // Only explicit selection should mark a conversation read.
   selected=S.threads.find(c=>String(c.id)===String(S.active))||null;
  }
  if(selected)await selectThread(selected);
  else{
   S.active=null;clearChatView();
   chatFeedback(S.threads.length?'Select a conversation to read and reply.':'No conversations yet. Open a listing and choose Chat with seller.');
  }
 }catch(e){chatFeedback('Could not open your inbox: '+errorText(e),true)}
}
async function selectThread(row){
 if(!S.session?.user)return;
 if(row.buyer_id!==S.session.user.id&&row.seller_id!==S.session.user.id){chatFeedback(detailT('Unable to continue. Please retry.'),true);return}
 const id=String(row.id);
 if(S.active!==id){stopPolling();S.lastKey='';}
 if(S.active!==id){S.messageRows=[];S.messageRoom=id;S.hasOlder=true}S.active=id;S.lastKey='';
 renderThreads();
 $('chat-topic').textContent=row.listing_title||'Listing #'+row.listing_id;$('chat-buy-item').hidden=row.buyer_id!==S.session.user.id;
 const side=row.seller_id===S.session.user.id?'Talking with a buyer':'Talking with the seller';
 $('chat-sub').textContent=side+' · Listing #'+row.listing_id+' · Keep account credentials private';
 $('chat-form').classList.remove('hidden');
 chatFeedback('Loading messages…');
 chatSafety.clear();await messages(true);await chatSafety.refresh();
 if(S.active===id&&$('chat-dialog').open){
   startPolling();
   $('chat-body').focus({preventScroll:true});
 }
}
async function markRead(conversationId,lastMessageId=0){
 if(!S.session?.user)return;
 const owner=S.session.user.id;
 const id=String(conversationId);
 const key=owner+':'+id+':'+String(lastMessageId);
 if(S.readMarks.get(id)===key)return;
 S.readMarks.set(id,key);
 try{
  if(!lastMessageId)return;
  await compatibleRPC('market_mark_read_to',{p_conversation:Number(id),p_message:Number(lastMessageId)},'market_mark_read',{p_conversation:Number(id)});
  if(S.session?.user?.id===owner)await threads();
 }catch(e){
  if(S.readMarks.get(id)===key)S.readMarks.delete(id);
  if(String(S.active)===id)S.lastKey='';
  console.warn('Could not update read state',errorText(e));
 }
}
async function messages(force=false){
 if(!S.active||!S.session?.user||!$('chat-dialog').open)return;
 const room=String(S.active),owner=S.session.user.id;
 try{
  const rows=await req('/rest/v1/market_messages?select=id,sender_id,body,created_at&conversation_id=eq.'+encodeURIComponent(room)+'&order=id.desc&limit=200');
  if(String(S.active)!==room||S.session?.user?.id!==owner||!$('chat-dialog').open)return;
  if(!Array.isArray(rows))throw Error('Invalid message response');
  rows.sort((a,b)=>Number(a.id)-Number(b.id));
  if(S.messageRoom===room&&S.messageRows?.length){const merged=new Map([...S.messageRows,...rows].map(m=>[String(m.id),m]));rows.splice(0,rows.length,...[...merged.values()].sort((a,b)=>Number(a.id)-Number(b.id)))}else{S.hasOlder=rows.length===200;S.messageRoom=room}
  S.messageRows=rows;
  const last=rows[rows.length-1];
  const key=rows.length+':'+(last?.id||0);
  if(!force&&key===S.lastKey)return;
  S.lastKey=key;
  const box=$('bubbles'),nearBottom=box.scrollHeight-box.scrollTop-box.clientHeight<100,oldTop=box.scrollTop;
  empty(box);
  if(!rows.length)box.append(make('div','No messages yet. Send a friendly introduction about this listing.','chat-placeholder'));
  for(const item of rows){
   const own=item.sender_id===owner;
   const bubble=make('div',null,'bubble'+(own?' mine':''));
   bubble.append(make('span',item.body,'bubble-body'));
   bubble.append(make('small',date(item.created_at),'bubble-time'));
   if(!own)bubble.append(chatSafety.reportButton(item));
   box.append(bubble);
  }
  if(S.hasOlder){const older=make('button','Load earlier messages','btn small');older.onclick=async()=>{older.disabled=true;try{const first=S.messageRows[0]?.id;const page=await req('/rest/v1/market_messages?select=id,sender_id,body,created_at&conversation_id=eq.'+room+'&id=lt.'+first+'&order=id.desc&limit=200');if(S.active!==room||S.session?.user?.id!==owner)return;S.hasOlder=page.length===200;const all=new Map([...page,...S.messageRows].map(m=>[String(m.id),m]));S.messageRows=[...all.values()].sort((a,b)=>Number(a.id)-Number(b.id));S.lastKey='';await messages(true)}catch(e){chatFeedback(errorText(e),true)}finally{older.disabled=false}};box.prepend(older)}
  if(nearBottom||force)box.scrollTop=box.scrollHeight;else box.scrollTop=oldTop;
  const current=S.threads.find(t=>String(t.id)===room);
  if(force||(current&&current.unread_count>0)||(last&&last.sender_id!==owner))
    markRead(room,last?.id||0);
  chatFeedback('Messages updated · '+new Date().toLocaleTimeString());
 }catch(e){if(S.active!==room||S.session?.user?.id!==owner)return;if([401,403].includes(e.status)){S.active=null;stopPolling();clearChatView()}chatFeedback('Unable to load messages: '+errorText(e),true)}
}
function stopPolling(){
 if(S.timer){clearInterval(S.timer);S.timer=null}
}
function startPolling(){
 stopPolling();
 // Live events are push-based; polling is an automatic fallback if a socket
 // connection is blocked by the browser or network.
 S.timer=setInterval(()=>{
  if(!document.hidden&&$('chat-dialog').open&&S.active){messages();chatSafety.refresh({quiet:true})}
 },3500);
}
function stopInbox(){
 if(S.inboxTimer){clearInterval(S.inboxTimer);S.inboxTimer=null}
 if(S.rt&&S.inboxChannel){S.rt.removeChannel(S.inboxChannel).catch(()=>{});S.inboxChannel=null}
 S.inboxOwner=null;S.inboxConnected=false;
 S.inboxInitialized=false;S.inboxBusy=null;S.readMarks.clear();
 updateUnreadBadges(0);
}
function startInbox(){
 if(!S.session?.user||!S.session?.access_token)return;
 const owner=S.session.user.id;
 if(S.inboxOwner===owner&&S.inboxTimer){
   if(S.rt)S.rt.realtime.setAuth(S.session.access_token);
   return;
 }
 stopInbox();
 S.inboxOwner=owner;
 chatConnection('Connecting…');
 threads().catch(()=>{});
 S.inboxTimer=setInterval(()=>{
  if(!document.hidden&&S.session?.user?.id===owner)threads().catch(()=>{});
 },7000);
 if(!window.supabase?.createClient){
  chatConnection('Auto-refresh every few seconds');
  return;
 }
 try{
  if(!S.rt)S.rt=window.supabase.createClient(API,KEY,{auth:{persistSession:false,autoRefreshToken:false}});
  S.rt.realtime.setAuth(S.session.access_token);
  S.inboxChannel=S.rt.channel('triso-market-inbox-'+owner)
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'market_messages'},payload=>{
      if(S.session?.user?.id!==owner)return;
      threads().catch(()=>{});
      if(S.active&&$('chat-dialog').open&&String(payload.new?.conversation_id)===String(S.active))messages();
   })
   .on('postgres_changes',{event:'INSERT',schema:'public',table:'market_conversations'},()=>{
      if(S.session?.user?.id===owner)threads().catch(()=>{});
   })
   .subscribe(status=>{
      if(S.inboxOwner!==owner)return;
      if(status==='SUBSCRIBED')chatConnection('Live connected',true);
      else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED')chatConnection('Auto-refresh active');
   });
 }catch(e){
  console.warn('Realtime unavailable; inbox refresh fallback remains active',e);
  chatConnection('Auto-refresh active');
 }
}
function ownerDraftKey(room,body){const owner=S.session?.user?.id;if(!S.draftKey||S.draftKey.owner!==owner||S.draftKey.room!==room||S.draftKey.body!==body)S.draftKey={owner,room,body,key:crypto.randomUUID()};return S.draftKey.key}
async function send(e){
 e.preventDefault();
 if(S.sendBusy)return;
 if(!S.active||!S.session?.user){chatFeedback('Choose a conversation before sending.',true);return}
 const box=$('chat-body'),body=box.value.trim();
 if(!body)return;
 if(/(?:password|recovery code|seed phrase|access token|one.time code)/i.test(body)){
  chatFeedback('For your security, never send passwords or recovery codes in chat.',true);return;
 }
 const id=String(S.active),btn=$('chat-send'),sender=window.TrisoAuth.read()?.user?.id;
 S.sendBusy=true;btn.disabled=true;btn.textContent='Sending…';chatFeedback('Sending…');
 try{
  if(!await chatSafety.refresh())return;
  const key=ownerDraftKey(id,body);
  const delivered=await compatibleRPC('market_send_message_once',{p_conversation:Number(id),p_body:body,p_key:key},'market_send_message',{p_conversation:Number(id),p_body:body});
  if(sender!==window.TrisoAuth.read()?.user?.id||String(S.active)!==id)return;
  if(!delivered)throw Error(chatSafety.blocked());
  S.draftKey=null;
  if(String(S.active)===id){box.value='';await messages(true)}
  await threads().catch(()=>{});
  chatFeedback('Sent · '+new Date().toLocaleTimeString());
 }catch(e){
  // Keep the unsent draft so the buyer/seller can retry safely.
  if(sender===window.TrisoAuth.read()?.user?.id&&String(S.active)===id)chatFeedback('Message not sent. '+errorText(e),true);
 }finally{S.sendBusy=false;btn.disabled=!chatSafety.canSend();btn.textContent='Send ↗'}
}

async function init(){
 S.session=window.TrisoAuth.read();
 const checkbox=$('auth-remember');
 if(checkbox){checkbox.checked=window.TrisoAuth.remembered();checkbox.addEventListener('change',()=>window.TrisoAuth.setRemember(checkbox.checked))}
 if(S.session?.refresh_token&&(!S.session.expires_at||S.session.expires_at*1000<Date.now()+120000))await refresh();
S.lang=window.TrisoLanguage.get()||'en';S.admin=await adminCheck();translate();await browse();if(S.session?.user){startInbox();await Promise.allSettled([mine(),threads(),purchases()]);tc35LoadPreference();}
const hash=Number(new URLSearchParams(location.search).get('listing'));if(hash){let found=S.items.find(x=>+x.id===hash);if(!found&&!S.browseLegacy){try{const page=await rpc('market_browse_page',{p_listing:hash});found=page.items[0];if(found)await readPhotos([found.id])}catch(e){note(errorText(e))}}if(found)details(found)}await resumeIntent()}
document.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{S.category=b.dataset.cat;scheduleBrowse();$('listing-section').scrollIntoView({block:'start'})}));
$('search').addEventListener('input',e=>{S.query=e.target.value.trim().toLowerCase();scheduleBrowse(250)});
$('sort').addEventListener('change',e=>{S.sort=e.target.value;scheduleBrowse()});
$('price-min').addEventListener('input',()=>scheduleBrowse(250));
$('price-max').addEventListener('input',()=>scheduleBrowse(250));
$('browse-prev').onclick=()=>browse(Math.max(0,S.browseOffset-24));
$('browse-next').onclick=()=>browse(S.browseOffset+24);
$('language').addEventListener('change',e=>window.TrisoLanguage.set(e.target.value));
window.addEventListener('triso:language',()=>{S.lang=window.TrisoLanguage.get()||'en';translate();if(S.selected){$('detail-date').textContent=detailT('Posted {date}',{date:date(S.selected.submitted_at)});tc27UpdatePurchaseButton()}});
$('nav-login').addEventListener('click',()=>S.session?.user?dialog('sell-dialog'):dialog('auth-dialog'));
$('open-sell').addEventListener('click',()=>dialog(S.session?.user?'sell-dialog':'auth-dialog'));
$('open-rules').addEventListener('click',()=>dialog('rules-dialog'));
$('open-messages').addEventListener('click',()=>showChats());
$('nav-messages').addEventListener('click',()=>showChats());
$('tc26-thread-search')?.addEventListener('input',e=>{S.threadQuery=e.target.value;renderThreads()});
$('tc26-unread-only')?.addEventListener('change',e=>{S.unreadOnly=e.target.checked;renderThreads()});
$('seller-messages').addEventListener('click',()=>showChats());
$('auth-signin').addEventListener('click',()=>login(false));$('auth-signup').addEventListener('click',()=>login(true));
$('logout').addEventListener('click',logout);
$('listing-form').addEventListener('submit',submit);
$('photos').addEventListener('change',previewFiles);
$('retry-save').addEventListener('click',retry);
$('accept').addEventListener('change',tc27UpdatePurchaseButton);
$('detail-buy-shortcut').onclick=()=>{$('accept').focus();$('accept').scrollIntoView({block:'center',behavior:'smooth'})};
$('auth-dialog').addEventListener('close',clearIntent);$('market-main-signin').onclick=()=>{const p=intended();if(p)try{sessionStorage.setItem(intentKey,JSON.stringify({...p,viaMain:true}))}catch{}};
$('chat-buy-item').onclick=async()=>{const thread=S.threads.find(row=>String(row.id)===String(S.active));if(!thread||thread.buyer_id!==S.session?.user?.id)return;const owner=S.session.user.id,version=S.actionVersion;try{const p=await freshListing(thread.listing_id);sameActor(owner,version);await readPhotos([p.id]);sameActor(owner,version);close('chat-dialog');details(p);$('accept').focus();$('accept').scrollIntoView({block:'center'})}catch{chatFeedback(detailT('Listing is no longer available.'),true)}};
document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>close(button.dataset.close));
$('detail-dialog').addEventListener('close',()=>{tc33DetailSeq++});
$('chat-seller').addEventListener('click',contact);
$('request-purchase').addEventListener('click',requestPurchase);
$('refresh-purchases').addEventListener('click',purchases);
$('tc35-txid-form')?.addEventListener('submit',tc35SubmitTxid);
$('tc35-enable-device')?.addEventListener('click',async()=>{
 const result=await window.TrisoNotifications?.enableDeviceAlerts?.();
 tc35SetOptinMessage(result||'Device alerts require a supported browser and may only work while the site is open.');
});
$('tc35-email-optin')?.addEventListener('change',async e=>{
 const control=e.currentTarget,enabled=control.checked;control.disabled=true;
 try{await window.TrisoNotifications?.saveEmailOptin?.(enabled);tc35SetOptinMessage(enabled?'Email preference saved. Delivery starts once a verified email sender is configured.':'Email notifications disabled.');}
 catch(err){control.checked=!enabled;tc35SetOptinMessage('Could not save email preference: '+err.message)}
 finally{control.disabled=false}
});

$('tc27-my-filter')?.addEventListener('change',e=>{S.purchaseFilter=e.target.value;tc27RenderPurchases()});
$('chat-form').addEventListener('submit',send);
$('chat-body').addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){
  e.preventDefault();
  if(!$('chat-send').disabled)$('chat-form').requestSubmit();
 }
});
$('chat-dialog').addEventListener('close',stopPolling);
document.addEventListener('visibilitychange',async()=>{if(!document.hidden){
 if(S.session?.refresh_token&&(!S.session.expires_at||S.session.expires_at*1000<Date.now()+120000))await refresh();
 if(S.active)messages();if(S.session?.user){threads().catch(()=>{});purchases().catch(()=>{})}browse();sessionUI();
}});
function syncMarketplaceSession(){
 const next=window.TrisoAuth.read(),before=S.session;if((next?.access_token||null)===(before?.access_token||null))return;
 S.session=next;if(next?.user?.id===before?.user?.id){if(S.rt&&next?.access_token)S.rt.realtime.setAuth(next.access_token);return}
 S.actionVersion++;S.admin=false;S.chatBusy=false;stopPolling();stopInbox();S.active=null;close('chat-dialog');close('listing-lightbox');close('edit-dialog');close('profile-edit-dialog');$('profile-form').reset();empty($('mine'));clearChatView();S.messageRows=[];S.dailyCount=0;S.pro=false;S.threads=[];S.purchaseRows=[];S.purchaseBusy=false;sessionUI();if(S.selected)tc27UpdatePurchaseButton();
 if(next){startInbox();Promise.allSettled([mine(),threads(),purchases()]);}else{$('purchase-requests-wrap').classList.add('hidden');empty($('purchase-requests'));}
}
window.addEventListener('storage',e=>{if(e.key===window.TrisoAuth.key)syncMarketplaceSession()});
window.addEventListener('triso:session',()=>queueMicrotask(syncMarketplaceSession));
setInterval(async()=>{if(!S.session?.refresh_token)return;const expires=S.session.expires_at||0;if(expires && expires*1000>Date.now()+4*60*1000)return;await refresh();if(S.rt&&S.session?.access_token)S.rt.realtime.setAuth(S.session.access_token);sessionUI()},120000);
init();
})();