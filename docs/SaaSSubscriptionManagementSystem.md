# SaaS Subscription Management System

## 1. Project Setup

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
npm run dev
php artisan serve
php artisan queue:work
```

Required billing variables:

```dotenv
STRIPE_KEY=pk_test_...
STRIPE_SECRET=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=https://your-domain.com
STRIPE_STARTER_PRICE_ID=price_...
STRIPE_STARTER_METERED_PRICE_ID=price_...
STRIPE_PRO_PRICE_ID=price_...
STRIPE_PRO_METERED_PRICE_ID=price_...
STRIPE_ENTERPRISE_PRICE_ID=price_...
STRIPE_ENTERPRISE_METERED_PRICE_ID=price_...
```

## 2. Database Schema

Core tables:

- `users`: API-authenticated users with email verification and password resets.
- `plans`: local Stripe plan catalog and monthly limits.
- `teams`: billable workspaces using Cashier customer columns.
- `team_user`: role-based workspace membership.
- `team_invitations`: expiring workspace invites.
- `subscriptions` and `subscription_items`: Cashier-managed Stripe subscriptions.
- `usage_logs`: tenant-scoped usage events with Stripe reporting timestamps.

## 3. Backend Implementation

Important files:

- `app/Models/Team.php`: team-level Cashier `Billable` model.
- `app/Models/User.php`: Sanctum tokens, email verification, team relationships.
- `app/Services/BillingService.php`: checkout, portal, plan changes, usage reporting.
- `app/Http/Controllers/Api/*`: auth, teams, billing, usage, webhooks.
- `routes/api.php`: protected Sanctum API and Stripe webhook endpoint.

## 4. Frontend Implementation

The React app is mounted from `resources/js/app.tsx` and uses:

- `resources/js/context/AuthContext.tsx` for token auth and workspace context.
- `resources/js/pages/PricingPage.tsx` for Stripe Checkout and free-plan changes.
- `resources/js/pages/BillingPage.tsx` for invoices and Billing Portal.
- `resources/js/pages/UsagePage.tsx` for progress bars and usage recording.
- `resources/js/pages/TeamsPage.tsx` for workspace creation and invites.

## 5. Stripe Configuration

Create monthly recurring prices in Stripe for Starter, Pro, and Enterprise. For metered billing, create metered prices with Stripe Billing meters and place their price IDs in the `STRIPE_*_METERED_PRICE_ID` variables.

Webhook URL:

```text
https://your-domain.com/api/stripe/webhook
```

Listen for:

- `checkout.session.completed`
- `customer.subscription.created`
- `customer.subscription.updated`
- `customer.subscription.deleted`
- `invoice.paid`
- `invoice.payment_failed`

Enable the Stripe Customer Portal in the Stripe Dashboard and configure return URLs for production.

## 6. Key Code Files

Critical implementation files are committed directly in the app:

- Team billing model: `app/Models/Team.php`
- User auth model: `app/Models/User.php`
- Billing orchestration: `app/Services/BillingService.php`
- Stripe webhook handling: `app/Http/Controllers/Api/StripeWebhookController.php`
- Usage metering: `app/Http/Controllers/Api/UsageController.php`
- React billing UI: `resources/js/pages/BillingPage.tsx`
- React pricing UI: `resources/js/pages/PricingPage.tsx`

## 7. Testing & Edge Cases

Recommended coverage:

- Register creates a default free workspace.
- Owners can start checkout and open the portal; members cannot.
- Free downgrades cancel paid subscriptions immediately.
- Upgrade/downgrade uses `swapAndInvoice` for proration.
- Failed payments mark teams `past_due`.
- Invites enforce role, email match, expiration, and seat limits.
- Usage recording enforces monthly limits and reports metered prices only for valid paid subscriptions.

## 8. Deployment Notes

Use a production queue worker for webhooks, email, and metered usage retries. Run migrations before enabling webhooks. Set `APP_URL`, `FRONTEND_URL`, `SESSION_DOMAIN`, mail credentials, Stripe keys, and price IDs per environment. `FRONTEND_URL` is used in team invitation emails. Keep `STRIPE_SECRET` and webhook secrets out of logs and CI output. For scale, partition or archive `usage_logs`, add read replicas for analytics, and move high-volume usage reporting into queued batched jobs.
