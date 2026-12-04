<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'amazon_sp' => [
        'client_id' => env('AMAZON_SP_CLIENT_ID'),
        'client_secret' => env('AMAZON_SP_CLIENT_SECRET'),
        'refresh_token' => env('AMAZON_SP_REFRESH_TOKEN'),
        'seller_id' => env('AMAZON_SP_SELLER_ID'),
        'marketplace_id' => env('AMAZON_SP_MARKETPLACE_ID', 'A21TJRUUN4KGV'),
        'endpoint' => env('AMAZON_SP_ENDPOINT', 'https://sellingpartnerapi-eu.amazon.com'),
    ],

    'flipkart_seller' => [
        'app_id' => env('FLIPKART_SELLER_APP_ID'),
        'app_secret' => env('FLIPKART_SELLER_APP_SECRET'),
        'base_url' => env('FLIPKART_SELLER_BASE_URL', 'https://api.flipkart.net/sellers'),
        'oauth_url' => env('FLIPKART_SELLER_OAUTH_URL', 'https://api.flipkart.net/oauth-service/oauth/token'),
    ],

];
