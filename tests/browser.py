import re
import functools,os,tempfile,threading,json,hashlib
from pathlib import Path
from time import monotonic
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
release=json.loads(Path("site/agora-release.json").read_text())
version=release["version"]
hub_url="https://mongwoi-labs.github.io/Tohkkhui-Learning-Hub/"
base=os.environ.get("SITE_BASE","").rstrip("/")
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
   page.on("console",lambda m: errors.append(m.text[:200]) if m.type=="error" else None)
   def dialog_check(button,how="Close"):
    before=page.url
    button.click()
    active=page.locator("dialog[open]")
    expect(active).to_be_visible(timeout=3500)
    expect(active).to_contain_text("Coming soon")
    assert active.get_attribute("id")==button.get_attribute("commandfor")
    if how=="escape":page.keyboard.press("Escape")
    elif how=="outside":page.mouse.click(4,4)
    else:active.get_by_role("button",name=how,exact=False).click()
    expect(active).to_have_count(0,timeout=3000)
    expect(button).to_be_focused()
    assert page.url==before and len(page.context.pages)==1
   page.on("pageerror",lambda e:errors.append(str(e)))
   evidence=Path("evidence");evidence.mkdir(exist_ok=True)
   for route in ["","academy/","products/","why-we-build/","research/","ecosystem/","about/","collaborate/","privacy/","404/","404.html"]+["products/"+x+"/" for x in ["origin","german","praxis","finalora","lantern","everhold","aetheris","aevum","orbit","hub","agora"]]:
    response=page.goto(url+route)
    assert response.status==200,route
    expect(page.locator("main h1")).to_be_visible()
    for width in [320,390,430,600,768,1024,1265,1440,1920]:
     page.set_viewport_size({"width":width,"height":900})
     deadline=monotonic()+10
     while not page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"):
      assert monotonic()<deadline,("Horizontal overflow",route,width)
      page.wait_for_timeout(40)
     if width<=700:
      menu=page.get_by_role("button",name="Menu")
      expect(menu).to_be_visible()
      if menu.get_attribute("aria-expanded")=="false": menu.click()
     for link in page.locator("nav a").all():
      expect(link).to_be_visible()
      assert link.evaluate("e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1}"),(route,width,link.inner_text())
     if width<=700: menu.click()
    if route in ["","academy/","products/","why-we-build/","ecosystem/","about/","products/finalora/","products/agora/"]:
     for width in [390,1440]:
      page.set_viewport_size({"width":width,"height":900})
      filename=(route.replace("/","-").strip("-") or "home")+"-"+str(width)+".png"
      page.screenshot(path=str(evidence/filename),full_page=True)
   page.set_viewport_size({"width":390,"height":900})
   page.goto(url)
   page.locator(".plinth img").evaluate_all("imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()}))")
   play=page.get_by_role("button",name="Play animation")
   expect(play).to_be_visible()
   # The mountain backdrop stays dark in both themes.
   for theme in ["light","dark"]:
    page.get_by_role("button",name="Switch to "+theme+" theme").click()
    expect(page.locator(".knowledge-horizon .button.outline")).to_have_css("color","rgb(247, 251, 255)")
   canvas=page.locator(".vista .sky")
   before=canvas.evaluate("e=>e.toDataURL()")
   play.click()
   # Poll the real frames from the driver. Older Playwright's wait_for_function
   # uses string evaluation in the page, which the site's security policy blocks.
   deadline=monotonic()+10
   while canvas.evaluate("e=>e.toDataURL()")==before:
    assert monotonic()<deadline,"The play button did not advance the animation"
    page.wait_for_timeout(40)
   page.get_by_role("button",name="Pause animation").click()
   expect(play).to_be_visible()
   cards=page.locator("#showcase .show-item:visible")
   expect(cards).to_have_count(11)
   expect(page.locator("#showcase a.hub-link")).to_have_count(1)
   expect(page.locator("#showcase a.hub-link")).to_have_attribute("href",hub_url)
   expect(page.locator("#showcase button[data-product]")).to_have_count(9)
   expect(cards.first).to_contain_text("Free academy")
   for width,columns in [(320,2),(390,2),(600,3),(768,4),(1024,6),(1440,6),(1920,6)]:
    page.set_viewport_size({"width":width,"height":900})
    sizes=cards.evaluate_all("cards=>cards.map(card=>card.getBoundingClientRect().top)")
    assert sizes.count(sizes[0])==columns,(width,sizes)
    assert len(set(sizes))==(len(sizes)+columns-1)//columns
    hero=page.locator(".passage").bounding_box()
    assert 210 <= hero["height"] <= (440 if width<=700 else 370),(width,hero)
    assert abs(page.locator(".vista").bounding_box()["width"]-width)<=2
    assert page.locator(".vista .sky").evaluate("el=>el.width>0 && el.height>0")
    assert page.locator(".plinth img").first.bounding_box()["width"] < min(175, width/columns)
   expect(page.locator(".show-item p:visible")).to_have_count(0)
   page.get_by_role("button",name="List view with descriptions").click()
   expect(page.locator(".show-item p:visible")).to_have_count(11)
   page.set_viewport_size({"width":320,"height":900})
   page.reload()
   expect(page.locator("#showcase")).to_have_attribute("data-layout","rows")
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   page.get_by_role("button",name="Gallery view").click()
   expect(page.locator(".show-item p:visible")).to_have_count(0)
   # Test a real pointer on the preview image, then keyboard and dialog dismissal.
   for width in [390,1440]:
    page.set_viewport_size({"width":width,"height":880})
    for i,button in enumerate(page.locator("#showcase button[data-product]").all()):
     dialog_check(button,["Close","escape","outside","Got it"][i%4])
    image=page.locator('[data-tone="german"] .plinth img').first
    image.scroll_into_view_if_needed()
    box=image.bounding_box()
    page.mouse.click(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
    expect(page.locator("#notice-german")).to_be_visible()
    page.keyboard.press("Escape")
    assert page.url==url
   page.get_by_role("button",name="List view with descriptions").click()
   dialog_check(page.locator("#showcase button[data-product]").first,"Got it")
   page.get_by_role("button",name="Gallery view").click()
   page.goto(url)
   page.set_viewport_size({"width":390,"height":900})
   page.get_by_role("link",name="Explore Academy").click()
   expect(page.locator("#hub")).to_be_visible()
   expect(page.locator("#hub a.route-status")).to_have_attribute("href",hub_url)
   expect(page.locator("#hub a.preview-image")).to_have_attribute("href",hub_url)
   for project in ["german","praxis","lantern","hub","origin"]:
    goal=page.locator('[data-goal="'+project+'"]')
    goal.click()
    expect(goal).to_have_attribute("aria-pressed","true")
    expect(page).to_have_url(url+"academy/#"+project)
    expect(page.locator(".route-card:visible")).to_have_count(1)
    if project=="hub":
     expect(page.locator("#hub button[data-product]")).to_have_count(0)
     links=page.locator("#hub .starts a:visible")
     expect(links).to_have_count(3)
     for i,fragment in enumerate(["#paths","#library","#study-studio"]):
      expect(links.nth(i)).to_have_attribute("href",hub_url+fragment)
    else:
     expect(page.locator("#"+project+" .starts button:visible")).to_have_count(3)
    for button in page.locator("#"+project+" button[data-product]").all(): dialog_check(button,"Got it")
   page.go_back()
   expect(page.locator("#hub")).to_be_visible()
   page.reload()
   expect(page.locator("#hub")).to_be_visible()
   plain=b.new_page(java_script_enabled=False)
   plain.goto(url+"academy/")
   expect(plain.locator(".route-card:visible")).to_have_count(5)
   plain.goto(url)
   expect(plain.locator("#showcase .show-item:visible")).to_have_count(11)
   expect(plain.locator("#showcase a.hub-link")).to_have_count(1)
   expect(plain.locator("#showcase a.hub-link")).to_have_attribute("href",hub_url)
   expect(plain.locator("#showcase button[data-product]")).to_have_count(9)
   expect(plain.locator("#showcase .availability")).to_have_count(11)
   plain.close()
   # Verify real pointer and keyboard navigation without relying on a third party in CI.
   free=b.new_page(viewport={"width":390,"height":844},reduced_motion="reduce")
   outbound=[]
   def record_hub(r):
    outbound.append((r.request.url,r.request.headers.get("referer")))
    r.fulfill(status=200,content_type="text/html",body="<title>Test destination</title>")
   free.route(hub_url+"*",record_hub)
   for route,selector in [("",".passage a.hub-link"),("",".show-item[data-tone=hub] img"),("products/",".product[data-tone=hub] img"),("academy/","#hub .route-status"),("products/hub/",".detail .route-status")]:
    free.goto(url+route)
    link=free.locator(selector).first
    if selector.endswith("img"):
     link.scroll_into_view_if_needed()
     box=link.bounding_box()
     free.mouse.click(box["x"]+box["width"]/2,box["y"]+box["height"]/2)
    else:
     link.focus()
     free.keyboard.press("Enter")
    expect(free).to_have_url(hub_url)
    assert len(free.context.pages)==1
   assert outbound==[(hub_url,None)]*5,outbound
   free.close()
   for route in ["products/","why-we-build/","research/","ecosystem/"]+["products/"+x+"/" for x in ["origin","german","praxis","finalora","lantern","everhold","aetheris","aevum","orbit","hub","agora"]]:
    page.goto(url+route)
    if route=="ecosystem/":
     for row in page.locator(".map-list details").all():row.locator("summary").click()
    for button in page.locator('button[data-product]').all():dialog_check(button,"escape")
   page.goto(url+"products/")
   expect(page.locator("#directory a.agora-link")).to_have_count(1)
   page.get_by_role("searchbox").fill("Android APK")
   expect(page.locator("#count")).to_have_text("1 project")
   page.locator("#directory a.agora-link").click()
   expect(page).to_have_url(url+"products/agora/")
   expect(page.locator(".ag-primary").first).to_have_attribute("href",base+"/products/agora/workspace/")
   expect(page.get_by_role("link",name="Open API chat")).to_have_attribute("href",base+"/products/agora/workspace/api-chat/")
   expect(page.get_by_role("link",name="Free prompt handbook")).to_have_attribute("href",base+"/products/agora/workspace/prompt-library/")
   expect(page.locator(".ag-map .ag-role")).to_have_count(3)
   expect(page.locator(".ag-map [data-agora-motion]")).to_be_hidden()
   expect(page.locator(".ag-map .ag-input")).to_have_css("animation-name","none")
   page.emulate_media(reduced_motion="no-preference")
   page.get_by_role("button",name="Pause motion").click()
   expect(page.locator(".ag-map .ag-input")).to_have_css("animation-play-state","paused")
   page.get_by_role("button",name="Play motion").click()
   expect(page.locator(".ag-map .ag-input")).to_have_css("animation-play-state","running")
   page.emulate_media(reduced_motion="reduce")
   expect(page.locator(".ag-map [data-agora-motion]")).to_be_hidden()
   page.get_by_role("button",name="Switch to light theme").click()
   page.screenshot(path=str(evidence/"agora-light.png"),full_page=True)
   page.get_by_role("button",name="Switch to dark theme").click()
   page.locator('a[href="#install"]').click()
   expect(page.locator("#install h2")).to_be_in_viewport()
   with page.expect_download() as event:
    page.locator("a[download]").click()
   assert event.value.suggested_filename==f"AGORA-{version}-Android.apk"
   assert hashlib.sha256(event.value.path().read_bytes()).hexdigest()==release["files"]["android"]["sha256"]
   binaries=f"https://github.com/mongwoi-labs/AGORA/releases/download/v{version}/"
   for name,suffix in [("Windows x64","Windows-x64-Setup.exe"),("Apple silicon","Mac-Apple-Silicon.zip"),("Intel Mac","Mac-Intel.zip")]:
    expect(page.get_by_role("link",name=name)).to_have_attribute("href",f"{binaries}AGORA-{version}-{suffix}")
   expect(page.get_by_role("link",name="Verify downloads")).to_have_attribute("href",binaries+"SHA256SUMS.txt")
   expect(page.locator("#ag-downloads")).to_have_text(f"Get AGORA {version}")
   page.get_by_text("What if the Windows app opens to a blank window?",exact=True).click()
   expect(page.get_by_text("AGORA (compatibility mode)",exact=True)).to_be_visible()
   page.goto(url+"products/")
   expect(page.locator("#directory a.hub-link")).to_have_count(1)
   expect(page.locator("#directory a.hub-link")).to_have_attribute("href",hub_url)
   expect(page.locator("#directory button[data-product]")).to_have_count(9)
   page.get_by_role("button",name="List",exact=True).click()
   dialog_check(page.locator('#directory [data-product]').first,"Got it")
   page.get_by_role("button",name="Gallery",exact=True).click()
   page.goto(url+"products/?field=Learning")
   expect(page.locator("#count")).to_have_text("4 projects")
   page.get_by_role("button",name="All projects").click()
   expect(page.locator("#count")).to_have_text("11 projects")
   page.get_by_role("searchbox").fill("finalora")
   expect(page.locator("#count")).to_have_text("1 project")
   page.get_by_role("searchbox").fill("not-a-project")
   expect(page.get_by_text("No matching projects.")).to_be_visible()
   page.get_by_role("button",name="Show all projects").click()
   expect(page.locator("#count")).to_have_text("11 projects")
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
   page.get_by_role("link",name="Discover my story").click()
   expect(page.locator("#story .journey h2")).to_be_in_viewport()
   expect(page.locator("#story .journey h2")).to_have_text("My story")
   page.goto(url)
   page.set_viewport_size({"width":1440,"height":900})
   page.locator("#main-nav").get_by_role("link",name="Why we build").click()
   expect(page).to_have_url(url+"why-we-build/")
   expect(page.locator("h1")).to_have_text("Why we build.")
   expect(page.locator(".purpose-story a")).to_have_attribute("href",hub_url)
   expect(page.locator(".purpose-examples [data-product]")).to_have_count(6)
   page.set_viewport_size({"width":390,"height":900})
   page.goto(url+"ecosystem/")
   page.locator(".map-select").get_by_role("button",name="Security",exact=False).click()
   assert page.locator('details[data-field="Security"]').evaluate("e=>e.open")
   page.get_by_role("button",name="Menu").click()
   page.keyboard.press("Escape")
   expect(page.locator("nav")).to_be_hidden()
   # A lost stylesheet must leave navigation and the release notice functional.
   safe=b.new_page(viewport={"width":390,"height":844})
   safe.route("**/assets/style.css*",lambda r:r.abort())
   safe.goto(url)
   expect(safe.locator("main h1")).to_be_visible()
   expect(safe.locator("#showcase a.hub-link")).to_have_attribute("href",hub_url)
   safe.locator("#showcase [data-product]").first.click()
   expect(safe.locator("dialog[open]")).to_contain_text("Coming soon")
   assert safe.url==url
   safe.close()
   # Check all client routes on this host with no provider credentials.
   work=url+"products/agora/workspace/"
   session=b.new_context(viewport={"width":393,"height":851},reduced_motion="reduce")
   client=session.new_page()
   client.on('pageerror',lambda e:errors.append(str(e)))
   client.goto(url+"products/agora/")
   client.locator('.ag-primary').first.click()
   expect(client).to_have_url(work)
   expect(client.get_by_role("heading", name="Team dashboard")).to_be_visible()
   client.wait_for_function("async()=>!!(await navigator.serviceWorker.ready).active")
   client.screenshot(path=str(evidence/"workspace.png"))
   with session.expect_page() as opened:
    client.get_by_role('button',name='API chat',exact=True).click()
   chat=opened.value
   expect(chat).to_have_url(work+'api-chat/')
   expect(chat.locator('#provider')).to_be_visible()
   chat.locator('#provider').select_option('google')
   expect(chat.locator('#model')).to_have_value('gemini-4-carbon')
   chat.screenshot(path=str(evidence/"chat.png"),full_page=True)
   session.set_offline(True)
   chat.reload()
   chat.locator('#book').click()
   expect(chat.locator('#list button')).to_have_count(251)
   chat.locator('#search').fill("M-01")
   chat.locator('#list button').first.click()
   expect(chat.locator('#editor')).to_have_value(re.compile('ROLE & EXPERTISE'))
   chat.locator('#use').click()
   expect(chat.locator('#draft')).to_have_value(re.compile('ROLE & EXPERTISE'))
   assert not chat.locator('#token').input_value()
   session.set_offline(False)
   client.goto(url+"products/agora/")
   client.get_by_role('link',name='Free prompt handbook').click()
   expect(client).to_have_url(work+'prompt-library/')
   expect(client.locator('#post-link')).to_have_count(1)
   assert not errors,errors
   session.close()

   assert not errors,errors[:4]
   b.close()
 finally: server.shutdown()
