"""Membuat sitemap.xml dari data produk. Dijalankan dari folder utama website."""
import glob, html, json
from urllib.parse import quote

BASE = "https://dimensiland.com/"
urls = ["", "produk/", "produk/tanah-kavling.html", "produk/hunian-villa.html"]

for path in sorted(glob.glob("produk/data/products-*.json")):
    with open(path, encoding="utf-8") as f:
        produk = json.load(f)  # JSON rusak = proses gagal, sitemap lama aman
    nama = path.replace("\\", "/").split("/")[-1]
    for p in produk:
        if p.get("slug"):
            slug = quote(p["slug"], safe="!*'()")
            urls.append(f"produk/detail.html?category={nama}&slug={slug}")

urls = list(dict.fromkeys(urls))
baris = "".join(f"<url><loc>{html.escape(BASE + u)}</loc></url>\n" for u in urls)
with open("sitemap.xml", "w", encoding="utf-8", newline="\n") as f:
    f.write('<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
            + baris + "</urlset>\n")
print(f"{len(urls)} URL ditulis ke sitemap.xml")
