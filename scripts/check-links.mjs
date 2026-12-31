// Checks the links in the built site (dist/).
//   node scripts/check-links.mjs            internal links only (runs after every build; fails on a dead one)
//   node scripts/check-links.mjs --external also visits every outside link (run before a piece goes live)
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const external = process.argv.includes('--external');

const pages = [];
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (f.endsWith('.html')) pages.push(p);
  }
};
walk(dist);

const exists = (path) => {
  const clean = decodeURI(path.split(/[?#]/)[0]).replace(/\/$/, '');
  return ['', '.html', '/index.html'].some((ext) => existsSync(join(dist, clean + ext))) || clean === '';
};

const bad = [];
const outside = new Map();
for (const page of pages) {
  const html = readFileSync(page, 'utf8');
  const from = page.slice(dist.length - 1);
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    if (href.startsWith('#') || href.startsWith('mailto:')) continue;
    if (/^https?:\/\//.test(href)) {
      if (!outside.has(href)) outside.set(href, from);
    } else if (href.startsWith('/') && !exists(href)) {
      bad.push(`${from} -> ${href}`);
    }
  }
}

if (external) {
  const ua = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
  const blocked = [];
  for (const [url, from] of outside) {
    try {
      const res = await fetch(url, { redirect: 'follow', headers: { 'user-agent': ua, accept: 'text/html' }, signal: AbortSignal.timeout(15000) });
      if (res.status === 403 || res.status === 429) blocked.push(`${url} (${res.status})`);
      else if (!res.ok) bad.push(`${from} -> ${url} (${res.status})`);
    } catch (e) {
      bad.push(`${from} -> ${url} (${e.name})`);
    }
  }
  if (blocked.length) console.log(`These sites block automatic checks. Open them in a browser:\n  ${blocked.join('\n  ')}`);
  console.log(`Checked ${outside.size} outside link(s).`);
}

if (bad.length) {
  console.error(`Dead links:\n  ${bad.join('\n  ')}`);
  process.exit(1);
}
console.log(`Links OK in ${pages.length} page(s).`);
process.exit(0); // open web connections would otherwise keep it running
