
const root = document.getElementById('detail-root');

const params = new URLSearchParams(location.search);

const slug = params.get('slug');
const category = params.get('category');

const esc = value =>
    String(value ?? '').replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));

const field = (label, value) => `
    <div class="detail-fact">
        <span>${label}</span>
        <strong>${esc(value || '-')}</strong>
    </div>
`;

const section = (title, value) => value ? `
    <section class="detail-description">
        <h2>${title}</h2>
        <p>${esc(value)}</p>
    </section>
` : '';

const productFiles = [
    'products-dimensi-pak-arif.json',
    'products-fliper-titipjual.json'
];

const categoryPages = {
    'products-dimensi-pak-arif.json': 'tanah-kavling.html',
    'products-fliper-titipjual.json': 'hunian-villa.html'
};

Promise.all(
    productFiles.map(file =>
        fetch('data/' + file).then(response => {
            if (!response.ok) {
                throw new Error('Gagal memuat ' + file);
            }

            return response.json();
        })
    )
)
.then(groups => {

    const item = groups
        .flat()
        .find(product => product.slug === slug);

    if (!item) {
        throw new Error('Properti tidak ditemukan');
    }

    document.title = item.judul + ' | DIMENSI LAND';
    document.querySelector('meta[name="description"]').content = (item.judul + ' - ' + item.lokasi).slice(0, 155);
    const canon = document.createElement('link');
    canon.rel = 'canonical';
    canon.href = 'https://dimensiland.com/produk/detail.html?category=' + encodeURIComponent(category || '') + '&slug=' + encodeURIComponent(slug);
    document.head.append(canon);

    document.getElementById('crumb-title').textContent =
        item.judul;

    const wa = 'https://wa.me/6287737447313?text=' +
        encodeURIComponent(
            'Halo DIMENSI LAND, saya tertarik dengan properti ' + item.judul + '. Mohon informasi lebih lanjut.'
        );

    const backPage = categoryPages[category] || 'index.html';

    root.innerHTML = `

        <div class="product-detail-layout">

            <div>

                <img
                    class="detail-main-image"
                    src="${esc(item.thumbnail)}"
                    alt="${esc(item.judul)}"
                    width="1280"
                    height="720"
                    fetchpriority="high"
                    decoding="async"
                >

                <div class="detail-content" style="margin-top:1.2rem">

                    <h2 style="font:700 1.1rem var(--font-head);color:#073b5b;margin:0 0 .8rem">
                        Informasi Properti
                    </h2>

                    <div class="detail-facts">

                        ${field('Lokasi', item.lokasi)}
                        ${(() => { const m = item.judul.match(/(\d[\d.]*)\s*m[²2]/i); return m ? field('Luas Tanah', m[1] + ' m²') : ''; })()}
                        ${item.status ? field('Status', item.status) : ''}
                        ${item.legalitas ? field('Legalitas', item.legalitas) : ''}

                        ${field(
                            'Ketinggian',
                            item.mdpl ? item.mdpl + ' mdpl' : '-'
                        )}

                        ${field('Akses Jalan', item.akses)}

                        ${field('Air', item.air)}

                        ${field('Listrik', item.listrik)}

                    </div>

                    ${section('Kondisi Properti', item.kondisi)}

                    ${section('Prospek', item.prospek)}

                    ${section('Poin Penting', item.point)}

                </div>

            </div>

            <aside class="detail-content">

                <div class="eyebrow">
                    DETAIL PROPERTI
                </div>

                <h1>${esc(item.judul)}</h1>

                <div class="detail-price">
                    ${esc(item.harga || 'Hubungi kami')}
                </div>

                <p style="color:#647b8e;line-height:1.7">
                    ${esc(item.lokasi || '')}
                </p>

                <div class="detail-actions">

                    <a
                        class="detail-wa"
                        href="${wa}"
                        target="_blank"
                        rel="noopener"
                    >
                        Hubungi WhatsApp
                    </a>

                    ${
                        item.video
                        ? `
                            <a
                                class="detail-video"
                                href="${esc(item.video)}"
                                target="_blank"
                                rel="noopener"
                            >
                                Lihat Video
                            </a>
                        `
                        : ''
                    }

                </div>

                <p style="font-size:.82rem;color:#8395a3;margin-top:1rem">
                    Informasi ditampilkan berdasarkan data properti yang tersedia.
                </p>

                <a
                    href="${backPage}"
                    style="display:inline-block;margin-top:1rem;color:#0077b6;font-weight:700;text-decoration:none"
                >
                    ← Kembali ke kategori
                </a>

            </aside>

        </div>

    `;

})
.catch(error => {

    console.error('Detail properti:', error);

    root.innerHTML = `
        <div class="empty-state">
            Detail properti tidak ditemukan atau data katalog belum dapat dimuat.
            <a href="index.html">Kembali ke katalog</a>.
        </div>
    `;

});
