<?php

declare(strict_types=1);

namespace App\Actions\Auth;

use App\DTOs\Auth\AdminLoginData;
use App\Enums\UserRole;
use App\Events\AdminSignedIn;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

final class LoginAdminAction
{
    public function execute(AdminLoginData $data, Request $request): User
    {
        $credentials = [
            'email' => $data->email,
            'password' => $data->password,
        ];

        if (! Auth::attempt($credentials, true)) {
            throw ValidationException::withMessages([
                'email' => 'Invalid email or password',
            ]);
        }

        /** @var User|null $user */
        $user = $request->user();

        if ($user === null || ! $user->hasAnyRole([UserRole::OWNER, UserRole::ADMIN, UserRole::STAFF])) {
            Auth::logout();

            throw ValidationException::withMessages([
                'email' => 'Forbidden. Insufficient permissions.',
            ]);
        }

        $request->session()->regenerate();

        AdminSignedIn::dispatch($user);

        return $user;
    }
}
