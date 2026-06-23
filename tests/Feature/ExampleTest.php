<?php

namespace Tests\Feature;

use App\Models\Plan;
use App\Models\Team;
use App\Models\User;
use App\Notifications\TeamInvitationNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withoutVite();
    }

    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    public function test_registration_creates_free_workspace(): void
    {
        $this->createFreePlan();

        $response = $this->postJson('/api/auth/register', [
            'name' => 'Ada Lovelace',
            'email' => 'ada@example.com',
            'workspace_name' => 'Analytical Engine',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['token', 'user', 'current_team_id']);

        $this->assertDatabaseHas('teams', [
            'name' => 'Analytical Engine',
            'subscription_status' => 'free',
        ]);
        $this->assertDatabaseHas('team_user', ['role' => 'owner']);
    }

    public function test_non_owner_cannot_open_billing_portal(): void
    {
        $plan = $this->createFreePlan();
        $owner = User::factory()->create();
        $member = User::factory()->create();
        $team = Team::create([
            'owner_id' => $owner->id,
            'plan_id' => $plan->id,
            'name' => 'Acme',
            'slug' => 'acme',
            'subscription_status' => 'free',
        ]);
        $team->members()->attach($owner->id, ['role' => 'owner', 'joined_at' => now()]);
        $team->members()->attach($member->id, ['role' => 'member', 'joined_at' => now()]);

        $this->actingAs($member)
            ->postJson("/api/teams/{$team->id}/billing/portal", ['return_url' => 'https://example.com/billing'])
            ->assertForbidden();
    }

    public function test_usage_limit_is_enforced(): void
    {
        $plan = $this->createFreePlan(['limits' => ['api_calls' => 10, 'storage_mb' => 10, 'seats' => 2]]);
        $user = User::factory()->create();
        $team = Team::create([
            'owner_id' => $user->id,
            'plan_id' => $plan->id,
            'name' => 'Limit Test',
            'slug' => 'limit-test',
            'subscription_status' => 'free',
        ]);
        $team->members()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);

        $this->actingAs($user)
            ->postJson("/api/teams/{$team->id}/usage", ['metric' => 'api_calls', 'quantity' => 11])
            ->assertStatus(422);
    }

    public function test_team_invite_sends_email_notification(): void
    {
        Notification::fake();

        $plan = $this->createFreePlan();
        $owner = User::factory()->create();
        $team = Team::create([
            'owner_id' => $owner->id,
            'plan_id' => $plan->id,
            'name' => 'Mail Team',
            'slug' => 'mail-team',
            'subscription_status' => 'free',
        ]);
        $team->members()->attach($owner->id, ['role' => 'owner', 'joined_at' => now()]);

        $this->actingAs($owner)
            ->postJson("/api/teams/{$team->id}/invitations", [
                'email' => 'new.member@example.com',
                'role' => 'member',
            ])
            ->assertCreated();

        $this->assertDatabaseHas('team_invitations', [
            'team_id' => $team->id,
            'email' => 'new.member@example.com',
            'role' => 'member',
        ]);

        Notification::assertSentOnDemand(TeamInvitationNotification::class, function ($notification, array $channels, $notifiable) {
            return in_array('mail', $channels, true)
                && $notifiable->routes['mail'] === 'new.member@example.com';
        });
    }

    private function createFreePlan(array $overrides = []): Plan
    {
        return Plan::create(array_merge([
            'slug' => 'free',
            'name' => 'Free',
            'monthly_price_cents' => 0,
            'limits' => ['api_calls' => 1000, 'storage_mb' => 250, 'seats' => 2],
            'features' => ['Basic usage analytics'],
            'is_public' => true,
            'sort_order' => 10,
        ], $overrides));
    }
}
