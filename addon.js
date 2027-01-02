// Put your Worker's address here (no slash at the end)
const API='https://openbullitt-api.openbullitt.workers.dev';
(()=>{
const LIVE=!API.startsWith('PASTE'); // server features stay off until a Worker address is set
const call=async(path,body)=>{const r=await fetch(API+'/api/'+path,body&&{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});const j=await r.json();if(!r.ok)throw new Error(j.message);return j};
const el=(t,text,cls)=>{const e=document.createElement(t);e.textContent=text||'';if(cls)e.className=cls;return e};
const note=(after,text)=>{let p=after.parentNode.querySelector('.ob-out');if(!p){p=el('p','','small ob-out');after.after(p)}p.textContent=text};
document.addEventListener('submit',e=>{const f=e.target,mail=f.querySelector('input[type=email]');if(true||!mail||f.dataset.ob||!(f.matches('.brief-inline-form')||location.pathname.startsWith('/brief')))return;
  e.preventDefault();e.stopImmediatePropagation();note(f,'Working…');call('subscribe',{email:mail.value}).then(j=>note(f,j.message)).catch(x=>note(f,x.message))},true);
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="mailto:"]');if(!a||!a.href.includes('Road%20report'))return;
  if(!LIVE)return;
  e.preventDefault();e.stopImmediatePropagation();
  const q=new URL(a.href).search,p=new URLSearchParams(q),body=p.get('body')||'',at=body.match(/(3[78]\.\d{3,})[^\d-]{1,40}?(-8[56]\.\d{3,})/);
  if(!at){location.href=a.href;return}
  const subject=(p.get('subject')||'').replace('Road report: ','').split(', ');
  note(a,'Saving…');call('report',{type:subject[0],road:subject.slice(1).join(', '),note:body,lat:at[1],lng:at[2]}).then(j=>note(a,j.message)).catch(x=>{note(a,x.message+' Opening email instead.');location.href=a.href})},true);
function box(main,title,field,path,send){
  const f=el('form','','card ob-box');f.dataset.ob=1;f.dataset.path=location.pathname;const input=el(field==='textarea'?'textarea':'input','','input');
  if(field==='number'){input.type='number';input.min=1;input.max=500;input.value=10}input.required=true;input.setAttribute('aria-label',title);
  const out=el('p');out.style.whiteSpace='pre-wrap';f.append(el('h3',title),input,el('button',send,'btn primary'),out);
  f.onsubmit=e=>{e.preventDefault();out.textContent='Working…';call(path,path==='ask'?{question:input.value}:{amount:input.value}).then(j=>j.url?location.href=j.url:out.textContent=j.message).catch(x=>out.textContent=x.message)};
  main.append(f)}
function run(){
  const main=document.querySelector('main');if(!main)return;const path=location.pathname;
  if(LIVE)document.querySelectorAll('.brief-inline-form button[disabled]').forEach(b=>b.disabled=false);
  document.querySelectorAll('.ob-box').forEach(x=>{if(x.dataset.path!==path)x.remove()});
  if(path!=='/roads/report'&&main.querySelector('.ob-box'))return;
  if(false&&path==='/ask'){main.querySelectorAll('.empty').forEach(x=>{const c=x.closest('.card');if(c)c.style.display='none'});box(main,'Ask a question','textarea','ask','Ask')}
  if(path==='/support'){
    if(!document.getElementById('stripe-bb')){const s=document.createElement('script');s.id='stripe-bb';s.async=true;s.src='https://js.stripe.com/v3/buy-button.js';document.head.append(s)}
    const d=el('div','','card ob-box');d.dataset.path=path;const b=document.createElement('stripe-buy-button');
    b.setAttribute('buy-button-id','buy_btn_1UsQY5JfwVGDJmFvNHIBddUb');
    b.setAttribute('publishable-key','pk_live_51UqUDaJfwVGDJmFvIOn1yazMxlRmIevUMOxVqGUtrbJhMNMmFBC87pF4YjLqklXHT1aNaFVAyQNyVgkWy06l6uhd006Js5E2iB');
    d.append(b);main.append(d)}
  if(path==='/roads/report'){
    const m=main.querySelector('a[href^="mailto:"][href*="Road%20report"]');
    if(m&&!main.querySelector('.ob-alt')){const u=new URL(m.href),q=new URLSearchParams(u.search),d=el('p','No email app? ','small ob-alt');
      const g=el('a','Send with Gmail');g.target='_blank';g.rel='noopener';
      g.onclick=()=>{const c=new URL(main.querySelector('a[href*="Road%20report"]').href),p=new URLSearchParams(c.search);g.href='https://mail.google.com/mail/?view=cm&fs=1&'+new URLSearchParams({to:c.pathname,su:p.get('subject'),body:p.get('body')})};
      g.href='https://mail.google.com/';d.append(g);m.after(d)}
    if(LIVE&&!main.querySelector('.ob-box')){const d=el('div','','card ob-box');d.dataset.path=path;d.append(el('h3','Recent reports'));main.append(d);
      call('reports').then(l=>l.slice(0,20).forEach(r=>d.append(el('p',`${r.type}: ${r.road} (${r.status})`)))).catch(()=>{})}}
}
new MutationObserver(run).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});run();
})();
