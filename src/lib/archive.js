// Newsletter issues for the site's archive, read from newsletter/issues/*.md.
// Only issues marked `published: true` (set after the send) appear on the live site.
// While developing locally, unpublished drafts show too, marked as drafts.
import { parseIssue } from './issue.js';

const files = import.meta.glob('/newsletter/issues/*.md', { query: '?raw', import: 'default', eager: true });

export function getIssues({ includeDrafts = import.meta.env.DEV } = {}) {
  return Object.entries(files)
    .map(([path, raw]) => parseIssue(raw, path.split('/').pop().replace(/\.md$/, '')))
    .filter((i) => i.published || includeDrafts)
    .sort((a, b) => b.slug.localeCompare(a.slug));
}
