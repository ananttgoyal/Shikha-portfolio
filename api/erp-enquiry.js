const {normalizePhone,parseBody}=require('../lib/lead-utils');
const ORIGINS=new Set(['https://www.shikhasolutions.com','https://shikhasolutions.com']);
const FROM='Shikha Solutions <hello@shikhasolutions.com>';
const OWNER='shikhasolutionsin@gmail.com';
const trim=(x,n=250)=>String(x==null?'':x).replace(/[\r\n\t]+/g,' ').trim().slice(0,n);
const validEmail=x=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
const escape=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function send(key,payload){
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(!response.ok)throw new Error('Email request failed '+response.status);
}
module.exports=async function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({ok:false,error:'Method not allowed'})}
 if(req.headers.origin&&!ORIGINS.has(req.headers.origin))return res.status(403).json({ok:false,error:'Origin not allowed'});
 if(Number(req.headers['content-length']||0)>8000)return res.status(413).json({ok:false,error:'Request too large'});
 if(!process.env.RESEND_API_KEY)return res.status(503).json({ok:false,error:'Enquiry service is temporarily unavailable. Please contact us on WhatsApp.'});
 let b;try{b=parseBody(req)}catch{return res.status(400).json({ok:false,error:'Invalid request'})}
 if(!b||typeof b!=='object')return res.status(400).json({ok:false,error:'Invalid request'});
 if(trim(b.website))return res.status(200).json({ok:true});
 const name=trim(b.name,100),email=trim(b.email,160).toLowerCase(),phone=normalizePhone(trim(b.phone,35));
 const company=trim(b.company,150),industry=trim(b.industry,100),team=trim(b.team,35),module=trim(b.module,100),challenge=trim(b.challenge,900);
 const consent=b.consent===true||b.consent==='true';
 if(!name||!validEmail(email)||!phone||!company||!module||!challenge||!consent)return res.status(400).json({ok:false,error:'Please complete all required fields and consent to an enquiry response.'});
 const safe=[['Contact',name],['Email',email],['WhatsApp',phone],['Company',company],['Industry',industry||'Not provided'],['Team size',team||'Not provided'],['Priority area',module],['Challenge',challenge],['Consent','Reply about this ERP enquiry only, not subscription'],['Source','ERP & CRM website form']];
 const plain=safe.map(x=>x[0]+': '+x[1]).join('\n');
 try{await send(process.env.RESEND_API_KEY,{from:FROM,to:[OWNER],reply_to:email,subject:'ERP / CRM requirements enquiry — '+company,text:plain,html:'<div style="font:15px/1.6 Arial,sans-serif"><h2>New ERP / CRM enquiry</h2>'+safe.map(x=>'<p><strong>'+escape(x[0])+':</strong> '+escape(x[1])+'</p>').join('')+'</div>',tags:[{name:'source',value:'erp-requirements-form'}]})}
 catch(err){console.error('ERP enquiry delivery failed',err);return res.status(502).json({ok:false,error:'Could not submit now. Please WhatsApp ERP instead.'})}
 try{await send(process.env.RESEND_API_KEY,{from:FROM,to:[email],reply_to:OWNER,subject:'Your ERP & CRM requirements enquiry — Shikha Solutions',text:'Hello '+name+',\n\nWe received your enquiry for '+company+'. We will review your requirements and respond about suitable next steps.\n\nThis is not a pricing quote, product demo booking, or subscription.\n\nShikha Solutions',html:'<div style="font:15px/1.6 Arial,sans-serif"><h2>We received your enquiry</h2><p>Hello '+escape(name)+',</p><p>Thank you for sharing your requirements. We will review them and respond with an appropriate next step.</p><p>This is not a confirmed demo booking or quotation.</p><p>Shikha Solutions</p></div>',tags:[{name:'source',value:'erp-enquiry-ack'}]})}catch(err){console.error('ERP enquiry acknowledgment failed',err)}
 return res.status(200).json({ok:true});
};
