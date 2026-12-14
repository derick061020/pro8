<?php

namespace App\Services\Crud;

use App\Models\Tenant\Configuration;
use App\Models\Tenant\Series;
use App\Services\SeriesCodeGenerator;
use Illuminate\Support\Facades\DB;
use Modules\Document\Models\SeriesConfiguration;

/**
 * Reglas de series del panel web (Tenant\SeriesController) para la API:
 * duplicidad por tipo + número, NRUS solo boleta, sus notas de crédito/débito y nota de venta, el
 * correlativo inicial solo mientras la serie no tenga comprobantes y no se
 * borra una serie en uso.
 */
class SeriesCrudService
{
    /**
     * Mensaje de error si la serie no se puede guardar; null si es válida.
     */
    public function validate(array $data, ?Series $series = null): ?string
    {
        if ($this->isNrus() && !SeriesCodeGenerator::nrusAllowsSeries($data['document_type_id'], $data['number'] ?? null)) {
            return SeriesCodeGenerator::NRUS_SERIES_ERROR;
        }

        // Una serie con comprobantes no cambia de número ni de tipo: sus comprobantes la referencian por número
        if ($series && $series->in_use) {
            if (strtoupper($data['number']) !== $series->number || $data['document_type_id'] !== $series->document_type_id) {
                return 'La serie ya tiene comprobantes emitidos: no se puede cambiar su número ni su tipo de documento.';
            }
        }

        $duplicated = Series::where('document_type_id', $data['document_type_id'])
            ->where('number', strtoupper($data['number']))
            ->when($series, fn ($q) => $q->where('id', '!=', $series->id))
            ->exists();

        return $duplicated ? 'La serie ya ha sido registrada' : null;
    }

    public function save(array $data, ?Series $series = null): Series
    {
        return DB::connection('tenant')->transaction(function () use ($data, $series) {
            $series = $series ?: new Series();

            $series->establishment_id = $data['establishment_id'];
            $series->document_type_id = $data['document_type_id'];
            $series->number = $data['number'];
            $series->contingency = (bool) ($data['contingency'] ?? false);
            $series->dedicated = (bool) ($data['dedicated'] ?? false);
            $series->series_device_group_id = $data['series_device_group_id'] ?? null;
            $series->save();

            // Último correlativo: solo configurable mientras la serie no tenga comprobantes
            if (!$series->in_use && array_key_exists('correlative', $data)) {
                $this->saveCorrelative($series, (int) $data['correlative']);
            }

            return $series;
        });
    }

    /**
     * Mensaje si la serie no se puede borrar; null si se puede.
     */
    public function cannotDelete(Series $series): ?string
    {
        return $series->in_use ? 'No se puede eliminar: la serie ya tiene comprobantes emitidos.' : null;
    }

    public function delete(Series $series): void
    {
        DB::connection('tenant')->transaction(function () use ($series) {
            SeriesConfiguration::where('series_id', $series->id)->delete();
            $series->delete();
        });
    }

    /**
     * Último correlativo emitido (SeriesConfiguration): la primera emisión sale
     * con este número + 1. 0 = sin configuración, la serie arranca en 1.
     */
    private function saveCorrelative(Series $series, int $correlative): void
    {
        $correlative = max(0, $correlative);
        $config = SeriesConfiguration::firstOrNew(['series_id' => $series->id]);

        if ($correlative > 0) {
            $config->series = $series->number;
            $config->number = $correlative;
            $config->document_type_id = $series->document_type_id;
            $config->save();
        } elseif ($config->exists) {
            $config->delete();
        }
    }

    public function isNrus(): bool
    {
        return (bool) optional(Configuration::first())->isNrus();
    }
}
