<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Cash;
use App\Models\Tenant\Configuration;
use Illuminate\Http\Request;
use Modules\CashReport\Services\Builders\DailyConsolidatedBuilder;
use Modules\CashReport\Services\CashReportRegistry;
use Modules\CashReport\Services\CashReportRenderer;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

/**
 * Reportes de caja por API (mismo motor que el web: Modules\CashReport,
 * CashReportController + CashReportRenderer).
 *
 *   GET /api/cash-reports/catalog          catálogo de reportes, secciones y opciones
 *   GET /api/cash-reports/daily            consolidado de las cajas de un día (solo admin)
 *   GET /api/cash-reports/{type}/{cash}    reporte de una caja (PDF o Excel)
 *
 * Quién: admin siempre; vendedor solo si configurations.available_cash_report_seller
 * (la misma regla del web) y solo de sus propias cajas. El web no valida el
 * dueño de la caja ni restringe el consolidado: aquí sí (403).
 *
 * disabled_cash_reports solo oculta tipos del catálogo; generar uno oculto
 * sigue funcionando, igual que en el web (la app móvil y enlaces guardados
 * los piden por nombre).
 */
class CashReportController extends CrudController
{
    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            if (!$this->canGenerateReports($request->user())) {
                return $this->fail('No tienes permiso para generar reportes de caja.', 403);
            }

            return $next($request);
        });
    }

    public function catalog(Request $request)
    {
        // Los ocultos solo los ve el administrador, y solo si los pide
        $all = $request->boolean('all') && $request->user()->type === 'admin';

        return $this->ok(CashReportRegistry::catalog($all));
    }

    public function daily(Request $request, CashReportRenderer $renderer)
    {
        // Consolida las cajas de todos los usuarios: no es para un vendedor
        if ($request->user()->type !== 'admin') {
            return $this->fail('Solo un administrador puede generar el consolidado de cajas del día.', 403);
        }

        $request->validate([
            'date' => ['nullable', 'date_format:Y-m-d'],
            'establishment_id' => ['nullable', 'integer', 'exists:tenant.establishments,id'],
            'format' => ['nullable', 'in:' . CashReportRegistry::FORMAT_PDF . ',' . CashReportRegistry::FORMAT_EXCEL],
            'action' => ['nullable', 'in:' . CashReportRenderer::ACTION_PREVIEW . ',' . CashReportRenderer::ACTION_DOWNLOAD],
        ]);

        $date = $request->input('date') ?: date('Y-m-d');

        return $this->guard(function () use ($request, $renderer, $date) {
            $payload = app(DailyConsolidatedBuilder::class)->build($date, $request->input('establishment_id'));
            $filename = 'Caja_consolidado_' . str_replace('-', '', $date);

            if ($request->input('format') === CashReportRegistry::FORMAT_EXCEL) {
                return $renderer->excel('cashreport::reports.daily_excel', $payload, $filename);
            }

            $action = $request->input('action') === CashReportRenderer::ACTION_DOWNLOAD
                ? CashReportRenderer::ACTION_DOWNLOAD
                : CashReportRenderer::ACTION_PREVIEW;

            return $renderer->pdf('cashreport::reports.daily_a4', $payload, CashReportRegistry::PAPER_A4, $action, $filename);
        });
    }

    public function generate(Request $request, $type, $cash, CashReportRenderer $renderer)
    {
        $cash = $this->findOr404(Cash::class, $cash);
        $user = $request->user();

        if ($user->type !== 'admin' && (int) $cash->user_id !== (int) $user->id) {
            return $this->fail('No tienes permiso para acceder a este registro.', 403);
        }

        $request->validate([
            'format' => ['nullable', 'in:' . CashReportRegistry::FORMAT_PDF . ',' . CashReportRegistry::FORMAT_EXCEL],
            'paper' => ['nullable', 'in:' . implode(',', [CashReportRegistry::PAPER_A4, CashReportRegistry::PAPER_TICKET_80, CashReportRegistry::PAPER_TICKET_58])],
            'action' => ['nullable', 'in:' . CashReportRenderer::ACTION_PREVIEW . ',' . CashReportRenderer::ACTION_DOWNLOAD],
            'direction' => ['nullable', 'in:income,egress'],
            'group_by' => ['nullable', 'in:' . implode(',', CashReportRenderer::GROUPINGS)],
        ]);

        return $this->guard(fn () => $renderer->render((string) $type, $cash, $request->except(['_token'])));
    }

    // ------------------------------------------------------------------ internos

    /**
     * El motor corta con abort(404 'Reporte no disponible') o abort(422 'Formato
     * / papel no disponible'): se devuelven en el formato de la API.
     */
    protected function guard(callable $callback)
    {
        try {
            return $callback();
        } catch (HttpExceptionInterface $e) {
            return $this->fail($e->getMessage() ?: 'No se pudo generar el reporte.', $e->getStatusCode());
        }
    }

    /**
     * Mismo criterio que el web: admin siempre, vendedor si la configuración lo permite.
     */
    protected function canGenerateReports($user): bool
    {
        if (!$user) {
            return false;
        }

        if ($user->type === 'admin') {
            return true;
        }

        return $user->type === 'seller'
            && (bool) optional(Configuration::AvailableReportSeller())->available_cash_report_seller;
    }
}
