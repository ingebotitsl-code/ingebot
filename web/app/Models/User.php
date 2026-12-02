<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Storage;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',          // correo institucional
        'password',
        'nombre_chat',
        'foto',
        'tema',
        'modo_preferido',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $attributes = [
        'tema'           => 'light',
        'modo_preferido' => 'bardok',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password'          => 'hashed',
        ];
    }

    public function conversaciones(): HasMany
    {
        return $this->hasMany(Conversacion::class);
    }

    /** Cómo quiere el estudiante que lo llame el chatbot. */
    public function getComoTeLlamoAttribute(): string
    {
        return $this->nombre_chat ?: strtok($this->name, ' ');
    }

    /** Foto del estudiante o silueta por defecto. */
    public function getAvatarUrlAttribute(): string
    {
        return $this->foto
            ? Storage::disk('public')->url($this->foto)
            : asset('img/avatar-por-defecto.svg');
    }
}
