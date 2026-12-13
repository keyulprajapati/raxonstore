<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="h-full antialiased">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="theme-color" content="#1F3D2B">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ config('app.name', 'Radiant') }}</title>

        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="icon" href="/favicon.ico" sizes="any">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @routes
        @viteReactRefresh
        @vite(['resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        @inertiaHead

        @php
            $gaMeasurementId = strtoupper(trim((string) ($page['props']['gaMeasurementId'] ?? '')));
            $isPublicRoute = !request()->is('admin*');
            $isGtmTag = $isPublicRoute && preg_match('/^GTM-[A-Z0-9]{4,20}$/', $gaMeasurementId) === 1;
            $isGa4Tag = $isPublicRoute && preg_match('/^G-[A-Z0-9]{4,20}$/', $gaMeasurementId) === 1;
        @endphp
        @if($isGtmTag)
            <script>
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer', @json($gaMeasurementId));
            </script>
        @elseif($isGa4Tag)
            <script async src="https://www.googletagmanager.com/gtag/js?id={{ $gaMeasurementId }}"></script>
            <script>
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', @json($gaMeasurementId));
            </script>
        @endif
    </head>
    <body class="min-h-full bg-cream text-charcoal font-sans flex flex-col">
        @if($isGtmTag)
            <noscript><iframe src="https://www.googletagmanager.com/ns.html?id={{ $gaMeasurementId }}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
        @endif
        @inertia
    </body>
</html>
