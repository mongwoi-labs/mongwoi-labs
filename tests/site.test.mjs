import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';import {products} from '../site/products.mjs';
const base=(process.env.SITE_BASE??'').replace(/\/$/,'');
import {journeys} from '../site/showcase.mjs';
const hubUrl='https://mongwoi-labs.github.io/Tohkkhui-Learning-Hub/';
const sections=['#paths','#library','#study-studio'];
const hubLinks=new Set([hubUrl,...sections.map(fragment=>hubUrl+fragment)]);
import {files, version, published, pinned} from '../site/agora-release.mjs';
import {manifest, plan, verifyChecksums, deployedVersion} from '../tools/sync-agora.mjs';
const binaries='https://github.com/mongwoi-labs/AGORA/releases/download/v'+version+'/';
const apk=base+'/assets/releases/AGORA-'+version+'-Android.apk';
const agoraLinks=new Set([base+'/products/agora/workspace/',base+'/products/agora/workspace/api-chat/',
  base+'/products/agora/workspace/prompt-library/',apk,'#install',binaries+'SHA256SUMS.txt',
  ...['Windows-x64-Setup.exe','Mac-Apple-Silicon.zip','Mac-Intel.zip'].map(f=>binaries+'AGORA-'+version+'-'+f)]);
const routes=['','academy/','products/','why-we-build/','ecosystem/','about/','collaborate/','privacy/','research/',...products.map(p=>'products/'+p.id+'/')];
test('each preview has a distinct ID and carries no project destination',()=>{
  assert.equal(products.length,11);
  assert.equal(new Set(products.map(p=>p.id)).size,products.length);
  for(const p of products){
    assert.match(p.id,/^[a-z]+$/);
    for (const key of ['name','field','description','capabilities','limits']) assert.ok(p[key]);
    for (const key of ['url','href','slug','repo','website']) assert.ok(!(key in p));
    assert.doesNotMatch(JSON.stringify(p),/https?:|github[.]|www[.]/i);
  }
});
test('all pages include semantic navigation and valid internal links',async()=>{for(const route of routes){const h=await fs.readFile(path.join('dist',route,'index.html'),'utf8');assert.match(h,/<html lang="en"/);assert.match(h,/<main id="main" tabindex="-1">/);assert.match(h,/<nav id="main-nav" aria-label="Main navigation">/);assert.equal((h.match(/<h1>/g)||[]).length,1,route);assert.ok(h.includes('<link rel="canonical" href="'+(base==='/mongwoi-labs'?'https://mongwoi-labs.github.io':'https://mongwoilabs.me')+base+'/'+(route==='research/'?'why-we-build/':route)+'">'),route); assert.ok(h.includes('href="'+base+'/assets/style.css?'),route); assert.ok(h.includes('src="'+base+'/assets/site.js?'),route);assert.ok(!/tahdaikhhui\.github\.io/i.test(h));for(const [,u] of h.matchAll(/(?:href|src)="([^"]+)"/g)){if(!u.startsWith(base+'/'))continue;const r=u.slice(base.length+1).split(/[?#]/)[0];await fs.access(path.join('dist',r.endsWith('/')||!r?r+'index.html':r))}}});
test('purpose, menu, search snippets and bookmarks use the product mission',async()=>{
  const read=route=>fs.readFile(path.join('dist',route,'index.html'),'utf8');
  for(const route of [...routes,'404/']){
    const h=await read(route);
    assert.doesNotMatch(h,/research|published scientific findings|academic paper/i,route);
    for(const tag of ['nav','footer']){
      const block=h.split('<'+tag)[1].split('</'+tag+'>')[0];
      assert.ok(block.includes('href="'+base+'/why-we-build/"')&&block.includes('>Why we build</a>'),route);
    }
  }
  const current=await read('why-we-build/');
  assert.match(current,/<h1>Why we build[.]<\/h1>/);
  assert.match(current,/How we choose what to build/);
  assert.ok(current.includes('href="'+hubUrl+'"'));
  assert.equal(current.split('<dialog ').length-1,6);
  const cached=await read('research/');
  assert.equal(cached,current.replace('index, follow, max-image-preview:large','noindex, follow'));
  const sitemap=await fs.readFile('dist/sitemap.xml','utf8');
  assert.ok(sitemap.includes('/why-we-build/</loc>'));
  assert.doesNotMatch(sitemap,/research/i);
});
test('product repositories are not linked; limitations are explicit',async()=>{for(const p of products.filter(item=>item.id!=='agora')){const h=await fs.readFile('dist/products/'+p.id+'/index.html','utf8');assert.match(h,/What to know/);assert.doesNotMatch(h,/github\.com\/mongwoi-labs\//i);assert.match(h,/Who it is for/);assert.match(h,/Next direction/);assert.match(h,/Project preview/)}});
test('accessibility and motion safeguards',async()=>{const css=await fs.readFile('dist/assets/style.css','utf8');assert.match(css,/prefers-reduced-motion/);assert.match(css,/focus-visible/);assert.match(await fs.readFile('dist/index.html','utf8'),/Skip to content/)});
test('catalogue controls have labels and progressive enhancement',async()=>{const h=await fs.readFile('dist/products/index.html','utf8');assert.match(h,/label for="product-search"/);assert.match(h,/data-view="list"/);assert.match(h,/class="empty-state" hidden/);assert.match(h,/data-search=/);assert.match(h,/aria-controls="main-nav"/)});

test('Founder cards use the new identity without a raster backdrop',async()=>{const home=await fs.readFile('dist/index.html','utf8'),about=await fs.readFile('dist/about/index.html','utf8'),fields=await fs.readFile('dist/ecosystem/index.html','utf8');assert.match(home,/Build for a world/);for(const page of [home,about]){assert.match(page,/class="name-card"/);assert.match(page,/The opportunity to learn should never depend on where we are born/);assert.doesNotMatch(page,/knowledge-horizon\.webp/);assert.doesNotMatch(page,/neural|knowledge network/i)}assert.match(fields,/Field directory/);assert.doesNotMatch(fields,/assets\/map\.svg|Thematic network/);await assert.rejects(fs.access('dist/assets/map.svg'));for(const file of ['hero.svg','horizon.svg','identity.svg','brand.svg']){const svg=await fs.readFile('dist/assets/'+file,'utf8');assert.match(svg,/<svg/);assert.doesNotMatch(svg,/neural|knowledge network/i)}});

test('only the three free academy choices link to the verified Hub sections',async()=>{
  const academy=await fs.readFile('dist/academy/index.html','utf8');
  assert.equal(new Set(journeys.map(j=>j.id)).size,5);
  let count=0;
  for(const {id,topics} of journeys){
    const detail=await fs.readFile('dist/products/'+id+'/index.html','utf8');
    assert.ok(academy.includes('aria-controls="'+id+'"'));
    assert.equal(topics.length,3);
    for(const [i,topic] of topics.entries()){
      for(const page of [academy,detail]){
        if(id==='hub'){
          const links=[...page.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
          assert.deepEqual(links.filter(m=>m[2]===topic).map(m=>m[1]),[hubUrl+sections[i]]);
        }else{
          assert.ok(page.includes('commandfor="notice-'+id+'" command="show-modal">'+topic+'</button>'));
        }
      }
      count++;
    }
  }
  assert.equal(count,15);
});
test('portfolio previews and social card resolve in the export',async()=>{
  const home=await fs.readFile('dist/index.html','utf8');
  assert.ok(home.includes(base+'/assets/summit.webp'));
  assert.match(home,/class="passage knowledge-horizon"/);
  assert.match(home,/class="vista"[^>]*>\s*<canvas/);
  assert.doesNotMatch(await fs.readFile('dist/assets/style.css','utf8'),/knowledge-horizon[.]webp/);
  for (const file of ['passage.webp','profile-card.jpg','summit.webp','hills.webp',...products.map(p=>'previews/'+p.id+'.webp')]){
    const data=await fs.stat('dist/assets/'+file);
    assert.ok(data.size>0 && data.size<400000,file);
  }
});

test('the Hub opens directly and all nine previews keep local dialogs, including bookmarks',async()=>{
  const home=await fs.readFile('dist/index.html','utf8');
  const directory=await fs.readFile('dist/products/index.html','utf8');
  const academy=await fs.readFile('dist/academy/index.html','utf8');
  const cards=home.match(/<article class="show-item".*?<\/article>/gs);
  assert.equal(cards.length,products.length);
  assert.ok(cards[0].includes('data-tone="hub"'));
  for(const html of [home,directory]){
    assert.equal((html.match(/<dialog /g)||[]).length,9);
    assert.equal((html.match(/class="availability available"/g)||[]).length,2);
    assert.equal(html.split('href="'+hubUrl+'"').length-1,html===home?2:1);
    assert.doesNotMatch(html,/All products are coming soon/i);
  }
  for(const p of products){
    const card=cards.find(c=>c.includes('src="'+base+'/assets/previews/'+p.id+'.webp"'));
    assert.ok(card,p.name);
    if(p.id==='agora'){
      for(const list of [card,directory]) assert.ok(list.includes('href="'+base+'/products/agora/"'));
      assert.doesNotMatch(card,/Coming soon|commandfor/);
      const content=await fs.readFile('dist/products/agora/index.html','utf8');
      for(const href of agoraLinks) assert.ok(content.includes('href="'+href+'"'),href);
      assert.match(content,/Your AI team\.<br><em>One dashboard\./);
      assert.match(content,/share of project runs/);
      assert.equal(content.split('What do the usage charts measure?').length,2);
      assert.equal(content.split('How do Parallel and Relay work?').length,2);
      assert.equal(content.split('What if the Windows app opens to a blank window?').length,2);
      assert.equal(content.split('Run history and account labels').length,2);
      assert.doesNotMatch(content,/head.to.head|compare (answers|replies|their answers)/i);
      assert.match(content,/51 prompts across 17 topics/);
      assert.match(content,/Android System WebView/);
      assert.match(content,/Windows is unsigned/);
      assert.match(content,/lack Apple notarization/);
      const {createHash}=await import('node:crypto');
      const hash=createHash('sha256').update(await fs.readFile('dist'+apk.slice(base.length))).digest('hex');
      assert.equal(hash,files.android.sha256);
      if(version==='2.8.0') assert.equal(hash,'09e11655c4c0689ccd47e9b72d44f38dc61c71c74afb03421576282e7837d3c8');
      if(version==='2.7.0') assert.equal(hash,'3c6b54d3867513a98c4b8701ba2e9b861dba2cf058b40d156cd58035ec646756');
      if(version==='2.5.0') assert.equal(hash,'74cc7ff63648942ad8f6f874a454319088b6328ec59416de5a82591b8c98bcba');
      assert.equal((await fs.stat('dist'+apk.slice(base.length))).size,files.android.bytes);
      assert.match(content,/up to 12 AI tabs/);
      assert.match(content,/210-page handbook/);
      assert.match(content,/Open API chat/);
      assert.match(content,/Chat Completions or Anthropic Messages/);
      assert.match(content,/Free prompt handbook/);
      assert.equal(content.split('/products/agora/workspace/api-chat/').length,2);
      assert.equal(content.split('/products/agora/workspace/prompt-library/').length,2);
      assert.doesNotMatch(content,/four (team )?panels|three separate temporary sessions/);
      assert.ok(content.includes(hash));
      continue;
    }
    if(p.id==='hub'){
      assert.ok(card.includes('href="'+hubUrl+'"'));
      assert.match(card,/Free academy/);
      assert.doesNotMatch(card,/Coming soon|commandfor/);
    }else{
      assert.doesNotMatch(card,/<a\s/);
      assert.ok(card.includes('commandfor="notice-'+p.id+'"'));
    }
    const detail=await fs.readFile('dist/products/'+p.id+'/index.html','utf8');
    assert.match(detail,/content="noindex, follow"/);
    const pages=[home,directory,detail];
    if(journeys.some(j=>j.id===p.id)) pages.push(academy);
    for(const page of pages){
      if(p.id==='hub'){
        assert.ok(page.includes('href="'+hubUrl+'"'));
        assert.doesNotMatch(page,/notice-hub|data-product="hub"/);
        assert.match(page,/Free academy|Open free academy/);
      }else{
        assert.ok(page.includes('commandfor="notice-'+p.id+'"'),p.name);
        assert.ok(page.includes('id="notice-'+p.id+'"'),p.name);
        assert.ok(page.includes('Coming soon'),p.name);
      }
      assert.doesNotMatch(page,/<figure><a /);
    }
  }
});

test('only approved internal routes, the free Hub, AGORA downloads and professional contact may be linked',async()=>{
  const allowed=new Set(['','products/','products/agora/','academy/','why-we-build/','ecosystem/','about/','about/#story','collaborate/','privacy/'].map(r=>base+'/'+r));
  for(const route of [...routes,'404/']){
    const h=await fs.readFile(path.join('dist',route,'index.html'),'utf8');
    const withoutHubLinks=h.replace(/<a href="([^"]+)"[^>]*>/g,(tag,dest)=>{
      if(route==='products/agora/' && agoraLinks.has(dest)){
        if(dest===apk) assert.ok(tag.endsWith(' download>'));
        else assert.doesNotMatch(tag,/download=|target=|onclick=/i);
        return '';
      }
      if(!hubLinks.has(dest))return tag;
      assert.match(tag,/class="[^"]*hub-link"/);
      assert.match(tag,/rel="noopener noreferrer"/);
      assert.match(tag,/aria-label="TOHKHHUI Learning Hub[^"]*Open free academy"/);
      return '';
    });
    assert.doesNotMatch(h,/notice-hub|data-product="hub"|undefined|\[object Object\]/);
    assert.doesNotMatch(withoutHubLinks,/<(?:iframe|embed|object|base)\b|http-equiv="refresh"|(?:formaction|action|data-url|onclick|target|download)=|github\.com|(?:tahdaikhhui|mongwoi-labs)\.github\.io\/(?!mongwoi-labs\/)/i);
    for(const [,dest] of h.matchAll(/<a\b[^>]*\shref="([^"]*)"/gi)){
      if((route==='products/agora/'&&agoraLinks.has(dest))||hubLinks.has(dest)||dest==='#main'||(route==='collaborate/'&&dest==='https://bd.linkedin.com/in/m0ng'))continue;
      assert.ok(allowed.has(dest.split('?')[0]),route+' unexpected navigation '+dest);
    }
    assert.equal((h.match(/<a\s/g)||[]).length,(h.match(/<a\b[^>]*\shref="/gi)||[]).length);
    for(const [,id] of h.matchAll(/commandfor="([^"]+)"/g))assert.equal(h.split('id="'+id+'"').length,2);
    assert.match(h,/Content-Security-Policy/);
    assert.match(h,/name="referrer" content="no-referrer"/);
    assert.equal((h.match(/integrity="sha384-/g)||[]).length,2);
  }
  assert.deepEqual(await fs.readFile('dist/404/index.html'),await fs.readFile('dist/404.html'));
  assert.doesNotMatch(await fs.readFile('dist/assets/site.js','utf8'),/window\.open\(|location\.(?:assign|replace)\(|(?:location|location\.href)\s*=(?!=)|https?:\/\/|github\.io/i);
  const map=await fs.readFile('dist/sitemap.xml','utf8');
  assert.doesNotMatch(map,/\/products\/(?!agora\/)[a-z]/);
  assert.equal((map.match(/<loc>/g)||[]).length,12);
});
test('trademark branding is consistent across pages and assets',async()=>{for(const route of routes){const h=await fs.readFile(path.join('dist',route,'index.html'),'utf8');assert.match(h,/class="brand-tm">™<\/sup>/);assert.match(h,route?/<title>[^<]+ · Mongwoi Labs™<\/title>/:/<title>Mongwoi Labs™ \| [^<]+<\/title>/);assert.doesNotMatch(h,/Mongwoi Labs®/)}for(const file of ['logo-tm.svg','banner-tm.svg','identity.svg','brand.svg']){const svg=await fs.readFile('dist/assets/'+file,'utf8');assert.match(svg,/™/);assert.doesNotMatch(svg,/®/)}});

test('About uses broad academic background and current founder identity',async()=>{const about=await fs.readFile('dist/about/index.html','utf8');assert.match(about,/arts and humanities/);assert.match(about,/Bachelor of Arts/);assert.match(about,/Founder &amp; Chief Product Architect/);assert.match(about,/first university graduate in both my family and my village/);assert.doesNotMatch(about,/Pali language|University of Chittagong/i)});

test('knowledge horizon fallback has no baked-in text or people',async()=>{const art=await fs.readFile('dist/assets/knowledge-horizon.svg','utf8');assert.match(art,/<svg/);assert.match(art,/id="earth"/);assert.doesNotMatch(art,/<text\b/);const home=await fs.readFile('dist/index.html','utf8');assert.match(home,/Open the free academy/);});

test('all routes share the archived trademark and procedural landscape',async()=>{
  const logo=await fs.readFile('assets/logo-tm.svg','utf8');
  assert.equal(await fs.readFile('dist/assets/mark.svg','utf8'),logo);
  for(const route of routes){
    const html=await fs.readFile(path.join('dist',route,'index.html'),'utf8');
    assert.match(html,/class="lab-mark"[^>]+logo-tm[.]svg/);
    assert.match(html,/rel="icon"[^>]+logo-tm[.]svg/);
  }
  assert.match(await fs.readFile('dist/assets/style.css','utf8'),/url\(valley\.svg\)/);
  assert.match(await fs.readFile('dist/assets/valley.svg','utf8'),/<path /);
});

test('brand and search metadata with standard text selection',async()=>{const h=await fs.readFile('dist/index.html','utf8');assert.match(h,/Human-centered innovation &amp; purposeful technology/);assert.match(h,/application\/ld\+json/);assert.match(h,/twitter:card/);assert.doesNotMatch(await fs.readFile('dist/assets/style.css','utf8'),/user-select:\s*none/);assert.doesNotMatch(await fs.readFile('dist/assets/site.js','utf8'),/selectstart|contextmenu/)});

test('resource integrity matches the compiled code and fallback stylesheet',async()=>{
  const {createHash}=await import('node:crypto');
  const hash=bytes=>'sha384-'+createHash('sha384').update(bytes).digest('base64');
  const css=hash(await fs.readFile('dist/assets/style.css'));
  const js=hash(await fs.readFile('dist/assets/site.js'));
  for(const route of [...routes,'404/']){
    const page=await fs.readFile(path.join('dist',route,'index.html'),'utf8');
    const critical=page.match(/<style>([\s\S]+?)<\/style>/)[1];
    assert.ok(page.includes("style-src 'self' '"+hash(critical)+"'"),route);
    assert.ok(page.includes('integrity="'+css+'"'),route);
    assert.ok(page.includes('integrity="'+js+'"'),route);
  }
});
test('each export matches the regenerated branch assets',async()=>{
  if(base){
    for(const file of ['assets/style.css','assets/site.js','assets/valley.svg']){
      assert.ok((await fs.readFile('dist/'+file)).equals(await fs.readFile(file)),file);
    }
  }else{
    const {checkSnapshot}=await import('../tools/snapshot.mjs');
    assert.ok(await checkSnapshot()>=70);
  }
  const marker=await fs.readFile('release.txt','utf8');
  assert.match(marker,/site\.github\.build_revision/);
  const config=await fs.readFile('_config.yml','utf8');
  const list=key=>{
    const lines=config.split(key+':\n')[1].split(/\n\S/)[0].trimEnd().split('\n');
    return lines.map(line=>{assert.match(line,/^  - [a-zA-Z0-9_.\/-]+$/);return line.slice(4)});
  };
  const excluded=list('exclude');
  const included=new Set(list('include'));
  for(const item of ['README.md','notes','site','tests','tools','RELEASE.md','AGENTS.md','assets/profile']){
    assert.ok(excluded.includes(item) && !included.has(item),'Must exclude '+item);
  }
  // GitHub Pages' Jekyll 3 matcher treats "site" as a prefix of "sitemap.xml".
  // Check each path component just as the branch publisher walks the export.
  const files=await fs.readdir('dist',{recursive:true,withFileTypes:true});
  for(const file of files){
    if(file.name==='.nojekyll')continue;
    const rel=path.relative('dist',path.join(file.parentPath,file.name)).split(path.sep).join('/');
    const blocked=excluded.find(prefix=>rel.startsWith(prefix));
    if(blocked)assert.ok(included.has(file.name),rel+' is hidden by '+blocked);
  }
});

test('Valley keeps the academy launch in its hero, procedural artwork and an accessible directory',async()=>{
  const home=await fs.readFile('dist/index.html','utf8');
  assert.match(home,/<h1>Build for a world<br><em>without limits\.<\/em><\/h1>/);
  assert.ok(home.indexOf('id="showcase"')<home.indexOf('class="wrap spotlight"'));
  const opening=home.split('<main')[1].split('</section>')[0];
  assert.ok(opening.includes('href="'+hubUrl+'"'));
  assert.ok(opening.includes('href="'+base+'/products/"'));
  assert.match(opening,/<canvas class="sky"/);
  assert.doesNotMatch(home.split('<body>')[1],/summit\.webp|hills\.webp/);
  const about=await fs.readFile('dist/about/index.html','utf8');
  assert.match(about,/class="architect-card"/);
  assert.match(about,/When you’re learning on your own, how do you know what to try next/);
  assert.match(about,/assets\/profile\.jpg/);
  for(const path of sections)assert.equal(home.split('href="'+hubUrl+path+'"').length,2);
  const fields=await fs.readFile('dist/ecosystem/index.html','utf8');
  for(const group of new Set(products.map(p=>p.field))){
    const link='href="'+base+'/products/?field='+encodeURIComponent(group)+'"';
    for (const page of [home,fields]) assert.ok(page.includes(link),group);
  }
  for (const page of ['404.html','404/index.html']){
    const html=await fs.readFile('dist/'+page,'utf8');
    for(const route of ['','academy/','products/'])assert.ok(html.split('<main')[1].split('</main>')[0].includes('href="'+base+'/'+route+'"'));
  }
});

test('every export retains the restrictive browser policy',async()=>{
  for(const route of [...routes,'404/']){
    const html=await fs.readFile(path.join('dist',route,'index.html'),'utf8');
    const policy=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(policy,route);
    const [sources,connections]=policy[1].split('; connect-src ');
    assert.equal(connections,base?"'none'":'https://mongwoilabs.me/robots.txt');
    assert.equal(policy[1],sources+'; connect-src '+connections);
    assert.match(sources,/^default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; img-src 'self'; font-src 'self'; style-src 'self' 'sha384-[A-Za-z0-9+/]{64}'; script-src 'self'$/,route);
  }
});

test('the sitemap, crawl rules and canonical public URLs agree',async()=>{
  const origin=(base==='/mongwoi-labs'?'https://mongwoi-labs.github.io':'https://mongwoilabs.me')+base+'/';
  const pages=['','academy/','products/','products/agora/','why-we-build/','ecosystem/','about/','collaborate/','privacy/'];
  const robots=await fs.readFile('dist/robots.txt','utf8');
  assert.equal(robots.trim(),'User-agent: *\nAllow: /\nSitemap: '+origin+'sitemap.xml');
  const map=await fs.readFile('dist/sitemap.xml','utf8');
  assert.deepEqual([...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]).sort(),[...pages,'products/agora/workspace/','products/agora/workspace/api-chat/','products/agora/workspace/prompt-library/'].map(r=>origin+r).sort());
  const titles=new Set(), descriptions=new Set();
  for(const route of [...routes,'404/']){
    const html=await fs.readFile(path.join('dist',route,'index.html'),'utf8');
    const meta=key=>{
      const tags=[...html.matchAll(/<meta (?:name|property)="([^"]+)" content="([^"]+)">/g)].filter(m=>m[1]===key);
      assert.equal(tags.length,1,route+key);
      return tags[0][2];
    };
    const canonical=origin+(route==='research/'?'why-we-build/':route);
    assert.equal(html.match(/rel="canonical" href="([^"]+)"/)[1],canonical);
    assert.equal(meta('og:url'),canonical);
    assert.equal(meta('robots'),pages.includes(route)?'index, follow, max-image-preview:large':'noindex, follow');
    const title=html.match(/<title>([^<]+)<\/title>/)[1];
    assert.equal(meta('og:title'),title);
    assert.equal(meta('twitter:title'),title);
    assert.equal(meta('og:description'),meta('description'));
    assert.equal(meta('twitter:description'),meta('description'));
    assert.equal(meta('og:image:alt'),meta('twitter:image:alt'));
    assert.ok(meta('og:image').startsWith(origin+'assets/'));
    await fs.access(path.join('dist',meta('og:image').slice(origin.length)));
    if(pages.includes(route)){
      titles.add(title);
      descriptions.add(meta('description'));
    }
  }
  assert.equal(titles.size,pages.length);
  assert.equal(descriptions.size,pages.length);
});

test('structured data describes the visible organization, navigation and learning directory',async()=>{
  for(const route of routes){
    const html=await fs.readFile(path.join('dist',route,'index.html'),'utf8');
    const canonical=html.match(/rel="canonical" href="([^"]+)"/)[1];
    const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
    const find=type=>graph.find(n=>n['@type']===type);
    const site=find('WebSite'),org=find('Organization'),founder=find('Person');
    assert.equal(site.name,'Mongwoi Labs');
    assert.equal(org.name,site.name);
    assert.equal(org.url,site.url);
    assert.equal(site.publisher['@id'],org['@id']);
    assert.equal(org.founder['@id'],founder['@id']);
    assert.equal(founder.name,'Mongwoiching Marma');
    const page=graph.find(n=>n['@id']===canonical+'#webpage');
    assert.equal(page.url,canonical);
    assert.equal(page.isPartOf['@id'],site['@id']);
    if(route && !route.startsWith('products/')) {
      const crumbs=find('BreadcrumbList');
      assert.equal(crumbs['@id'],page.breadcrumb['@id']);
      assert.deepEqual(crumbs.itemListElement.map(n=>n.item),[site.url,canonical]);
    }
    if(route==='products/')assert.deepEqual(page.mainEntity.itemListElement.map(n=>n.name),products.map(p=>p.name));
    if(route==='academy/'){
      assert.equal(page.about.name,'TOHKHHUI Learning Hub');
      assert.equal(page.about.isAccessibleForFree,true);
    }
  }
});

test('AGORA listings, downloads and search metadata describe the same current release',async()=>{
  for(const route of [...routes,'404/']){
    const html=await fs.readFile(path.join('dist',route,'index.html'),'utf8');
    assert.doesNotMatch(html,/AGORA[ -]2\.[0-6]\b|AGORA\/releases\/download\/v2\.[0-6]\b|Get 2\.[0-6]\b|compare their answers/i,route);
    for (const link of html.matchAll(/<a [^>]*class="[^"]*agora-link[^"]*"[^>]*>/g)) {
      assert.ok(link[0].includes('href="'+base+'/products/agora/"'),route);
      assert.ok(link[0].includes('AGORA Get '+version+' · Open workspace and downloads'),route);
    }
    if(route==='products/agora/'){
      const graph=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
      const app=graph.find(n=>n['@type']==='ItemPage').mainEntity;
      assert.equal(app.softwareVersion,version);
      assert.equal(app.datePublished,published);
      assert.ok(html.includes('<time datetime="'+published+'">'));
      if (!base) assert.equal(deployedVersion(html),version);
      for (const id of ['android','windows','silicon','intel']) {
        const file=files[id];
        const href=id==='android'?apk:file.url;
        const link=html.split('<a href="'+href+'"')[1].split('</a>')[0];
        assert.ok(link.endsWith(' · '+file.size),id);
      }
      assert.equal(new URL(app.downloadUrl).pathname,apk);
      assert.ok(html.includes('<title>AGORA '+version+' – AI team dashboard'));
      assert.ok(html.includes('Get AGORA <em>'+version+'</em>'));
      assert.match(html,/AGORA \(compatibility mode\)/);
    }
  }
});

function releaseFixture() {
  return {
    draft:false, prerelease:false, tag_name:'v'+version, published_at:published+'T00:00:00Z',
    html_url:'https://github.com/mongwoi-labs/AGORA/releases/tag/v'+version,
    assets:Object.values(files).map(f=>({
      name:f.name, state:'uploaded', size:f.bytes, digest:'sha256:'+f.sha256, browser_download_url:f.url
    }))
  };
}

test('AGORA sync requires the stable release and every expected official asset',()=>{
  assert.deepEqual(manifest(releaseFixture()),pinned);
  for (const change of [
    r=>r.draft=true, r=>r.prerelease=true, r=>r.tag_name+='-rc.1', r=>r.tag_name='v../new',
    r=>r.assets.pop(), r=>r.assets.splice(2,1), r=>r.assets.push(r.assets[0]),
    r=>r.assets[0].state='new', r=>r.assets[0].size=0, r=>r.assets[0].digest=null,
    r=>r.assets[0].browser_download_url='https://example.org/not-the-apk',
    r=>r.assets[1].browser_download_url+='?wrong', r=>r.assets[3].name='AGORA-old-Mac-Intel.zip'
  ]) {
    const bad=releaseFixture();
    change(bad);
    assert.throws(()=>manifest(bad));
  }
});

test('AGORA checksums must match each of the four published downloads',()=>{
  const sums=['android','intel','silicon','windows'].map(id=>files[id].sha256+'  '+files[id].name).join('\n');
  verifyChecksums(sums,files);
  assert.throws(()=>verifyChecksums(sums.replace(files.android.sha256,'wrong'),files));
  assert.throws(()=>verifyChecksums(sums+'\n'+sums,files));
  assert.throws(()=>verifyChecksums(sums.split('\n').slice(1).join('\n'),files));
});

test('AGORA refresh skips unchanged hours, handles multi-digit releases and cannot roll back',()=>{
  assert.equal(plan(pinned,version,'schedule'),'');
  assert.equal(plan(pinned,version,'push'),version);
  const next={...pinned,version:'999.10.1'};
  assert.equal(plan(next,'999.9.0','schedule'),next.version);
  assert.throws(()=>plan(pinned,next.version,'schedule'));
  assert.throws(()=>plan({...pinned,version:'1.0.0'},'1.0.0','push'));
  assert.throws(()=>plan({...pinned,published:'2025-01-01'},version,'push'));
  assert.throws(()=>deployedVersion('<html>Offline</html>'));
});

test('the full AGORA client, chat and handbook are local to the product',async()=>{
  const relative='products/agora/workspace/';
  const prefix=base+'/'+relative;
  const read=file=>fs.readFile('dist/'+relative+file,'utf8');
  for(const page of ['index.html','api-chat/index.html','prompt-library/index.html']){
    const html=await read(page);
    assert.ok(html.includes('https://mongwoilabs.me/'+relative));
    assert.doesNotMatch(html,/github\.io\/AGORA|github\.com\/mongwoi-labs\/AGORA|<iframe/i);
    assert.match(html,/Content-Security-Policy/);
    for(const [,src] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)){
      if (src.startsWith(prefix))await fs.access('dist/'+src.slice(base.length));
    }
  }
  assert.ok((await read('index.html')).includes('src="'+prefix+'assets/index-'));
  const manifest=JSON.parse(await read('precache.json'));
  for(const name of ['index.html','api-chat/index.html','api-chat/chat.js','api-chat/prompts.js'])assert.ok(manifest.includes('./'+name));
  for(const name of manifest){assert.ok(name.startsWith('./')&&!name.includes('..'));await fs.access('dist/'+relative+name.slice(2));}
  const prompts=JSON.parse((await read('api-chat/prompts.js')).split('window.agoraPrompts=')[1].trim().slice(0,-1));
  assert.equal(prompts.length,251);
  assert.equal(prompts.filter(p=>p.kind==='Agent').length,100);
  assert.equal(prompts.filter(p=>p.kind==='Model').length,100);
  const {createHash}=await import('node:crypto');
  const original=await fs.readFile('dist/'+relative+'prompt-library/The-Ultimate-AI-Prompt-Handbook-2027.pdf');
  assert.equal(createHash('sha256').update(original).digest('hex'),'60020c03a42d11ea55e3cf92db4668867fe3163043405eff925a8105e89b3d1d');
});
