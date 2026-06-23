<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Plan;
use App\Models\Team;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::defaults()],
            'workspace_name' => ['nullable', 'string', 'max:120'],
            'device_name' => ['nullable', 'string', 'max:80'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);
        $freePlan = Plan::where('slug', 'free')->first();
        $teamName = $validated['workspace_name'] ?? "{$user->name}'s Workspace";

        $team = Team::create([
            'owner_id' => $user->id,
            'plan_id' => $freePlan?->id,
            'name' => $teamName,
            'slug' => Str::slug($teamName).'-'.Str::lower(Str::random(6)),
            'subscription_status' => 'free',
        ]);

        $team->members()->attach($user->id, ['role' => 'owner', 'joined_at' => now()]);

        event(new Registered($user));

        return response()->json([
            'token' => $user->createToken($validated['device_name'] ?? 'web')->plainTextToken,
            'user' => $user,
            'current_team_id' => $team->id,
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'device_name' => ['nullable', 'string', 'max:80'],
        ]);

        if (! Auth::attempt($request->only('email', 'password'))) {
            return response()->json(['message' => 'Invalid credentials.'], 422);
        }

        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'token' => $user->createToken($validated['device_name'] ?? 'web')->plainTextToken,
            'user' => $user->load('teams.plan'),
            'current_team_id' => $user->teams()->value('teams.id'),
        ]);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load('teams.plan'),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()?->delete();

        return response()->noContent();
    }
}
