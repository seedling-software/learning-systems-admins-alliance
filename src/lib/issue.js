// Newsletter issues: one Markdown file per issue in newsletter/issues/<YYYY-MM-DD>.md.
// The same file makes the archive page on the site and the email Greenhouse sends,
// so this module is used by both the site build and scripts/render-issue.mjs.
import { Marked } from 'marked';

const ACCENT = '#966305';
const INK = '#1a1a1a';
const MUTED = '#5f5f5f';
const BORDER = '#e8e4df';
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

/** Gmail cuts off emails over ~102 KB, so stay under this. */
export const MAX_EMAIL_HTML_BYTES = 100 * 1024;
/** Greenhouse fills these in for each subscriber when it sends. */
export const PLACEHOLDERS = ['{{unsubscribe_url}}', '{{postal_address}}'];

const escapeHtml = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const SLUG = /^\d{4}-\d{2}-\d{2}$/;

/** Split "---" front matter (simple `key: value` lines) from the Markdown body. */
export function parseIssue(raw, slug) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`${slug}: the file must start with a --- front matter block.`);
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = /^([a-z_]+):\s*(.*)$/.exec(line);
    if (!kv) throw new Error(`${slug}: can't read front matter line "${line}".`);
    let v = kv[2].trim();
    if (/^".*"$/.test(v) || /^'.*'$/.test(v)) v = v.slice(1, -1);
    else if (v === 'true' || v === 'false') v = v === 'true';
    else if (/^\d+$/.test(v)) v = Number(v);
    data[kv[1]] = v;
  }
  if (!SLUG.test(slug)) throw new Error(`${slug}: the file name must be a date, like 2027-01-06.md.`);
  for (const k of ['subject', 'preheader', 'number']) {
    if (data[k] === undefined || data[k] === '') throw new Error(`${slug}: front matter needs "${k}".`);
  }
  return {
    slug,
    subject: String(data.subject),
    preheader: String(data.preheader),
    number: Number(data.number),
    published: data.published === true,
    date: new Date(`${slug}T12:00:00Z`),
    body: m[2].trim(),
  };
}

export const formatDate = (d) =>
  d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

// Links and images must be full https addresses (or mailto for links): no tracking redirects,
// no relative paths that break in an inbox.
function checkUrl(href, what) {
  if (!/^https:\/\//.test(href) && !(what === 'link' && /^mailto:/.test(href))) {
    throw new Error(`Every ${what} needs a full https:// address. Found "${href}".`);
  }
  return href;
}

const noRawHtml = () => {
  throw new Error('Issues are plain Markdown: raw HTML (scripts, forms, embeds) is not allowed.');
};

/** The issue body as HTML. mode "web" uses CSS classes; mode "email" uses inline styles. */
export function renderBody(md, mode) {
  const email = mode === 'email';
  const marked = new Marked({ gfm: true, breaks: false });
  marked.use({
    renderer: {
      html: noRawHtml,
      heading({ tokens, depth }) {
        const t = this.parser.parseInline(tokens);
        if (!email) return `<h${depth}>${t}</h${depth}>\n`;
        return depth <= 2
          ? `<h2 style="font-family:${SERIF};font-size:22px;line-height:1.25;color:${INK};margin:32px 0 12px;padding-top:24px;border-top:1px solid ${BORDER};">${t}</h2>\n`
          : `<h3 style="font-family:${SANS};font-size:13px;letter-spacing:0.12em;text-transform:uppercase;color:${ACCENT};margin:22px 0 6px;">${t}</h3>\n`;
      },
      paragraph({ tokens }) {
        const t = this.parser.parseInline(tokens);
        return email ? `<p style="margin:0 0 14px;">${t}</p>\n` : `<p>${t}</p>\n`;
      },
      list(token) {
        const tag = token.ordered ? 'ol' : 'ul';
        const items = token.items.map((it) => this.listitem(it)).join('');
        return email ? `<${tag} style="margin:0 0 14px;padding-left:20px;">${items}</${tag}>\n` : `<${tag}>${items}</${tag}>\n`;
      },
      listitem(item) {
        const t = this.parser.parse(item.tokens, !!item.loose).replace(/<p style="margin:0 0 14px;">|<p>|<\/p>\n?/g, '');
        return email ? `<li style="margin:0 0 10px;">${t}</li>` : `<li>${t}</li>`;
      },
      link({ href, tokens }) {
        const t = this.parser.parseInline(tokens);
        const h = escapeHtml(checkUrl(href, 'link'));
        return email ? `<a href="${h}" style="color:${ACCENT};text-decoration:underline;">${t}</a>` : `<a href="${h}">${t}</a>`;
      },
      image({ href, text }) {
        const h = escapeHtml(checkUrl(href, 'image'));
        return email
          ? `<img src="${h}" alt="${escapeHtml(text)}" width="560" style="max-width:100%;height:auto;border:0;display:block;margin:0 0 14px;">`
          : `<img src="${h}" alt="${escapeHtml(text)}">`;
      },
      strong({ tokens }) {
        return `<strong>${this.parser.parseInline(tokens)}</strong>`;
      },
      blockquote({ tokens }) {
        const t = this.parser.parse(tokens);
        return email
          ? `<div style="margin:0 0 14px;padding:12px 16px;background:#fdf3e3;border-left:3px solid ${ACCENT};">${t}</div>\n`
          : `<blockquote>${t}</blockquote>\n`;
      },
      hr() {
        return email ? `<hr style="border:0;border-top:1px solid ${BORDER};margin:24px 0;">\n` : '<hr>\n';
      },
    },
  });
  try {
    return marked.parse(md);
  } catch (e) {
    throw new Error(cleanError(e));
  }
}

// marked adds "Please report this to github.com/markedjs/marked" to errors; ours aren't bugs in marked.
const cleanError = (e) => String(e.message || e).split('\nPlease report this')[0];

/** The issue body as plain text, for the text part of the email. */
export function renderText(md) {
  const marked = new Marked({ gfm: true });
  const inline = (tokens = []) =>
    tokens
      .map((t) => {
        if (t.type === 'link') {
          checkUrl(t.href, 'link');
          const label = inline(t.tokens);
          return label === t.href ? t.href : `${label} (${t.href})`;
        }
        if (t.type === 'image') return `[Image: ${t.text}]`;
        if (t.tokens) return inline(t.tokens);
        if (t.type === 'br') return '\n';
        return t.text ?? t.raw ?? '';
      })
      .join('');
  const block = (tokens, indent = '') =>
    tokens
      .map((t) => {
        switch (t.type) {
          case 'heading':
            return t.depth <= 2 ? `\n${inline(t.tokens).toUpperCase()}\n${'='.repeat(Math.min(60, inline(t.tokens).length))}\n` : `\n${inline(t.tokens)}\n`;
          case 'paragraph':
            return `${indent}${inline(t.tokens)}\n`;
          case 'list':
            return t.items.map((it, i) => `${indent}${t.ordered ? `${i + 1}.` : '-'} ${block(it.tokens, indent + '  ').trim()}\n`).join('');
          case 'text':
            return `${inline(t.tokens ?? [t])}`;
          case 'blockquote':
            return block(t.tokens, indent + '| ');
          case 'hr':
            return '\n----\n';
          case 'space':
            return '\n';
          case 'html':
            return noRawHtml();
          default:
            return t.raw ?? '';
        }
      })
      .join('');
  return block(marked.lexer(md)).replace(/\n{3,}/g, '\n\n').trim();
}

/** The complete email: html and text with Greenhouse's placeholders in the footer. */
export function buildEmail(issue, site) {
  const body = renderBody(issue.body, 'email');
  const dateText = formatDate(issue.date);
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${escapeHtml(issue.subject)}</title>
</head>
<body style="margin:0;padding:0;background:#fafaf8;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(issue.preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#fafaf8;">
<tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ${BORDER};border-radius:8px;">
<tr><td style="height:4px;background:${ACCENT};border-radius:8px 8px 0 0;font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:28px 32px 8px;font-family:${SANS};">
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td style="background:${ACCENT};color:#ffffff;font-family:${SERIF};font-weight:bold;font-size:11px;width:36px;height:36px;text-align:center;border-radius:3px;">${escapeHtml(site.initials)}</td>
<td style="padding-left:10px;font-family:${SERIF};font-size:16px;color:${INK};">${escapeHtml(site.name)}</td>
</tr></table>
<p style="margin:20px 0 4px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:${ACCENT};font-weight:600;">LSAA Weekly &middot; Issue ${issue.number} &middot; ${escapeHtml(dateText)}</p>
<h1 style="margin:0 0 8px;font-family:${SERIF};font-size:28px;line-height:1.2;color:${INK};font-weight:600;">${escapeHtml(issue.subject)}</h1>
</td></tr>
<tr><td style="padding:0 32px 24px;font-family:${SANS};font-size:16px;line-height:1.6;color:#333333;">
${body}
</td></tr>
<tr><td style="padding:20px 32px 28px;border-top:1px solid ${BORDER};font-family:${SANS};font-size:13px;line-height:1.6;color:${MUTED};">
<p style="margin:0 0 8px;">You're getting this because you confirmed your subscription to the ${escapeHtml(site.name)} newsletter. We summarize vendors' public release notes in our own words; always check the linked source before changing settings. We don't track whether you open this email or click its links.</p>
<p style="margin:0 0 8px;"><a href="{{unsubscribe_url}}" style="color:${MUTED};text-decoration:underline;">Unsubscribe</a> &middot; <a href="${escapeHtml(site.url)}/newsletter" style="color:${MUTED};text-decoration:underline;">Past issues</a> &middot; <a href="${escapeHtml(site.url)}/privacy" style="color:${MUTED};text-decoration:underline;">Privacy</a></p>
<p style="margin:0;">${escapeHtml(site.name)} &middot; {{postal_address}}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>
`;

  const text = `${site.name.toUpperCase()}
LSAA Weekly · Issue ${issue.number} · ${dateText}

${issue.subject}

${renderText(issue.body)}

----
You're getting this because you confirmed your subscription to the ${site.name} newsletter. We summarize vendors' public release notes in our own words; always check the linked source before changing settings. We don't track whether you open this email or click its links.

Unsubscribe: {{unsubscribe_url}}
Past issues: ${site.url}/newsletter
Privacy: ${site.url}/privacy

${site.name} · {{postal_address}}
`;

  // The same checks Greenhouse makes on import, so problems show up here first.
  for (const p of PLACEHOLDERS) {
    if (!html.includes(p) || !text.includes(p)) throw new Error(`The email is missing ${p}.`);
  }
  if (/<(script|form|iframe|object|embed)\b/i.test(html)) throw new Error('The email contains a script, form or embed.');
  const bytes = new TextEncoder().encode(html).length;
  if (bytes > MAX_EMAIL_HTML_BYTES) {
    throw new Error(`The email is ${Math.round(bytes / 1024)} KB. Gmail cuts off emails over about 100 KB, so shorten it.`);
  }

  return { version: 1, slug: issue.slug, subject: issue.subject, preheader: issue.preheader, html, text, bytes };
}
