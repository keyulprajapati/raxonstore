<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class EnsureAdminRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();
        $allowedRoles = empty($roles) ? ['OWNER', 'ADMIN', 'STAFF'] : $roles;

        if (! $user) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json(['error' => 'Unauthorized'], 401);
            }

            return redirect()->guest(route('admin.login', ['next' => $request->getRequestUri()]));
        }

        if (! $user->hasAnyRole($allowedRoles)) {
            if ($request->expectsJson() || $request->is('api/*')) {
                return response()->json(['error' => 'Forbidden. Insufficient permissions.'], 403);
            }

            abort(403, 'Forbidden. Insufficient permissions.');
        }

        return $next($request);
    }
}
