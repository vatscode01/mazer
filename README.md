# Mazer: store operations dashboard

A fork of [zuramai/mazer](https://github.com/zuramai/mazer) (MIT) with a data-driven home page.

## Setup
```bash
npx yarn@1.22.22 install   # plain npm install fails on an upstream peer conflict
npm run dev      # development server
npm run build    # production output in dist/
```
Serve over HTTP; opening the HTML file directly blocks `fetch`.

## Changes
- `src/index.html`: new dashboard layout using the Bootstrap 5 grid
- `src/assets/static/js/pages/store-dashboard.js`: loading and rendering
- `src/assets/static/css/dashboard.css`: teal theme overrides
- `src/assets/static/data/data.json`: sample data

## Logic
- Data is fetched once, then rendered into KPI cards, two ApexCharts and the orders table.
- Search, status filter and date/amount sorting run in the browser.
- Loading, error and empty states are handled.
- Values are inserted with `textContent` to avoid HTML injection.
- To use an API, change `DATA_URL`. It must return the same JSON shape.

## Assumptions
No data file or design was supplied with the brief, so both are my own.
