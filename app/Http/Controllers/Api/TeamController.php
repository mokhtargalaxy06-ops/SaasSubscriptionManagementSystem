<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Team;
use App\Models\TeamInvitation;
use App\Notifications\TeamInvitationNotification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

class TeamController extends Controller
{
    public function index(Request $request)
    {
        return response()->json([
            'teams' => $request->user()->teams()->with('plan')->get(),
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate(['name' => ['required', 'string', 'max:120']]);
        $freePlan = Plan::where('slug', 'free')->first();

        $team = DB::transaction(function () use ($request, $validated, $freePlan) {
            $team = Team::create([
                'owner_id' => $request->user()->id,
                'plan_id' => $freePlan?->id,
                'name' => $validated['name'],
                'slug' => Str::slug($validated['name']).'-'.Str::lower(Str::random(6)),
                'subscription_status' => 'free',
            ]);

            $team->members()->attach($request->user()->id, ['role' => 'owner', 'joined_at' => now()]);

            return $team;
        });

        return response()->json(['team' => $team->load('plan', 'members')], 201);
    }

    public function show(Request $request, Team $team)
    {
        $this->authorizeAccess($request, $team);

        return response()->json([
            'team' => $team->load('plan', 'members', 'invitations'),
        ]);
    }

    public function invite(Request $request, Team $team)
    {
        $this->authorizeAdmin($request, $team);

        $validated = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'role' => ['required', 'in:admin,member'],
        ]);

        $seatLimit = $team->plan?->limit('seats');
        if ($seatLimit && $team->seatCount() >= $seatLimit) {
            return response()->json(['message' => 'Seat limit reached for this plan.'], 422);
        }

        $invitation = TeamInvitation::updateOrCreate(
            ['team_id' => $team->id, 'email' => Str::lower($validated['email'])],
            [
                'invited_by' => $request->user()->id,
                'role' => $validated['role'],
                'token' => Str::random(48),
                'accepted_at' => null,
                'expires_at' => now()->addDays(7),
            ]
        );

        Notification::route('mail', $invitation->email)
            ->notify(new TeamInvitationNotification($invitation->load('team', 'inviter')));

        return response()->json(['invitation' => $invitation], 201);
    }

    public function acceptInvitation(Request $request, string $token)
    {
        $invitation = TeamInvitation::where('token', $token)
            ->whereNull('accepted_at')
            ->where('expires_at', '>', now())
            ->firstOrFail();

        if (Str::lower($request->user()->email) !== Str::lower($invitation->email)) {
            return response()->json(['message' => 'This invitation is for another email address.'], 403);
        }

        $team = $invitation->team;
        $seatLimit = $team->plan?->limit('seats');
        if ($seatLimit && $team->seatCount() >= $seatLimit) {
            return response()->json(['message' => 'Seat limit reached for this plan.'], 422);
        }

        $team->members()->syncWithoutDetaching([
            $request->user()->id => ['role' => $invitation->role, 'joined_at' => now()],
        ]);
        $invitation->forceFill(['accepted_at' => now()])->save();

        return response()->json(['team' => $team->load('plan')]);
    }

    private function authorizeAccess(Request $request, Team $team): void
    {
        abort_unless($request->user()->teams()->where('teams.id', $team->id)->exists(), 403);
    }

    private function authorizeAdmin(Request $request, Team $team): void
    {
        $this->authorizeAccess($request, $team);
        abort_unless($request->user()->canAdministerTeam($team), 403);
    }
}
