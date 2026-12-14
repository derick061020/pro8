<?php

namespace Modules\MultiUser\Services;

use App\Models\System\Client;
use Hyn\Tenancy\Contracts\CurrentHostname;
use Hyn\Tenancy\Environment;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Modules\MultiUser\Models\System\MultiUser;

class SyncLinkedUserPassword
{
    /**
     * Copia la contraseña del usuario de la empresa actual a sus empresas vinculadas.
     * La empresa actual tiene que ser la principal: el usuario espejo no se propaga.
     */
    public function fromCurrentTenant(int $originUserId, string $passwordHash): void
    {
        $hostname = app(CurrentHostname::class);
        if (!$hostname || $passwordHash === '') {
            return;
        }

        $client = Client::where('hostname_id', $hostname->id)->first();
        if (!$client) {
            return;
        }

        $this->copy($client->id, $originUserId, $passwordHash);
    }

    public function copy(int $originClientId, int $originUserId, string $passwordHash): void
    {
        if ($passwordHash === '') {
            return;
        }

        $links = MultiUser::query()
            ->where('origin_client_id', $originClientId)
            ->where('origin_user_id', $originUserId)
            ->with(['destination_client.hostname.website'])
            ->get();

        if ($links->isEmpty()) {
            return;
        }

        $environment = app(Environment::class);
        $original = $environment->tenant();

        try {
            foreach ($links as $link) {
                $website = optional(optional($link->destination_client)->hostname)->website;
                if (!$website || !$link->destination_user_id) {
                    continue;
                }

                try {
                    $environment->tenant($website);
                    DB::connection('tenant')->table('users')
                        ->where('id', $link->destination_user_id)
                        ->update([
                            'password' => $passwordHash,
                            'last_password_update' => now(),
                        ]);
                } catch (\Throwable $e) {
                    Log::warning('No se pudo copiar la contraseña a la empresa vinculada.', [
                        'origin_client_id' => $originClientId,
                        'origin_user_id' => $originUserId,
                        'destination_client_id' => $link->destination_client_id,
                        'message' => $e->getMessage(),
                    ]);
                }
            }
        } finally {
            if ($original) {
                $environment->tenant($original);
            }
        }
    }
}
