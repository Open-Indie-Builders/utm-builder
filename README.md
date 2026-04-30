# OPEN/ UTM Builder

> Free UTM campaign URL builder — no registration required.

Built with [OPEN/ UI Kit](https://github.com/Fede91/open-ui-kit) and deployed on Cloudflare Pages.

## Features

- **UTM Builder** — Generate campaign URLs with `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, and `utm_content` parameters
- **Bulk Mode** — Paste multiple base URLs and apply the same UTM params to all at once
- **UTM Decoder** — Paste any URL and instantly inspect its UTM parameters
- **History** — All generated URLs are saved to `localStorage` with search and one-click re-copy
- **No registration** — 100% client-side, nothing is sent to a server

### Planned features

1. **QR Code Generator** — Generate downloadable QR codes for each UTM URL
2. **Campaign Templates** — Save and re-use common UTM parameter sets
3. **CSV Export** — Download bulk-generated URLs as a spreadsheet
4. **Share link** — Encode UTM params in the URL hash so you can share a pre-filled form
5. **Analytics Preview** — Show a mock GA4 event breakdown for the generated URL

## Tech stack

| Tool | Version |
|---|---|
| React | 19 |
| Vite | 6 |
| TypeScript | 5.8 |
| Tailwind CSS | 3.4 |
| @open/ui-kit | local |
| Cloudflare Pages | — |

## Development

```bash
# Install deps
npm install

# Start dev server
npm run dev

# Type-check + production build
npm run build
```

## Deployment (Cloudflare Pages)

1. Push this repo to GitHub
2. In the Cloudflare dashboard go to **Workers & Pages → Create application → Pages → Connect to Git**
3. Select the repo
4. Set:
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Framework preset**: None
5. Save and Deploy

Every push to `main` triggers an automatic deploy. PRs get preview deployments at a unique `*.pages.dev` URL.

### Local Cloudflare Pages preview

```bash
npx wrangler pages dev dist
```

## License

MIT
