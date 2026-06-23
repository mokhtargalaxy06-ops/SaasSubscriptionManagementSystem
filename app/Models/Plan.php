<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plan extends Model
{
    use HasFactory;

    protected $fillable = [
        'slug',
        'name',
        'monthly_price_cents',
        'stripe_price_id',
        'stripe_metered_price_id',
        'limits',
        'features',
        'is_public',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'limits' => 'array',
            'features' => 'array',
            'is_public' => 'boolean',
        ];
    }

    public function teams(): HasMany
    {
        return $this->hasMany(Team::class);
    }

    public function limit(string $metric): ?int
    {
        $value = $this->limits[$metric] ?? null;

        return is_numeric($value) ? (int) $value : null;
    }
}
