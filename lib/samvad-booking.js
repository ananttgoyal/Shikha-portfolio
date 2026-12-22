const crypto = require('crypto');
const EVENT = Object.freeze({
  id: 'samvad-ch02-20270103', amount: 199900,
  name: 'Sur & Samvad — Chapter 02 (3 January 2027)',
  dateText: 'Sunday, 3 January 2027 · 6:00–10:00 PM IST · Jaipur',
  closeAt: '2027-01-03T18:00:00+05:30'
});
function registrationOpen(now = Date.now()) {
  return Number(now) < Date.parse(EVENT.closeAt) && process.env.SUR_SAMVAD_SOLD_OUT !== 'true';
}
function bookingIdentity(email, phone, secret) {
  const digest = crypto.createHmac('sha256', secret).update(EVENT.id+'|'+String(email).toLowerCase()+'|'+phone).digest('hex');
  const reference = 'SS02-'+digest.slice(0,12).toUpperCase();
  return { reference, token: reference+'.'+digest };
}
function verifyBooking(token, email, phone, secret) {
  if(typeof token!=='string'||!secret)return null;
  const booking = bookingIdentity(email,phone,secret);
  const a=Buffer.from(token),b=Buffer.from(booking.token);
  return a.length===b.length&&crypto.timingSafeEqual(a,b)?booking.reference:null;
}
module.exports={EVENT,registrationOpen,bookingIdentity,verifyBooking};
