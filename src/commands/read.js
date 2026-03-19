import { fetchArticle } from '../scraper.js';
import { renderJson, renderYaml, renderArticleText, renderArticleMarkdown } from '../formatter.js';

export async function readCommand(slug, opts) {
  // Accept full URL or slug
  if (slug.startsWith('http')) {
    slug = slug.replace(/.*\/news-articles\//, '');
  }

  const article = await fetchArticle(slug);

  switch (opts.format) {
    case 'json':
      renderJson(article);
      break;
    case 'yaml':
      renderYaml(article);
      break;
    case 'md':
    case 'markdown':
      renderArticleMarkdown(article);
      break;
    default:
      renderArticleText(article);
      break;
  }
}
