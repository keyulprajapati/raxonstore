<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Auth\AdminLoginData;
use Illuminate\Foundation\Http\FormRequest;

final class AdminLoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string', 'min:6'],
        ];
    }

    public function toDto(): AdminLoginData
    {
        return new AdminLoginData(
            email: strtolower(trim((string) $this->validated('email'))),
            password: (string) $this->validated('password'),
        );
    }
}
