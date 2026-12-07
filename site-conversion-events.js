/* Consent-aware, PII-free website funnel events. Booking clicks are not completed calls. */
(function(){
'use strict';
function send(name,action){
  if(!window.ShikhaTracking||typeof window.ShikhaTracking.event!=='function')return;
  window.ShikhaTracking.event(name,{action_name:String(action||'website').slice(0,60)});
}
document.addEventListener('click',function(e){
  var link=e.target.closest('a[href]');if(!link)return;
  var href=link.getAttribute('href')||'',url;
  try{url=new URL(href,location.href)}catch(e){return}
  var p=location.pathname;
  if((url.hostname==='wa.me'||url.hostname==='api.whatsapp.com')&&p.includes('erp-crm'))send('erp_whatsapp_click','erp_page');
  else if(url.hostname==='wa.me'||url.hostname==='api.whatsapp.com')send('whatsapp_website_click',p);
  if(url.hostname==='calendar.app.google')send('discovery_booking_click',p);
  if(url.pathname==='/business-health.html'||url.pathname==='/business-health-check.html')send('growth_score_click',p);
  if(url.hash==='#erp-demo'&&p.includes('erp-crm'))send('erp_demo_form_open','erp_page');
  if(url.hash==='#notify'&&p.includes('sur-samvad'))send('samvad_notify_cta','sur_samvad');
});
document.addEventListener('shikha:erp-enquiry-success',function(){send('erp_enquiry_success','erp_page');});
document.addEventListener('shikha:samvad-notify-success',function(){send('samvad_signup_success','sur_samvad');});
})();
