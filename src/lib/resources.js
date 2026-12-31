// Fixed lists for the resource library. Every piece's front matter must use these exact words.
import { platforms } from './site.js';

export const kinds = ['Checklist', 'Template', 'How-to', 'Reference'];
export const topics = [
  'Getting started',
  'Term start and end',
  'Integrations and tools',
  'Accessibility',
  'Communication',
];
// A piece covers every LMS, or names the ones it's about.
export const lmsOptions = ['All', ...platforms];
export { platforms };

export function formatDate(d) {
  return d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
}

// Planned pieces are shown (marked "Planned") only on this computer, never on the live site.
export const showPlanned = import.meta.env.DEV;
