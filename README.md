# Radiant — Storefront, Admin CMS & Amazon SP-API Catalog Platform

**Radiant** is a Laravel 12 + Inertia.js v2 + React 19 product catalog storefront, SEO manager, outbound redirect tracker, and Admin CMS with automated **Amazon Selling Partner API (SP-API)** inventory & catalog syncing.

---

## 1. Tech Stack & Verified Runtime / Package Versions

### Runtime Environment (Target: Hostinger PHP 8.4 + Apache)
| Component | Target Server (Hostinger) | Local Development Tested | Minimum Constraint |
|---|---|---|---|
| **Web Server** | Apache (with `mod_rewrite` via `public/.htaccess`) | `php artisan serve` / Vite | Apache 2.4+ / Nginx |
| **PHP** | `8.4` (`8.4.15` / `8.4.28`, GD, cURL, SQLite/MySQL, Zip) | `8.4.15` | `^8.4` |
| **Composer** | `2.x` | `2.8.11` | `2.x` |
| **Node.js** | `20+` / `22` (for Vite asset build) | `v22.19.0` | `20+` |
| **npm** | `10+` | `11.18.0` | `10+` |
| **Database** | SQLite (`database/database.sqlite`) or Hostinger MySQL | SQLite | SQLite / MySQL / PostgreSQL |

### Backend Packages (`composer.json`)
| Package | Constraint | Locked / Verified Version | Purpose |
|---|---|---|---|
| `laravel/framework` | `^12.0` | `12.74.0` | Core application framework, Eloquent, Queue, Cache |
| `inertiajs/inertia-laravel` | `^2.0` | `2.0.28` | Server-side Inertia adapter |
| `spatie/laravel-analytics` | `^5.7` | `5.7.2` | Google Analytics 4 (GA4) reporting client |
| `opcodesio/log-viewer` | `^3.24` | `3.24.2` | Lightweight file-based Laravel Log Viewer (0 DB storage) |
| `tightenco/ziggy` | `^2.4` | `2.7.0` | Laravel named routes exposed to frontend |
| `laravel/tinker` | `^2.10.1` | `2.11.1` | Artisan REPL |
| `phpunit/phpunit` *(dev)* | `^11.5.3` | `11.5.56` | Automated test runner |
| `laravel/pint` *(dev)* | `^1.18` | `1.32.3` | PHP code style formatter |
| `laravel/sail` *(dev)* | `^1.41` | `1.71.0` | Optional Docker dev environment |
| `laravel/pail` *(dev)* | `^1.2.2` | `1.3.0` | Real-time log viewer |
| `mockery/mockery` *(dev)* | `^1.6` | `1.6.15` | Test mocking |
| `nunomaduro/collision` *(dev)* | `^8.6` | `8.9.6` | CLI error reporting |
| `fakerphp/faker` *(dev)* | `^1.23` | `1.24.1` | Model factories & fake data |

### Frontend Packages (`package.json`)
| Package | Constraint | Locked / Verified Version | Purpose |
|---|---|---|---|
| `react` / `react-dom` | `^19.0.0` | `19.0.0` | UI runtime |
| `@inertiajs/react` | `^2.0.0` | `2.0.3` | SPA client router & page hydration |
| `vite` | `^6.0` | `6.4.6` | Asset bundler |
| `laravel-vite-plugin` | `^1.0` | `1.2.0` | Laravel Vite integration |
| `@vitejs/plugin-react` | `^4.3.4` | `4.3.4` | React Fast Refresh / JSX transform |
| `typescript` | `^5.7.2` | `5.7.3` | Static type checking |
| `tailwindcss` / `@tailwindcss/vite` | `^4.0.0` / `^4.0.6` | `4.0.8` | Styling engine |
| `@headlessui/react` | `^2.2.0` | `2.2.0` | Accessible UI primitives |
| `@radix-ui/react-*` | `^1.1.2–2.1.6` | `1.1.2–2.1.6` | Avatar, Checkbox, Dialog, Dropdown, Select, Switch, Tabs, Tooltip, etc. |
| `@tanstack/react-table` | `^9.3.1` | `9.3.1` | Admin tables |
| `lucide-react` | `^0.475.0` | `0.475.0` | Icon set |
| `recharts` | `^3.11.3` | `3.11.3` | Admin click analytics charts |
| `sonner` | `^2.0.8` | `2.0.8` | Toast notifications |
| `zod` | `^4.6.7` | `4.6.7` | Schema validation |
| `cmdk` | `^1.1.1` | `1.1.1` | Admin quick-jump command palette |
| `@fontsource-variable/inter` | `^5.3.0` | `5.3.0` | Body font bundle |
| `@fontsource-variable/sora` | `^5.3.0` | `5.3.0` | Display font bundle |
| `eslint` / `prettier` *(dev)* | `^9.17.0` / `^3.4.2` | `9.21.0` / `3.5.2` | Linting & formatting (with Tailwind & organize-imports plugins) |

---

## 2. Project Architecture

```text
app/
├── Console/Commands/
│   ├── ImportNextjsDataCommand.php        # Legacy import helper
│   ├── SetAdminPasswordCommand.php        # `php artisan radiant:set-admin-password`
│   └── SyncMarketplaceProductsCommand.php # `php artisan marketplace:sync`
├── DTOs/                                  # Strongly typed input & filter DTOs
├── Domain/                                # Domain actions, events, listeners, analytics/media/SEO services
├── Enums/                                 # ProductStatus, MarketplacePlatform, SitemapChangeFreq, UserRole
├── Http/
│   ├── Controllers/
│   │   ├── StorefrontController.php       # `/`, `/products`, `/products/{slug}`, `/about`
│   │   ├── RedirectController.php         # `/go/{slug}` outbound marketplace click tracking
│   │   ├── SeoFeedController.php          # Dynamic `/sitemap.xml` and `/robots.txt`
│   │   ├── MediaUploadController.php      # `/api/upload` & `/api/uploads/{path}`
│   │   └── Admin/                         # Dashboard, Products, Categories, SEO, Sitemaps, Analytics, Media, MarketplaceSync, Settings, Guides
│   ├── Middleware/
│   │   ├── HandleInertiaRequests.php      # Shared props (`auth`, `storefront`, `adminMeta`, `flash`)
│   │   └── ...
│   └── Resources/                         # JSON transformers (`ExplorerProductResource`, `CategorySummaryResource`, etc.)
├── Jobs/                                  # `SyncMarketplaceProductsJob` (queued SP-API sync)
├── Models/                                # Product, ProductImage, Category, SiteSetting, PageSeo, RedirectClick, MarketplaceConnection, etc.
├── Repositories/                          # `EloquentProductRepository`, `EloquentSeoRepository`, contracts
├── Services/
│   ├── Catalog/ProductQueryService.php    # Catalog queries + grouped category summary builder
│   ├── Marketplace/
│   │   ├── AmazonSpApiService.php         # Amazon LWA token exchange, Catalog 2022-04-01 & Reports 2021-06-30 client
│   │   └── MarketplaceProductSyncService.php
│   └── SeoService.php                     # Metadata, JSON-LD, sitemap & robots generator
└── Support/
    └── StorefrontCache.php                # App-scoped memo + Laravel Cache store wrapper & auto-invalidation

resources/
├── docs/                                  # Private admin Amazon setup PDFs/HTML guides (not publicly served)
└── js/
    ├── components/storefront/             # Hero, CategoryTiles, ProductGallery, ProductCard, StorefrontHeader/Footer
    ├── features/                          # Modular domains: analytics, auth, catalog, media, seo
    ├── hooks/                             # `use-marquee-duration`, etc.
    ├── layouts/                           # `StorefrontLayout`, `AdminLayout`
    ├── lib/
    │   ├── images.ts                      # Amazon CDN URL resizing & duplicate small/large variant deduplication
    │   ├── routes.ts                      # Route helpers (`storefrontRoutes`)
    │   └── seo.ts                         # Default nav/SEO fallbacks
    └── pages/
        ├── Storefront/                    # `Home`, `Products`, `ProductShow`, `About`
        └── Admin/                         # `Dashboard`, `Products/*`, `Categories`, `MarketplaceSync`, `Seo`, `Sitemaps`, `Analytics`, `Media`, `Settings`
```

---

## 3. Environment & Configuration

Copy `.env.example` to `.env` (`cp .env.example .env`) and configure:

### Core & Database (`.env.example`)
| Variable | Default / Example | Notes |
|---|---|---|
| `APP_NAME` | `Radiant` | Application display fallback |
| `APP_ENV` | `local` (`production` on EC2) | Environment mode |
| `APP_KEY` | *(generate with `php artisan key:generate`)* | Encryption key (required for encrypted Amazon credentials in DB) |
| `APP_DEBUG` | `true` (`false` in production) | Disable in production |
| `APP_URL` | `http://localhost:8000` | Base canonical URL |
| `DB_CONNECTION` | `sqlite` | Default uses `database/database.sqlite` (optional `pgsql` config commented in `.env.example`) |
| `SESSION_DRIVER` | `database` | Sessions stored in `sessions` table |
| `QUEUE_CONNECTION` | `database` | Background sync jobs stored in `jobs` table |
| `CACHE_STORE` | `database` | Used by `App\Support\StorefrontCache` (`300s` TTL) |
| `FILESYSTEM_DISK` | `local` | Local media storage |

### Admin Bootstrap Variables (`.env.example`)
| Variable | Purpose |
|---|---|
| `ADMIN_DEFAULT_EMAIL` | Default email used by `RadiantSeeder` & `radiant:set-admin-password` |
| `ADMIN_DEFAULT_PASSWORD` | Initial admin password used when seeding (`12+` chars in `SetAdminPasswordCommand`) |

### Google Analytics 4 (`config/analytics.php`)
- Place the Google Cloud service account JSON at `storage/app/analytics/service-account-credentials.json` (gitignored).
- Configure `ANALYTICS_PROPERTY_ID` (numeric GA4 Property ID) and optional `GA4_MEASUREMENT_ID` (`G-...` storefront `gtag.js`) in `.env` or directly in **Admin → Analytics → Configure GA4**.

### Amazon SP-API Environment Config (`config/services.php`)
**Credentials (LWA Client ID, LWA Client Secret, Refresh Token, Seller ID, Marketplace ID) are stored encrypted in the database** (`marketplace_connections` table) and configured from the UI at `/admin/marketplace-sync` — not in `.env`.

Only the SP-API environment selector & endpoints live in `.env` / `config/services.php`:
| Variable | Default | Notes |
|---|---|---|
| `AMAZON_SP_ENV` | `production` | Set to `production` or `sandbox` |
| `AMAZON_SP_PRODUCTION_ENDPOINT` | `https://sellingpartnerapi-eu.amazon.com` | EU/India SP-API endpoint |
| `AMAZON_SP_SANDBOX_ENDPOINT` | `https://sandbox.sellingpartnerapi-eu.amazon.com` | Sandbox SP-API endpoint |

> **Important:** Encrypting credentials in `marketplace_connections` relies on `APP_KEY`. Never rotate `APP_KEY` without backing up/re-entering SP-API secrets.

---

## 4. Database Schema & Performance Notes

Migrations (`database/migrations/`):
- Core tables: `users` (with `role`: `OWNER` / `ADMIN` / `STAFF`), `cache`, `jobs`, `sessions`
- Storefront & SEO: `site_settings`, `page_seos`, `categories`, `products`, `product_images`, `custom_sitemap_entries`, `redirect_clicks`, `media_assets`, `activity_logs`
- Marketplace Sync (`2026_12_04_000001_create_marketplace_sync_tables.php`): `marketplace_connections`, `marketplace_sync_logs`
- Performance Indexes (`2026_12_08_000001_add_performance_indexes.php`):
  - `products`: `products_name_idx`, `products_status_asin_idx`, `products_sitemap_idx`
  - `categories`: `categories_active_sort_name_idx`, `categories_sitemap_idx`
  - `marketplace_sync_logs`: `marketplace_sync_logs_platform_created_idx`, `marketplace_sync_logs_status_started_idx`

### Query & Payload Caching (`App\Support\StorefrontCache`)
- `StorefrontCache` caches site settings, `PageSeo` records, grouped active category counts/thumbnails (`listActiveCategoriesWithCount`), header mega-menu navigation items (capped at 24 products), and active catalog explorer items for `300s` + per-request memoization.
- Cache is automatically flushed via `booted()` model hooks on `Product`, `Category`, `SiteSetting`, and `PageSeo`, and explicitly flushed after `bulkUpdateStatus()` and `MarketplaceProductSyncService::upsertProducts()`.
- Admin routes (`/admin/*`) skip storefront header navigation queries in `HandleInertiaRequests`.
- Out-of-stock or unavailable Amazon listings are automatically transitioned to `DRAFT` during sync; categories without `ACTIVE` products are excluded from the storefront and `/sitemap.xml`.

### Image & Asset Optimization (`resources/js/lib/images.ts`)
- `optimizeImageUrl(url, maxDimension)` applies Amazon CDN sizing (`_AC_SL{size}_QL80_`) for cards (`450px`), category tiles (`400px`), gallery thumbnails (`160px`), mega-menu & marquee chips (`120px`), and main gallery (`900px`), while keeping full resolution in the lightbox.
- `getCanonicalImageKey()` and `getImageResolutionScore()` deduplicate small (`_SL75_` / resized) and full-resolution copies of the same image in `ProductGallery` and during Amazon SP-API Catalog extraction (`AmazonSpApiService`).
- Local hero showcase JPEGs under `public/images/hero-showcase/` and `public/images/hero-workspace.jpg` are sized to max `900px` progressive JPEG.

---

## 5. Local Setup

```bash
# 1. Install PHP & JS dependencies
composer install
npm install

# 2. Configure environment & SQLite database
cp .env.example .env
php artisan key:generate
# Ensure database/database.sqlite exists (auto-created on composer create-project or create empty file)
touch database/database.sqlite

# 3. Run migrations & seed baseline settings/admin user
php artisan migrate
php artisan db:seed

# 4. Run full stack in dev mode (Laravel + Queue + Pail + Vite)
composer dev
```

Dev processes started by `composer dev`:
- `php artisan serve`
- `php artisan queue:listen --tries=1`
- `php artisan pail --timeout=0`
- `npm run dev`

### Common Developer Commands
```bash
# Build production frontend bundle
npm run build

# Type-check TypeScript
npx tsc --noEmit

# Lint / format JS & TS
npm run lint
npm run format:check

# Format PHP (Laravel Pint)
./vendor/bin/pint --test

# Run PHPUnit suite
php artisan test

# Reset an admin user password (12+ chars)
php artisan radiant:set-admin-password admin@radiant.in

# Manually trigger Amazon SP-API product sync from CLI
php artisan marketplace:sync
```

---

## 6. Key Routes (`routes/web.php` & `routes/console.php`)

### Public Storefront
- `GET /` — Storefront Home (Hero showcase, constant-speed category marquee & bento tiles, featured/catalog preview)
- `GET /products` — Catalog Explorer with category chips, search, filters, and pagination (`window.history.replaceState` preserves Inertia `history.state`)
- `GET /products/{slug}` — Product Detail page with horizontally scrollable thumbnail gallery, lightbox zoom, specifications, highlights, and related items
- `GET /about` — About Radiant
- `GET /go/{slug}?platform=amazon` — Logs `RedirectClick`, increments `click_count`, redirects to Amazon URL
- `GET /sitemap.xml` & `GET /robots.txt` — Dynamic SEO feeds

### Admin Panel (`/admin/*`, Auth + Role Middleware: `OWNER`, `ADMIN`, `STAFF`)
- `GET /admin/login` — Admin login
- `GET /admin/dashboard` — KPI overview & activity feed
- `GET /admin/products`, `GET /admin/products/new`, `GET /admin/products/{product}` — Catalog CRUD & bulk status updates (`OWNER`/`ADMIN` for mutations)
- `GET /admin/categories`, `GET /admin/categories/new`, `GET /admin/categories/{category}` — Category list & dedicated Create / Edit pages
- `GET /admin/marketplace-sync` — Database-backed Amazon SP-API credentials form (with admin-only secret reveal), connection test (`Test`), manual queued sync (`Sync Now`), and paginated sync logs with start/end times
- `GET /admin/jobs` & `GET /admin/log-viewer` — Queue & Job Logs diagnostics (`failed_jobs` traces/retry, pending `jobs`, sync error hints) + lightweight `opcodesio/log-viewer` (`OWNER`/`ADMIN` only, 0 extra DB tables)
- `GET /admin/analytics` — Google Analytics 4 (GA4) traffic reports (`spatie/laravel-analytics`) + outbound Amazon redirect analytics
- `GET /admin/manuals`, `/admin/guides/user-manual`, `/admin/guides/product-sync-logic` (plus `.pdf` downloads) — Non-technical module PDF manuals & Product Sync IF/ELSE logic reference
- `GET /admin/guides/amazon-sync` & `/admin/guides/amazon-keys` (plus `.pdf` downloads) — Internal SP-API key setup documentation (`OWNER`/`ADMIN` only)
- `GET /admin/seo`, `/admin/sitemaps`, `/admin/analytics`, `/admin/media`, `/admin/settings`

### Scheduled Command (`routes/console.php`)
- `Schedule::command('marketplace:sync --scheduled')->hourly()->withoutOverlapping();`

---

## 7. Production Deployment (Hostinger · PHP 8.4 + Apache)

See also [readme.txt](readme.txt) at the repository root for a plain-text quick-reference of stack versions, required packages, and run commands.

### Standard Hostinger / Apache Deploy Steps
1. Point the domain/subdomain **Document Root** to `/public` (where `public/.htaccess` handles Apache `mod_rewrite` routing cleanly).
2. Configure `.env` (`APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, `AMAZON_SP_ENV=production`).
3. Ensure `storage/`, `bootstrap/cache/`, and `database/database.sqlite` (when using SQLite) are writable by the PHP user.
4. Run install, build, migrate, and cache commands:

```bash
git pull origin main
composer install --no-dev --optimize-autoloader
npm ci && npm run build
php artisan migrate --force
php artisan optimize:clear
php artisan optimize
```

### Cron Jobs (Hostinger hPanel)
Configure both 1-minute cron jobs in Hostinger hPanel for automatic scheduled Amazon SP-API syncing and background job processing (or set `QUEUE_CONNECTION=sync` if running without a queue cron):
```cron
* * * * * cd /home/USERNAME/domains/yourdomain.com/public_html && php artisan schedule:run >> /dev/null 2>&1
* * * * * cd /home/USERNAME/domains/yourdomain.com/public_html && php artisan queue:work database --stop-when-empty --tries=3 >> /dev/null 2>&1
```

### Git Branch Workflow
- `main`: Production-ready release branch
- `dev`: Integration / active development branch

> For Nginx + Supervisor deployments (e.g., Ubuntu VPS), configure Supervisor for `php artisan queue:work database --sleep=3 --tries=3 --max-time=3600` and cache `/build/` (`1y`) and `/images/` & `/storage/` (`30d`).
