(function () {
  'use strict';
  // Plan in whole deals, moving backwards stage by stage. Keep scenarios as expected values.
  const up = n => Math.ceil(n - Math.max(1, Math.abs(n)) * Number.EPSILON * 8);
  const plan = ({target, period, deal, days, connect, qualify, meeting, close, attempts, capacity}) => {
    const monthly = target / period, deals = up(monthly / deal);
    const meetings = up(deals / (close / 100));
    const qualified = up(meetings / (meeting / 100));
    const connected = up(qualified / (qualify / 100));
    const leads = up(connected / (connect / 100));
    const dailyLeads = up(leads / days), dailyCalls = up(dailyLeads * attempts);
    return {monthly,deals,meetings,qualified,connected,leads,dailyLeads,dailyCalls,dailyMeetings:up(meetings / days),team:up(dailyCalls / capacity),overall:connect*qualify*meeting*close/1000000,deal,close};
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = plan;
  if (typeof document === 'undefined') return;
  const $ = id => document.getElementById(id);
  const form = $('sales-form'), result = $('sales-results'), error = $('sales-error');
  if (!form) return;
  const number = new Intl.NumberFormat('en-IN', {maximumFractionDigits:2});
  const currency = new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:0});
  const scenario = $('scenario');
  const metrics = ['monthly','deals','overall','leads','connected','qualified','meetings','funnel-deals','daily-leads','daily-calls','daily-meetings','team','scenario-base','scenario-new','scenario-delta'];
  let current = null;
  const set = (id, value) => { $(id).textContent = value; };
  function invalidate(message) {
    current=null; error.hidden=false; error.textContent=message;
    metrics.forEach(id=>set(id,'—'));
    result.querySelectorAll('.sales-track i').forEach(bar=>bar.style.width='0%');
    set('plan-note','Enter valid assumptions to see your plan.');
  }
  function renderScenario() {
    const rate=Number(scenario.value);
    set('scenario-percent', number.format(rate)+'%');
    if(!current) return;
    const base=current.meetings * current.close / 100 * current.deal;
    const next=current.meetings * rate / 100 * current.deal;
    const delta=(rate/current.close-1)*100;
    set('scenario-base',currency.format(base));set('scenario-new',currency.format(next));
    set('scenario-delta',(delta>0?'+':'')+number.format(delta)+'% expected revenue at the same meeting volume');
  }
  function render() {
    if(!form.checkValidity()) { invalidate('Please enter values within the allowed ranges. All four conversion rates must be above 0% and no more than 100%.'); return; }
    const keys=['target','period','deal','days','connect','qualify','meeting','close','attempts','capacity'];
    const values=Object.fromEntries(keys.map(id=>[id,Number($(id).value)]));
    if(keys.some(key=>!Number.isFinite(values[key])||values[key]<=0)) {invalidate('Please enter positive numbers for all fields.'); return;}
    const p=plan(values);
    if(Object.values(p).some(v=>!Number.isFinite(v)||v>1e12)||p.leads<1){invalidate('These assumptions produce an excessively large target. Try a smaller target or more realistic conversion rates.');return;}
    current=p;error.hidden=true;
    const overallFormat = p.overall>=0.01 ? number.format(p.overall) : p.overall.toPrecision(3);
    set('monthly',currency.format(p.monthly));set('deals',number.format(p.deals));set('overall',overallFormat+'%');
    [['leads',p.leads],['connected',p.connected],['qualified',p.qualified],['meetings',p.meetings],['funnel-deals',p.deals],['daily-leads',p.dailyLeads],['daily-calls',p.dailyCalls],['daily-meetings',p.dailyMeetings],['team',p.team]].forEach(([id,v])=>set(id,number.format(v)));
    const bars=result.querySelectorAll('.sales-track i');
    [p.leads,p.connected,p.qualified,p.meetings,p.deals].forEach((v,i)=>{bars[i].style.width=(v/p.leads*100)+'%';});
    set('plan-note','Whole monthly deal target: '+currency.format(p.deals*p.deal)+'. Daily workload and team size are rounded up. This is a planning estimate, not guaranteed revenue.');
    renderScenario();
  }
  form.addEventListener('input',render);
  form.addEventListener('change',render);
  form.addEventListener('submit',e=>{e.preventDefault();render();if(current&&window.matchMedia('(max-width:760px)').matches) result.scrollIntoView({behavior:'smooth',block:'start'});});
  form.addEventListener('reset',()=>{setTimeout(()=>{scenario.value='30';render();},0);});
  scenario.addEventListener('input',renderScenario);
  $('print-plan').addEventListener('click',()=>window.print());
  render();
})();