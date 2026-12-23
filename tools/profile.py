"""Render the profile banner using the built site's real local asset policy."""
import functools
import threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

root = Path("dist").resolve()
server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(SimpleHTTPRequestHandler, directory=str(root)))
threading.Thread(target=server.serve_forever, daemon=True).start()
try:
    with sync_playwright() as api:
        browser = api.chromium.launch()
        page = browser.new_page(viewport={"width": 1440, "height": 1100}, reduced_motion="reduce")
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.evaluate("""() => {
          const copy = document.querySelector('.passage-copy');
          const brand = document.querySelector('.brand');
          const title = document.querySelector('.name-card h2');
          const role = document.querySelector('.name-role');
          copy.replaceChildren(brand, title, role, document.querySelector(".name-card blockquote"));
          const apply=(selector,values)=>document.querySelectorAll(selector).forEach(el=>Object.assign(el.style,values));
          apply('.mast',{display:'none'});
          apply('.passage .wrap',{paddingBlock:'30px'});
          apply('.brand',{width:'max-content',gap:'11px'});
          apply('.brand-name',{fontSize:'32px'});
          apply('.brand svg',{width:'44px'});
          apply('.passage h2',{fontSize:'61px',fontWeight:'600',letterSpacing:'-.045em',margin:'20px 0 4px'});
          apply('.passage .name-role',{font:'800 18px Manrope',textTransform:'uppercase',letterSpacing:'.17em',color:'var(--accent)',margin:'0'});
          apply('.passage blockquote',{font:'440 24px/1.2 Newsreader',maxWidth:'540px',margin:'18px 0 0'});
        }""")
        page.evaluate("""async () => {
          await document.fonts.ready;
          await Promise.all([...document.querySelectorAll('.vista img')].map(img=>img.decode()));
        }""")
        page.locator(".passage").screenshot(path="assets/profile-card.jpg", quality=94)
        browser.close()
finally:
    server.shutdown()
    server.server_close()
