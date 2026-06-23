<?php

namespace App\Notifications;

use App\Models\TeamInvitation;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class TeamInvitationNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly TeamInvitation $invitation) {}

    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $team = $this->invitation->team;
        $inviter = $this->invitation->inviter;
        $acceptUrl = rtrim(config('app.frontend_url', config('app.url')), '/').'/accept-invite/'.$this->invitation->token;

        return (new MailMessage)
            ->subject("You're invited to {$team->name}")
            ->greeting('You have been invited')
            ->line("{$inviter->name} invited you to join {$team->name} as {$this->invitation->role}.")
            ->action('Accept invitation', $acceptUrl)
            ->line('This invitation expires in 7 days.');
    }

    public function toArray(object $notifiable): array
    {
        return [
            'team_id' => $this->invitation->team_id,
            'email' => $this->invitation->email,
            'role' => $this->invitation->role,
        ];
    }
}
