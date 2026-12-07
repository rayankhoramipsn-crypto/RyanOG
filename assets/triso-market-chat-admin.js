/* Private marketplace evidence. Admin role is checked on the server for every RPC. */
(()=>{'use strict';
 const anchor=document.getElementById('tc-market-admin')||document.querySelector('[data-admin-support-host]');
 if(!anchor||!window.TrisoAuth)return;
 const api='https://cxtytbjvdlngahytfilr.supabase.co',key='sb_publishable_AqZWjpgyZ_h6-EKwOySyGQ_0LE8bcRm',auth=()=>TrisoAuth.read();
 const words={
 'Marketplace Chat Moderation':['نظارت گفتگوی بازار','إشراف محادثات السوق'],'Refresh flags':['به‌روزرسانی گزارش‌ها','تحديث البلاغات'],'More flags':['گزارش‌های بیشتر','بلاغات إضافية'],
 'Open':['باز','مفتوح'],'Reviewed':['بررسی‌شده','تمت المراجعة'],'Dismissed':['ردشده','مرفوض'],'No flagged conversations.':['گفتگوی گزارش‌شده‌ای نیست.','لا توجد محادثات مبلّغ عنها.'],
 'Moderation unavailable. The staging migration requires approval and installation.':['نظارت در دسترس نیست. مهاجرت آزمایشی به تأیید و نصب نیاز دارد.','الإشراف غير متاح. يلزم اعتماد وتثبيت الترحيل التجريبي.'],
 'Moderation unavailable. Check your administrator session and refresh.':['نظارت در دسترس نیست. حساب مدیر را بررسی و به‌روزرسانی کنید.','الإشراف غير متاح. تحقق من جلسة الإدارة وحدّث.'],'Warn':['هشدار','تحذير'],'Suspend messaging':['تعلیق پیام‌رسانی','تعليق المراسلة'],'Ban marketplace account':['مسدودکردن حساب بازار','حظر حساب السوق'],'Restore marketplace access':['بازگردانی دسترسی بازار','استعادة الوصول للسوق'],'Dismiss flag':['رد گزارش','رفض البلاغ'],'Reopen flag':['بازگشایی گزارش','إعادة فتح البلاغ'],
 'Reason (5–500 characters)':['دلیل (۵ تا ۵۰۰ نویسه)','السبب (٥–٥٠٠ حرف)'],'Suspension hours (1–720)':['ساعت تعلیق (۱ تا ۷۲۰)','ساعات التعليق (١–٧٢٠)'],'Apply reviewed action':['ثبت اقدام بررسی‌شده','تطبيق الإجراء المراجع'],
 'Saved. History retained.':['ثبت شد. سابقه حفظ شد.','تم الحفظ مع الاحتفاظ بالسجل.'],'Action failed. Refresh and retry.':['اقدام انجام نشد. به‌روزرسانی و دوباره تلاش کنید.','فشل الإجراء. حدّث وحاول مجددًا.'],
 'Marketplace ban only: existing order history, Auth and Support are preserved. No automatic bans.':['فقط حساب بازار مسدود می‌شود؛ سابقه سفارش، ورود و پشتیبانی حفظ می‌شوند. مسدودسازی خودکار نیست.','حظر السوق فقط: يُحفظ سجل الطلبات والمصادقة والدعم. لا توجد عمليات حظر تلقائية.'],
 'Confirm marketplace ban after reviewing the evidence?':['پس از بررسی شواهد، مسدودسازی حساب بازار را تأیید می‌کنید؟','هل تؤكد حظر حساب السوق بعد مراجعة الأدلة؟'],
 'Review conversation':['بررسی گفتگو','مراجعة المحادثة'],'Private evidence':['شواهد خصوصی','أدلة خاصة'],'Moderation history':['سابقه نظارت','سجل الإشراف'],'Subject account':['حساب گزارش‌شده','الحساب المبلّغ عنه'],'Conversation':['گفتگو','المحادثة'],'Flag reason':['دلیل گزارش','سبب البلاغ'],'No previous actions.':['اقدام قبلی وجود ندارد.','لا توجد إجراءات سابقة.'],'Current restriction':['محدودیت فعلی','القيد الحالي'],'None':['ندارد','لا يوجد']};
 const t=s=>words[s]?.[document.documentElement.lang==='fa'?0:document.documentElement.lang==='ar'?1:2]||s;
 const node=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=t(text);return n};
 const root=node('section');root.id='market-chat-admin';root.className='market-chat-admin';root.hidden=true;anchor.after(root);
 const labels=[];function label(n,text){labels.push([n,text]);n.textContent=t(text);return n}
 const title=label(node('h2'),'Marketplace Chat Moderation'),status=node('p');status.setAttribute('role','status');
 const filter=node('select');filter.id='market-chat-filter';filter.setAttribute('aria-label',t('Marketplace Chat Moderation'));
 ['open','reviewed','dismissed'].forEach((v,i)=>{const o=label(new Option(' ',v),['Open','Reviewed','Dismissed'][i]);filter.add(o)});
 const refresh=label(node('button'),'Refresh flags');refresh.type='button';refresh.id='market-chat-refresh';const more=label(node('button'),'More flags');more.type='button';more.hidden=true;
 const list=node('div'),detail=node('div');list.id='market-chat-flags';detail.id='market-chat-evidence';root.append(title,filter,refresh,status,list,more,detail);
 let generation=0,actor=null,token=null,rows=[],selected=null,loading=false;
 async function rpc(name,body={}){const who=auth()?.user?.id,jwt=await window.tc42AccessToken?.()||auth()?.access_token;if(!who||!jwt)throw Error('session');const r=await fetch(api+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:key,Authorization:'Bearer '+jwt,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});const d=await r.json();if(who!==auth()?.user?.id||jwt!==auth()?.access_token)throw Error('session');if(!r.ok)throw Object.assign(Error('request'),{status:r.status});return d}
 function clear(){generation++;actor=auth()?.user?.id;token=auth()?.access_token;rows=[];selected=null;list.replaceChildren();detail.replaceChildren();status.textContent='';root.hidden=true;loading=false}
 function renderList(){list.replaceChildren();if(!rows.length)list.append(node('p','No flagged conversations.'));for(const f of rows){const b=node('button');b.type='button';b.textContent='#'+f.id+' · '+f.subject_id+' · '+f.reason;b.onclick=()=>open(f);list.append(b)}}
 async function load(append=false){if(loading)return;loading=true;refresh.disabled=true;more.disabled=true;const stamp=generation;
  try{const data=await rpc('market_chat_queue',{p_state:filter.value,p_before:append?rows.at(-1)?.id||null:null});if(stamp!==generation)return;if(!Array.isArray(data))throw Error();rows=append?[...rows,...data]:data;more.hidden=data.length<50;status.textContent='';renderList()}
  catch(e){if(stamp===generation){rows=[];selected=null;list.replaceChildren();detail.replaceChildren();more.hidden=true;status.textContent=t(e.status===404?'Moderation unavailable. The staging migration requires approval and installation.':'Moderation unavailable. Check your administrator session and refresh.')}}
  finally{if(stamp===generation){loading=false;refresh.disabled=false;more.disabled=false}}
 }
 async function open(flag){const stamp=generation;selected=flag;detail.replaceChildren();const h=node('h3','Private evidence'),dl=node('dl');
  for(const [name,value]of [['Subject account',flag.subject_id],['Conversation',flag.conversation_id],['Flag reason',flag.reason],['Private evidence',flag.evidence]]){dl.append(node('dt',name),node('dd',String(value)))}const review=node('a','Review conversation'),preview=location.pathname.startsWith('/preview/');review.href=(preview?'/preview/admin/':'/admin/')+'?conversation='+encodeURIComponent(flag.conversation_id)+'#tc18-chat-section';detail.append(h,dl,review);
  try{const history=await rpc('market_chat_history',{p_user:flag.subject_id});if(stamp!==generation||selected!==flag)return;
   detail.append(node('h3','Moderation history'),node('p',t('Current restriction')+': '+(history.restriction?history.restriction.state+' '+(history.restriction.until_at||''):t('None'))));
   if(!history.actions?.length)detail.append(node('p','No previous actions.'));for(const a of history.actions||[]){const p=node('p');p.textContent=a.created_at+' · '+a.action+' · '+a.reason+' · '+a.actor_id;detail.append(p)}
   const form=node('form'),action=node('select');action.id='market-chat-action';action.setAttribute('aria-label',t('Apply reviewed action'));['warn','suspend','ban','restore','dismiss','reopen'].forEach((v,i)=>action.add(new Option(t(['Warn','Suspend messaging','Ban marketplace account','Restore marketplace access','Dismiss flag','Reopen flag'][i]),v)));
   const why=node('textarea');why.id='market-chat-action-reason';why.required=true;why.minLength=5;why.maxLength=500;const whyLabel=node('label','Reason (5–500 characters)');whyLabel.htmlFor=why.id;
   const hours=node('input');hours.type='number';hours.id='market-chat-hours';hours.min=1;hours.max=720;hours.value='24';const hoursLabel=node('label','Suspension hours (1–720)');hoursLabel.htmlFor=hours.id;
   const submit=node('button','Apply reviewed action');submit.type='submit';const hint=node('p','Marketplace ban only: existing order history, Auth and Support are preserved. No automatic bans.');form.append(action,whyLabel,why,hoursLabel,hours,hint,submit);detail.append(form);
   form.onsubmit=async e=>{e.preventDefault();if(!form.reportValidity()||submit.disabled)return;if(action.value==='ban'&&!confirm(t('Confirm marketplace ban after reviewing the evidence?')))return;submit.disabled=true;
    try{await rpc('market_chat_moderate',{p_flag:flag.id,p_action:action.value,p_reason:why.value.trim(),p_hours:Number(hours.value)});if(stamp!==generation||selected!==flag)return;status.textContent=t('Saved. History retained.');await open(flag);await load()}
    catch{if(stamp===generation)status.textContent=t('Action failed. Refresh and retry.')}finally{submit.disabled=false}
   };
  }catch{if(stamp===generation&&selected===flag)detail.replaceChildren(node('p','Action failed. Refresh and retry.'))}
 }
 async function check(){clear();const stamp=generation;if(!actor)return;try{if(await rpc('is_admin')!==true||stamp!==generation)return;root.hidden=false;await load()}catch{}}
 filter.onchange=()=>{detail.replaceChildren();selected=null;load()};refresh.onclick=()=>load();more.onclick=()=>load(true);
 window.addEventListener('triso:session',()=>{if(actor!==auth()?.user?.id||token!==auth()?.access_token)check()});window.addEventListener('storage',()=>{if(actor!==auth()?.user?.id||token!==auth()?.access_token)check()});window.addEventListener('triso:language',()=>{for(const[n,s]of labels)n.textContent=t(s);filter.setAttribute('aria-label',t('Marketplace Chat Moderation'));if(selected)open(selected)});check();
})();
