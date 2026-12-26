#!/usr/bin/env python3
"""Build modular: menyalin file JS/CSS terpisah ke docs/assets/ dan menghasilkan docs/index.html & docs/tambah.html."""
import json, base64, re, pathlib, os, shutil

root = pathlib.Path(__file__).parent
src = root / 'src'
docs = root.parent / 'docs'
assets_js = docs / 'assets' / 'js'
assets_css = docs / 'assets' / 'css'
assets_js.mkdir(parents=True, exist_ok=True)
assets_css.mkdir(parents=True, exist_ok=True)

vend = pathlib.Path('/tmp/vend/node_modules')
cache = src / 'icons.json'
if vend.exists() and os.environ.get('REBUILD_ICONS') == '1':
    logo = {n: 'data:image/svg+xml;base64,' + base64.b64encode((vend / f'devicon/icons/{n}/{n}-original.svg').read_bytes()).decode()
            for n in ['mysql', 'postgresql', 'vscode', 'chrome', 'linux']}
    ui = {}
    for n in 'mail book-open activity shield-check hard-drive trophy settings house laptop zap brain star wallet shopping-cart key rotate-ccw send play globe database layout-grid users user save download'.split():
        s = (vend / f'lucide-static/icons/{n}.svg').read_text()
        ui[n] = re.sub(r'\s+', ' ', s[s.index('>', s.index('<svg')) + 1:s.rindex('</svg>')]).strip()
    cache.write_text(json.dumps({'logo': logo, 'ui': ui}))

# Salin CSS & semua modul JS terpisah ke docs/assets/
shutil.copy2(src / 'app.css', assets_css / 'app.css')
(assets_js / 'icons.js').write_text('const ICONS = ' + (src / 'icons.json').read_text() + ';\n')

js_files = ['gerbang.js', 'layar.js', 'jendela.js', 'usil.js', 'perabot.js', 'kamar2.js', 'alam.js', 'balon.js', 'suara.js', 'rumah.js', 'bareng.js', 'jalur.js', 'tivi.js', 'tas.js', 'film.js', 'kamar3.js', 'engine.js', 'missions.js', 'autogen.js', 'gfx3d.js', 'room3d.js', 'social_phone.js', 'phone.js', 'mabar.js', 'apps.js', 'career.js', 'ide.js', 'app.js', 'guide.js', 'pandu.js', 'extras.js', 'incident3d.js', 'cinema.js', 'cerita3d.js', 'rias.js', 'wardrobe.js', 'anime.js', 'human.js', 'studio.js', 'scenery.js', 'home.js', 'warga.js', 'suasana.js', 'kasih.js', 'dunia.js', 'benda.js', 'laptop.js', 'perintah.js', 'telepon.js', 'jendelan.js', 'dapur.js', 'obrolan.js', 'rumahku.js', 'pergi.js', 'hp.js', 'raipee.js', 'harian.js', 'mulai.js', 'halaman.js', 'komplek.js', 'musim.js', 'ekspresi.js', 'akademi.js', 'bantuan.js', 'tambah.js']
for f in js_files:
    p = src / f
    if p.exists():
        shutil.copy2(p, assets_js / f)

def build(out, tpl, *scripts):
    html = (src / tpl).read_text()
    css_link = '<link rel="stylesheet" href="assets/css/app.css">'
    tags = '\n'.join(f'<script src="assets/js/{s}"></script>' for s in scripts if (assets_js / s).exists())
    html = html.replace('<style>/*CSS*/</style>', css_link)
    html = html.replace('/*CSS*/', '')
    html = html.replace('const ICONS = /*ICONS*/;', '')
    html = html.replace('/*JS*/', '')
    # Sisipkan tag <script> sebelum </body>
    html = re.sub(r'<script>\s*</script>', tags, html, count=1)
    (docs / out).write_text(html)
    print(f'{out}: {len(html)//1024} KB (modular, {len(scripts)} scripts)')

build('index.html', 'index.tpl.html', 'icons.js', 'gerbang.js', 'layar.js', 'jendela.js', 'usil.js', 'perabot.js', 'kamar2.js', 'alam.js', 'balon.js', 'suara.js', 'rumah.js', 'bareng.js', 'jalur.js', 'tivi.js', 'tas.js', 'film.js', 'kamar3.js', 'engine.js', 'missions.js', 'autogen.js', 'gfx3d.js', 'room3d.js', 'mabar.js', 'social_phone.js', 'phone.js', 'apps.js', 'career.js', 'ide.js', 'app.js', 'guide.js', 'pandu.js', 'extras.js', 'incident3d.js', 'cinema.js', 'cerita3d.js', 'rias.js', 'wardrobe.js', 'anime.js', 'human.js', 'studio.js', 'scenery.js', 'home.js', 'warga.js', 'suasana.js', 'kasih.js', 'dunia.js', 'benda.js', 'laptop.js', 'perintah.js', 'telepon.js', 'jendelan.js', 'dapur.js', 'obrolan.js', 'rumahku.js', 'pergi.js', 'hp.js', 'raipee.js', 'harian.js', 'mulai.js', 'halaman.js', 'komplek.js', 'musim.js', 'ekspresi.js', 'akademi.js', 'bantuan.js')
build('tambah.html', 'tambah.tpl.html', 'icons.js', 'engine.js', 'missions.js', 'tambah.js')
