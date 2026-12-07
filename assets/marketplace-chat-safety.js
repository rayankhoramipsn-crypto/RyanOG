/* Marketplace conversations only. The backend capability is required, never inferred. */
window.TrisoMarketChatSafety=(()=>{
 const words={
 'Marketplace Chat Rules':['قوانین گفتگوی بازار','قواعد محادثة السوق'],
 'Use official TRISOCMD Checkout and Order Center for every purchase. Never send wallet addresses, external payment instructions or requests to transact through Telegram, Discord or another platform.':['تمام خریدها فقط از پرداخت رسمی و مرکز سفارش تریسو انجام می‌شوند. آدرس کیف پول، دستور پرداخت خارجی یا درخواست معامله در تلگرام، دیسکورد یا پلتفرم دیگر نفرستید.','تتم كل المشتريات عبر إتمام الطلب الرسمي ومركز الطلبات فقط. لا ترسل عناوين محافظ أو تعليمات دفع خارجية أو طلبات تداول عبر تلغرام أو ديسكورد أو منصة أخرى.'],
 'Report user':['گزارش کاربر','الإبلاغ عن المستخدم'],'Report message':['گزارش پیام','الإبلاغ عن الرسالة'],
 'Report reason (5–500 characters)':['دلیل گزارش (۵ تا ۵۰۰ نویسه)','سبب البلاغ (٥–٥٠٠ حرف)'],
 'Submit report':['ثبت گزارش','إرسال البلاغ'],'Cancel report':['لغو گزارش','إلغاء البلاغ'],
 'Checking marketplace rules…':['در حال بررسی قوانین بازار…','جارٍ التحقق من قواعد السوق…'],'Report could not be saved. Check your session and try again.':['گزارش ثبت نشد. حساب خود را بررسی و دوباره تلاش کنید.','تعذر حفظ البلاغ. تحقق من جلستك وحاول مجددًا.'],
 'Report saved for private administrator review.':['گزارش برای بررسی خصوصی مدیر ثبت شد.','تم حفظ البلاغ للمراجعة الخاصة من الإدارة.'],
 'Reporting unavailable until the staging moderation migration is approved and installed.':['گزارش‌دهی تا تأیید و نصب مهاجرت نظارت آزمایشی در دسترس نیست.','الإبلاغ غير متاح حتى اعتماد وتثبيت ترحيل الإشراف التجريبي.'],
 'Marketplace sending is paused: backend moderation is not installed or could not be verified. Refresh the conversation to retry.':['ارسال پیام بازار متوقف است: نظارت سرور نصب نشده یا تأیید نشده است. گفتگو را دوباره باز کنید.','إرسال رسائل السوق متوقف: الإشراف بالخادم غير مثبت أو تعذر التحقق منه. أعد فتح المحادثة للمحاولة.'],
 'Marketplace messaging restricted. Contact Support to appeal.':['ارسال پیام بازار محدود شده است. برای اعتراض با پشتیبانی تماس بگیرید.','تم تقييد مراسلة السوق. تواصل مع الدعم للاعتراض.'],
 'Backend marketplace rules are active. Payments remain disabled.':['قوانین گفتگوی بازار در سرور فعال است. پرداخت همچنان غیرفعال است.','قواعد السوق مفعّلة بالخادم. يبقى الدفع معطّلاً.'],
 'An administrator issued a marketplace warning. Review the chat rules.':['مدیر یک هشدار بازار ثبت کرده است. قوانین گفتگو را بررسی کنید.','أصدرت الإدارة تحذيرًا للسوق. راجع قواعد المحادثة.'],
 'Message blocked by marketplace rules; it was not delivered. Administrators can review the flag. Contact Support to appeal.':['پیام طبق قوانین بازار مسدود و ارسال نشد. مدیر می‌تواند گزارش را بررسی کند. برای اعتراض با پشتیبانی تماس بگیرید.','حُظرت الرسالة بموجب قواعد السوق ولم تُسلّم. يمكن للإدارة مراجعة البلاغ. تواصل مع الدعم للاعتراض.'],
 'View listing / official checkout':['مشاهده آگهی / پرداخت رسمی','عرض الإعلان / إتمام الطلب الرسمي']
 };
 const t=s=>words[s]?.[document.documentElement.lang==='fa'?0:document.documentElement.lang==='ar'?1:2]||s;
 function create({rpc,who,room,sendButton}){
  let allowed=false,enforced=false,selected=null,version=0,state='',reporting=false;
  const node=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=t(text);return n};
  const rules=node('details');rules.className='market-chat-rules';const desktop=matchMedia('(min-width:741px)');rules.open=desktop.matches;desktop.addEventListener('change',e=>{rules.open=e.matches});
  rules.append(node('summary','Marketplace Chat Rules'),node('p','Use official TRISOCMD Checkout and Order Center for every purchase. Never send wallet addresses, external payment instructions or requests to transact through Telegram, Discord or another platform.'));
  const status=node('p');status.id='market-chat-safety-status';status.setAttribute('role','status');
  const reportUser=node('button','Report user');reportUser.type='button';reportUser.className='btn small secondary';reportUser.id='market-chat-report-user';const bar=node('div');bar.className='market-chat-guard-status';bar.append(status,reportUser);
  document.getElementById('bubbles').before(rules);
  const form=node('form');form.id='market-chat-report';form.hidden=true;form.className='market-chat-report';
  const label=node('label','Report reason (5–500 characters)'),reason=node('textarea');reason.id='market-chat-report-reason';reason.required=true;reason.minLength=5;reason.maxLength=500;label.htmlFor=reason.id;
  const submit=node('button','Submit report');submit.type='submit';submit.className='btn small primary';
  const cancel=node('button','Cancel report');cancel.type='button';cancel.className='btn small secondary';const feedback=node('p');feedback.setAttribute('role','status');
  form.append(label,reason,submit,cancel,feedback);rules.after(bar,form);
  const paint=()=>{status.textContent=t(state);reportUser.disabled=!enforced;sendButton.disabled=!allowed;document.querySelectorAll('[data-market-report]').forEach(b=>{b.disabled=!enforced;b.textContent=t('Report message')});document.getElementById('chat-buy-item').textContent=t('View listing / official checkout')};
  function showReport(item){if(!enforced)return;selected=item?.id||null;reason.value='';feedback.textContent='';form.hidden=false;reason.focus()}
  reportUser.onclick=()=>showReport(null);cancel.onclick=()=>{form.hidden=true;reason.value='';selected=null};
  form.onsubmit=async e=>{e.preventDefault();if(reporting||!enforced||!form.reportValidity())return;const actor=who(),thread=room(),stamp=version;reporting=true;submit.disabled=true;
   try{const id=await rpc('market_chat_report',{p_conversation:Number(thread),p_message:selected,p_reason:reason.value.trim()});if(actor!==who()||thread!==room()||stamp!==version)return;if(!Number.isSafeInteger(Number(id))||Number(id)<1)throw Error('Reporting unavailable until the staging moderation migration is approved and installed.');reason.value='';feedback.textContent=t('Report saved for private administrator review.');}
   catch(e){if(actor===who()&&thread===room()&&stamp===version)feedback.textContent=t(e.status===404?'Reporting unavailable until the staging moderation migration is approved and installed.':'Report could not be saved. Check your session and try again.')}
   finally{reporting=false;submit.disabled=false}
  };
  function clear(){version++;allowed=enforced=false;selected=null;form.hidden=true;reason.value='';feedback.textContent='';state='Marketplace sending is paused: backend moderation is not installed or could not be verified. Refresh the conversation to retry.';paint()}
  async function refresh(){const stamp=++version,actor=who(),thread=room();allowed=enforced=false;state='Checking marketplace rules…';paint();try{const data=await rpc('market_chat_status',{p_conversation:Number(thread)});if(stamp!==version||actor!==who()||thread!==room())return false;enforced=data?.schema_version===1&&data.enforced===true;allowed=enforced&&data.can_send===true;state=!enforced?'Marketplace sending is paused: backend moderation is not installed or could not be verified. Refresh the conversation to retry.':!allowed?'Marketplace messaging restricted. Contact Support to appeal.':data.warnings>0?'An administrator issued a marketplace warning. Review the chat rules.':'Backend marketplace rules are active. Payments remain disabled.'}catch{if(stamp!==version||actor!==who()||thread!==room())return false;state='Marketplace sending is paused: backend moderation is not installed or could not be verified. Refresh the conversation to retry.'}paint();return allowed}
  window.addEventListener('triso:language',()=>{rules.querySelector('summary').textContent=t('Marketplace Chat Rules');rules.querySelector('p').textContent=t('Use official TRISOCMD Checkout and Order Center for every purchase. Never send wallet addresses, external payment instructions or requests to transact through Telegram, Discord or another platform.');reportUser.textContent=t('Report user');label.textContent=t('Report reason (5–500 characters)');submit.textContent=t('Submit report');cancel.textContent=t('Cancel report');paint()});
  window.addEventListener('triso:session',clear);window.addEventListener('storage',clear);clear();
  return {refresh,clear,canSend:()=>allowed,blocked:()=>t('Message blocked by marketplace rules; it was not delivered. Administrators can review the flag. Contact Support to appeal.'),reportButton:item=>{const b=node('button','Report message');b.className='btn small secondary';b.type='button';b.dataset.marketReport='true';b.disabled=!enforced;b.onclick=()=>showReport(item);return b}};
 }
 return {create};
})();
