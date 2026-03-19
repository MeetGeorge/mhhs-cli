# mhhs-cli

A command-line interface for the [MHHS Programme](https://www.mhhsprogramme.co.uk) (Market-wide Half-Hourly Settlement) — the UK energy industry initiative facilitated by Elexon to reform how electricity consumption data is settled.

Browse **256+ news articles** and programme updates directly from your terminal. No browser, no login, no API key required.

## Install

```bash
# From npm (once published)
npm install -g mhhs-cli

# From source
git clone https://github.com/fastlabs/mhhs-cli.git
cd mhhs-cli
npm install
npm link
```

Requires **Node.js >= 20**.

## Usage

### List news articles

```bash
mhhs news
```

```
┌───┬─────────────────────────────┬────────────┬────────────────────────────┐
│ # │ Title                       │ Date       │ Slug                       │
├───┼─────────────────────────────┼────────────┼────────────────────────────┤
│ 1 │ The Clock: 18 March 2026    │ 2026-03-18 │ the-clock-18-march-2026    │
│ 2 │ The Clock: 11 March 2026    │ 2026-03-18 │ the-clock-11-march-2026    │
│ 3 │ The Clock: 4 March 2026     │ 2026-03-11 │ the-clock-4-march-2026     │
│ 4 │ The Clock: 25 February 2026 │ 2026-03-04 │ the-clock-25-february-2026 │
│ 5 │ The Clock: 18 February 2026 │ 2026-02-25 │ the-clock-18-february-2026 │
└───┴─────────────────────────────┴────────────┴────────────────────────────┘
5 items

  Page 1/52 · 256 total · next: mhhs news --page 2
```

### Pagination

```bash
mhhs news --page 2                # Page 2 (articles 21-40)
mhhs news --page 3 --limit 10     # Page 3, 10 per page
mhhs news --all                   # All 256+ articles at once
```

### Search

```bash
mhhs news --search "ELS"          # Filter by keyword in title
mhhs news --search "migration"    # Case-insensitive
```

### Read an article

Use the `slug` from the news listing:

```bash
mhhs read the-clock-10-september-2025
```

```
  The Clock: 10 September 2025
  10/09/2025  ·  https://www.mhhsprogramme.co.uk/news-articles/the-clock-10-september-2025
  ────────────────────────────────────────────────────────────

  The Clock newsletter provides participants with updates and key
  information to support delivery of the MHHS Programme...
```

You can also pass a full URL:

```bash
mhhs read https://www.mhhsprogramme.co.uk/news-articles/early-life-support-els-phase-3-exit
```

### Output formats

All commands support multiple output formats via `--format` / `-f`:

```bash
mhhs news -f json                 # JSON (pipe to jq, AI agents)
mhhs news -f yaml                 # YAML
mhhs news -f md                   # Markdown table
mhhs read <slug> -f json          # Article as JSON
mhhs read <slug> -f md            # Article as Markdown
```

## Commands

| Command | Description |
|---------|-------------|
| `mhhs news` | List news articles from the MHHS Programme |
| `mhhs read <slug>` | Read a specific article by its slug or URL |

### `mhhs news` options

| Option | Default | Description |
|--------|---------|-------------|
| `-l, --limit <n>` | `20` | Articles per page |
| `-p, --page <n>` | `1` | Page number |
| `-s, --search <query>` | | Filter articles by keyword in title |
| `-a, --all` | | Show all articles (ignore limit/page) |
| `-f, --format <fmt>` | `table` | Output format: `table`, `json`, `yaml`, `md` |

### `mhhs read` options

| Option | Default | Description |
|--------|---------|-------------|
| `-f, --format <fmt>` | `text` | Output format: `text`, `json`, `yaml`, `md` |

## How it works

The MHHS Programme website only shows the 20 most recent articles on its [news hub](https://www.mhhsprogramme.co.uk/news-hub) page with no pagination.

`mhhs-cli` works around this by reading the site's **sitemap.xml**, which contains all 256+ article URLs with their last-modified dates. This gives full access to the entire article archive without needing a browser or API.

```
sitemap.xml ──► article index (title, date, slug)
                    │
                    ├── mhhs news (paginated listing)
                    │
                    └── mhhs read ──► fetch article HTML ──► parsed text
```

## For AI agents

The `json` and `yaml` output formats are designed for piping into AI workflows:

```bash
# Feed latest news to an LLM
mhhs news -f json | jq '.[0].slug' | xargs mhhs read -f json

# Get all articles as structured data
mhhs news --all -f json > mhhs-articles.json
```

## Project structure

```
mhhs-cli/
├── package.json              # CLI entry point, dependencies
├── src/
│   ├── cli.js                # Commander.js command definitions
│   ├── scraper.js            # Sitemap + article page fetching
│   ├── formatter.js          # Table, JSON, YAML, Markdown renderers
│   └── commands/
│       ├── news.js           # mhhs news
│       └── read.js           # mhhs read
```

## License

MIT
