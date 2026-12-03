<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Catalog\BulkProductStatusData;
use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class BulkProductStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('bulkUpdate', Product::class) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['required', 'integer', 'exists:products,id'],
            'status' => ['required', Rule::in(ProductStatus::values())],
        ];
    }

    public function toDto(): BulkProductStatusData
    {
        return new BulkProductStatusData(
            ids: array_values(array_map('intval', $this->validated('ids'))),
            status: ProductStatus::from((string) $this->validated('status')),
        );
    }
}
