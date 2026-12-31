# Fashion Commerce

A modern storefront for a fashion/shop demo built with **Next.js 16 (App Router)**, React 19, TypeScript and Tailwind CSS v4. It runs on a local demo catalog in `lib/testData.ts`, so it works without any external service, database or API keys.

[![CI](https://github.com/armanabkar/fashion-commerce/actions/workflows/ci.yml/badge.svg)](https://github.com/armanabkar/fashion-commerce/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

![Screenshot](./fashion-commerce.png)

## Features

- Next.js 16 App Router with Server Components and Suspense
- Cache Components + Partial Prefetching (`cacheComponents` + `partialPrefetching`)
- Server Actions for cart mutations (cookie-backed cart, no database needed)
- Instant navigation: URL data (`params` / `searchParams`) is read behind `<Suspense>`
- SEO: metadata, dynamic Open Graph images, JSON-LD product schema, sitemap and robots
- Tailwind CSS v4 with automatic light/dark mode (system preference)
- Cookie-backed cart with server-side price resolution (tampered cookies cannot change prices, merge duplicates, invent products or add sold-out variants)
- Demo checkout with shipping options and a client-side order summary
- Accessible dialogs/controls (Headless UI, labelled forms, live regions), reduced-motion friendly animations
- Security headers in `next.config.ts` (nosniff, frame denial, referrer policy, permissions policy, HSTS in production)
- Vitest + Testing Library suite with coverage thresholds and CI

## Tech stack

| Package                                  | Purpose                                                |
| ---------------------------------------- | ------------------------------------------------------ |
| `next` 16                                | Framework, routing, caching, image and OG optimization |
| `react` / `react-dom` 19                 | UI runtime                                             |
| `tailwindcss` 4 + `@tailwindcss/postcss` | Styling (CSS-first config in `app/globals.css`)        |
| `@headlessui/react`                      | Accessible cart and mobile-menu dialogs                |
| `@heroicons/react`                       | Icons                                                  |
| `sonner`                                 | Toast notifications                                    |
| `vitest` + `@testing-library/react`      | Unit and component tests                               |

## Project structure

- `app/` — routes, layouts, metadata routes (`sitemap.ts`, `robots.ts`, OG images), error boundaries
- `components/` — UI: layout, cart, checkout, product gallery, grid/carousel
- `lib/` — pure logic and data
  - `lib/types.ts` — shared TypeScript types
  - `lib/constants.ts` — sorting options, cache tags, defaults
  - `lib/utils.ts` — `baseUrl`, `createUrl`, env validation/normalization
  - `lib/cart.ts` — pure cookie-cart helpers (`parseStoredCart`, `addLine`, `buildCart`, ...)
  - `lib/collections.ts` — collection slugs, titles and keyword matching (single source of truth)
  - `lib/testData.ts` — demo catalog, menu, pages and query helpers
- `tests/` — Vitest tests mirroring the source layout
- `public/images/` — local product images
- `fonts/` — Inter font used by Open Graph image generation
- `LICENSE` — MIT license text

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

| Variable                                | Description                                                  |
| --------------------------------------- | ------------------------------------------------------------ |
| `COMPANY_NAME`                          | Company name shown in the footer                             |
| `SITE_NAME`                             | Site name used in titles, OG images and metadata             |
| `HEADER`                                | Short header label next to the logo                          |
| `OWNER_NAME`                            | Designer name in the footer                                  |
| `NEXT_PUBLIC_SITE_URL`                  | Public base URL (keeps its `http://` or `https://` protocol) |
| `NEXT_PUBLIC_VERCEL_URL` / `VERCEL_URL` | Fallback base URL on Vercel                                  |

`baseUrl` resolution picks the first non-empty value (`NEXT_PUBLIC_SITE_URL`, then `NEXT_PUBLIC_VERCEL_URL`, then `VERCEL_URL`), strips trailing slashes and falls back to `http://localhost:3000`. Whitespace-only values are ignored. Never commit `.env`; it is in `.gitignore`.

## Search and collections

`lib/collections.ts` defines the available collections (`t-shirts`, `pants`, `bags`, `kids`, `hoodies`, `jackets`) and their keyword matching. The `/search` page searches every product reachable by URL (`getAllProducts()`), including homepage/featured items, supports `?q=` and `?sort=`, and collection pages live at `/search/<collection>` with sorting. Unknown collection slugs return 404 for the page, metadata and Open Graph image.

## Testing

```bash
npm test               # run all tests once
npm run test:watch     # watch mode
npm run coverage       # v8 coverage with thresholds (see vitest.config.js)
npm run check          # typecheck + lint + tests (used by CI)
```

Tests live in `tests/` and cover cart validation/normalization, server actions, checkout totals/submit guards, catalog search/sorting, collections, sitemap/robots, UI components and accessibility states. CI runs `npm run check` and `npm run build` on pushes and pull requests.

## Deployment

The app can be deployed to Vercel or any Node.js host:

1. Set `NEXT_PUBLIC_SITE_URL` to the public origin (for example `https://shop.example.com`).
2. Optionally set `SITE_NAME`, `COMPANY_NAME`, `HEADER` and `OWNER_NAME`.
3. Build and start:

```bash
npm run build
npm run start
```

Security headers, image formats and long-lived caching for `/images/*` are configured in `next.config.ts`. Only HTTPS hosts listed in `images.remotePatterns` may be optimized by `next/image`.

## Demo scope and limitations

- Catalog, pages and menu data are local fixtures in `lib/testData.ts`; there is no database or CMS.
- Checkout is a front-end demo: submitting shows a success toast and does not process payment, create an order or clear the cart.
- The cart is stored in an `httpOnly`, `SameSite=Lax` cookie (30-day lifetime, `Secure` in production). Only line references are stored; prices and availability are always resolved on the server from the catalog.
- Taxes are shown as `0.00`; shipping costs are fixed demo values (`economy` `4.90`, `standard` `6.90`).

## Scripts

| Command                  | Description                                           |
| ------------------------ | ----------------------------------------------------- |
| `npm run dev`            | Start the development server                          |
| `npm run build`          | Create a production build                             |
| `npm run start`          | Run the production build                              |
| `npm run lint`           | Lint with ESLint (flat config in `eslint.config.mjs`) |
| `npm run typecheck`      | Type-check with `tsc --noEmit`                        |
| `npm test`               | Run all Vitest tests once                             |
| `npm run test:watch`     | Run Vitest in watch mode                              |
| `npm run coverage`       | Run tests with v8 coverage and thresholds             |
| `npm run prettier`       | Format files with Prettier                            |
| `npm run prettier:check` | Check formatting without writing                      |

## Notes for contributors

- **Next.js 16 Cache Components** are enabled. Do not call `new Date()` / `Date.now()` in Server Components rendered during prerendering without `"use cache"` (see `components/layout/footer.tsx`) or a Suspense boundary + `await io()`. Do not add `export const runtime = "edge"` to routes; Cache Components require the Node.js runtime.
- **Instant navigations**: keep `await params` / `await searchParams` inside a `<Suspense>` boundary. Pass the promise down to an async child instead of awaiting at the top of a page (see `app/[page]/page.tsx`, `app/product/[handle]/page.tsx`, `app/search/page.tsx`).
- **Cart logic** is pure and tested in `lib/cart.ts`. Cookie I/O and `updateTag(TAGS.cart)` live only in `components/cart/actions.ts`. Server actions validate their payload shape and never throw for user/input errors.
- **Collections** are defined once in `lib/collections.ts`; update that file to add or rename a collection instead of editing routes and navigation separately.
- **Tailwind CSS v4** has no `tailwind.config.js`; theme tokens and animations live in `app/globals.css` under `@theme`.
- **TypeScript** is pinned to 5.9.x because `eslint-config-next@16` declares a peer range of `>=4.8.4 <6.1.0`.
- **Tests** should stay framework-free where possible (pure helpers in `lib/`) and mock Next.js hooks/actions at the module boundary.

## GitHub repository metadata

Suggested repository description:

> A modern fashion storefront built with Next.js 16, React 19, TypeScript and Tailwind CSS v4 — cookie-backed cart, Server Actions, Cache Components and dynamic OG images.

Suggested topics:

`nextjs` `nextjs-16` `react` `react-19` `typescript` `tailwindcss` `tailwindcss-v4` `ecommerce` `fashion` `storefront` `server-actions` `app-router` `vitest` `testing-library` `shopping-cart` `headlessui` `vercel` `open-graph` `seo` `cache-components`

## License

[MIT](./LICENSE) © 2026 Arman Abkar
