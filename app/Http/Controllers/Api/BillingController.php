<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Team;
use App\Services\BillingService;
use Illuminate\Http\Request;
use Stripe\Exception\ApiErrorException;

class BillingController extends Controller
{
    public function plans()
    {
        return response()->json([
            'plans' => Plan::where('is_public', true)->orderBy('sort_order')->get(),
        ]);
    }

    public function checkout(Request $request, Team $team, BillingService $billing)
    {
        $this->authorizeOwner($request, $team);

        $validated = $request->validate([
            'plan_id' => ['required', 'exists:plans,id'],
            'success_url' => ['required', 'url'],
            'cancel_url' => ['required', 'url'],
        ]);

        return response()->json($billing->createCheckout(
            $team,
            Plan::findOrFail($validated['plan_id']),
            $validated['success_url'],
            $validated['cancel_url'],
        ));
    }

    public function changePlan(Request $request, Team $team, BillingService $billing)
    {
        $this->authorizeOwner($request, $team);

        $validated = $request->validate(['plan_id' => ['required', 'exists:plans,id']]);

        return response()->json([
            'team' => $billing->changePlan($team, Plan::findOrFail($validated['plan_id']))->load('plan'),
        ]);
    }

    public function portal(Request $request, Team $team, BillingService $billing)
    {
        $this->authorizeOwner($request, $team);

        $validated = $request->validate(['return_url' => ['required', 'url']]);

        try {
            return response()->json(['url' => $billing->portalUrl($team, $validated['return_url'])]);
        } catch (ApiErrorException $exception) {
            report($exception);

            return response()->json([
                'message' => 'Stripe could not create a billing portal session. Check Stripe keys and Customer Portal settings.',
            ], 422);
        }
    }

    public function invoices(Request $request, Team $team)
    {
        $this->authorizeOwner($request, $team);

        return response()->json([
            'invoices' => $team->stripe_id ? $team->invoices()->map(fn ($invoice) => [
                'id' => $invoice->id,
                'date' => $invoice->date()->toFormattedDateString(),
                'total' => $invoice->total(),
                'status' => $invoice->asStripeInvoice()->status,
                'hosted_invoice_url' => $invoice->asStripeInvoice()->hosted_invoice_url,
            ])->values() : [],
        ]);
    }

    private function authorizeOwner(Request $request, Team $team): void
    {
        abort_unless($team->owner_id === $request->user()->id, 403);
    }
}
