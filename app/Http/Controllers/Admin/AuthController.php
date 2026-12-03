<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Auth\LoginAdminAction;
use App\Actions\Auth\LogoutAdminAction;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\AdminLoginRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class AuthController extends Controller
{
    public function create(Request $request): Response|RedirectResponse
    {
        if ($request->user()?->hasAnyRole([UserRole::OWNER, UserRole::ADMIN, UserRole::STAFF])) {
            return redirect('/admin/dashboard');
        }

        return Inertia::render('Admin/Login');
    }

    public function store(AdminLoginRequest $request, LoginAdminAction $action): RedirectResponse
    {
        $action->execute($request->toDto(), $request);

        return redirect()->intended('/admin/dashboard');
    }

    public function destroy(Request $request, LogoutAdminAction $action): RedirectResponse
    {
        $action->execute($request);

        return redirect('/admin/login', 303);
    }
}
