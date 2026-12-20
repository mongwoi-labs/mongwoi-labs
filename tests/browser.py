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
   for route in ["","products/","research/","ecosystem/","about/","collaborate/","privacy/"]+["products/"+x+"/" for x in ["origin","german","praxis","finalora","lantern","everhold","aetheris","aevum","orbit","press"]]:
    response=page.goto(url+route)
    assert response.status==200,route
    expect(page.locator("main h1")).to_be_visible()
    for width in [320,390,600,768,1024,1440,1920]:
     page.set_viewport_size({"width":width,"height":900})
     page.wait_for_function("document.documentElement.scrollWidth<=innerWidth+1")
     if width<=700:
      menu=page.get_by_role("button",name="Menu")
      expect(menu).to_be_visible()
      if menu.get_attribute("aria-expanded")=="false": menu.click()
     for link in page.locator("nav a").all():
      expect(link).to_be_visible()
      assert link.evaluate("e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1}"),(route,width,link.inner_text())
     if width<=700: menu.click()
    if route in ["","products/","ecosystem/","about/","products/finalora/"]:
     for width in [390,1440]:
      page.set_viewport_size({"width":width,"height":900})
      filename=(route.replace("/","-").strip("-") or "home")+"-"+str(width)+".png"
      page.screenshot(path=str(evidence/filename),full_page=True)
   page.set_viewport_size({"width":390,"height":900})
   page.goto(url+"products/?field=Learning")
   expect(page.locator("#count")).to_have_text("3 projects")
   page.get_by_role("button",name="All projects").click()
   expect(page.locator("#count")).to_have_text("10 projects")
   page.get_by_role("searchbox").fill("finalora")
   expect(page.locator("#count")).to_have_text("1 project")
   page.get_by_role("searchbox").fill("not-a-project")
   expect(page.get_by_text("No matching projects.")).to_be_visible()
   page.get_by_role("button",name="Show all projects").click()
   expect(page.locator("#count")).to_have_text("10 projects")
   page.get_by_role("button",name="List",exact=True).click()
   expect(page.locator("#directory")).to_have_attribute("data-view","list")
   page.reload()
   expect(page.locator("#directory")).to_have_attribute("data-view","list")
   page.get_by_role("button",name="Gallery",exact=True).click()
   page.get_by_role("button",name="Switch to dark theme").click()
   assert page.locator("html").get_attribute("data-theme")=="dark"
   page.reload()
   assert page.locator("html").get_attribute("data-theme")=="dark"
   page.goto(url+"")
   expect(page.locator(".name-card")).to_be_visible()
   expect(page.locator(".name-card h2")).to_contain_text("Mongwoiching")
   page.screenshot(path=str(evidence/"horizon-dark-mobile.png"),full_page=True)
   page.goto(url+"ecosystem/")
   page.locator(".map-select").get_by_role("button",name="Security",exact=False).click()
   assert page.locator('details[data-field="Security"]').evaluate("e=>e.open")
   page.get_by_role("button",name="Menu").click()
   page.keyboard.press("Escape")
   expect(page.locator("nav")).to_be_hidden()
   assert not errors,errors
   b.close()
 finally: server.shutdown()
