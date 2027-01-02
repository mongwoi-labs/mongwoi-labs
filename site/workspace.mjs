// The complete client is reviewed and checked in with the website, including
// the prompt catalog, PDF and offline assets. No remote build or runtime embed.
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';

export const workspace = 'products/agora/workspace/';
export async function stageWorkspace(out,base) {
  const spec=JSON.parse(await fs.readFile(new URL('./workspace.json',import.meta.url),'utf8'));
  const dir=path.resolve(workspace);
  const entries=await fs.readdir(dir,{recursive:true,withFileTypes:true});
  const seen=[];
  for(const entry of entries) {
    if(entry.isDirectory())continue;
    assert.ok(entry.isFile(),'Regular workspace assets only');
    const source=path.join(entry.parentPath,entry.name);
    const relative=path.relative(dir,source).split(path.sep).join('/');
    const file=path.join(out,workspace,relative);
    let content=await fs.readFile(source);
    assert.equal(createHash('sha256').update(content).digest('hex'),spec.files[relative],relative);
    seen.push(relative);
    // A repository-path preview gets its own local asset paths. Keep canonical
    // and share URLs on the primary domain and the service worker scoped here.
    if (base && /\.(?:html|css|js|webmanifest)$/.test(relative)) {
      content=content.toString().replace(/(?<![a-zA-Z0-9.])\/products\/agora\/workspace\//g,base+'/'+workspace);
    }
    await fs.mkdir(path.dirname(file),{recursive:true});
    await fs.writeFile(file,content);
  }
  assert.deepEqual(seen.sort(),Object.keys(spec.files).sort(),'Incomplete AGORA export');
  console.log('Verified AGORA web '+spec.version+' and staged '+seen.length+' local assets');
}
