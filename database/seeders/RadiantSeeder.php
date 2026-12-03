<?php

namespace Database\Seeders;

use App\Models\PageSeo;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RadiantSeeder extends Seeder
{
    public function run(): void
    {
        $adminEmail = env('ADMIN_DEFAULT_EMAIL', 'admin@radiant.in');
        $adminPassword = env('ADMIN_DEFAULT_PASSWORD', 'RadiantAdmin#2026!');

        User::firstOrCreate(
            ['email' => strtolower((string) $adminEmail)],
            [
                'name' => 'Radiant Owner',
                'password' => Hash::make((string) $adminPassword),
                'role' => 'OWNER',
                'email_verified_at' => now(),
            ]
        );

        SiteSetting::firstOrCreate(
            ['setting_key' => 'default'],
            [
                'brand_name' => 'Radiant',
                'tagline' => 'Thoughtful Workspace & Home Storage Essentials',
                'header_cta_label' => 'Explore Catalog',
                'header_cta_href' => '/products',
                'header_nav_links' => [
                    ['label' => 'Home', 'href' => '/'],
                    ['label' => 'Products', 'href' => '/products'],
                    ['label' => 'About', 'href' => '/about'],
                ],
                'hero_badge' => 'Official Storefront • Verified Amazon & Flipkart Links',
                'hero_title' => 'Thoughtful Study Tables, Storage Racks & Home Essentials',
                'hero_subtitle' => "Discover Radiant's engineered household essentials—designed for compact Indian homes, ergonomic work-from-home setups, and effortless everyday living.",
                'hero_image_url' => '/images/hero-workspace.jpg',
                'hero_primary_cta_label' => 'Browse Collection',
                'hero_primary_cta_href' => '/products',
                'hero_secondary_cta_label' => 'About Radiant',
                'hero_secondary_cta_href' => '/about',
                'site_url' => env('NEXT_PUBLIC_SITE_URL', env('APP_URL', 'http://localhost:8000')),
                'default_seo_title' => 'Radiant | Study Tables, Storage Racks & Home Essentials',
                'title_template' => '%s | Radiant',
                'default_seo_description' => 'Shop Radiant ergonomic study tables, multipurpose racks, kitchen organizers, and household essentials directly via official Amazon and Flipkart links.',
                'default_og_image' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
                'twitter_handle' => '@radiantliving',
                'robots_allow_all' => true,
                'robots_disallow_paths' => "/admin\n/api",
                'footer_text' => 'Radiant Home & Workspace Essentials. Currently fulfilling securely via Amazon India and Flipkart.',
                'footer_notice' => 'Direct marketplace redirect storefront — purchases complete on Amazon & Flipkart.',
                'footer_catalog_links' => [
                    ['label' => 'Home', 'href' => '/'],
                    ['label' => 'All Products', 'href' => '/products'],
                    ['label' => 'About Radiant', 'href' => '/about'],
                ],
                'footer_quick_links' => [
                    ['label' => 'Browse Collection', 'href' => '/products'],
                    ['label' => 'Contact Support', 'href' => 'mailto:support@radiant.in'],
                ],
                'contact_email' => 'support@radiant.in',
                'amazon_store_url' => '',
                'flipkart_store_url' => '',
            ]
        );

        $pages = [
            [
                'page_key' => 'home',
                'path' => '/',
                'title' => 'Home',
                'seo_title' => 'Radiant | Study Tables, Storage Racks & Home Essentials',
                'seo_description' => 'Explore Radiant ergonomic study tables, multipurpose storage racks, kitchen tools, and everyday home essentials.',
                'seo_keywords' => 'radiant study table, multipurpose rack, home storage organizer, kitchen tools india',
                'og_title' => 'Radiant — Smart Home & Workspace Essentials',
                'og_description' => 'Adjustable study tables, modular racks, and practical household utility essentials crafted for modern homes.',
                'og_image' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
                'hero_headline' => 'Thoughtful Study Tables, Storage Racks & Home Essentials',
                'hero_body' => 'Engineered for modern work-from-home comfort and organized living. Direct marketplace links with zero middlemen.',
                'include_in_sitemap' => true,
                'sitemap_priority' => 1.0,
                'sitemap_change_freq' => 'daily',
            ],
            [
                'page_key' => 'products',
                'path' => '/products',
                'title' => 'All Products',
                'seo_title' => 'All Radiant Products | Study Tables, Racks & Home Organizers',
                'seo_description' => 'Browse the complete Radiant catalog of adjustable study tables, multipurpose racks, kitchen organizers, and household utility products.',
                'seo_keywords' => 'radiant catalog, adjustable study table, multipurpose storage rack, dish drying rack',
                'og_title' => 'Radiant Product Catalog',
                'og_description' => 'Browse all Radiant workspace and home storage essentials with official Amazon & Flipkart purchase links.',
                'og_image' => '/images/raxon/multipurpose-rack/4-layer-storage-rack-plastic.jpg',
                'hero_headline' => 'Curated Home & Study Essentials',
                'hero_body' => 'Filter by category or search our collection. Every product links directly to verified marketplace listings.',
                'include_in_sitemap' => true,
                'sitemap_priority' => 0.9,
                'sitemap_change_freq' => 'daily',
            ],
            [
                'page_key' => 'about',
                'path' => '/about',
                'title' => 'About Radiant',
                'seo_title' => 'About Radiant | Design Philosophy & Marketplace Fulfillment',
                'seo_description' => 'Learn how Radiant builds durable, space-saving study tables, storage racks, and everyday home essentials for modern Indian households.',
                'seo_keywords' => 'about radiant, radiant home essentials india, space saving furniture',
                'og_title' => 'About Radiant',
                'og_description' => 'Crafted for durability, compact living, and effortless everyday utility.',
                'og_image' => '/images/raxon/kitchen-tools/stainless-steel-dish-racks.jpg',
                'hero_headline' => 'Built for Compact Spaces & Everyday Ergonomics',
                'hero_body' => 'Radiant focuses on practical, sturdy home-office and storage solutions designed for effortless daily use and reliable marketplace delivery.',
                'include_in_sitemap' => true,
                'sitemap_priority' => 0.6,
                'sitemap_change_freq' => 'monthly',
            ],
        ];

        foreach ($pages as $page) {
            PageSeo::firstOrCreate(['page_key' => $page['page_key']], $page);
        }
    }
}
