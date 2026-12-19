import functools,os,tempfile,threading
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
base=os.environ.get("SITE_BASE","/mongwoi-labs").rstrip("/")
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp)
 if base:
  target=root/base.strip("/")
  target.parent.mkdir(parents=True,exist_ok=True)
  target.symlink_to(Path("dist").resolve(),target_is_directory=True)
 else: root=Path("dist").resolve()
 server=ThreadingHTTPServer(("127.0.0.1",0),functools.partial(SimpleHTTPRequestHandler,directory=str(root)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 url=f"http://127.0.0.1:{server.server_port}{base}/"
 try:
  with sync_playwright() as p:
   b=p.chromium.launch()
   page=b.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
   errors=[]
   page.on("pageerror",lambda e:errors.append(str(e)))
   evidence=Path("evidence");evidence.mkdir(exist_ok=True)
   for route in ["","products/","research/","ecosystem/","about/","collaborate/","privacy/","products/finalora/","products/origin/"]:
    response=page.goto(url+route)
    assert response.status==200,route
    expect(page.locator("main h1")).to_be_visible()
    for width in [320,390,600,768,1024,1440,1920]:
     page.set_viewport_size({"width":width,"height":900})
     assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),(route,width,"overflow")
     for link in page.locator("nav a").all():
      expect(link).to_be_visible()
      assert link.evaluate("e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1}"),(route,width,link.inner_text())
    for width in [390,1440]:
     page.set_viewport_size({"width":width,"height":900})
     page.screenshot(path=str(evidence/(route.replace("/","-").strip("-") or "home")+"-"+str(width)+".png"),full_page=False)
   page.goto(url+"products/")
   page.get_by_role("button",name="Learning",exact=True).click()
   expect(page.locator("#count")).to_have_text("3 projects")
   page.get_by_role("button",name="All projects").click()
   expect(page.locator("#count")).to_have_text("10 projects")
   page.get_by_role("button",name="Switch color theme").click()
   assert page.locator("html").get_attribute("data-theme")=="dark"
   page.reload()
   assert page.locator("html").get_attribute("data-theme")=="dark"
   page.goto(url+"ecosystem/")
   page.locator("summary").first.click()
   assert page.locator("details").first.evaluate("e=>e.open")
   assert not errors,errors
   b.close()
 finally: server.shutdown()
