<?php

namespace Modules\Hotel\Services\GuestBot;

use Hyn\Tenancy\Traits\UsesTenantConnection;
use Illuminate\Database\Eloquent\Model;

/** Un chat de WhatsApp atendido por el asistente del hotel. */
class GuestBotChat extends Model
{
    use UsesTenantConnection;

    protected $table = 'hotel_bot_chats';

    protected $guarded = ['id'];
}
