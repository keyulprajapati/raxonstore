================================================================================
RADIANT / RAXON STORE — SETUP, STACK, PACKAGES & RUN COMMANDS
Target Server: Hostinger (PHP 8.4 + Apache)
================================================================================

1. TECHNOLOGY STACK & SERVER REQUIREMENTS
--------------------------------------------------------------------------------
- Hosting Target      : Hostinger (Apache Web Server with mod_rewrite)
- PHP Version         : PHP 8.4 (Tested: 8.4.15 local / 8.4.28 Linux; composer.json: ^8.4)
- Framework           : Laravel 12 (laravel/framework ^12.0)
- Frontend            : Inertia.js v2 (@inertiajs/react ^2.0.0) + React 19 (^19.0.0)
- Build Tooling       : Vite 6 (^6.0) + TypeScript (^5.7.2) + Tailwind CSS v4 (^4.0.0)
- Node.js / npm       : Node.js v22+ (Tested: v22.19.0) & npm 10+
- Composer            : Composer 2.x (Tested: 2.8.11)
- Web Server Rewrite  : Apache (.htaccess already included in public/.htaccess)
- Database            : SQLite (default: database/database.sqlite) or MySQL/PostgreSQL

Required PHP 8.4 Extensions:
- bcmath, ctype, curl, dom, fileinfo, filter, gd, hash, json, mbstring,
  openssl, pcre, pdo, pdo_sqlite (and pdo_mysql if using Hostinger MySQL),
  session, tokenizer, xml, zip


2. REQUIRED PACKAGES
--------------------------------------------------------------------------------
Backend PHP Packages (composer.json):
- laravel/framework          ^12.0
- inertiajs/inertia-laravel  ^2.0
- spatie/laravel-analytics   ^5.7
- opcodesio/log-viewer       ^3.24
- tightenco/ziggy            ^2.4
- laravel/tinker             ^2.10.1
Dev Dependencies:
- fakerphp/faker             ^1.23
- laravel/pail               ^1.2.2
- laravel/pint               ^1.18
- laravel/sail               ^1.41
- mockery/mockery            ^1.6
- nunomaduro/collision       ^8.6
- phpunit/phpunit            ^11.5.3

Frontend JavaScript Packages (package.json):
- react / react-dom                  ^19.0.0
- @inertiajs/react                   ^2.0.0
- vite                               ^6.0
- laravel-vite-plugin                ^1.0
- @vitejs/plugin-react               ^4.3.4
- tailwindcss / @tailwindcss/vite    ^4.0.0 / ^4.0.6
- @headlessui/react                  ^2.2.0
- @radix-ui/react-*                  ^1.1.2 - ^2.1.6
- @tanstack/react-table              ^9.3.1
- lucide-react                       ^0.475.0
- recharts                           ^3.11.3
- sonner                             ^2.0.8
- zod                                ^4.6.7
- cmdk                               ^1.1.1
- class-variance-authority           ^0.7.1
- clsx                               ^2.1.1
- tailwind-merge                     ^3.0.1
- tailwindcss-animate / tw-animate-css ^1.0.7 / ^1.4.0
- @fontsource-variable/inter         ^5.3.0
- @fontsource-variable/sora          ^5.3.0
- typescript                         ^5.7.2


3. HOSTINGER (PHP 8.4 + APACHE) DEPLOYMENT SETUP
--------------------------------------------------------------------------------
1) Clone or pull from the repository (branches: `main` for production, `dev` for development):
   git clone -b main https://github.com/keyulprajapati/raxonstore.git .

2) Install dependencies & build frontend assets:
   composer install --no-dev --optimize-autoloader
   npm ci
   npm run build

3) Environment setup:
   cp .env.example .env
   php artisan key:generate

   Update key values in `.env`:
   - APP_ENV=production
   - APP_DEBUG=false
   - APP_URL=https://yourdomain.com
   - DB_CONNECTION=sqlite (or configure MySQL credentials if using Hostinger MySQL)
   - QUEUE_CONNECTION=database (or `sync` if running without cron queue worker)
   - AMAZON_SP_ENV=production
   - ANALYTICS_PROPERTY_ID= (numeric GA4 Property ID, optional if set in Admin UI)
   - GA4_MEASUREMENT_ID= (optional G-XXXXXXXXXX storefront tag)

   Place Google Analytics service account JSON at:
   storage/app/analytics/service-account-credentials.json (gitignored)

4) Database setup (if using SQLite):
   touch database/database.sqlite
   php artisan migrate --force
   php artisan db:seed --force

5) Apache Document Root & Permissions:
   - Point domain/subdomain Document Root to the `public/` directory.
   - `public/.htaccess` enables Apache mod_rewrite cleanly for Laravel routes.
   - Ensure writable permissions on:
     storage/
     bootstrap/cache/
     database/database.sqlite (if using SQLite)

6) Cache optimization:
   php artisan optimize:clear
   php artisan optimize

7) Cron Jobs in Hostinger hPanel (for scheduled Amazon Sync & queued jobs):
   * * * * * cd /home/USERNAME/domains/yourdomain.com/public_html && php artisan schedule:run >> /dev/null 2>&1
   * * * * * cd /home/USERNAME/domains/yourdomain.com/public_html && php artisan queue:work database --stop-when-empty --tries=3 >> /dev/null 2>&1


4. APPLICATION RUN COMMANDS
--------------------------------------------------------------------------------
Local Development (All-in-one server + queue + logs + Vite HMR):
  composer dev

Local Development (Individual terminals):
  php artisan serve
  npm run dev
  php artisan queue:listen --tries=1

Production Build & Cache Refresh:
  npm run build
  php artisan optimize:clear
  php artisan optimize

Database & Admin Utilities:
  php artisan migrate --force
  php artisan db:seed
  php artisan radiant:set-admin-password admin@radiant.in

Amazon SP-API Sync Commands:
  php artisan marketplace:sync              # Immediate sync
  php artisan marketplace:sync --scheduled  # Schedule-aware hourly cron sync

Verification & Code Quality Commands:
  npx tsc --noEmit          # TypeScript type-check
  npm run lint              # ESLint check/fix
  npm run format:check      # Prettier formatting check
  ./vendor/bin/pint --test  # PHP coding style check
  php artisan test          # Full PHPUnit test suite


5. ADMIN PANEL & DOCUMENTATION
--------------------------------------------------------------------------------
- Admin Login          : /admin/login
- User Manuals (PDFs)  : /admin/manuals (complete handbook + per-module guides)
- Product Sync Logic   : /admin/guides/product-sync-logic.pdf
- Marketplace Sync     : /admin/marketplace-sync (Amazon SP-API keys saved encrypted in DB)
- Queue & Job Logs     : /admin/jobs (failed_jobs traces/retry, pending jobs, sync failure hints)
- Log Viewer           : /admin/log-viewer (opcodesio/log-viewer, zero DB bloat, OWNER/ADMIN only)
- Google Analytics GA4 : /admin/analytics (spatie/laravel-analytics reports + Configure GA4)
================================================================================
