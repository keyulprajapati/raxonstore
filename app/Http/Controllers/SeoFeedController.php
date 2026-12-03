<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\SeoService;
use Illuminate\Http\Response;

final class SeoFeedController extends Controller
{
    public function __construct(
        private readonly SeoService $seoService,
    ) {}

    public function robots(): Response
    {
        return response($this->seoService->buildRobotsTxt(), 200, [
            'Content-Type' => 'text/plain; charset=UTF-8',
        ]);
    }

    public function sitemap(): Response
    {
        $entries = $this->seoService->buildSitemapXmlEntries();
        $xml = view('sitemap', ['entries' => $entries])->render();

        return response($xml, 200, [
            'Content-Type' => 'application/xml; charset=UTF-8',
        ]);
    }
}
