<?php

namespace App\Http\Controllers\Api;

use App\Jobs\HandleStripeWebhookEvent;
use Laravel\Cashier\Http\Controllers\WebhookController as CashierWebhookController;
use Symfony\Component\HttpFoundation\Response;

class StripeWebhookController extends CashierWebhookController
{
    public function handleInvoicePaid(array $payload): Response
    {
        HandleStripeWebhookEvent::dispatch('invoice.paid', $payload);

        return $this->successMethod();
    }

    public function handleInvoicePaymentFailed(array $payload): Response
    {
        HandleStripeWebhookEvent::dispatch('invoice.payment_failed', $payload);

        return $this->successMethod();
    }

    public function handleCustomerSubscriptionCreated(array $payload): Response
    {
        HandleStripeWebhookEvent::dispatch('customer.subscription.created', $payload);

        return parent::handleCustomerSubscriptionCreated($payload);
    }

    public function handleCustomerSubscriptionUpdated(array $payload): Response
    {
        HandleStripeWebhookEvent::dispatch('customer.subscription.updated', $payload);

        return parent::handleCustomerSubscriptionUpdated($payload);
    }

    public function handleCustomerSubscriptionDeleted(array $payload): Response
    {
        HandleStripeWebhookEvent::dispatch('customer.subscription.deleted', $payload);

        return parent::handleCustomerSubscriptionDeleted($payload);
    }
}
