<?php

namespace Database\Seeders;

use App\Models\Plan;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        collect([
            [
                'slug' => 'free',
                'name' => 'Free',
                'monthly_price_cents' => 0,
                'stripe_price_id' => null,
                'stripe_metered_price_id' => null,
                'limits' => ['api_calls' => 1000, 'storage_mb' => 250, 'seats' => 2],
                'features' => ['Community support', 'Basic usage analytics'],
                'sort_order' => 10,
            ],
            [
                'slug' => 'starter',
                'name' => 'Starter',
                'monthly_price_cents' => 1900,
                'stripe_price_id' => env('STRIPE_STARTER_PRICE_ID'),
                'stripe_metered_price_id' => env('STRIPE_STARTER_METERED_PRICE_ID'),
                'limits' => ['api_calls' => 25000, 'storage_mb' => 5120, 'seats' => 5],
                'features' => ['Email support', 'Team invites', 'Usage alerts'],
                'sort_order' => 20,
            ],
            [
                'slug' => 'pro',
                'name' => 'Pro',
                'monthly_price_cents' => 4900,
                'stripe_price_id' => env('STRIPE_PRO_PRICE_ID'),
                'stripe_metered_price_id' => env('STRIPE_PRO_METERED_PRICE_ID'),
                'limits' => ['api_calls' => 250000, 'storage_mb' => 51200, 'seats' => 25],
                'features' => ['Priority support', 'Metered overages', 'Advanced invoices'],
                'sort_order' => 30,
            ],
            [
                'slug' => 'enterprise',
                'name' => 'Enterprise',
                'monthly_price_cents' => 19900,
                'stripe_price_id' => env('STRIPE_ENTERPRISE_PRICE_ID'),
                'stripe_metered_price_id' => env('STRIPE_ENTERPRISE_METERED_PRICE_ID'),
                'limits' => ['api_calls' => 1000000, 'storage_mb' => 512000, 'seats' => 250],
                'features' => ['SAML ready architecture', 'Dedicated support', 'Custom limits'],
                'sort_order' => 40,
            ],
        ])->each(fn (array $plan) => Plan::updateOrCreate(['slug' => $plan['slug']], $plan));
    }
}
