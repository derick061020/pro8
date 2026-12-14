<?php

namespace Modules\CashReport\Services;

use App\Exports\GeneralFormatExport;
use Illuminate\Support\Str;
use App\Models\Tenant\Cash;
use Mpdf\Mpdf;

/**
 * Único punto de salida de los reportes de caja: PDF (mPDF) y Excel.
 */
class CashReportRenderer
{
    const ACTION_PREVIEW = 'preview';
    const ACTION_DOWNLOAD = 'download';

    /** Opciones booleanas que acepta cualquier reporte. */
    const FLAGS = [
        'summary', 'garage', 'only_cash', 'separate_directions', 'by_currency', 'sort_desc',
        'credit_list', 'only_pending', 'all_methods', 'include_voided_products',
    ];

    const GROUPINGS = ['none', 'method', 'document_type'];

    /**
     * Genera la respuesta HTTP para un tipo de reporte del catálogo.
     */
    public function render(string $type, Cash $cash, array $options = [])
    {
        [$report, $options, $payload] = $this->prepare($type, $cash, $options);

        $filename = $this->filename($type, $cash);

        if ($options['format'] === CashReportRegistry::FORMAT_EXCEL) {
            return $this->excel($report['views']['excel'], $payload, $filename);
        }

        return $this->pdf($this->pdfView($report, $options['paper']), $payload, $options['paper'], $options['action'], $filename);
    }

    /**
     * Contenido binario del PDF, para los métodos legacy que arman su propia respuesta.
     */
    public function pdfContent(string $type, Cash $cash, array $options = []): string
    {
        [$report, $options, $payload] = $this->prepare($type, $cash, $options);

        $pdf = $this->makeMpdf($options['paper']);
        $pdf->WriteHTML(view($this->pdfView($report, $options['paper']), $payload)->render());

        return $pdf->output('', 'S');
    }

    /**
     * Exportador Excel listo para ->download() o ->store(), para los métodos legacy.
     */
    public function excelExport(string $type, Cash $cash, array $options = []): GeneralFormatExport
    {
        $options['format'] = CashReportRegistry::FORMAT_EXCEL;
        [$report, $options, $payload] = $this->prepare($type, $cash, $options);

        return (new GeneralFormatExport())->view_name($report['views']['excel'])->data($payload);
    }

    /**
     * Datos del reporte sin renderizar (pruebas y verificaciones).
     */
    public function payload(string $type, Cash $cash, array $options = []): array
    {
        return $this->prepare($type, $cash, $options)[2];
    }

    public function pdf(string $view, array $data, string $paper, string $action, string $filename)
    {
        $pdf = $this->makeMpdf($paper);
        $pdf->WriteHTML(view($view, $data)->render());

        return $this->pdfResponse($pdf->output('', 'S'), $filename, $action);
    }

    public function excel(string $view, array $data, string $filename)
    {
        return (new GeneralFormatExport())->view_name($view)->data($data)->download($filename.'.xlsx');
    }

    /**
     * Caja_{tipo}_{vendedor}_{YYYYMMDD_HHmm}
     *
     * Conserva el tipo pedido (también si es un alias) para que el cliente
     * reconozca su descarga.
     */
    public function filename(string $type, Cash $cash): string
    {
        $seller = Str::slug($cash->user->name ?? 'caja', '_');
        $date = str_replace('-', '', (string) $cash->date_opening);
        $time = substr(str_replace(':', '', (string) $cash->time_opening), 0, 4);

        return "Caja_{$type}_{$seller}_{$date}_{$time}";
    }

    protected function prepare(string $type, Cash $cash, array $options): array
    {
        $report = CashReportRegistry::resolve($type, $options);

        if (! $report) {
            abort(404, 'Reporte no disponible');
        }

        $options = $this->normalizeOptions($report, $options);
        $payload = app($report['builder'])->build($cash, $options);
        $payload['options'] = $options;
        $payload['report'] = [
            'type' => $report['type'],
            'requested_type' => $report['requested_type'],
            'label' => $report['label'],
            'title' => $report['label'],
            'question' => $report['question'] ?? '',
        ];

        return [$report, $options, $payload];
    }

    protected function pdfView(array $report, string $paper): string
    {
        return $this->isTicket($paper)
            ? ($report['views']['ticket'] ?? $report['views']['pdf'])
            : $report['views']['pdf'];
    }

    protected function makeMpdf(string $paper): Mpdf
    {
        if ($this->isTicket($paper)) {
            $width = $paper === CashReportRegistry::PAPER_TICKET_58 ? 56 : 78;

            return new Mpdf([
                'mode' => 'utf-8',
                'format' => [$width, 430],
                'margin_top' => 3,
                'margin_right' => 3,
                'margin_bottom' => 3,
                'margin_left' => 3,
            ]);
        }

        return new Mpdf([
            'mode' => 'utf-8',
            'format' => 'A4',
            'margin_top' => 10,
            'margin_bottom' => 18,
            'margin_left' => 10,
            'margin_right' => 10,
        ]);
    }

    protected function pdfResponse(string $content, string $filename, string $action)
    {
        $temp = tempnam(sys_get_temp_dir(), 'cash_report_');
        file_put_contents($temp, $content);

        $disposition = $action === self::ACTION_DOWNLOAD ? 'attachment' : 'inline';

        return response()->file($temp, [
            'Content-Type' => 'application/pdf',
            'Content-Disposition' => $disposition.'; filename="'.$filename.'.pdf"',
        ])->deleteFileAfterSend(true);
    }

    /**
     * Opciones válidas y completas para el builder.
     *
     * Lo que vino en la petición manda; los defaults del alias rellenan lo que
     * falta (un alias heredado define sus secciones, pero si el usuario elige
     * otras desde el modal, mandan las suyas); y las opciones con valor inicial
     * en configuración lo toman de ahí.
     */
    protected function normalizeOptions(array $report, array $options): array
    {
        // El parámetro heredado de la venta rápida.
        if (isset($options['is_garage']) && ! isset($options['garage'])) {
            $options['garage'] = $options['is_garage'];
        }

        $options = array_merge($report['defaults'] ?? [], array_filter($options, fn ($v) => $v !== null && $v !== ''));

        $format = $options['format'] ?? CashReportRegistry::FORMAT_PDF;
        $paper = $options['paper'] ?? CashReportRegistry::PAPER_A4;
        $papers = $report['papers'] ?? [CashReportRegistry::PAPER_A4];

        if (! in_array($format, $report['formats'])) {
            abort(422, 'Formato no disponible para este reporte');
        }

        if ($format === CashReportRegistry::FORMAT_PDF && ! in_array($paper, $papers)) {
            abort(422, 'Papel no disponible para este reporte');
        }

        $normalized = [
            'type' => $report['type'],
            'requested_type' => $report['requested_type'],
            'format' => $format,
            'paper' => $format === CashReportRegistry::FORMAT_PDF ? $paper : CashReportRegistry::PAPER_A4,
            'action' => ($options['action'] ?? null) === self::ACTION_DOWNLOAD ? self::ACTION_DOWNLOAD : self::ACTION_PREVIEW,
            'sections' => isset($options['sections']) ? CashReportRegistry::sectionList($options['sections']) : null,
            'direction' => in_array($options['direction'] ?? null, ['income', 'egress'], true) ? $options['direction'] : null,
            'group_by' => in_array($options['group_by'] ?? null, self::GROUPINGS, true) ? $options['group_by'] : null,
        ];

        foreach (self::FLAGS as $flag) {
            $normalized[$flag] = isset($options[$flag]) ? filter_var($options[$flag], FILTER_VALIDATE_BOOLEAN) : null;
        }

        // Valores iniciales que vienen de configuración, solo si la petición no
        // dijo nada.
        foreach ($report['options'] ?? [] as $option) {
            $key = $option['key'];

            if ($normalized[$key] ?? null) {
                continue;
            }

            if (($normalized[$key] ?? null) === null && ! isset($options[$key])) {
                $default = CashReportRegistry::optionDefault($option);

                if ($default !== null && $default !== false) {
                    $normalized[$key] = $default;
                }
            }
        }

        foreach (self::FLAGS as $flag) {
            $normalized[$flag] = (bool) ($normalized[$flag] ?? false);
        }

        $normalized['group_by'] = $normalized['group_by'] ?: 'none';
        $normalized['summary'] = (int) $normalized['summary'];

        return $normalized;
    }

    protected function isTicket(string $paper): bool
    {
        return in_array($paper, [CashReportRegistry::PAPER_TICKET_80, CashReportRegistry::PAPER_TICKET_58]);
    }
}
