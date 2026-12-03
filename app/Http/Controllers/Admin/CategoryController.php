<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Catalog\DeleteCategoryAction;
use App\Actions\Catalog\UpsertCategoryAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryRequest;
use App\Http\Resources\Catalog\CategoryResource;
use App\Models\Category;
use App\Services\Catalog\ProductQueryService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class CategoryController extends Controller
{
    public function __construct(
        private readonly ProductQueryService $productQuery,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Category::class);

        $categories = $this->productQuery->listAllCategoriesWithCount();

        return Inertia::render('Admin/Categories', [
            'categories' => CategoryResource::collection($categories)->resolve($request),
        ]);
    }

    public function store(CategoryRequest $request, UpsertCategoryAction $action): RedirectResponse
    {
        $action->execute(null, $request->toDto(), $request->user()?->id);

        return back()->with('success', 'Category saved');
    }

    public function update(
        CategoryRequest $request,
        Category $category,
        UpsertCategoryAction $action,
    ): RedirectResponse {
        $action->execute($category, $request->toDto(), $request->user()?->id);

        return back()->with('success', 'Category updated');
    }

    public function destroy(
        Request $request,
        Category $category,
        DeleteCategoryAction $action,
    ): RedirectResponse {
        Gate::authorize('delete', $category);

        $action->execute($category, $request->user()?->id);

        return back()->with('success', 'Category deleted');
    }
}
