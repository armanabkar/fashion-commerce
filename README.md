# Fashion Commerce

A modern storefront for a fashion/shop demo built with **Next.js 16 (App Router)**, React 19, TypeScript and Tailwind CSS v4. All catalog, page, menu, shipping and order data flows through one data layer (`lib/data/`): by default it serves a local demo catalog, so it works without any external service, database or API keys — and it can be pointed at a real backend with environment variables alone (see [Backend](#backend-connecting-a-real-backend)).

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
- Cookie-backed cart with server-side price resolution (tampered cookies cannot change prices, merge duplicates, invent products or add sold-out variants), per-variant stock caps, server-validated promo codes, and tax in cart/checkout totals
- Wishlist (cookie-backed hearts on tiles/PDP, `/wishlist` page with move-to-cart), recently-viewed rail, free-shipping threshold ($75) with progress bar, sale/New/Bestseller badges, breadcrumbs, ranked related products, footer newsletter signup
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
  - `lib/data/` — server-only data layer: `repository.ts` (the `StoreRepository` contract every page uses), `config.ts` (env-based source selection), `demo.ts` (local catalog adapter), `http.ts` (REST backend adapter), `index.ts` (cached entry point)
  - `lib/demo-data.ts` — demo catalog fixtures, menu, pages and query helpers (only read by the demo adapter and tests)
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
| `DATA_SOURCE`                           | `demo` (default, local catalog) or `http` (real backend)     |
| `BACKEND_API_URL`                       | Backend base URL, required for `http` (server-only)          |
| `BACKEND_API_TOKEN`                     | Optional bearer token for the backend (server-only)          |
| `TAX_RATE`                              | Demo-mode tax rate as a fraction, e.g. `0.2` (default `0.2`) |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID`         | Optional GA4 ID; loads analytics only when set               |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`          | Optional Plausible domain; loads analytics only when set     |

`baseUrl` resolution picks the first non-empty value (`NEXT_PUBLIC_SITE_URL`, then `NEXT_PUBLIC_VERCEL_URL`, then `VERCEL_URL`), strips trailing slashes and falls back to `http://localhost:3000`. Whitespace-only values are ignored. Never commit `.env`; it is in `.gitignore`.

## Backend: connecting a real backend

Pages and components never read fixtures or a vendor SDK directly. They import cached, server-only functions from `lib/data/index.ts`, which delegates to a `StoreRepository` (`lib/data/repository.ts`) chosen by `DATA_SOURCE`:

| Mode   | Adapter                    | Behaviour                                                                 |
| ------ | -------------------------- | ------------------------------------------------------------------------- |
| `demo` | `lib/data/demo-repository.ts`         | Local catalog in `lib/demo-data.ts`. Default; works offline, no keys.      |
| `http` | `lib/data/http-repository.ts`         | REST calls to `BACKEND_API_URL` (optional `BACKEND_API_TOKEN` bearer).   |

To go live with an HTTP backend, set in `.env` (all server-only) and restart:

```bash
DATA_SOURCE=http
BACKEND_API_URL=https://api.example.com
BACKEND_API_TOKEN=...            # optional
NEXT_PUBLIC_SITE_URL=https://shop.example.com
```

The backend contract the HTTP adapter expects (full details in `lib/data/http-repository.ts`): `GET /products` (optional `?query&sortKey&reverse&collection&sizes&colors&minPrice&maxPrice&inStockOnly&onSaleOnly`), `GET /products/:handle`, `GET /homepage-items`, `GET /menu`, `GET /pages`, `GET /shipping-options`, `GET /tax-rate`, `GET /promo-codes/:code`, `POST /orders`, `POST /newsletter` ({email}). Products are the `Product` DTO in `lib/types.ts` (including `quantityAvailable`, `compareAtPrice`, `details`, `sizeGuide` on variants/products when present); the adapter tolerates common aliases (`slug`, `name`, `image`, `{products: [...]}` envelopes, missing variants/SEO) and synthesizes a default variant like the demo catalog does. Reads are cached 60s and tagged (`products`/`pages`) for `revalidateTag`. Product images from the backend host are allowed in `next.config.ts` automatically. The backend must re-price and re-check stock server-side on `POST /orders` — the client only ever sends line references and contact/shipping fields, never prices.

### Backend options

Any of these can sit behind `lib/data/`; only the adapter changes, never the UI:

| Option | What it is | Fit |
| ------ | ---------- | --- |
| **Hosted commerce** (Shopify, Medusa Cloud, Saleor Cloud, WooCommerce) | Catalog, cart/checkout and payments included | Fastest route to real selling; needs a vendor adapter (e.g. Shopify's GraphQL Storefront API) instead of the generic REST one, plus vendor fees/lock-in |
| **Headless CMS / API** (Sanity, Contentful, Strapi, Directus) | Products/pages/menus as content; you add checkout/orders | Great editorial workflow; payments, stock and orders are on you |
| **Custom backend** (NestJS, Django, Rails, FastAPI + Postgres) | You own the API implementing the contract above | Full control; most build/ops work |
| **Same-repo backend** (Next.js Route Handlers + Prisma/Drizzle + Postgres, e.g. Supabase/Neon) | A new adapter in `lib/data/` querying the DB directly | Simplest ops (one deploy); good default next step before splitting services |
| **BaaS** (Supabase, Firebase) | Postgres/REST or SDK adapter | Quick auth/storage/DB; commerce logic still yours |

Not included yet (the seams are ready): real payments (add e.g. Stripe Checkout inside `createOrder`/a new checkout step — the demo adapter currently records nothing), user accounts/auth, backend-persisted carts (the httpOnly cookie cart stays until then; prices are always re-resolved server-side either way), and CMS-managed collections (collection slugs/titles still come from `lib/collections.ts`, with backend `?collection=` filtering in `http` mode).

## Search and collections

`lib/collections.ts` defines the available collections (`t-shirts`, `pants`, `bags`, `kids`, `hoodies`, `jackets`) and their keyword matching. The `/search` page searches every product reachable by URL (`getAllProducts()`), including homepage/featured items, supports `?q=` and `?sort=`, and collection pages live at `/search/<collection>` with sorting. Both support faceted filters (`?size=`, `?color=`, `?minPrice=`/`?maxPrice=`, `?inStock=1`, `?onSale=1` — parsed by `lib/facets.ts`, applied in the data layer) and pagination (`?page=`, 12 per page). Unknown collection slugs return 404 for the page, metadata and Open Graph image.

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

- In demo mode (`DATA_SOURCE` unset/`demo`) the catalog, pages and menu are local fixtures in `lib/demo-data.ts`, read only through the demo adapter in `lib/data/demo-repository.ts`; set `DATA_SOURCE=http` + `BACKEND_API_URL` for a real backend (see [Backend](#backend-connecting-a-real-backend)).
- Checkout submits through a Server Action to the data layer's `createOrder`. In demo mode that records nothing: no payment is processed and no order is persisted (the cart cookie is cleared). In `http` mode it POSTs to the backend's `/orders`.
- The cart is stored in an `httpOnly`, `SameSite=Lax` cookie (30-day lifetime, `Secure` in production). Only line references are stored; prices and availability are always resolved on the server from the catalog.
- Taxes default to a 20% rate in demo mode (`TAX_RATE` env override; backend `/tax-rate` in `http` mode) and apply to the discounted subtotal. Shipping costs are fixed demo values (`economy` `4.90`, `standard` `6.90`) unless the backend provides `/shipping-options`. Demo promo codes: `WELCOME10` (10% off) and `FASHION20` (20% off). Demo stock quantities live on variants in `lib/demo-data.ts` (one variant is low-stock at 3, one is sold out).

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
- **Data layer**: import catalog/page/menu/shipping/order data from `@/lib/data` (server-only) in server components/actions — never from `lib/demo-data.ts` (fixtures, demo adapter + tests only) and never from Client Components. `DATA_SOURCE`/backend env vars are read only in `lib/data/config.ts`; backend tokens are never `NEXT_PUBLIC_`.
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
