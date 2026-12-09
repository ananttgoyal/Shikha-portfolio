// December 2026 navigation: industry pages remain accessible as homepage proof cards.
(()=>{const nav=document.querySelector('.site-nav .site-menu');if(!nav)return;
const who=[...nav.querySelectorAll('details.site-dropdown')].find(el=>/Who We Help/i.test(el.querySelector('summary')?.textContent||''));if(who){const link=document.createElement('a');link.href='/#who-we-help';link.textContent="Industries";who.replaceWith(link)}
const whoAnchor=nav.querySelector('a[href="/#who-we-help"]');if(whoAnchor)whoAnchor.textContent='Industries';
if(!nav.querySelector('a[href="/#real-work"]')){const a=document.createElement('a');a.href='/#real-work';a.textContent='Case Studies';whoAnchor?whoAnchor.insertAdjacentElement('beforebegin',a):nav.insertBefore(a,nav.firstChild)}
const work=[...nav.querySelectorAll('details.site-dropdown')].find(el=>/Work With Us/i.test(el.querySelector('summary')?.textContent||''));if(work){const links=work.querySelector('.site-dropdown-links');if(links&&!links.querySelector('a[href="/erp-crm.html"]')){const link=document.createElement('a');link.href='/erp-crm.html';link.textContent='ERP & CRM';const service=links.querySelector('a[href="/services.html"]');service?service.insertAdjacentElement('afterend',link):links.appendChild(link)}}
})();

(()=>{const root=document.querySelector('.site-nav');if(!root)return;const resources=[...root.querySelectorAll('.site-dropdown')].find(d=>{const s=d.querySelector('summary');return s&&s.textContent.includes('Resources')});if(resources&&!resources.querySelector('a[href="/free-tools"]')){const links=resources.querySelector('.site-dropdown-links');if(links){const a=document.createElement('a');a.href='/free-tools';a.textContent='Free Tools & Sheets';links.insertBefore(a,links.firstChild)}}if(resources&&!resources.querySelector('a[href="/coaching-admissions-calculator"]')){const links=resources.querySelector('.site-dropdown-links');if(links){const a=document.createElement('a');a.href='/coaching-admissions-calculator';a.textContent='Admissions Calculator';const after=links.querySelector('a[href="/free-tools"]');if(after)after.insertAdjacentElement('afterend',a);else links.insertBefore(a,links.firstChild)}}const toggle=root.querySelector('.site-menu-toggle'),menu=root.querySelector('.site-menu'),groups=[...root.querySelectorAll('details')];function close(){menu.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open menu');groups.forEach(g=>g.open=false)}toggle.addEventListener('click',()=>{const open=menu.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close menu':'Open menu')});groups.forEach(g=>g.addEventListener('toggle',()=>{if(g.open)groups.filter(other=>other!==g).forEach(other=>other.open=false)}));root.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('click',e=>{if(!root.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&root.contains(document.activeElement)){close();toggle.focus()}})})();
(()=>{const paths={"chevron":"<path d=\"m6 9 6 6 6-6\"/>","arrow":"<path d=\"M5 12h14m-6-6 6 6-6 6\"/>","phone":"<path d=\"M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L9 11a16 16 0 0 0 4 4l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z\"/>","mail":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"m3 6 9 7 9-7\"/>","map":"<path d=\"M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/>","instagram":"<rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"5\"/><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M17.5 6.5h.01\"/>","youtube":"<rect x=\"2\" y=\"5\" width=\"20\" height=\"14\" rx=\"4\"/><path d=\"m10 9 5 3-5 3Z\"/>","linkedin":"<rect x=\"3\" y=\"9\" width=\"4\" height=\"12\" rx=\".5\"/><circle cx=\"5\" cy=\"5\" r=\"2\"/><path d=\"M11 21V9h4v2c1-3 6-3 6 2v8m-6 0v-7\"/>","whatsapp":"<path d=\"M21 11.5a9 9 0 0 1-13.3 8L3 21l1.5-4.7A9 9 0 1 1 21 11.5Z\"/><path d=\"m8 7 2 3-1 1c1 2 2 3 4 4l1-1 3 2c-1 3-4 2-7-1S5 8 8 7Z\"/>","book":"<path d=\"M12 5c-3-2-7-2-10-1v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1Zm0 0v15\"/>","briefcase":"<rect x=\"3\" y=\"7\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12a23 23 0 0 0 18 0m-9 0v3\"/>"};const svg=k=>'<svg class="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+paths[k]+'</svg>';document.querySelectorAll('.site-dropdown summary span[aria-hidden]').forEach(e=>{e.classList.add('site-chevron');e.innerHTML=svg('chevron')});document.querySelectorAll('a').forEach(a=>{if(a.querySelector('.ui-icon'))return;const text=a.textContent.trim(),href=a.getAttribute('href')||'';let key;if(/^(Instagram|YouTube|LinkedIn|WhatsApp)(\s|$|↗)/i.test(text)&&!a.classList.contains('video-card'))key=text.match(/^(Instagram|YouTube|LinkedIn|WhatsApp)/i)[1].toLowerCase();else if(a.classList.contains('contact-item'))key=href.startsWith('mailto:')?'mail':href.startsWith('tel:')?'phone':'map';if(key){a.classList.add('has-ui-icon');a.insertAdjacentHTML('afterbegin',svg(key))}});document.querySelectorAll('.audience-card h3').forEach(h=>{if(!h.querySelector('svg'))h.insertAdjacentHTML('afterbegin',svg(/coaching/i.test(h.textContent)?'book':'briefcase'))});})();


/* Keep the Resources dropdown consistent on legacy industry pages too. */
(()=>{
  const menu=document.querySelector('.site-nav .site-menu');
  if(!menu)return;
  const resource=[...menu.querySelectorAll('details.site-dropdown')].find(d=>/Resources/i.test(d.querySelector('summary')?.textContent||''));
  const links=resource?.querySelector('.site-dropdown-links');
  if(!links)return;
  const preferred=[
    ['/sur-samvad.html','Sur & Samvad · Monthly Founders Table'],
    ['/founder-insights.html','Articles & Insights'],
    ['/free-tools','Free Tools & Sheets'],
    ['/videos.html','Videos & Meri Kahani'],
    ['/coaching-admissions-calculator','Admissions Calculator'],
    ['/coaching-growth-score','Coaching Growth Score'],
    ['/pehla-darwaza','Pehla Darwaza Method']
  ];
  preferred.forEach(([href,label])=>{
    const anchor=[...links.querySelectorAll('a[href]')].find(a=>a.getAttribute('href')===href);
    if(anchor){anchor.textContent=label;links.appendChild(anchor);}
  });
})();


/* Consistent, short navigation across the homepage and legacy industry/service pages. */
(()=>{
  const menu=document.querySelector('.site-nav .site-menu');
  if(!menu)return;
  const labels=[
    ['/#real-work','Case Studies'],
    ['/#who-we-help','Industries'],
    ['/#founder','About'],
    ['/business-health.html','Free Growth Score']
  ];
  for(const [href,label] of labels){
    const a=[...menu.querySelectorAll('a[href]')].find(link=>link.getAttribute('href')===href);
    if(a){
      a.textContent=label;
      if(href==='/business-health.html')a.setAttribute('aria-label','Free Business Growth Score');
    }
  }
  const services=[...menu.querySelectorAll('details.site-dropdown')].find(d=>
    d.querySelector('a[href="/services.html"]')||
    /^(?:Work With Us|Services)/i.test(d.querySelector('summary')?.textContent?.trim()||'')
  );
  const summary=services?.querySelector('summary');
  if(summary){
    const firstText=[...summary.childNodes].find(n=>n.nodeType===3);
    if(firstText)firstText.textContent='Services ';
  }
})();
