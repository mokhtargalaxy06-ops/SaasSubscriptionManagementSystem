<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\EmailVerificationController;
use App\Http\Controllers\Api\PasswordResetController;
use App\Http\Controllers\Api\StripeWebhookController;
use App\Http\Controllers\Api\TeamController;
use App\Http\Controllers\Api\UsageController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');
Route::post('/auth/forgot-password', [PasswordResetController::class, 'sendLink'])->middleware('throttle:5,1');
Route::post('/auth/reset-password', [PasswordResetController::class, 'reset'])->middleware('throttle:5,1');
Route::get('/email/verify/{id}/{hash}', [EmailVerificationController::class, 'verify'])->middleware(['signed', 'throttle:6,1'])->name('verification.verify');

Route::post('/stripe/webhook', [StripeWebhookController::class, 'handleWebhook']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/email/verification-notification', [EmailVerificationController::class, 'resend'])->middleware('throttle:6,1');

    Route::get('/plans', [BillingController::class, 'plans']);

    Route::get('/teams', [TeamController::class, 'index']);
    Route::post('/teams', [TeamController::class, 'store']);
    Route::get('/teams/{team}', [TeamController::class, 'show']);
    Route::post('/teams/{team}/invitations', [TeamController::class, 'invite']);
    Route::post('/team-invitations/{token}/accept', [TeamController::class, 'acceptInvitation']);

    Route::post('/teams/{team}/billing/checkout', [BillingController::class, 'checkout']);
    Route::post('/teams/{team}/billing/change-plan', [BillingController::class, 'changePlan']);
    Route::post('/teams/{team}/billing/portal', [BillingController::class, 'portal']);
    Route::get('/teams/{team}/billing/invoices', [BillingController::class, 'invoices']);

    Route::get('/teams/{team}/usage', [UsageController::class, 'index']);
    Route::post('/teams/{team}/usage', [UsageController::class, 'store']);
});
