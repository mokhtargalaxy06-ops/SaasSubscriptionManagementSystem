<?php

namespace App\Services;

use App\Models\Plan;
use App\Models\Team;
use App\Models\UsageLog;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Laravel\Cashier\Exceptions\IncompletePayment;

class BillingService
{
    public function createCheckout(Team $team, Plan $plan, string $successUrl, string $cancelUrl): array
    {
        if (! $plan->stripe_price_id) {
            $team->forceFill([
                'plan_id' => $plan->id,
                'subscription_status' => 'free',
            ])->save();

            return ['url' => $successUrl];
        }

        $builder = $team->newSubscription('default', $plan->stripe_price_id);

        if ($plan->stripe_metered_price_id) {
            $builder->meteredPrice($plan->stripe_metered_price_id);
        }

        $session = $builder->checkout([
            'success_url' => $successUrl,
            'cancel_url' => $cancelUrl,
            'client_reference_id' => (string) $team->id,
            'metadata' => [
                'team_id' => (string) $team->id,
                'plan_id' => (string) $plan->id,
            ],
        ]);

        return ['url' => $session->url, 'id' => $session->id];
    }

    /**
     * @throws IncompletePayment
     */
    public function changePlan(Team $team, Plan $plan): Team
    {
        if (! $plan->stripe_price_id) {
            optional($team->subscription('default'))->cancelNow();

            $team->forceFill([
                'plan_id' => $plan->id,
                'subscription_status' => 'free',
            ])->save();

            return $team->refresh();
        }

        $subscription = $team->subscription('default');

        if (! $subscription) {
            throw new \RuntimeException('Start a paid subscription through checkout first.');
        }

        $subscription->swapAndInvoice($plan->stripe_price_id);

        if ($plan->stripe_metered_price_id && ! $subscription->hasPrice($plan->stripe_metered_price_id)) {
            $subscription->addMeteredPrice($plan->stripe_metered_price_id);
        }

        $team->forceFill([
            'plan_id' => $plan->id,
            'subscription_status' => $subscription->stripe_status,
        ])->save();

        return $team->refresh();
    }

    public function portalUrl(Team $team, string $returnUrl): string
    {
        $team->loadMissing('owner');
        $team->syncOrCreateStripeCustomer();

        return $team->billingPortalUrl($returnUrl);
    }

    public function recordUsage(Team $team, string $metric, int $quantity, ?User $user = null, array $metadata = []): UsageLog
    {
        return DB::transaction(function () use ($team, $metric, $quantity, $user, $metadata) {
            $log = UsageLog::create([
                'team_id' => $team->id,
                'user_id' => $user?->id,
                'metric' => $metric,
                'quantity' => $quantity,
                'metadata' => $metadata,
                'occurred_at' => now(),
            ]);

            $this->reportUsageToStripe($team, $log);

            return $log;
        });
    }

    public function reportUsageToStripe(Team $team, UsageLog $usageLog): void
    {
        $plan = $team->plan;
        $subscription = $team->subscription('default');

        if (! $plan?->stripe_metered_price_id || ! $subscription || ! $subscription->valid()) {
            return;
        }

        $subscription->reportUsageFor(
            $plan->stripe_metered_price_id,
            $usageLog->quantity,
            $usageLog->occurred_at
        );

        $usageLog->forceFill(['reported_to_stripe_at' => now()])->save();
    }

    public function usageSummary(Team $team, ?Carbon $from = null, ?Carbon $to = null): Collection
    {
        $from ??= now()->startOfMonth();
        $to ??= now()->endOfMonth();

        return $team->usageLogs()
            ->whereBetween('occurred_at', [$from, $to])
            ->selectRaw('metric, sum(quantity) as total')
            ->groupBy('metric')
            ->get()
            ->map(function (UsageLog $row) use ($team) {
                $limit = $team->plan?->limit($row->metric);

                return [
                    'metric' => $row->metric,
                    'total' => (int) $row->total,
                    'limit' => $limit,
                    'percent' => $limit ? min(100, round(((int) $row->total / $limit) * 100)) : null,
                ];
            });
    }
}
