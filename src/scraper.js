/**
 * MHHS website scraper — fetches data from sitemap and article pages.
 */

const BASE = 'https://www.mhhsprogramme.co.uk';
const SITEMAP = `${BASE}/sitemap.xml`;

/** Strip HTML tags and decode common entities */
export function stripHtml(s) {
  return s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** Convert slug to human-readable title */
export function slugToTitle(slug) {
  const clockMatch = slug.match(/^the-clock-(.+)$/);
  if (clockMatch) {
    const rest = clockMatch[1].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    return `The Clock: ${rest}`;
  }
  return slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

/** Fetch all news article entries from sitemap.xml */
export async function fetchNewsIndex() {
  const resp = await fetch(SITEMAP);
  if (!resp.ok) throw new Error(`Failed to fetch sitemap: ${resp.status}`);
  const xml = await resp.text();

  const entries = [];
  const urlRegex = /<url>([\s\S]*?)<\/url>/g;
  let match;

  while ((match = urlRegex.exec(xml))) {
    const block = match[1];
    const loc = block.match(/<loc>(.*?)<\/loc>/)?.[1] || '';
    if (!loc.includes('/news-articles/')) continue;

    const lastmod = block.match(/<lastmod>(.*?)<\/lastmod>/)?.[1] || '';
    const slug = loc.replace(/.*\/news-articles\//, '');
    const title = slugToTitle(slug);

    entries.push({ title, date: lastmod, slug, url: loc });
  }

  return entries;
}

/** Fetch and parse a single article page */
export async function fetchArticle(slug) {
  const url = `${BASE}/news-articles/${slug}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`Failed to fetch article: ${resp.status}`);
  const html = await resp.text();

  const title = stripHtml(html.match(/<h1>([\s\S]*?)<\/h1>/)?.[1] || slug);
  const date = html.match(/Published:\s*([\d\/]+)/)?.[1] || '';

  const mainMatch = html.match(/<main>([\s\S]*?)<\/main>/);
  if (!mainMatch) return { title, date, url, sections: [] };

  const mainHtml = mainMatch[1];
  const sections = [];
  const blockRegex = /<(h[1-6]|p|li)[^>]*>([\s\S]*?)<\/\1>/g;
  let m;

  while ((m = blockRegex.exec(mainHtml))) {
    const tag = m[1];
    const text = stripHtml(m[2]);
    if (!text || text.startsWith('◆')) continue;

    if (tag.startsWith('h')) {
      sections.push({ type: 'heading', text });
    } else if (tag === 'li') {
      sections.push({ type: 'list-item', text });
    } else {
      sections.push({ type: 'paragraph', text });
    }
  }

  return { title, date, url, sections };
}
