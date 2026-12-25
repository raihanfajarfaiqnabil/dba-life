# Uji browser: semua misi lewat UI, tampilan HP/laptop, dan panel pengajar.
import re, pathlib, http.server, threading, functools
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent / 'docs'
V = pathlib.Path('/tmp/vend/node_modules/sql.js/dist')
THREE_DIR = pathlib.Path('/tmp/vend/node_modules/three')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(Q, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()

def cdn(route):
    name = route.request.url.split('/')[-1]
    route.fulfill(path=str(V / name), content_type='application/wasm' if name.endswith('wasm') else 'application/javascript',
                  headers={'Access-Control-Allow-Origin': '*'})

def three_cdn(route):
    rel = route.request.url.split('three@0.160.0/', 1)[-1].split('?')[0]
    p = THREE_DIR / rel
    if p.exists():
        route.fulfill(path=str(p), content_type='application/javascript', headers={'Access-Control-Allow-Origin': '*'})
    else:
        route.abort()

with sync_playwright() as p:
    b = p.chromium.launch()
    errors = []
    def page(w, h, touch=False):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch)
        c.route('https://cdnjs.cloudflare.com/ajax/libs/sql.js/**', cdn)
        c.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', three_cdn)
        c.route(re.compile(r'font-awesome|gstatic|firebase(io|database)|googleapis|ytimg|youtube'), lambda r: r.abort())  # isolasi offline E2E
        pg = c.new_page()
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.on('dialog', lambda d: d.accept())
        pg.goto('http://127.0.0.1:8765/index.html')
        pg.wait_for_selector('#scene svg')
        return pg

    pg = page(1280, 800)
    pg.wait_for_timeout(1200)
    pg.evaluate("document.querySelector('#storyOverlay [data-sskip]')?.click(); document.querySelector('#tutCard [data-skip]')?.click()")
    pg.evaluate("Gfx3D.setQuality('high'); Gfx3D.setQuality('low'); Gfx3D.setQuality('high')")
    pg.wait_for_timeout(600)
    pg.screenshot(path='/tmp/s1.png')
    ids = pg.evaluate('MISSIONS.map(m=>m.id)')
    failed = []
    for i in ids:
        early = pg.evaluate("""async i=>{P.energy=100;accept(i);const m=mission();
          if(m.app==='web'){await submit()}return !!P.done[i]}""", i)
        if pg.evaluate("mission().app") == 'web':
            pg.fill('.win textarea[aria-label="Editor kode website"]', pg.evaluate('mission().solution'))
        else:
            pg.evaluate("""()=>{const t=document.querySelector('textarea[aria-label="Editor SQL"]');t.value=mission().solution;t.oninput();
              t.closest('.body').querySelector('[data-run]').click()}""")
        pg.evaluate('async()=>{P.energy=100;await submit()}')
        if early or not pg.evaluate('i=>!!P.done[i]', i): failed.append((i, early))
    print('misi:', len(ids), 'gagal:', failed)
    for k in ['erd', 'monitor', 'users', 'backup', 'files', 'term', 'board', 'materi', 'browser', 'settings', 'mail', 'review', 'dane', 'netcfg', 'social', 'phone', 'shop', 'xampp', 'pma', 'herd', 'youtube', 'freelance', 'bills', 'incident', 'exam', 'duel']:
        pg.evaluate('k=>launch(k)', k)
    pg.evaluate('openAccount()'); pg.evaluate("document.querySelector('#modal [data-close]').click()")
    pg.evaluate('openMenu()'); pg.evaluate("document.querySelector('#modal [data-close]').click()")
    pg.evaluate('openDecor()'); pg.evaluate("document.querySelector('#modal [data-close]').click()")
    pg.evaluate('openWardrobe()'); pg.evaluate("document.querySelector('#modal [data-close]').click()")
    pg.evaluate("setWeather('hujan'); setWeather('cerah')")
    pg.evaluate('openVisitorPicker()'); pg.evaluate("document.querySelector('#modal [data-close]').click()")
    pg.evaluate("inviteVisitor('rina'); document.querySelector('#visBye')?.click()")
    pg.evaluate("StoryIntro.start(); document.querySelector('[data-sskip]')?.click()")
    pg.evaluate("PhoneUI.show('home'); PhoneUI.hide()")
    pg.evaluate("accept('x8')"); pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/s2.png')
    pg.evaluate("launch('term')")
    t = pg.locator('.term input'); t.fill('mysql -e "SELECT nama FROM produk LIMIT 2"'); t.press('Enter')
    assert 'Keyboard' in pg.locator('.term').inner_text()

    pg.evaluate("P.minutes = 600; World3D.enter()"); pg.wait_for_timeout(1600)
    pg.evaluate("Gfx3D.setQuality('low'); Gfx3D.setQuality('high')")
    pg.wait_for_timeout(500)
    pg.screenshot(path='/tmp/s_world.png')
    pg.evaluate("World3D.exit()"); pg.wait_for_timeout(400)
    pg.evaluate("Room3D.unmount()")

    m = page(375, 740, True)
    m.wait_for_selector('#storyOverlay', timeout=15000)
    m.screenshot(path='/tmp/m0_story.png')
    m.click('#storyOverlay [data-sskip]')
    m.evaluate("document.querySelector('#tutCard [data-skip]')?.click()")
    m.screenshot(path='/tmp/m1.png')
    m.click('[data-room=laptop]'); m.screenshot(path='/tmp/m2.png')
    m.evaluate("accept('m2')"); m.wait_for_timeout(200); m.screenshot(path='/tmp/m3.png')
    m.evaluate("launch('erd')"); m.screenshot(path='/tmp/m4.png')
    print('lebar halaman HP:', m.evaluate('document.documentElement.scrollWidth'))
    m.context.close()

    # panel pengajar -> muncul realtime di tab simulator pada browser yang sama
    t = pg.context.new_page(); t.on('pageerror', lambda e: errors.append(str(e)))
    t.goto('http://127.0.0.1:8765/tambah.html'); t.wait_for_selector('#panel', state='visible')
    t.fill('#fp [name=title]', 'Uji <img src=x onerror=alert(1)>'); t.fill('#fp [name=story]', 'Tampilkan a')
    t.fill('#fp [name=setup]', 'CREATE TABLE t(a INT); INSERT INTO t VALUES(1);'); t.fill('#fp [name=solution]', 'SELECT a FROM t;')
    t.click('#fp button.pri'); t.wait_for_timeout(500)
    pg.wait_for_timeout(500)
    print('misi pengajar tampil:', pg.evaluate('missions().length') == len(ids) + 1)
    t.screenshot(path='/tmp/t1.png')
    print('error:', errors)
    b.close()
srv.shutdown()
