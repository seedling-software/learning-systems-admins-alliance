// Turn one newsletter issue into the file the Greenhouse Mac app imports.
// Usage: pnpm newsletter 2027-01-06
// Reads newsletter/issues/<date>.md and writes newsletter/out/<date>.json
// (plus <date>.html, to look at in a browser before importing).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { parseIssue, buildEmail } from '../src/lib/issue.js';
import { site } from '../src/lib/site.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
if (!slug) {
  console.error('Which issue? For example: pnpm newsletter 2027-01-06');
  process.exit(1);
}
try {
  const raw = readFileSync(join(root, 'newsletter/issues', `${slug}.md`), 'utf8');
  const { bytes, ...file } = buildEmail(parseIssue(raw, slug), site);
  const out = join(root, 'newsletter/out');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, `${slug}.json`), JSON.stringify(file, null, 2) + '\n');
  writeFileSync(join(out, `${slug}.html`), file.html);
  console.log(`Wrote newsletter/out/${slug}.json (${(bytes / 1024).toFixed(1)} KB of HTML; Gmail's limit is about 100 KB).`);
  console.log(`Subject: ${file.subject}`);
} catch (e) {
  console.error(`Couldn't render ${slug}: ${e.message}`);
  process.exit(1);
}
