<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Actions\Analytics\RecordRedirectClickAction;
use App\DTOs\Analytics\RedirectRequestData;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

final class RedirectController extends Controller
{
    public function redirect(
        Request $request,
        string $slug,
        RecordRedirectClickAction $action,
    ): RedirectResponse {
        $resolution = $action->execute(RedirectRequestData::fromRequest($request, $slug));

        if ($resolution->external) {
            return redirect()->away($resolution->url, 302);
        }

        return redirect($resolution->url);
    }
}
