import { fetchNewsIndex } from '../scraper.js';
import { renderTable, renderJson, renderYaml, renderMarkdownTable } from '../formatter.js';

export async function newsCommand(opts) {
  const entries = await fetchNewsIndex();

  // Filter by search
  const search = (opts.search || '').toLowerCase();
  let filtered = search
    ? entries.filter(e => e.title.toLowerCase().includes(search) || e.slug.includes(search))
    : entries;

  // Paginate
  const limit = parseInt(opts.limit) || 20;
  const page = parseInt(opts.page) || 1;
  const start = opts.all ? 0 : (page - 1) * limit;
  const end = opts.all ? filtered.length : start + limit;
  const paged = filtered.slice(start, end);

  const rows = paged.map((e, i) => ({
    '#': start + i + 1,
    title: e.title,
    date: e.date,
    slug: e.slug,
  }));

  const columns = ['#', 'title', 'date', 'slug'];

  switch (opts.format) {
    case 'json':
      renderJson(rows);
      break;
    case 'yaml':
      renderYaml(rows);
      break;
    case 'md':
    case 'markdown':
      renderMarkdownTable(rows, columns);
      break;
    default:
      renderTable(rows, columns);
      if (!opts.all && end < filtered.length) {
        const totalPages = Math.ceil(filtered.length / limit);
        process.stdout.write(`\n  Page ${page}/${totalPages} · ${filtered.length} total`);
        process.stdout.write(` · next: mhhs news --page ${page + 1}\n`);
      }
      break;
  }
}
