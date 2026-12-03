<?php

declare(strict_types=1);

namespace App\Http\Requests\Concerns;

use Closure;

trait HasRadiantValidationRules
{
    /**
     * @return list<mixed>
     */
    protected function optionalHttpUrlRules(): array
    {
        return [
            'nullable',
            'string',
            'max:2000',
            function (string $attribute, mixed $value, Closure $fail): void {
                if ($value !== null && $value !== '' && preg_match('/^https?:\/\/.+/i', (string) $value) !== 1) {
                    $fail('Must be a valid http:// or https:// URL');
                }
            },
        ];
    }

    /**
     * @return list<mixed>
     */
    protected function mediaOrUrlRules(bool $required = false): array
    {
        return [
            $required ? 'required' : 'nullable',
            'string',
            'max:2000',
            function (string $attribute, mixed $value, Closure $fail): void {
                if ($value === null || $value === '') {
                    return;
                }
                $val = (string) $value;
                if (! str_starts_with($val, '/') && preg_match('/^https?:\/\/.+/i', $val) !== 1) {
                    $fail('Must be a local asset path (/...) or a valid URL');
                }
            },
        ];
    }

    /**
     * @return list<mixed>
     */
    protected function navLinkHrefRules(): array
    {
        return [
            'required',
            'string',
            'max:300',
            function (string $attribute, mixed $value, Closure $fail): void {
                $val = (string) $value;
                if (
                    ! str_starts_with($val, '/') &&
                    preg_match('/^https?:\/\/.+/i', $val) !== 1 &&
                    preg_match('/^mailto:/i', $val) !== 1
                ) {
                    $fail('Link must start with /, http(s)://, or mailto:');
                }
            },
        ];
    }
}
