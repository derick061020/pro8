<?php

namespace Modules\Report\Exports;

use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\FromGenerator;
use Maatwebsite\Excel\Concerns\WithEvents;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Events\AfterSheet;
use Modules\Report\Exports\Rows\GeneralItemRowBuilder;
use Modules\Report\Helpers\ReportPreloadHelper;

/**
 * Reporte general de productos en Excel.
 *
 * Ya no renderiza la vista Blade (HTML gigante que PhpSpreadsheet volvia a
 * leer entero en memoria): las filas salen de un generador que recorre la
 * consulta por lotes de ids y las arma GeneralItemRowBuilder. Las vistas
 * general_items/report_excel* se conservan como referencia del formato y para
 * el test de paridad.
 *
 * La consulta se pasa con query(): ya trae el rango de ids y el with
 * liviano. No se usa FromQuery porque Sheet::fromQuery pagina con chunk() y
 * pisa offset/limit.
 */
class GeneralItemExport implements FromGenerator, WithHeadings, WithEvents
{
    use Exportable;

    public const CHUNK = 1000;

    /** Ancho fijo por columna (reemplaza ShouldAutoSize, que mide todas las celdas) */
    protected const DEFAULT_WIDTH = 16;

    protected $query;
    protected $type;
    protected $document_type_id;
    protected $request_apply_conversion_to_pen;
    protected $records;

    /** @var GeneralItemRowBuilder|null */
    protected $builder;

    /**
     * Consulta de lineas ya filtrada y acotada (Eloquent builder).
     */
    public function query($query)
    {
        $this->query = $query;

        return $this;
    }

    /**
     * Lineas ya cargadas (colecciones chicas, por ejemplo en pruebas).
     */
    public function records($records)
    {
        $this->records = $records;

        return $this;
    }

    public function type($type)
    {
        $this->type = $type;

        return $this;
    }

    public function document_type_id($type)
    {
        $this->document_type_id = $type;

        return $this;
    }

    public function request_apply_conversion_to_pen($request_apply_conversion_to_pen)
    {
        $this->request_apply_conversion_to_pen = $request_apply_conversion_to_pen;

        return $this;
    }

    protected function builder(): GeneralItemRowBuilder
    {
        if (!$this->builder) {
            $this->builder = new GeneralItemRowBuilder($this->type, $this->document_type_id, $this->request_apply_conversion_to_pen);
        }

        return $this->builder;
    }

    public function headings(): array
    {
        return $this->builder()->headings();
    }

    public function generator(): \Generator
    {
        $builder = $this->builder();
        $iteration = 0;

        foreach ($this->chunks() as $lines) {
            ReportPreloadHelper::preloadGeneralItems($lines);
            ReportPreloadHelper::preloadGeneralItemsPacks($lines);

            foreach ($lines as $line) {
                $iteration++;

                foreach ($builder->rows($line, $iteration) as $row) {
                    yield $row;
                }
            }

            $builder->flush();
            unset($lines);
        }
    }

    /**
     * Lotes de lineas en el orden del reporte (id descendente).
     */
    protected function chunks(): \Generator
    {
        if ($this->query === null) {
            yield collect($this->records ?? [])->values();

            return;
        }

        $column = $this->query->getModel()->getTable() . '.id';
        $last_id = null;

        while (true) {
            $query = clone $this->query;
            // El filtro trae latest('id'): se reemplaza por el recorrido por id
            $query->reorder()->orderByDesc($column);

            if ($last_id !== null) {
                $query->where($column, '<', $last_id);
            }

            $lines = $query->limit(self::CHUNK)->get();

            if ($lines->isEmpty()) {
                break;
            }

            $last_id = $lines->last()->id;

            yield $lines;

            if ($lines->count() < self::CHUNK) {
                break;
            }
        }
    }

    public function registerEvents(): array
    {
        return [
            AfterSheet::class => function (AfterSheet $event) {
                $sheet = $event->sheet->getDelegate();
                $builder = $this->builder();
                $headings = $builder->headings();
                $last = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex(count($headings));

                $sheet->getStyle("A1:{$last}1")->getFont()->setBold(true);
                $sheet->freezePane('A2');

                $wrap = $builder->wrapColumns();
                foreach ($headings as $i => $name) {
                    $letter = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex($i + 1);
                    $sheet->getColumnDimension($letter)->setWidth($this->widthFor($name));

                    if (in_array($i, $wrap, true) && $sheet->getHighestRow() > 1) {
                        $sheet->getStyle("{$letter}2:{$letter}" . $sheet->getHighestRow())
                            ->getAlignment()->setWrapText(true);
                    }
                }
            },
        ];
    }

    protected function widthFor(string $heading): int
    {
        $wide = [
            'DENOMINACIÓN ENTIDAD' => 36,
            'DESCRIPCIÓN' => 44,
            'DATOS DE REFERENCIA' => 28,
            'OBSERVACIÓN' => 28,
            'MÉTODO DE PAGO' => 26,
            'LOTES' => 22,
            'TIPO DOCUMENTO' => 24,
            'FECHA DE EMISIÓN' => 14,
            'USUARIO/VENDEDOR' => 22,
            'VENDEDOR' => 22,
            'ALMACÉN' => 22,
            'MONEDA' => 20,
            'DOC ENTIDAD TIPO DNI RUC' => 24,
            'ORDEN DE COMPRA' => 18,
            'TIPO DE ISC' => 18,
            '#' => 6,
            'ID TIPO' => 9,
            'SERIE' => 10,
            'ANULADO' => 10,
            'CANTIDAD' => 11,
            'UNIDAD DE MEDIDA' => 12,
        ];

        return $wide[$heading] ?? self::DEFAULT_WIDTH;
    }
}
