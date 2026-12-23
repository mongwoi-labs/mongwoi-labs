"""Render the README banner from the built portfolio and its local assets."""
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as api:
    browser = api.chromium.launch()
    page = browser.new_page(viewport={"width": 1440, "height": 1100}, reduced_motion="reduce")
    root = Path("dist").resolve()
    # Use file-relative asset URLs without needing a local server.
    page.goto(root.as_uri() + "/")
    html = (root / "index.html").read_text().replace('="/mongwoi-labs/assets/', '="./assets/').replace('="/assets/', '="./assets/')
    page.set_content(html)
    page.evaluate("""() => {
      const copy = document.querySelector('.passage-copy');
      const brand = document.querySelector('.brand');
      const title = document.querySelector('.name-card h2');
      const role = document.querySelector('.name-role');
      copy.replaceChildren(brand, title, role, document.querySelector(".name-card blockquote"));
    }""")
    page.add_style_tag(content="""
      .mast{display:none}
      .passage .wrap{padding-block:30px}
      .brand{width:max-content;gap:11px}
      .brand-name{font-size:32px}
      .brand svg{width:44px}
      .passage h2{font-size:61px;letter-spacing:-.045em;margin:20px 0 4px}
      .passage .name-role{font:800 18px Manrope;text-transform:uppercase;
        letter-spacing:.17em;color:var(--accent);margin:0}
      .passage blockquote{font:440 24px/1.2 Newsreader;margin:18px 0 0;max-width:540px}
    """)
    page.evaluate("""async () => {
      await document.fonts.ready;
      await Promise.all([...document.querySelectorAll('.vista img')].map(img=>img.decode()));
    }""")
    page.locator(".passage").screenshot(path="assets/profile-card.jpg", quality=94)
    browser.close()
