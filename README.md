# Adobe Stock Search Viewer

A Next.js front end for browsing Adobe Stock search results in a clean grid. It forwards your query, content-type filters, page and safe-search choice to Adobe Stock's public search endpoint through a Next.js route handler and renders the results, with query suggestions from Adobe's suggestion endpoint.

## Features

- Search with content-type filters, paging and a safe-search switch (`/api/search`)
- Query suggestions as you type (`/api/suggestions`)
- No database and no environment variables

## Run

```bash
npm install
npm run dev
```

There is no hosted demo at the moment.

## Tech stack

Next.js 14, React, TypeScript, Tailwind CSS, shadcn/ui.

## Notice

This is an independent tool and is not affiliated with Adobe. It depends on undocumented endpoints that can change or be blocked at any time. Adobe Stock content is licensed; use the results for reference and respect Adobe's terms.

## License

MIT, see [LICENSE](LICENSE).

Built by [Waseem Anjum](https://fabwaseem.com).
