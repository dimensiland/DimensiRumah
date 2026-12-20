const grid=document.getElementById('product-grid');
const search=document.getElementById('catalog-search');
const count=document.getElementById('result-count');
const sort=document.getElementById('catalog-sort');
let products=[];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function card(item){const category=grid.dataset.source;const summary=item.kondisi||item.prospek||'';return `<article class="product-card"><div class="product-image"><img src="${esc(item.thumbnail)}" alt="${esc(item.judul)}" loading="lazy" decoding="async" width="1280" height="720" onerror="this.closest('.product-image').classList.add('image-unavailable');this.remove()"></div><div class="product-card-body"><div class="product-location">${esc(item.lokasi||'Lokasi belum dicantumkan')}</div><h2>${esc(item.judul)}</h2><div class="product-price">${esc(item.harga||'Hubungi kami')}</div><p class="product-summary">${esc(summary)}</p><div class="product-card-actions"><a class="btn-detail" href="detail.html?category=${encodeURIComponent(category)}&slug=${encodeURIComponent(item.slug)}">Lihat Detail</a><a class="btn-contact" target="_blank" rel="noopener" href="https://wa.me/6287737447313?text=${encodeURIComponent('Saya tertarik dengan properti: '+item.judul)}">Hubungi</a></div></div></article>`}
function getPrice(item){
  // Ambil angka dari format seperti "Rp 325.000.000 Nett,-".
  const digits=String(item.harga??'').replace(/[^0-9]/g,'');
  return digits?Number(digits):null;
}
function render(){
  const q=(search.value||'').toLocaleLowerCase('id');
  const shown=products.filter(p=>(p.judul+' '+p.lokasi+' '+p.harga).toLocaleLowerCase('id').includes(q));
  const mode=sort?.value||'default';
  if(mode==='price-asc') shown.sort((a,b)=>{const x=getPrice(a),y=getPrice(b);return (x??Infinity)-(y??Infinity)});
  else if(mode==='price-desc') shown.sort((a,b)=>{const x=getPrice(a),y=getPrice(b);return (y??-Infinity)-(x??-Infinity)});
  else if(mode==='name-asc') shown.sort((a,b)=>String(a.judul||'').localeCompare(String(b.judul||''),'id',{sensitivity:'base'}));
  else if(mode==='name-desc') shown.sort((a,b)=>String(b.judul||'').localeCompare(String(a.judul||''),'id',{sensitivity:'base'}));
  count.textContent=`${shown.length} dari ${products.length} properti`;
  grid.innerHTML=shown.length?shown.map(card).join(''):'<div class="empty-state">Properti tidak ditemukan. Coba kata kunci lain.</div>'
}
fetch(grid.dataset.source).then(r=>{if(!r.ok)throw new Error('Data katalog tidak dapat dimuat');return r.json()}).then(data=>{products=data;render()}).catch(()=>{count.textContent='Katalog gagal dimuat';grid.innerHTML='<div class="empty-state">Data produk tidak dapat dimuat. Periksa file JSON dan jalankan website melalui web server.</div>'});
search.addEventListener('input',render);
sort?.addEventListener('change',render);