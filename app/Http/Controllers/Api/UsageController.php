<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Team;
use App\Services\BillingService;
use Illuminate\Http\Request;

class UsageController extends Controller
{
    public function index(Request $request, Team $team, BillingService $billing)
    {
        $this->authorizeAccess($request, $team);

        return response()->json([
            'usage' => $billing->usageSummary($team),
            'recent' => $team->usageLogs()->latest('occurred_at')->limit(20)->get(),
        ]);
    }

    public function store(Request $request, Team $team, BillingService $billing)
    {
        $this->authorizeAccess($request, $team);

        $validated = $request->validate([
            'metric' => ['required', 'string', 'max:80'],
            'quantity' => ['required', 'integer', 'min:1', 'max:1000000'],
            'metadata' => ['nullable', 'array'],
        ]);

        $limit = $team->plan?->limit($validated['metric']);
        $current = $team->usageLogs()
            ->where('metric', $validated['metric'])
            ->whereBetween('occurred_at', [now()->startOfMonth(), now()->endOfMonth()])
            ->sum('quantity');

        if ($limit && ($current + $validated['quantity']) > $limit) {
            return response()->json(['message' => 'Usage limit exceeded for this plan.'], 422);
        }

        return response()->json([
            'usage' => $billing->recordUsage($team, $validated['metric'], $validated['quantity'], $request->user(), $validated['metadata'] ?? []),
        ], 201);
    }

    private function authorizeAccess(Request $request, Team $team): void
    {
        abort_unless($request->user()->teams()->where('teams.id', $team->id)->exists(), 403);
    }
}
