<?php

namespace Modules\Report\Http\Resources;

use Illuminate\Http\Resources\Json\ResourceCollection;

/**
 * Página del reporte de ventas con filas de varias tablas (comprobantes,
 * notas de venta, cotizaciones). Cada fila ya viene transformada por su
 * propia colección; aquí solo se entrega la paginación.
 */
class SaleReportMixedCollection extends ResourceCollection
{
    public function toArray($request)
    {
        return $this->collection->values()->all();
    }
}
