import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs/promises';import path from 'node:path';import {products} from '../site/products.mjs';
const base=(process.env.SITE_BASE??'/mongwoi-labs').replace(/\/$/,'');
import {journeys} from '../site/showcase.mjs';
const routes=['','academy/','products/','research/','ecosystem/','about/','collaborate/','privacy/','rights/',...products.map(p=>'products/'+p.id+'/')];
test('unique products with renamed HTTPS destinations',()=>{assert.equal(new Set(products.map(p=>p.id)).size,products.length);for(const p of products){assert.equal(new URL(p.url).hostname,'mongwoi-labs.github.io');for(const k of ['name','field','description','capabilities','limits'])assert.ok(p[k])}});
test('all pages include semantic navigation and valid internal links',async()=>{for(const route of routes){const h=await fs.readFile(path.join('dist',route,'index.html'),'utf8');assert.match(h,/<html lang="en"/);assert.match(h,/<main id="main" tabindex="-1">/);assert.match(h,/<nav id="main-nav" aria-label="Main navigation">/);assert.equal((h.match(/<h1>/g)||[]).length,1,route);assert.match(h,/<link rel="canonical"/);assert.ok(!/tahdaikhhui\.github\.io/i.test(h));for(const [,u] of h.matchAll(/(?:href|src)="([^"]+)"/g)){if(!u.startsWith(base+'/'))continue;const r=u.slice(base.length+1).split(/[?#]/)[0];await fs.access(path.join('dist',r.endsWith('/')||!r?r+'index.html':r))}}});
test('product repositories are not linked; limitations are explicit',async()=>{for(const p of products){const h=await fs.readFile('dist/products/'+p.id+'/index.html','utf8');assert.match(h,/What to know/);assert.doesNotMatch(h,/github\.com\/mongwoi-labs\//i);assert.match(h,/Who it is for/);assert.match(h,/Next direction/);assert.match(h,/not an interface screenshot/)}});
test('accessibility and motion safeguards',async()=>{const css=await fs.readFile('dist/assets/style.css','utf8');assert.match(css,/prefers-reduced-motion/);assert.match(css,/focus-visible/);assert.match(await fs.readFile('dist/index.html','utf8'),/Skip to content/)});
test('catalogue controls have labels and progressive enhancement',async()=>{const h=await fs.readFile('dist/products/index.html','utf8');assert.match(h,/label for="product-search"/);assert.match(h,/data-view="list"/);assert.match(h,/class="empty-state" hidden/);assert.match(h,/data-search=/);assert.match(h,/aria-controls="main-nav"/)});

test('Horizon identity replaces the network with an architectural illustration and name card',async()=>{const home=await fs.readFile('dist/index.html','utf8'),about=await fs.readFile('dist/about/index.html','utf8'),fields=await fs.readFile('dist/ecosystem/index.html','utf8');assert.match(home,/Build for a world/);for(const page of [home,about]){assert.match(page,/class="name-card"/);assert.match(page,/The opportunity to learn should never depend on where we are born/);assert.match(page,/assets\/horizon\.svg/);assert.doesNotMatch(page,/neural|knowledge network/i)}assert.match(fields,/Field directory/);assert.doesNotMatch(fields,/assets\/map\.svg|Thematic network/);await assert.rejects(fs.access('dist/assets/map.svg'));for(const file of ['hero.svg','horizon.svg','identity.svg','brand.svg']){const svg=await fs.readFile('dist/assets/'+file,'utf8');assert.match(svg,/<svg/);assert.doesNotMatch(svg,/neural|knowledge network/i)}});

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
  assert.ok(home.includes('srcset="'+base+'/assets/passage.webp"'));
  for (const file of ['passage.webp','profile-card.jpg',...products.map(p=>'previews/'+p.id+'.webp')]){
    const data=await fs.stat('dist/assets/'+file);
    assert.ok(data.size>0 && data.size<400000,file);
  }
});

test('each portfolio project has a screenshot, a detail page and a direct launch link',async()=>{
  const home=await fs.readFile('dist/index.html','utf8');
  const cards=home.match(/<article class="show-item".*?<\/article>/gs);
  assert.equal(cards.length,products.length);
  for(const p of products){
    const card=cards.find(c=>c.includes('src="'+base+'/assets/previews/'+p.id+'.webp"'));
    assert.ok(card,p.name);
    assert.ok(card.includes('href="'+base+'/products/'+p.id+'/"'));
    assert.ok(card.includes('href="'+p.url+'"'));
  }
});


test('approved brand, privacy disclosures and unmodified rights notice are published',async()=>{
  const home=await fs.readFile('dist/index.html','utf8');
  const about=await fs.readFile('dist/about/index.html','utf8');
  const privacy=await fs.readFile('dist/privacy/index.html','utf8');
  const rights=await fs.readFile('dist/rights/index.html','utf8');
  assert.match(home,/Building technology for a better human future\./);
  assert.match(about,/commercial software business/);
  assert.match(privacy,/catalogue layout and homepage gallery layout/);
  assert.match(privacy,/browser history or shared links/);
  assert.match(privacy,/not a security isolation boundary/);
  assert.ok(rights.includes(base+'/rights/notice.txt'));
  assert.ok(home.includes(base+'/rights/'));
  assert.deepEqual(await fs.readFile('dist/rights/notice.txt'),await fs.readFile('LICENSE'));
  assert.ok((await fs.readFile('dist/sitemap.xml','utf8')).includes('https://mongwoi-labs.github.io'+base+'/rights/'));
  assert.equal((await fs.readFile('dist/release.txt','utf8')).trim(),process.env.GITHUB_SHA||'local');
});
