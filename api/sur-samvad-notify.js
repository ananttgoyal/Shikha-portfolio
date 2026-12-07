const {normalizePhone,parseBody} = require('../lib/lead-utils');
const ALLOWED_ORIGINS = new Set(['https://www.shikhasolutions.com','https://shikhasolutions.com']);
const FROM = 'Sur & Samvad | Shikha Solutions <hello@shikhasolutions.com>';
const OWNER = 'shikhasolutionsin@gmail.com';
const RESEND_SEGMENT_ID='cbfbc3bc-dc4e-4724-8768-81147dc4fac3'; // Dedicated monthly founders opt-in list
async function persistSubscriber(apiKey,name,emailAddress,business,phone){
 const headers={Authorization:'Bearer '+apiKey,'Content-Type':'application/json'};
 const properties={samvad_business:business||'',samvad_whatsapp:phone||''};
 const create=await fetch('https://api.resend.com/contacts',{method:'POST',headers,body:JSON.stringify({email:emailAddress,first_name:name,properties,segments:[{id:RESEND_SEGMENT_ID}]})});
 if(create.ok)return;
 if(create.status===409){
   const path='https://api.resend.com/contacts/'+encodeURIComponent(emailAddress);
   const update=await fetch(path,{method:'PATCH',headers,body:JSON.stringify({properties})});
   if(!update.ok)throw new Error('Could not update existing subscriber ('+update.status+')');
   const add=await fetch(path+'/segments/'+RESEND_SEGMENT_ID,{method:'POST',headers});
   if(add.ok||add.status===409)return;
   throw new Error('Could not add existing subscriber to the event segment ('+add.status+')');
 }
 throw new Error('Could not save subscriber ('+create.status+')');
}
const trim=(v,n=250)=>String(v==null?'':v).replace(/[\r\n\t]+/g,' ').trim().slice(0,n);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
async function email(apiKey,details){
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{'Authorization':'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify(details)});
 if(!response.ok)throw new Error('Email delivery failed: '+response.status);
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({ok:false,error:'Method not allowed'});}
 if(req.headers.origin&&!ALLOWED_ORIGINS.has(req.headers.origin))return res.status(403).json({ok:false,error:'Origin not allowed'});
 if(Number(req.headers['content-length']||0)>8000)return res.status(413).json({ok:false,error:'Request too large'});
 if(!process.env.RESEND_API_KEY)return res.status(503).json({ok:false,error:'Notification signup is unavailable. Please contact us by WhatsApp.'});
 let data;try{data=parseBody(req)}catch{return res.status(400).json({ok:false,error:'Invalid request'})}
 if(!data||typeof data!=='object')return res.status(400).json({ok:false,error:'Invalid request'});
 if(trim(data.website))return res.status(200).json({ok:true});
 const name=trim(data.name,100),emailAddress=trim(data.email,160).toLowerCase(),rawPhone=trim(data.phone,30),phone=rawPhone?normalizePhone(rawPhone):'';
 const business=trim(data.business,150),consent=data.consent===true||data.consent==='true';
 if(!name||!emailOk(emailAddress)||(rawPhone&&!phone)||!consent)return res.status(400).json({ok:false,error:'Please enter your name and valid email, and agree to event updates.'});
 const details='Name: '+name+'\nEmail: '+emailAddress+'\nWhatsApp: '+(phone||'Not supplied')+'\nBusiness: '+(business||'Not supplied')+'\nConsent: Sur & Samvad next-table event updates only\nInterest: Next monthly edition (not a paid booking)';
 try{await persistSubscriber(process.env.RESEND_API_KEY,name,emailAddress,business,phone)}
 catch(e){console.error('Sur & Samvad contact persistence failed',e);return res.status(502).json({ok:false,error:'Could not save your interest just now. Please try again or WhatsApp us.'})}
 try{await email(process.env.RESEND_API_KEY,{from:FROM,to:[OWNER],reply_to:emailAddress,subject:'New Sur & Samvad next-table interest — '+name,text:details,html:'<div style="font-family:Arial,sans-serif;max-width:650px"><h2>New Sur & Samvad notification request</h2><pre style="font-family:Arial,sans-serif;white-space:pre-wrap">'+esc(details)+'</pre><p>Interest only: no seat or payment is confirmed.</p></div>',tags:[{name:'source',value:'sur-samvad-waitlist'}]})}catch(e){console.error('Sur & Samvad owner notification failed after subscription save',e)}
 try{await email(process.env.RESEND_API_KEY,{from:FROM,to:[emailAddress],reply_to:OWNER,subject:'Sur & Samvad: we will share the next table details',text:'Hi '+name+',\n\nThank you for your interest in Sur & Samvad, the monthly founders table in Jaipur. We will contact you about the upcoming edition when its details are confirmed.\n\nThis is not a seat reservation and no payment is due.\n\nTo stop event updates, reply to this email with STOP.\n\nShikha Solutions',html:'<div style="font-family:Arial,sans-serif;max-width:620px"><h2>Thank you, '+esc(name)+'!</h2><p>We have received your interest in the next Sur &amp; Samvad founders table in Jaipur.</p><p>We will share details when confirmed. This is not a seat reservation and no payment is due.</p><p>Reply STOP to this email to stop event updates.</p><p>Shikha Solutions</p></div>',tags:[{name:'source',value:'sur-samvad-notify-ack'}]})}catch(e){console.error('Sur & Samvad waitlist acknowledgement failed',e)}
 return res.status(200).json({ok:true});
};
