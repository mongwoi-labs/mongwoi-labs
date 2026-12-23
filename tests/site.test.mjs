import {createHash} from 'node:crypto';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';import {products} from '../site/products.mjs';
const base=(process.env.SITE_BASE??'').replace(/\/$/,'');
import {journeys} from '../site/showcase.mjs';
const routes=['','academy/','products/','research/','ecosystem/','about/','collaborate/','privacy/',...products.map(p=>'products/'+p.id+'/')];
test('unique products with renamed HTTPS destinations',()=>{assert.equal(new Set(products.map(p=>p.id)).size,products.length);for(const p of products){assert.equal(new URL(p.url).hostname,'mongwoi-labs.github.io');for(const k of ['name','field','description','capabilities','limits'])assert.ok(p[k])}});
test('all pages include semantic navigation and valid internal links',async()=>{for(const route of routes){const h=await fs.readFile(path.join('dist',route,'index.html'),'utf8');assert.match(h,/<html lang="en"/);assert.match(h,/<main id="main" tabindex="-1">/);assert.match(h,/<nav id="main-nav" aria-label="Main navigation">/);assert.equal((h.match(/<h1>/g)||[]).length,1,route);assert.ok(h.includes('<link rel="canonical" href="'+(base==='/mongwoi-labs'?'https://mongwoi-labs.github.io':'https://mongwoilabs.me')+base+'/'+route+'">'),route); assert.ok(h.includes('href="'+base+'/assets/style.css?'),route); assert.ok(h.includes('src="'+base+'/assets/site.js?'),route);assert.ok(!/tahdaikhhui\.github\.io/i.test(h));for(const [,u] of h.matchAll(/(?:href|src)="([^"]+)"/g)){if(!u.startsWith(base+'/'))continue;const r=u.slice(base.length+1).split(/[?#]/)[0];await fs.access(path.join('dist',r.endsWith('/')||!r?r+'index.html':r))}}});
test('product repositories are not linked; limitations are explicit',async()=>{for(const p of products){const h=await fs.readFile('dist/products/'+p.id+'/index.html','utf8');assert.match(h,/What to know/);assert.doesNotMatch(h,/github\.com\/mongwoi-labs\//i);assert.match(h,/Who it is for/);assert.match(h,/Next direction/);assert.match(h,/Project preview/)}});
test('accessibility and motion safeguards',async()=>{const css=await fs.readFile('dist/assets/style.css','utf8');assert.match(css,/prefers-reduced-motion/);assert.match(css,/focus-visible/);assert.match(await fs.readFile('dist/index.html','utf8'),/Skip to content/)});
test('catalogue controls have labels and progressive enhancement',async()=>{const h=await fs.readFile('dist/products/index.html','utf8');assert.match(h,/label for="product-search"/);assert.match(h,/data-view="list"/);assert.match(h,/class="empty-state" hidden/);assert.match(h,/data-search=/);assert.match(h,/aria-controls="main-nav"/)});

test('Founder cards use the new identity without a raster backdrop',async()=>{const home=await fs.readFile('dist/index.html','utf8'),about=await fs.readFile('dist/about/index.html','utf8'),fields=await fs.readFile('dist/ecosystem/index.html','utf8');assert.match(home,/Build for a world/);for(const page of [home,about]){assert.match(page,/class="name-card"/);assert.match(page,/The opportunity to learn should never depend on where we are born/);assert.doesNotMatch(page,/knowledge-horizon\.webp/);assert.doesNotMatch(page,/neural|knowledge network/i)}assert.match(fields,/Field directory/);assert.doesNotMatch(fields,/assets\/map\.svg|Thematic network/);await assert.rejects(fs.access('dist/assets/map.svg'));for(const file of ['hero.svg','horizon.svg','identity.svg','brand.svg']){const svg=await fs.readFile('dist/assets/'+file,'utf8');assert.match(svg,/<svg/);assert.doesNotMatch(svg,/neural|knowledge network/i)}});

test('academy paths share all fifteen links with product pages', async()=>{
  const academy=await fs.readFile('dist/academy/index.html','utf8');
  assert.equal(new Set(journeys.map(j=>j.id)).size,5);
  const links=new Set();
  for (const {id,links:starts} of journeys) {
    const product=products.find(p=>p.id===id);
    const detail=await fs.readFile('dist/products/'+id+'/index.html','utf8');
    assert.ok(academy.includes('aria-controls="'+id+'"'));
    for(const [,path] of starts) {
      const target=new URL(path,product.url);
      assert.ok(target.href.startsWith(product.url));
      links.add(target.href);
      for(const page of [academy,detail])assert.ok(page.includes('href="'+target.href+'"'),target.href);
    }
  }
  assert.equal(links.size,15);
});

test('portfolio previews and social card resolve in the export',async()=>{
  const home=await fs.readFile('dist/index.html','utf8');
  assert.ok(home.includes(base+'/assets/profile-card.jpg'));
  assert.match(home,/class="passage knowledge-horizon"/);
  assert.match(home,/class="vista"[^>]*>\s*<canvas/);
  assert.doesNotMatch(await fs.readFile('dist/assets/style.css','utf8'),/knowledge-horizon[.]webp/);
  for (const file of ['passage.webp','profile-card.jpg',...products.map(p=>'previews/'+p.id+'.webp')]){
    const data=await fs.stat('dist/assets/'+file);
    assert.ok(data.size>0 && data.size<400000,file);
  }
});

test('project cards open details and retain separate website links',async()=>{
  const home=await fs.readFile('dist/index.html','utf8');
  const directory=await fs.readFile('dist/products/index.html','utf8');
  const academy=await fs.readFile('dist/academy/index.html','utf8');
  const cards=home.match(/<article class="show-item".*?<\/article>/gs);
  assert.equal(cards.length,products.length);
  for(const p of products){
    const card=cards.find(c=>c.includes('src="'+base+'/assets/previews/'+p.id+'.webp"'));
    assert.ok(card,p.name);
    const detail=await fs.readFile('dist/products/'+p.id+'/index.html','utf8');
    const pages=[card,directory];
    if(journeys.some(j=>j.id===p.id))pages.push(academy);
    for(const page of pages){
      const links=page.match(/<a [^>]*>(?:(?!<\/a>)[\s\S])*?<\/a>/g);
      const preview=links.find(a=>a.includes('/assets/previews/'+p.id+'.webp'));
      assert.ok(preview?.includes('href="'+base+'/products/'+p.id+'/"'),p.name);
    }
    for(const page of [card,directory,detail])assert.ok(page.includes('href="'+p.url+'"'));
    assert.doesNotMatch(detail,/<figure><a /);
  }
});

test('trademark branding is consistent across pages and assets',async()=>{for(const route of routes){const h=await fs.readFile(path.join('dist',route,'index.html'),'utf8');assert.match(h,/class="brand-tm">™<\/sup>/);assert.match(h,/<title>[^<]*Mongwoi Labs™<\/title>/);assert.doesNotMatch(h,/Mongwoi Labs®/)}for(const file of ['logo-tm.svg','banner-tm.svg','identity.svg','brand.svg']){const svg=await fs.readFile('dist/assets/'+file,'utf8');assert.match(svg,/™/);assert.doesNotMatch(svg,/®/)}});

test('About uses broad academic background and current founder identity',async()=>{const about=await fs.readFile('dist/about/index.html','utf8');assert.match(about,/arts and humanities/);assert.match(about,/Bachelor of Arts/);assert.match(about,/Founder &amp; Product Architect/);assert.match(about,/first university graduate in both my family and my village/);assert.doesNotMatch(about,/Pali language|University of Chittagong/i)});

test('knowledge horizon fallback has no baked-in text or people',async()=>{const art=await fs.readFile('dist/assets/knowledge-horizon.svg','utf8');assert.match(art,/<svg/);assert.match(art,/id="earth"/);assert.doesNotMatch(art,/<text\b/);const home=await fs.readFile('dist/index.html','utf8');assert.match(home,/Learn a language/);});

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

test('release contains only explicitly allowed public files',async()=>{
 const expected=[...routes.map(r=>r+'index.html'),'404/index.html','404.html','.nojekyll','release.txt','robots.txt','sitemap.xml',
 ...['profile.jpg','knowledge-card.svg','identity.svg','logo-tm.svg','banner-tm.svg','knowledge-horizon.svg','passage.webp','profile-card.jpg','valley.svg','style.css','site.js','mark.svg','hero.svg','horizon.svg','brand.svg','fonts/manrope.txt','fonts/manrope.woff2','fonts/newsreader-latin-standard-italic.woff2','fonts/newsreader-latin-standard-normal.woff2','fonts/newsreader.txt',...products.map(p=>'previews/'+p.id+'.webp'),...products.map(p=>p.id+'.svg'),...Array.from({length:new Set(products.map(p=>p.field)).size},(_,i)=>'field-'+i+'.svg')].map(p=>'assets/'+p)];
 const actual=[];
 async function walk(dir=''){for(const entry of await fs.readdir(path.join('dist',dir),{withFileTypes:true})){const rel=dir+entry.name;if(entry.isDirectory())await walk(rel+'/');else{assert.ok(entry.isFile(),rel);actual.push(rel);}}}
 await walk();assert.deepEqual(actual.sort(),expected.sort());
 for(const name of actual.filter(p=>/\.(?:html|svg|js|css|xml|txt)$/.test(p))){
  const text=await fs.readFile(path.join('dist',name),'utf8');
  assert.doesNotMatch(text,/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|(?:ghp_|github_pat_|gho_|ghu_|ghs_|ghr_)[A-Za-z0-9_]{25,}|AKIA[A-Z0-9]{16}|sk-(?:proj-)?[A-Za-z0-9_-]{35,}/,name);
  if(name.endsWith('.svg'))assert.doesNotMatch(text,/<(?:script|foreignObject|iframe|object|embed)\b|\son[a-z]+=["']|(?:href|src)=["'](?:https?:|javascript:|\/\/)/i,name);
 }
});
test('every HTML page enforces strict content policy and asset integrity',async()=>{
 const digest=async p=>'sha384-'+createHash('sha384').update(await fs.readFile('dist/assets/'+p)).digest('base64');
 const css=await digest('style.css'),js=await digest('site.js');
 for(const route of [...routes,'404/']){
  const html=await fs.readFile(path.join('dist',route,'index.html'),'utf8');
  const policy=html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/)?.[1]?.replaceAll('&#39;',"'");
  assert.ok(policy,route);
  for(const directive of ["default-src 'none'","script-src 'self'","style-src 'self'","connect-src 'none'","object-src 'none'","base-uri 'none'","form-action 'none'","frame-src 'none'"])assert.ok(policy.includes(directive),route+' '+directive);
  assert.doesNotMatch(policy,/unsafe-inline|unsafe-eval/);
  assert.match(html,/<meta name="referrer" content="no-referrer">/);
  assert.ok(html.includes('integrity="'+css+'"'));assert.ok(html.includes('integrity="'+js+'"'));
  assert.doesNotMatch(html,/<(?:iframe|object|embed|form)\b|\sstyle=["']|\son[a-z]+=["']|(?:href|src)=["'](?:javascript:|http:|\/\/)/i,route);
 }
 assert.equal((await fs.readFile('dist/404.html','utf8')),(await fs.readFile('dist/404/index.html','utf8')));
 assert.doesNotMatch(await fs.readFile('dist/assets/site.js','utf8'),/\.innerHTML\s*=|\beval\s*\(|\bnew Function\b/);
});
