/**
 * Output formatting — table, json, yaml, markdown.
 */

import chalk from 'chalk';
import Table from 'cli-table3';

/** Render tabular data */
export function renderTable(rows, columns) {
  if (!rows.length) {
    console.log(chalk.dim('(no results)'));
    return;
  }

  const table = new Table({
    head: columns.map(c => chalk.bold(c.charAt(0).toUpperCase() + c.slice(1))),
    style: { head: [], border: [] },
    wordWrap: true,
    wrapOnWordBoundary: true,
  });

  for (const row of rows) {
    table.push(columns.map(c => String(row[c] ?? '')));
  }

  console.log(table.toString());
  console.log(chalk.dim(`${rows.length} items`));
}

/** Render structured data as JSON */
export function renderJson(data) {
  console.log(JSON.stringify(data, null, 2));
}

/** Render structured data as YAML (simple, no dependency) */
export function renderYaml(data) {
  const rows = Array.isArray(data) ? data : [data];
  for (const row of rows) {
    console.log('-');
    for (const [k, v] of Object.entries(row)) {
      const val = String(v ?? '');
      console.log(`  ${k}: ${val.includes(':') || val.includes('#') ? `"${val}"` : val}`);
    }
  }
}

/** Render tabular data as markdown table */
export function renderMarkdownTable(rows, columns) {
  if (!rows.length) return;
  console.log('| ' + columns.join(' | ') + ' |');
  console.log('| ' + columns.map(() => '---').join(' | ') + ' |');
  for (const row of rows) {
    console.log('| ' + columns.map(c => String(row[c] ?? '')).join(' | ') + ' |');
  }
}

/** Render an article in readable text format */
export function renderArticleText(article) {
  console.log();
  console.log(chalk.bold.white(`  ${article.title}`));
  console.log(chalk.dim(`  ${article.date}  ·  ${article.url}`));
  console.log(chalk.dim('  ' + '─'.repeat(60)));
  console.log();

  for (const section of article.sections) {
    if (section.type === 'heading') {
      console.log(`\n  ${chalk.bold.cyan(section.text)}\n`);
    } else if (section.type === 'list-item') {
      console.log(`    • ${section.text}`);
    } else {
      console.log(`  ${section.text}`);
    }
  }
  console.log();
}

/** Render an article as markdown */
export function renderArticleMarkdown(article) {
  console.log(`# ${article.title}\n`);
  console.log(`*Published: ${article.date}*\n`);
  console.log(`[Source](${article.url})\n`);
  console.log('---\n');

  for (const section of article.sections) {
    if (section.type === 'heading') {
      console.log(`## ${section.text}\n`);
    } else if (section.type === 'list-item') {
      console.log(`- ${section.text}`);
    } else {
      console.log(`${section.text}\n`);
    }
  }
}
