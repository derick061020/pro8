<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

/**
 * Deja preparados los medios de cobro habituales en Peru.
 *
 * Se crean DESACTIVADOS: no aparecen en ningun formulario hasta que el usuario
 * los active desde Configuracion > Metodos de pago. La idea es que no tenga que
 * inventarlos uno por uno y que, cuando active "Plin" o "Tunki", ya venga con su
 * canal de liquidacion puesto y por tanto cuadre bien desde el primer cobro.
 *
 * Si el tenant ya tiene un metodo con esa descripcion, no se duplica.
 */
class TenantSeedCommonPeruPaymentMethods extends Migration
{
    /** descripcion => canal de liquidacion */
    private const METHODS = [
        'Yape' => 'wallet',
        'Plin' => 'wallet',
        'Tunki' => 'wallet',
        // Antes Agora: la billetera cambio de nombre.
        'Sip' => 'wallet',
        'Bim' => 'wallet',
        'Ligo' => 'wallet',
        'Mercado Pago' => 'wallet',
        'Depósito en cuenta' => 'bank',
        'Cheque' => 'bank',
    ];

    public function up()
    {
        // Solo instalaciones nuevas: a un tenant que ya emite comprobantes no
        // se le agregan metodos que no pidio.
        foreach (['documents', 'sale_notes'] as $table) {
            if (\Illuminate\Support\Facades\Schema::connection('tenant')->hasTable($table)
                && DB::connection('tenant')->table($table)->exists()) {
                return;
            }
        }

        $connection = DB::connection('tenant');

        $existing = $connection->table('payment_method_types')
            ->pluck('description')
            ->map(fn ($description) => mb_strtolower(trim($description)))
            ->all();

        $used_ids = $connection->table('payment_method_types')->pluck('id')->all();
        $next = 13;

        foreach (self::METHODS as $description => $channel) {
            if (in_array(mb_strtolower($description), $existing, true)) {
                continue;
            }

            while (in_array(str_pad($next, 2, '0', STR_PAD_LEFT), $used_ids, true)) {
                $next++;
            }

            $id = str_pad($next, 2, '0', STR_PAD_LEFT);

            if (strlen($id) > 2) {
                break; // el codigo es char(2)
            }

            $connection->table('payment_method_types')->insert([
                'id' => $id,
                'description' => $description,
                'has_card' => $channel === 'card',
                'number_days' => 0,
                'is_credit' => 0,
                'is_cash' => 0,
                'settlement_channel' => $channel,
                'is_payment_medium' => 1,
                'is_active' => 0, // el usuario decide cuales usa
            ]);

            $used_ids[] = $id;
            $next++;
        }
    }

    public function down()
    {
        DB::connection('tenant')->table('payment_method_types')
            ->whereIn('description', array_keys(self::METHODS))
            ->where('is_active', 0)
            ->delete();
    }
}
