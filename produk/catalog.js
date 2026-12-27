const grid=document.getElementById('product-grid');
const search=document.getElementById('catalog-search');
const count=document.getElementById('result-count');
const sort=document.getElementById('catalog-sort');
let products=[];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function card(item){const category=grid.dataset.source;const summary=item.kondisi||item.prospek||'';return `<article class="product-card"><div class="product-image"><img src="${esc(item.thumbnail)}" alt="${esc(item.judul)}" loading="lazy" decoding="async" width="1280" height="720" onerror="this.closest('.product-image').classList.add('image-unavailable');this.remove()"></div><div class="product-card-body">${item.status?`<strong>${esc(item.status)}</strong>`:''}<div class="product-location">${esc(item.lokasi||'Lokasi belum dicantumkan')}</div><h2>${esc(item.judul)}</h2><div class="product-price">${esc(item.harga||'Hubungi kami')}</div><p class="product-summary">${esc(summary)}</p><div class="product-card-actions"><a class="btn-detail" href="detail.html?category=${encodeURIComponent(category)}&slug=${encodeURIComponent(item.slug)}">Lihat Detail</a><a class="btn-contact" target="_blank" rel="noopener" href="https://wa.me/6287737447313?text=${encodeURIComponent('Halo DIMENSI LAND, saya tertarik dengan properti '+item.judul+'. Mohon informasi lebih lanjut.')}">Hubungi</a></div></div></article>`}
const num=s=>Number(String(s).replace(/\./g,'').replace(',','.'));
function getArea(p){const m=String(p.judul).match(/(\d[\d.]*)\s*m[²2]/i);return p.luas?Number(p.luas):m?num(m[1]):null}
function getPrice(p){
  const h=String(p.harga??''),m=h.match(/\d[\d.]*/);if(!m)return null;
  if(!/\/\s*m/i.test(h))return num(m[0]);
  const a=getArea(p);return a?num(m[0])*a:null; // harga per m²: estimasi total
}
const AREAS=['Kulon Progo','Sleman','Bantul','Gunungkidul','Magelang','Purworejo'];
const region=p=>AREAS.find(a=>String(p.lokasi).includes(a))||'Lainnya';
let limit=12,box;
function setup(){
  const sel=(id,label,opts)=>`<select id="${id}" class="catalog-sort" aria-label="${label}"><option value="">${label}</option>${opts.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select>`;
  box=document.createElement('div');box.className='catalog-filters';
  box.innerHTML=sel('f-region','Semua lokasi',[...new Set(products.map(region))].sort().map(x=>[x,x]))
   +sel('f-price','Semua harga',[['0-150000000','s.d. Rp150 jt'],['150000001-300000000','Rp150–300 jt'],['300000001-500000000','Rp300–500 jt'],['500000001-','Di atas Rp500 jt']])
   +sel('f-area','Semua luas',[['0-500','s.d. 500 m²'],['501-1000','501–1.000 m²'],['1001-2000','1.001–2.000 m²'],['2001-','Di atas 2.000 m²']])
   +(products.some(p=>p.status)?sel('f-status','Semua status',['AVAILABLE','BOOKED','SOLD'].map(x=>[x,x])):'');
  grid.before(box);box.addEventListener('change',()=>{limit=12;render()});
  sort?.insertAdjacentHTML('beforeend','<option value="area-asc">Luas terkecil</option><option value="area-desc">Luas terbesar</option>');
  const more=document.createElement('button');more.id='load-more';more.className='hero-button';more.textContent='Muat lebih banyak';
  more.onclick=()=>{limit+=12;render()};grid.after(more);
}
const inRange=(v,r)=>{if(!r)return true;const [a,b]=r.split('-');return v!=null&&v>=+a&&(!b||v<=+b)};
const val=id=>document.getElementById(id)?.value||'';
function render(){
  const q=(search.value||'').toLocaleLowerCase('id');
  const shown=products.filter(p=>(p.judul+' '+p.lokasi+' '+p.harga).toLocaleLowerCase('id').includes(q)&&(!val('f-region')||region(p)===val('f-region'))&&inRange(getPrice(p),val('f-price'))&&inRange(getArea(p),val('f-area'))&&(!val('f-status')||p.status===val('f-status')));
  const mode=sort?.value||'default';
  if(mode==='price-asc') shown.sort((a,b)=>{const x=getPrice(a),y=getPrice(b);return (x??Infinity)-(y??Infinity)});
  else if(mode==='price-desc') shown.sort((a,b)=>{const x=getPrice(a),y=getPrice(b);return (y??-Infinity)-(x??-Infinity)});
  else if(mode==='name-asc') shown.sort((a,b)=>String(a.judul||'').localeCompare(String(b.judul||''),'id',{sensitivity:'base'}));
  else if(mode==='name-desc') shown.sort((a,b)=>String(b.judul||'').localeCompare(String(a.judul||''),'id',{sensitivity:'base'}));
  if(mode.startsWith('area')){const d=mode==='area-asc'?1:-1;shown.sort((a,b)=>(getArea(a)==null)-(getArea(b)==null)||d*(getArea(a)-getArea(b)))}
  document.getElementById('load-more').hidden=shown.length<=limit;
  count.textContent=`${shown.length} dari ${products.length} properti`;
  grid.innerHTML=shown.length?shown.slice(0,limit).map(card).join(''):'<div class="empty-state">Properti tidak ditemukan. Coba kata kunci lain.</div>'
}
fetch('data/'+grid.dataset.source).then(r=>{if(!r.ok)throw new Error('Data katalog tidak dapat dimuat');return r.json()}).then(data=>{products=data;setup();render()}).catch(()=>{count.textContent='Katalog gagal dimuat';grid.innerHTML='<div class="empty-state">Data produk tidak dapat dimuat. Periksa file JSON dan jalankan website melalui web server.</div>'});
search.addEventListener('input',()=>{limit=12;render()});
sort?.addEventListener('change',render);