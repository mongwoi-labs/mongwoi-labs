// The app stays on GitHub Pages. Only versioned release data enters the static site.
import {readFileSync} from 'node:fs';

export const app = 'https://mongwoi-labs.github.io/AGORA/';
export const repo = 'https://github.com/mongwoi-labs/AGORA';
export const suffixes = {
  android: 'Android.apk',
  windows: 'Windows-x64-Setup.exe',
  silicon: 'Mac-Apple-Silicon.zip',
  intel: 'Mac-Intel.zip',
  checksums: 'SHA256SUMS.txt'
};

export function releaseFiles(data) {
  const {version, published, files} = data;
  if (!validVersion(version)) throw Error('Expected a stable AGORA version');
  if (!/^\d{4}-\d\d-\d\d$/.test(published) || new Date(published).toISOString().slice(0,10) !== published)
    throw Error('Invalid AGORA publication date');
  const result = {};
  for (const [id, suffix] of Object.entries(suffixes)) {
    const {bytes, sha256} = files[id] || {};
    if (!Number.isSafeInteger(bytes) || bytes < 1 || !/^[a-f0-9]{64}$/.test(sha256))
      throw Error('Missing size or SHA-256 for '+id);
    const name = id === 'checksums' ? suffix : 'AGORA-'+version+'-'+suffix;
    const url = repo+'/releases/download/v'+version+'/'+name;
    const size = bytes < 1e6 ? Math.round(bytes/1000)+' KB' : (bytes/1e6).toFixed(1)+' MB';
    result[id] = {name, url, bytes, sha256, size};
  }
  return result;
}

export function validVersion(value) {
  return typeof value === 'string' && /^(?:0|[1-9]\d{0,5})(?:\.(?:0|[1-9]\d{0,5})){2}$/.test(value);
}

export const pinned = JSON.parse(readFileSync(new URL('./agora-release.json', import.meta.url), 'utf8'));
export const {version, published} = pinned;
export const files = releaseFiles(pinned);
export const apk = 'assets/releases/'+files.android.name;
export const dateLabel = new Intl.DateTimeFormat('en-GB', {
  day:'numeric', month:'long', year:'numeric', timeZone:'UTC'
}).format(new Date(published));
