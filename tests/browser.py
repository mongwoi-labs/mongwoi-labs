import functools,os,tempfile,threading,time
from pathlib import Path
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
base=os.environ.get("SITE_BASE","").rstrip("/")

def wait_for_check(page, expression, arg=None, timeout=10):
 deadline=time.monotonic()+timeout
 while time.monotonic()<deadline:
  if page.evaluate(expression,arg): return
  page.wait_for_timeout(50)
 raise AssertionError("Browser condition failed: "+expression)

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
   b=p.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
   page=b.new_page(viewport={"width":1440,"height":900},reduced_motion="reduce")
   errors=[]
   page.on("pageerror",lambda e:errors.append(str(e)))
   page.on("console",lambda msg:errors.append(msg.text) if msg.type=="error" and ("Content Security Policy" in msg.text or "integrity" in msg.text.lower()) else None)
   evidence=Path("evidence");evidence.mkdir(exist_ok=True)
   for route in ["","academy/","products/","research/","ecosystem/","about/","collaborate/","privacy/"]+["products/"+x+"/" for x in ["origin","german","praxis","finalora","lantern","everhold","aetheris","aevum","orbit","hub"]]:
    response=page.goto(url+route)
    assert response.status==200,route
    expect(page.locator("main h1")).to_be_visible()
    for width in [320,390,600,768,1024,1265,1440,1920]:
     page.set_viewport_size({"width":width,"height":900})
     wait_for_check(page,"() => document.documentElement.scrollWidth<=innerWidth+1")
     if width<=700:
      menu=page.get_by_role("button",name="Menu")
      expect(menu).to_be_visible()
      if menu.get_attribute("aria-expanded")=="false": menu.click()
     for link in page.locator("nav a").all():
      expect(link).to_be_visible()
      assert link.evaluate("e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1}"),(route,width,link.inner_text())
     if width<=700: menu.click()
    if route in ["","academy/","products/","ecosystem/","about/","products/finalora/"]:
     for width in [390,1440]:
      page.set_viewport_size({"width":width,"height":900})
      filename=(route.replace("/","-").strip("-") or "home")+"-"+str(width)+".png"
      page.screenshot(path=str(evidence/filename),full_page=True)
   page.set_viewport_size({"width":390,"height":900})
   page.goto(url)
   page.locator(".plinth img").evaluate_all("imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()}))")
   play=page.get_by_role("button",name="Play animation")
   expect(play).to_be_visible()
   canvas=page.locator(".vista canvas")
   before=canvas.evaluate("e=>e.toDataURL()")
   play.click()
   wait_for_check(page,"initial=>document.querySelector('.vista canvas').toDataURL()!==initial",arg=before)
   page.get_by_role("button",name="Pause animation").click()
   expect(play).to_be_visible()
   cards=page.locator("#showcase .show-item:visible")
   expect(cards).to_have_count(10)
   for width,columns in [(320,2),(390,2),(600,3),(768,4),(1024,6),(1440,6),(1920,6)]:
    page.set_viewport_size({"width":width,"height":900})
    sizes=cards.evaluate_all("cards=>cards.map(card=>card.getBoundingClientRect().top)")
    assert sizes.count(sizes[0])==columns,(width,sizes)
    assert len(set(sizes))==(len(sizes)+columns-1)//columns
    hero=page.locator(".passage").bounding_box()
    assert 210 <= hero["height"] <= (440 if width<=700 else 350),(width,hero)
    assert abs(page.locator(".vista").bounding_box()["width"]-width)<=2
    assert page.locator(".vista canvas").evaluate("el=>el.width>0 && el.height>0")
    assert page.locator(".plinth img").first.bounding_box()["width"]<175
   expect(page.locator(".show-item p:visible")).to_have_count(0)
   page.get_by_role("button",name="List view with descriptions").click()
   expect(page.locator(".show-item p:visible")).to_have_count(10)
   page.set_viewport_size({"width":320,"height":900})
   page.reload()
   expect(page.locator("#showcase")).to_have_attribute("data-layout","rows")
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   page.get_by_role("button",name="Gallery view").click()
   expect(page.locator(".show-item p:visible")).to_have_count(0)
   page.get_by_role("link",name="About German Pocket Teacher",exact=True).locator("img").click()
   expect(page).to_have_url(url+"products/german/")
   page.goto(url)
   page.set_viewport_size({"width":390,"height":900})
   page.get_by_role("link",name="Explore Academy").click()
   expect(page.locator("#origin")).to_be_visible()
   for project in ["german","praxis","lantern","hub","origin"]:
    goal=page.locator('[data-goal="'+project+'"]')
    goal.click()
    expect(goal).to_have_attribute("aria-pressed","true")
    expect(page).to_have_url(url+"academy/#"+project)
    expect(page.locator(".route-card:visible")).to_have_count(1)
    expect(page.locator("#"+project+" .starts a:visible")).to_have_count(3)
   page.go_back()
   expect(page.locator("#hub")).to_be_visible()
   page.reload()
   expect(page.locator("#hub")).to_be_visible()
   plain=b.new_page(java_script_enabled=False)
   plain.goto(url+"academy/")
   expect(plain.locator(".route-card:visible")).to_have_count(5)
   plain.goto(url)
   expect(plain.locator("#showcase .show-item:visible")).to_have_count(10)
   plain.close()
   page.goto(url+"products/?field=Learning")
   expect(page.locator("#count")).to_have_text("4 projects")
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
   page.get_by_role("button",name="Switch to light theme").click()
   expect(page.locator("html")).to_have_attribute("data-theme","light")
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
   # Test real desktop clipboard operations as well as cancellation of copy events.
   page.goto(url)
   page.context.grant_permissions(['clipboard-read','clipboard-write'])
   page.locator('.intro-line').dblclick()
   assert page.evaluate("getSelection().toString() === ''")
   for selector in ['header','.intro-line','footer']:
    assert page.locator(selector).evaluate("el=>getComputedStyle(el).userSelect")=='none'
   page.evaluate("navigator.clipboard.writeText('copy-control-sentinel')")
   assert page.evaluate("""() => {
     const p=document.querySelector('.intro-line'), range=document.createRange();
     range.selectNodeContents(p);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);
     const e=new Event('copy',{bubbles:true,cancelable:true});p.dispatchEvent(e);
     selection.removeAllRanges();return e.defaultPrevented
   }""")
   expect(page.locator('#content-protection-status')).to_contain_text('Portfolio content is protected')
   for selector in ['header','footer']:
    assert page.locator(selector).evaluate("el=>{const e=new Event('copy',{bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented}")
   page.keyboard.press('Control+c')
   assert page.evaluate('navigator.clipboard.readText()')=='copy-control-sentinel'
   expect(page.locator('#content-protection-status')).to_contain_text('Portfolio content is protected')
   assert page.evaluate("""() => {
     const e=new KeyboardEvent('keydown',{key:'PrintScreen',bubbles:true,cancelable:true});
     document.dispatchEvent(e);return e.defaultPrevented
   }""")
   expect(page.locator('#content-protection-status')).to_contain_text('System screenshots cannot be controlled')
   page.goto(url+"products/")
   assert page.evaluate("""() => {
     const input=document.querySelector('#product-search');input.value='German';input.focus();input.select();
     const e=new Event('copy',{bubbles:true,cancelable:true});input.dispatchEvent(e);return !e.defaultPrevented
   }""")
   assert page.locator('#product-search').evaluate("el=>getComputedStyle(el).userSelect")=='text'
   page.keyboard.press('Control+c')
   assert page.evaluate('navigator.clipboard.readText()')=='German'
   assert not errors,errors
   probe=b.new_page()
   probe.goto(url)
   probe.evaluate("""() => {const s=document.createElement('script');s.textContent='window.__unexpectedInlineScript=true';document.head.append(s)}""")
   assert probe.evaluate("window.__unexpectedInlineScript !== true"),"CSP allowed an inline script"
   probe.close()
   b.close()
 finally: server.shutdown()
