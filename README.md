# Fashion Commerce

A modern fashion storefront built with **Next.js 16 (App Router)**, React 19, TypeScript and Tailwind CSS v4. It runs on a local demo catalog in `lib/testData.ts`, so it works without any external service.

![Screenshot](./fashion-commerce.png)

## Features

- Next.js 16 App Router with Server Components and Suspense
- Cache Components + Partial Prefetching (`cacheComponents` + `partialPrefetching`)
- Server Actions for cart mutations (cookie-backed cart, no database needed)
- Instant navigation: URL data (`params` / `searchParams`) is read behind `<Suspense>`
- SEO: metadata, dynamic Open Graph images, JSON-LD product schema, sitemap and robots
- Tailwind CSS v4 with automatic light/dark mode (system preference)
- Cookie-backed cart with server-side price resolution (tampered cookies cannot change prices)
- Demo checkout with shipping options and a client-side order summary
- Vitest + Testing Library test suite with coverage thresholds

## Tech stack

| Package | Purpose |
| --- | --- |
| `next` 16 | Framework, routing, caching, image and OG optimization |
| `react` / `react-dom` 19 | UI runtime |
| `tailwindcss` 4 + `@tailwindcss/postcss` | Styling (CSS-first config in `app/globals.css`) |
| `@headlessui/react` | Accessible cart and mobile-menu dialogs |
| `@heroicons/react` | Icons |
| `sonner` | Toast notifications |
| `vitest` + `@testing-library/react` | Unit and component tests |

## Project structure

- `app/` — routes, layouts, metadata routes (`sitemap.ts`, `robots.ts`, OG images), error boundaries
- `components/` — UI: layout, cart, checkout, product gallery, grid/carousel
- `lib/` — pure logic and data
  - `lib/types.ts` — shared TypeScript types
  - `lib/constants.ts` — sorting options, cache tags, defaults
  - `lib/utils.ts` — `baseUrl`, `createUrl`, env validation
  - `lib/cart.ts` — pure cookie-cart helpers (`parseStoredCart`, `addLine`, `buildCart`, ...)
  - `lib/testData.ts` — demo catalog, menu, pages and query helpers
- `tests/` — Vitest tests mirroring the source layout
- `public/images/` — local product images
- `fonts/` — Inter font used by Open Graph image generation

## Getting started

Requirements: Node.js `^22.12.0 || ^24.0.0 || >=26.0.0` and npm `>=10`.

```bash
git clone https://github.com/armanabkar/fashion-commerce.git
cd fashion-commerce
npm install
cp .env.example .env   # optional: the demo works with empty values
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

All variables are optional for the demo catalog. Copy `.env.example` to `.env` and fill in what you need:

| Variable | Description |
| --- | --- |
| `COMPANY_NAME` | Company name shown in the footer |
| `SITE_NAME` | Site name used in titles, OG images and metadata |
| `HEADER` | Short header label next to the logo |
| `OWNER_NAME` | Designer name in the footer |
| `NEXT_PUBLIC_SITE_URL` | Public base URL (keeps its `http://` or `https://` protocol) |
| `NEXT_PUBLIC_VERCEL_URL` / `VERCEL_URL` | Fallback base URL on Vercel |

Never commit `.env`; it is in `.gitignore`.

### Dev server on the local network

To open the dev server from another device (for example `http://192.168.1.12:3000`), the host must be listed in `allowedDevOrigins` in `next.config.ts`. This only affects `next dev`; it does not change production behavior.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build |
| `npm run lint` | Lint with ESLint (flat config in `eslint.config.mjs`) |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm test` | Run all Vitest tests once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run coverage` | Run tests with v8 coverage and thresholds |
| `npm run prettier` | Format files with Prettier |
| `npm run prettier:check` | Check formatting without writing |

## Notes for contributors

- **Next.js 16 Cache Components** are enabled. Do not call `new Date()` / `Date.now()` in Server Components rendered during prerendering without `"use cache"` (see `components/layout/footer.tsx`) or a Suspense boundary + `await io()`. Do not add `export const runtime = "edge"` to routes; Cache Components require the Node.js runtime.
- **Instant navigations**: keep `await params` / `await searchParams` inside a `<Suspense>` boundary. Pass the promise down to an async child instead of awaiting at the top of a page (see `app/[page]/page.tsx`, `app/product/[handle]/page.tsx`, `app/search/page.tsx`).
- **Cart logic** is pure and tested in `lib/cart.ts`. Cookie I/O and `updateTag(TAGS.cart)` live only in `components/cart/actions.ts`.
- **Tailwind CSS v4** has no `tailwind.config.js`; theme tokens and animations live in `app/globals.css` under `@theme`.
- **TypeScript** is pinned to 5.9.x because `eslint-config-next@16` declares a peer range of `>=4.8.4 <6.1.0`.

## License

MIT
