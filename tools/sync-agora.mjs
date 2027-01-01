// Build-time only. No third-party browser requests or cross-repository write access.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {appendFileSync, createReadStream, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync, copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {pinned, releaseFiles, repo, suffixes, validVersion} from '../site/agora-release.mjs';

const product = 'https://mongwoilabs.me/products/agora/';
const certificate = 'a9f9a1c76e210dee6bd88b1d57302c4eb1dcc74083a7e5653bb0e5e64aab2981';

export function compareVersions(a,b) {
  assert.ok(validVersion(a) && validVersion(b), 'Invalid version');
  const right = b.split('.');
  for (const [i,n] of a.split('.').entries()) {
    const delta = Number(n) - Number(right[i]);
    if (delta) return delta;
  }
  return 0;
}

// Only accept the expected names at the exact official, versioned GitHub URL.
// Never interpolate release notes or remote file names into site content.
export function manifest(release) {
  assert.equal(release.draft, false);
  assert.equal(release.prerelease, false);
  const version = release.tag_name.slice(1);
  assert.ok(validVersion(version) && release.tag_name === 'v'+version, 'Expected vX.Y.Z');
  assert.equal(release.html_url, repo+'/releases/tag/v'+version);
  const data = {version, published:release.published_at.slice(0,10), files:{}};
  for (const [id, suffix] of Object.entries(suffixes)) {
    const name = id === 'checksums' ? suffix : 'AGORA-'+version+'-'+suffix;
    const matches = release.assets.filter(a=>a.name===name);
    assert.equal(matches.length, 1, 'Missing or duplicate asset '+name);
    const [asset] = matches;
    assert.equal(asset.state, 'uploaded');
    assert.equal(asset.browser_download_url, repo+'/releases/download/v'+version+'/'+name);
    assert.match(asset.digest, /^sha256:[a-f0-9]{64}$/);
    data.files[id] = {bytes:asset.size, sha256:asset.digest.slice(7)};
  }
  releaseFiles(data);
  return data;
}

export function verifyChecksums(text, files) {
  const lines = text.trim().split(/\r?\n/);
  for (const [id, file] of Object.entries(files)) {
    if (id === 'checksums') continue;
    const matches = lines.filter(line=>line.endsWith(' '+file.name) || line.endsWith('*'+file.name));
    assert.deepEqual(matches, [file.sha256+'  '+file.name], 'Incorrect or duplicate checksum for '+file.name);
  }
}

export function deployedVersion(html) {
  const json = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/);
  assert.ok(json, 'Missing live product metadata');
  const page = JSON.parse(json[1])['@graph'].find(node=>node['@type']==='ItemPage');
  assert.equal(page?.url, product);
  assert.equal(page.mainEntity.name, 'AGORA');
  const version = page.mainEntity.softwareVersion;
  assert.ok(validVersion(version) && html.includes('Get AGORA <em>'+version+'</em>'), 'Inconsistent live version');
  return version;
}

export function plan(candidate, current, event) {
  const version = candidate.version;
  assert.ok(compareVersions(version,pinned.version)>=0, 'Older than the checked-in release');
  if (version === pinned.version) assert.deepEqual(candidate,pinned,'Pinned files changed upstream');
  const diff = compareVersions(version, current);
  assert.ok(diff>=0, 'Refusing to downgrade the live product');
  return event === 'schedule' && diff === 0 ? '' : version;
}

function github(endpoint) {
  const url = 'repos/mongwoi-labs/AGORA/releases/'+endpoint;
  return JSON.parse(execFileSync('gh',['api',url],{encoding:'utf8'}));
}

function curl(url, extra=[]) {
  return execFileSync('curl',['--fail','--silent','--show-error','--location','--proto','=https',
    '--max-redirs','5','--max-time','180','--retry','3',...extra,url],{encoding:'utf8'});
}

async function verifyFile(file, dir) {
  const path = join(dir,file.name);
  curl(file.url,['--max-filesize',String(file.bytes),'--output',path]);
  assert.equal(statSync(path).size,file.bytes,file.name);
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  assert.equal(hash.digest('hex'),file.sha256,file.name);
  console.log('Verified '+file.name+' ('+file.bytes+' bytes)');
  return path;
}

function verifyAndroid(path, version) {
  const root = join(process.env.ANDROID_HOME,'build-tools');
  // Prefer the same Build Tools version as AGORA's signing workflow.
  const available = readdirSync(root).filter(validVersion);
  const tools = available.includes('35.0.0') ? '35.0.0' : available.sort(compareVersions).at(-1);
  assert.ok(tools, 'Android Build Tools required');
  const run = (tool,args)=>execFileSync(join(root,tools,tool),[...args,path],{encoding:'utf8'});
  const signers = run('apksigner',['verify','--verbose','--print-certs']);
  // The text before "certificate" varies by build-tools version.
  const fingerprints = [...signers.matchAll(/certificate SHA-256 digest:\s*([a-f0-9]{64})\b/gi)];
  assert.deepEqual(fingerprints.map(m=>m[1].toLowerCase()), [certificate], 'Unexpected AGORA signer in '+tools+'\n'+signers);
  const info = run('aapt',['dump','badging']).split('\n').find(line=>line.startsWith('package: '));
  assert.ok(info?.startsWith("package: name='me.mongwoilabs.agora' ") && info.includes("versionName='"+version+"'"),info);
}

// Stage only verified bytes and normalized metadata in a disposable Actions checkout.
// A failure at any point leaves the previously deployed artifact in place.
async function stage(version) {
  assert.ok(compareVersions(version,pinned.version)>=0);
  const candidate = manifest(github('tags/v'+version));
  assert.equal(candidate.version,version);
  if (version===pinned.version) assert.deepEqual(candidate,pinned);
  const files = releaseFiles(candidate);
  const dir = mkdtempSync(join(tmpdir(),'agora-check-'));
  try {
    const sums = await verifyFile(files.checksums,dir);
    verifyChecksums(readFileSync(sums,'utf8'),files);
    const android = await verifyFile(files.android,dir);
    verifyAndroid(android,version);
    for (const id of ['windows','silicon','intel']) await verifyFile(files[id],dir);
    const mirror = join('assets/releases',files.android.name);
    if (version===pinned.version) {
      assert.ok(readFileSync(mirror).equals(readFileSync(android)), 'Local APK differs from the release');
    } else {
      copyFileSync(android,mirror);
      writeFileSync('site/agora-release.json',JSON.stringify(candidate,null,2)+'\n');
    }
  } finally {
    rmSync(dir,{recursive:true,force:true});
  }
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const arg = process.argv[2];
  if (arg === '--plan') {
    const event = process.env.GITHUB_EVENT_NAME;
    let version = pinned.version;
    if (event !== 'pull_request') {
      const active = deployedVersion(curl(product+'?check='+Date.now()));
      version = plan(manifest(github('latest')),active,event);
    }
    appendFileSync(process.env.GITHUB_OUTPUT,'version='+version+'\n');
    console.log(version ? 'Check and build AGORA '+version : 'AGORA is current');
  } else {
    await stage(arg);
  }
}
