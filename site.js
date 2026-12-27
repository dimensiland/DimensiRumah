// Tombol WhatsApp melayang + pelacakan klik (aktif setelah GA4 dipasang)
document.body.insertAdjacentHTML('beforeend','<a class="wa-float" href="https://wa.me/6287737447313" target="_blank" rel="noopener">WhatsApp</a>');
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||!window.gtag)return;
const n=a.href.includes('wa.me')?'klik_whatsapp':a.href.includes('detail.html')?'klik_detail_properti':a.href.startsWith('tel:')?'klik_telepon':null;
if(n)gtag('event',n,{link_url:a.href,halaman:location.pathname})});
// Menu HP
const menu=document.querySelector('.nav-menu');
if(menu){const t=document.createElement('button');t.type='button';t.className='nav-toggle';t.textContent='☰';t.setAttribute('aria-label','Buka menu');t.setAttribute('aria-expanded','false');menu.before(t);
const set=o=>{menu.classList.toggle('open',o);t.setAttribute('aria-expanded',o);t.textContent=o?'✕':'☰'};
t.onclick=()=>set(!menu.classList.contains('open'));menu.addEventListener('click',e=>{if(e.target.closest('a'))set(false)});}
document.querySelector('.wa-float').textContent=innerWidth<=760?'WA':'WhatsApp';
