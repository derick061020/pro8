<?php

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Series;
use App\Services\SeriesCodeGenerator;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

/**
 * Las empresas NRUS pueden emitir notas de crédito y débito electrónicas vinculadas a sus
 * boletas (RS 340-2017/SUNAT). Los tenants NRUS se crearon solo con boleta y nota de venta:
 * se les agrega la serie de nota de crédito y de débito de boleta (BC01 / BD01) por sucursal.
 * No duplica si la sucursal ya tiene una serie de boleta para ese tipo de nota.
 */
class TenantAddReceiptNoteSeriesForNrus extends Migration
{
    private const NOTE_DOCUMENT_TYPE_IDS = ['07', '08'];

    public function up()
    {
        if (!Schema::hasTable('series') || !Schema::hasTable('establishments') || !Schema::hasTable('configurations')) {
            return;
        }

        if (!(bool) optional(Configuration::query()->first())->isNrus()) {
            return;
        }

        foreach (Establishment::query()->pluck('id') as $establishment_id) {
            foreach (SeriesCodeGenerator::defaultTenantSeries((int) $establishment_id, true) as $row) {
                if (!in_array($row['document_type_id'], self::NOTE_DOCUMENT_TYPE_IDS, true)) {
                    continue;
                }

                $exists = Series::query()
                    ->where('establishment_id', $row['establishment_id'])
                    ->where('document_type_id', $row['document_type_id'])
                    ->where('number', 'like', 'B%')
                    ->exists();

                if ($exists) {
                    continue;
                }

                // El código es único entre sucursales: si BC01 ya está tomado, usa el siguiente libre.
                $number = Series::query()->where('number', $row['number'])->exists()
                    ? app(SeriesCodeGenerator::class)->nextCode(substr($row['number'], 0, 2))
                    : $row['number'];

                Series::query()->create([
                    'establishment_id' => $row['establishment_id'],
                    'document_type_id' => $row['document_type_id'],
                    'number'           => $number,
                ]);
            }
        }
    }

    public function down()
    {
        // No elimina series: podrían haberse usado para emitir notas.
    }
}
