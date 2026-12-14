<?php

namespace Modules\CashReport\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Configuration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Modules\CashReport\Services\CashReportRegistry;
use Modules\CashReport\Services\CashReportRenderer;
use App\Models\Tenant\Cash;

class CashReportController extends Controller
{
    public function __construct()
    {
        $this->middleware(function ($request, $next) {
            if (! $this->canGenerateReports()) {
                abort(401, 'No tiene permisos para generar reportes de caja');
            }

            return $next($request);
        });
    }

    public function catalog(Request $request)
    {
        // Solo la pantalla de configuración (admin) ve los reportes ocultos.
        $all = $request->boolean('all') && optional(Auth::user())->type === 'admin';

        return CashReportRegistry::catalog($all);
    }

    public function generate(Request $request, $type, $cash, CashReportRenderer $renderer)
    {
        $cash = Cash::findOrFail($cash);

        return $renderer->render($type, $cash, $request->except(['_token']));
    }

    /**
     * Consolidado de todas las cajas abiertas en una fecha.
     */
    public function daily(Request $request, CashReportRenderer $renderer)
    {
        $date = $request->input('date') ?: date('Y-m-d');

        try {
            $date = \Carbon\Carbon::parse($date)->format('Y-m-d');
        } catch (\Throwable $e) {
            abort(422, 'Fecha no válida');
        }

        $payload = app(\Modules\CashReport\Services\Builders\DailyConsolidatedBuilder::class)
            ->build($date, $request->input('establishment_id'));
        $filename = 'Caja_consolidado_'.str_replace('-', '', $date);

        if ($request->input('format') === CashReportRegistry::FORMAT_EXCEL) {
            return $renderer->excel('cashreport::reports.daily_excel', $payload, $filename);
        }

        $action = $request->input('action') === CashReportRenderer::ACTION_DOWNLOAD
            ? CashReportRenderer::ACTION_DOWNLOAD
            : CashReportRenderer::ACTION_PREVIEW;

        return $renderer->pdf('cashreport::reports.daily_a4', $payload, CashReportRegistry::PAPER_A4, $action, $filename);
    }

    /**
     * Mismo criterio que el listado de cajas: admin siempre, vendedor si la configuración lo permite.
     */
    protected function canGenerateReports(): bool
    {
        $user = Auth::user();

        if (! $user) {
            return false;
        }

        if ($user->type === 'admin') {
            return true;
        }

        return $user->type === 'seller'
            && (bool) optional(Configuration::AvailableReportSeller())->available_cash_report_seller;
    }
}
