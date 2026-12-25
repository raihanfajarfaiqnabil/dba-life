#!/usr/bin/env python3
"""Gabungkan src/ menjadi index.html dan tambah.html (masing-masing 1 file)."""
import json, base64, re, pathlib, os
root = pathlib.Path(__file__).parent; src = root/'src'
vend = pathlib.Path('/tmp/vend/node_modules'); cache = src/'icons.json'
if vend.exists() and os.environ.get('REBUILD_ICONS') == '1':   # ikon di-cache di icons.json
    logo = {n: 'data:image/svg+xml;base64,' + base64.b64encode((vend/f'devicon/icons/{n}/{n}-original.svg').read_bytes()).decode()
            for n in ['mysql','postgresql','vscode','chrome','linux']}
    ui = {}
    for n in 'mail book-open activity shield-check hard-drive trophy settings house laptop zap brain star wallet shopping-cart key rotate-ccw send play globe database layout-grid users user save download'.split():
        s = (vend/f'lucide-static/icons/{n}.svg').read_text()
        ui[n] = re.sub(r'\s+', ' ', s[s.index('>', s.index('<svg'))+1:s.rindex('</svg>')]).strip()
    cache.write_text(json.dumps({'logo': logo, 'ui': ui}))
read = lambda n: (src/n).read_text()
def build(out, tpl, *js):
    html = read(tpl).replace('/*CSS*/', read('app.css')).replace('/*ICONS*/', read('icons.json')).replace('/*JS*/', '\n'.join(map(read, js)))
    (root.parent/'docs'/out).write_text(html); print(out, len(html)//1024, 'KB')
build('index.html', 'index.tpl.html', 'engine.js', 'missions.js', 'room3d.js', 'app.js')
build('tambah.html', 'tambah.tpl.html', 'engine.js', 'missions.js', 'tambah.js')
