<?php

namespace App\Jobs;

use App\Models\Plan;
use App\Models\Team;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class HandleStripeWebhookEvent implements ShouldQueue
{
    use Queueable;

    public function __construct(public string $type, public array $payload) {}

    public function handle(): void
    {
        match ($this->type) {
            'invoice.paid' => $this->markInvoicePaid(),
            'invoice.payment_failed' => $this->markPastDue(),
            'customer.subscription.updated',
            'customer.subscription.created',
            'customer.subscription.deleted' => $this->syncSubscription(),
            default => Log::info('Stripe webhook received', ['type' => $this->type]),
        };
    }

    private function teamFromCustomer(?string $customerId): ?Team
    {
        return $customerId ? Team::where('stripe_id', $customerId)->first() : null;
    }

    private function markInvoicePaid(): void
    {
        $team = $this->teamFromCustomer($this->payload['data']['object']['customer'] ?? null);
        $team?->forceFill(['subscription_status' => 'active'])->save();
    }

    private function markPastDue(): void
    {
        $team = $this->teamFromCustomer($this->payload['data']['object']['customer'] ?? null);
        $team?->forceFill(['subscription_status' => 'past_due'])->save();
    }

    private function syncSubscription(): void
    {
        $subscription = $this->payload['data']['object'] ?? [];
        $team = $this->teamFromCustomer($subscription['customer'] ?? null);

        if (! $team) {
            return;
        }

        $priceId = $subscription['items']['data'][0]['price']['id'] ?? null;
        $plan = $priceId ? Plan::where('stripe_price_id', $priceId)->first() : null;

        $team->forceFill([
            'plan_id' => $plan?->id ?? $team->plan_id,
            'subscription_status' => $subscription['status'] ?? $team->subscription_status,
        ])->save();
    }
}
