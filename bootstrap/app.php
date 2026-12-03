<?php

declare(strict_types=1);

use App\Exceptions\InvalidMarketplaceUrlException;
use App\Exceptions\RadiantDomainException;
use App\Http\Middleware\EnsureAdminRole;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SecurityHeadersMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            SecurityHeadersMiddleware::class,
        ]);

        $middleware->alias([
            'admin.role' => EnsureAdminRole::class,
        ]);

        $middleware->redirectGuestsTo(function (Request $request) {
            if ($request->is('admin') || $request->is('admin/*')) {
                return route('admin.login', ['next' => $request->getRequestUri()]);
            }

            return route('admin.login');
        });
    })
    ->withExceptions(function (Exceptions $exceptions) {
        $exceptions->render(function (InvalidMarketplaceUrlException $exception, Request $request) {
            if ($request->expectsJson()) {
                return response()->json(['error' => $exception->getMessage()], $exception->statusCode());
            }

            abort($exception->statusCode(), $exception->getMessage());
        });

        $exceptions->render(function (RadiantDomainException $exception, Request $request) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json(['error' => $exception->getMessage()], $exception->statusCode());
            }

            $response = back()->with('error', $exception->getMessage());
            if ($exception->errorKey() !== null) {
                $response->withErrors([$exception->errorKey() => $exception->getMessage()]);
            }

            return $response;
        });
    })->create();
