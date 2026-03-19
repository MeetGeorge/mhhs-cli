#!/usr/bin/env node

import { Command } from 'commander';
import { newsCommand } from './commands/news.js';
import { readCommand } from './commands/read.js';

const program = new Command();

program
  .name('mhhs')
  .description('CLI for the MHHS Programme — news, articles, and programme updates')
  .version('0.1.0');

program
  .command('news')
  .description('List MHHS Programme news articles')
  .option('-l, --limit <n>', 'Articles per page', '20')
  .option('-p, --page <n>', 'Page number', '1')
  .option('-s, --search <query>', 'Filter by keyword in title')
  .option('-a, --all', 'Show all articles')
  .option('-f, --format <fmt>', 'Output format: table, json, yaml, md', 'table')
  .action(newsCommand);

program
  .command('read <slug>')
  .description('Read a specific news article')
  .option('-f, --format <fmt>', 'Output format: text, json, yaml, md', 'text')
  .action(readCommand);

program.parse();
