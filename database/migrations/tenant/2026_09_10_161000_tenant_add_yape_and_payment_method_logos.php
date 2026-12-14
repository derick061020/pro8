<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Yape y los logotipos del catalogo por defecto.
 *
 * Yape se habia quedado fuera del seed de billeteras, y es la que mas se usa en
 * Peru: una instalacion nueva no tenia forma de registrar un cobro por Yape sin
 * crear el metodo a mano.
 *
 * Los logotipos solo se ponen donde hay archivo: las marcas sin su SVG oficial
 * (Plin, Tunki, Bim...) se quedan con el monograma y el usuario sube el suyo.
 *
 * Dos alcances distintos a proposito:
 *
 *   - El logotipo se pone en TODOS los tenants. Es presentacion: no crea ni
 *     borra metodos, no cambia destinos y no mueve un solo sol.
 *   - Yape y la restriccion de destino de las billeteras, SOLO en instalaciones
 *     nuevas: eso si cambia lo que el usuario puede elegir al cobrar, y a un
 *     cliente que ya factura no se le toca el catalogo.
 */
class TenantAddYapeAndPaymentMethodLogos extends Migration
{
    /** Se cuadran contra la app de la billetera, nunca contra un banco. */
    private const WALLETS = ['Yape', 'Plin', 'Tunki', 'Agora', 'Bim', 'Ligo', 'Mercado Pago'];

    /** descripcion => logotipo en public/ */
    private const LOGOS = [
        'Efectivo' => 'logo/payment-methods/efectivo.svg',
        'Tarjeta de crédito' => 'logo/payment-methods/tarjeta-credito.svg',
        'Tarjeta de débito' => 'logo/payment-methods/tarjeta-debito.svg',
        'Transferencia' => 'logo/payment-methods/transferencia.svg',
        'Depósito en cuenta' => 'logo/payment-methods/deposito.svg',
        'Cheque' => 'logo/payment-methods/cheque.svg',
        'Mercado Pago' => 'logo/mercado-pago-icon.svg',
    ];

    /**
     * Marcas que se reconocen por el nombre aunque el usuario lo haya escrito a
     * su manera ("Yape metodo de pagos", "Pago con Yape").
     *
     * descripcion contiene => logotipo
     */
    private const LOGOS_BY_BRAND = [
        'yape' => 'logo/yape-icon.svg',
        'izipay' => 'logo/izipay-icon.svg',
    ];

    public function up()
    {
        $connection = DB::connection('tenant');

        // Para todos: solo pone la marca donde el nombre coincide.
        foreach (self::LOGOS as $description => $logo) {
            $connection->table('payment_method_types')
                ->whereRaw('LOWER(description) = ?', [mb_strtolower($description)])
                ->whereNull('logo')
                ->update(['logo' => $logo]);
        }

        foreach (self::LOGOS_BY_BRAND as $brand => $logo) {
            $connection->table('payment_method_types')
                ->whereRaw('LOWER(description) LIKE ?', ['%'.$brand.'%'])
                ->whereNull('logo')
                ->update(['logo' => $logo]);
        }

        if (!$this->isNewInstall()) {
            return;
        }

        $this->seedYape($connection);

        // Una billetera se cuadra contra su propia app: el dinero de un Yape no
        // puede acabar apuntando a una cuenta de banco.
        $connection->table('payment_method_types')
            ->whereIn('description', self::WALLETS)
            ->whereNull('allowed_destination_type')
            ->update(['allowed_destination_type' => 'wallet']);
    }

    /**
     * Se inserta desactivada, como el resto de billeteras: el usuario decide
     * cuales usa.
     *
     * @return void
     */
    private function seedYape($connection)
    {
        $exists = $connection->table('payment_method_types')
            ->whereRaw('LOWER(description) LIKE ?', ['%yape%'])
            ->exists();

        if ($exists) {
            return;
        }

        $used = $connection->table('payment_method_types')->pluck('id')->all();

        for ($n = 11; $n <= 99; $n++) {
            $id = str_pad($n, 2, '0', STR_PAD_LEFT);

            if (in_array($id, $used, true)) {
                continue;
            }

            $connection->table('payment_method_types')->insert([
                'id' => $id,
                'description' => 'Yape',
                'has_card' => 0,
                'number_days' => 0,
                'is_credit' => 0,
                'is_cash' => 0,
                'is_payment_medium' => 1,
                'is_active' => 0,
                'allowed_destination_type' => 'wallet',
                'logo' => self::LOGOS_BY_BRAND['yape'],
            ]);

            return;
        }
    }

    /**
     * @return bool
     */
    private function isNewInstall()
    {
        foreach (['documents', 'sale_notes'] as $table) {
            if (Schema::connection('tenant')->hasTable($table)
                && DB::connection('tenant')->table($table)->exists()) {
                return false;
            }
        }

        return true;
    }

    public function down()
    {
        DB::connection('tenant')->table('payment_method_types')->update(['logo' => null]);

        DB::connection('tenant')->table('payment_method_types')
            ->where('description', 'Yape')
            ->where('is_active', 0)
            ->delete();
    }
}
