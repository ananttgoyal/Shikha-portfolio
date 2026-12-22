const {normalizePhone,parseBody,attribution}=require('../lib/lead-utils');
const {EVENT,registrationOpen,bookingIdentity}=require('../lib/samvad-booking');
const ORIGINS=new Set(['https://www.shikhasolutions.com','https://shikhasolutions.com']);
const FROM='Sur & Samvad | Shikha Solutions <hello@shikhasolutions.com>';
const OWNER='shikhasolutionsin@gmail.com';
const clean=(x,n=250)=>String(x==null?'':x).replace(/[\r\n\t]+/g,' ').trim().slice(0,n);
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const emailOk=s=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
async function send(apiKey,payload) {
 const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(!response.ok)throw Error('Mail delivery failed: '+response.status);
}
module.exports=async function handler(req,res) {
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({ok:false,error:'Method not allowed'});}
 if(req.headers.origin&&!ORIGINS.has(req.headers.origin)&&!(process.env.VERCEL_ENV!=='production'&&/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(req.headers.origin)))return res.status(403).json({ok:false,error:'Origin not allowed'});
 if(Number(req.headers['content-length']||0)>16000)return res.status(413).json({ok:false,error:'Request too large'});
 if(!registrationOpen())return res.status(409).json({ok:false,error:'Chapter 02 registrations are closed.'});
 if(!process.env.RESEND_API_KEY||!process.env.RAZORPAY_KEY_ID||!process.env.RAZORPAY_KEY_SECRET)return res.status(503).json({ok:false,error:'Online registration or payment is temporarily unavailable. Please contact Shikha Solutions on WhatsApp.'});
 let body;try{body=parseBody(req)}catch{return res.status(400).json({ok:false,error:'Invalid request'});}
 if(!body||typeof body!=='object'||clean(body.website))return res.status(400).json({ok:false,error:'Invalid request'});
 const name=clean(body.name,100),email=clean(body.email,180).toLowerCase(),phone=normalizePhone(body.phone),business=clean(body.business,150),challenge=clean(body.challenge,500);
 const consent=body.consent===true||body.consent==='true',noPitch=body.noPitch===true||body.noPitch==='true';
 if(!name||!emailOk(email)||!phone||!business||challenge.length<10||!consent||!noPitch)return res.status(400).json({ok:false,error:'Please complete every field, enter a valid Indian WhatsApp number, and accept the event commitments.'});
 const booking=bookingIdentity(email,phone,process.env.RAZORPAY_KEY_SECRET);
 const payUrl='/pay/?item=sur-samvad&booking='+encodeURIComponent(booking.token);
 const fullPayUrl='https://www.shikhasolutions.com'+payUrl;
 const fields=[['Booking reference',booking.reference],['Edition',EVENT.name],['Date / time',EVENT.dateText],['Fee','₹1,999'],['Founder',name],['Email',email],['WhatsApp',phone],['Business',business],['Business challenge',challenge],['Consent','Event-related contact and no-pitch commitment'],['Payment status','Not paid — secure payment link issued'],...Object.entries(attribution(body)).filter(([,v])=>v)];
 const plain=fields.map(([k,v])=>k+': '+v).join('\n');
 const rows=fields.map(([k,v])=>'<tr><td style="padding:9px;border-bottom:1px solid #eee;color:#687083;vertical-align:top">'+esc(k)+'</td><td style="padding:9px;border-bottom:1px solid #eee">'+esc(v)+'</td></tr>').join('');
 try{
  await send(process.env.RESEND_API_KEY,{from:FROM,to:[OWNER],reply_to:email,subject:'Chapter 02 application '+booking.reference+' — '+name,html:'<div style="font-family:Arial,sans-serif;max-width:680px;margin:auto"><div style="background:#101d32;color:#e2be82;padding:22px"><h2>Sur &amp; Samvad · Chapter 02</h2><p>New registration details</p></div><table style="border-collapse:collapse;width:100%">'+rows+'</table><p>Match this application reference with the Razorpay payment receipt. Do not count an unpaid application as a confirmed seat.</p></div>',text:plain,tags:[{name:'source',value:'sur-samvad-ch02-application'}]});
 }catch(e){console.error('Chapter 02 owner notification failed',e.message);return res.status(502).json({ok:false,error:'Your details could not be saved. Please try again or contact us.'});}
 let confirmationSent=true;
 try{
  await send(process.env.RESEND_API_KEY,{from:FROM,to:[email],reply_to:OWNER,subject:'Sur & Samvad Chapter 02 — Pay ₹1,999 to complete your booking',html:'<div style="font-family:Arial,sans-serif;background:#f7f3ec;padding:24px;color:#172b44"><div style="max-width:620px;margin:auto;background:#fff;padding:30px;border-top:5px solid #b68b51"><h2>Thank you, '+esc(name)+'!</h2><p>Your details for Sur &amp; Samvad Chapter 02 have been received.</p><p><strong>'+esc(EVENT.dateText)+'</strong><br>Booking reference: '+esc(booking.reference)+'<br>Fee: ₹1,999</p><p><a style="display:inline-block;background:#101d32;color:white;padding:13px 20px;text-decoration:none;border-radius:6px" href="'+esc(fullPayUrl)+'">Pay ₹1,999 securely via Razorpay</a></p><p>There is no application approval wait. Your seat is confirmed after successful payment verification. The exact venue and joining details will be shared privately after confirmation.</p><p>No pitches. Real founder conversations.</p><p>Warmly,<br>Aanant Goyal<br>Shikha Solutions</p></div></div>',text:'Hi '+name+',\n\nYour registration details are received for Chapter 02: '+EVENT.dateText+'.\nReference: '+booking.reference+'\nPay ₹1,999 securely: '+fullPayUrl+'\nYour seat is confirmed after successful payment verification. Exact venue details will be shared privately after confirmation.\n\nShikha Solutions',tags:[{name:'source',value:'sur-samvad-ch02-ack'}]});
 }catch(e){console.error('Chapter 02 acknowledgement failed',e.message);confirmationSent=false;}
 return res.status(200).json({ok:true,reference:booking.reference,payUrl,confirmationSent});
};
