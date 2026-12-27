// Only this explicit local operation changes the backup export. CI is read-only.
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
// Original artwork lives in assets and is copied in the other direction by the build.
const originals = new Set(['logo-tm.svg','banner-tm.svg','knowledge-card.svg','knowledge-horizon.svg','identity.svg']);
const generated = /^(?:(?:[a-z0-9-]+\/){0,2}index\.html|404\.html|sitemap\.xml|robots\.txt|assets\/(?:site\.js|style\.css|[a-z0-9-]+\.svg))$/;
export async function checkSnapshot(write=false) {
  const source=path.join(root,'dist');
  const home=await fs.readFile(path.join(source,'index.html'),'utf8');
  assert.ok(home.includes('rel="canonical" href="https://mongwoilabs.me/"'),'Build the root site first');
  const files=await fs.readdir(source,{recursive:true,withFileTypes:true});
  const seen=new Set();
  for(const entry of files){
    if(entry.isDirectory())continue;
    assert.ok(entry.isFile(),'Only regular files can ship');
    const file=path.join(entry.parentPath,entry.name);
    const name=path.relative(source,file).split(path.sep).join('/');
    if(['release.txt','.nojekyll'].includes(name))continue;
    const destination=path.join(root,name);
    if(write && generated.test(name) && !originals.has(entry.name)){
      await fs.mkdir(path.dirname(destination),{recursive:true});
      if(!(await fs.lstat(destination).catch(()=>null))?.isSymbolicLink())await fs.copyFile(file,destination);
    }
    assert.ok((await fs.lstat(destination)).isFile(),name);
    assert.ok((await fs.readFile(file)).equals(await fs.readFile(destination)),
      'Unexpected change to '+name+'. Review the diff before updating the approved snapshot.');
    seen.add(name);
  }
  for(const file of await fs.readdir(root,{recursive:false,withFileTypes:true})){
    if(!file.isDirectory()||file.name.startsWith('.')||['node_modules','dist','evidence','site','tests','tools','notes','assets'].includes(file.name))continue;
    for(const rel of await fs.readdir(path.join(root,file.name),{recursive:true})){
      if(rel.endsWith('.html'))assert.ok(seen.has(file.name+'/'+rel.split(path.sep).join('/')),'Stale page '+rel);
    }
  }
  assert.ok(seen.has('index.html')&&seen.has('assets/style.css')&&seen.has('assets/site.js'));
  return seen.size;
}
if(path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const write=process.argv[2]==='--write';
  console.log(await checkSnapshot(write),'matching production files');
}
