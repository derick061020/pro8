<?php

namespace Modules\Hotel\Http\Controllers;

use App\Models\Tenant\Company;
use App\Models\Tenant\Establishment;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Hotel\Exports\HotelViewExport;

/**
 * Hoteles → Facturas a empresas (Junior 29/12/2026, reemplaza su cuaderno).
 * Estadías marcadas "Factura a empresa" al ingreso: empresa, RUC, monto acordado,
 * celular, observación y si ya se emitió la factura (con su número) o está pendiente.
 */
class HotelCompanyInvoiceController extends Controller
{
    public function index()
    {
        return view('hotel::reports.company_invoices');
    }

    public function data(Request $request)
    {
        $data = $this->build($request);
        unset($data['company'], $data['establishment']);

        return response()->json(['success' => true] + $data);
    }

    public function export(Request $request)
    {
        $data = $this->build($request);
        $name = 'Facturas-empresas-' . $data['date_start'] . '_' . $data['date_end'];

        if ($request->get('format') === 'xlsx') {
            return (new HotelViewExport('hotel::reports.company_invoices_excel', $data))->download($name . '.xlsx');
        }

        $html = view('hotel::reports.company_invoices_pdf', $data)->render();
        $pdf = new \Mpdf\Mpdf([
            'mode' => 'utf-8', 'format' => 'A4-L', 'default_font' => 'dejavusanscondensed',
            'margin_top' => 10, 'margin_bottom' => 12, 'margin_left' => 8, 'margin_right' => 8,
        ]);
        $pdf->SetTitle('Facturas a empresas');
        $pdf->WriteHTML($html);

        return response($pdf->Output('', \Mpdf\Output\Destination::STRING_RETURN), 200, [
            'Content-Type'        => 'application/pdf',
            'Content-Disposition' => 'inline; filename="' . $name . '.pdf"',
        ]);
    }

    private function build(Request $request): array
    {
        $user = auth()->user();
        $isAdmin = $user->type === 'admin';
        // 0 = todas las sucursales (solo admin)
        $establishmentId = $isAdmin && $request->has('establishment_id')
            ? (int) $request->get('establishment_id')
            : (int) $user->establishment_id;

        $isDate = function ($v) { return is_string($v) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $v); };
        $from = $isDate($request->get('date_start')) ? Carbon::parse($request->get('date_start')) : Carbon::today()->startOfMonth();
        $to = $isDate($request->get('date_end')) ? Carbon::parse($request->get('date_end')) : Carbon::today()->endOfMonth();
        if ($from->gt($to)) {
            [$from, $to] = [$to, $from];
        }
        $status = in_array($request->get('status'), ['pending', 'invoiced'], true) ? $request->get('status') : 'all';

        $db = DB::connection('tenant');
        $rows = [];
        if (Schema::connection('tenant')->hasColumn('hotel_rents', 'company_invoice')) {
            $rents = $db->table('hotel_rents as r')
                ->leftJoin('hotel_rooms as h', 'h.id', '=', 'r.hotel_room_id')
                ->leftJoin('establishments as e', 'e.id', '=', 'r.establishment_id')
                ->whereNotNull('r.company_invoice')
                ->where('r.company_invoice', '!=', '')
                ->where('r.company_invoice', '!=', 'null')
                ->when($establishmentId > 0, function ($q) use ($establishmentId) {
                    $q->where('r.establishment_id', $establishmentId);
                })
                ->whereBetween('r.input_date', [$from->format('Y-m-d'), $to->format('Y-m-d')])
                ->orderBy('r.input_date')->orderBy('r.id')
                ->get(['r.id', 'r.customer', 'r.company_invoice', 'r.input_date', 'r.input_time', 'r.output_date',
                    'r.output_time', 'r.duration', 'r.is_reserve', 'r.status', 'h.name as room', 'e.description as branch']);

            // facturas/boletas emitidas desde la estadía (cargos con document_id)
            $docs = $rents->isEmpty() ? collect() : $db->table('hotel_rent_items as i')
                ->join('documents as d', 'd.id', '=', 'i.document_id')
                ->whereIn('i.hotel_rent_id', $rents->pluck('id')->all())
                ->whereNotIn('d.state_type_id', ['09', '11'])
                ->groupBy('i.hotel_rent_id', 'd.id', 'd.series', 'd.number', 'd.document_type_id', 'd.total', 'd.date_of_issue')
                ->get(['i.hotel_rent_id', 'd.id', 'd.series', 'd.number', 'd.document_type_id', 'd.total', 'd.date_of_issue'])
                ->groupBy('hotel_rent_id');

            foreach ($rents as $r) {
                $ci = json_decode((string) $r->company_invoice, true);
                if (!is_array($ci) || empty($ci['ruc'])) {
                    continue;
                }
                $customer = json_decode((string) $r->customer, true) ?: [];
                $list = collect($docs[$r->id] ?? []);
                $invoices = $list->where('document_type_id', '01');
                $isInvoiced = $invoices->isNotEmpty();
                if (($status === 'pending' && $isInvoiced) || ($status === 'invoiced' && !$isInvoiced)) {
                    continue;
                }
                $rows[] = [
                    'n'        => count($rows) + 1,
                    'rent_id'  => (int) $r->id,
                    'branch'   => $r->branch,
                    'room'     => $r->room,
                    'guest'    => $customer['name'] ?? '',
                    'company'  => $ci['name'] ?? '',
                    'ruc'      => $ci['ruc'],
                    'amount'   => isset($ci['amount']) && is_numeric($ci['amount']) ? round((float) $ci['amount'], 2) : null,
                    'phone'    => $ci['phone'] ?? '',
                    'note'     => $ci['note'] ?? '',
                    'input'    => Carbon::parse($r->input_date)->format('d/m/Y') . ' ' . substr((string) $r->input_time, 0, 5),
                    'output'   => $r->output_date ? Carbon::parse($r->output_date)->format('d/m/Y') . ' ' . substr((string) $r->output_time, 0, 5) : '',
                    'nights'   => (int) $r->duration,
                    'stay'     => $r->is_reserve ? 'Reserva' : ($r->status === 'FINALIZADO' ? 'Finalizada' : 'En curso'),
                    'invoiced' => $isInvoiced,
                    'documents'=> $list->map(function ($d) {
                        return ($d->document_type_id === '01' ? 'Factura ' : 'Boleta ') . $d->series . '-' . $d->number
                            . ' (S/ ' . number_format((float) $d->total, 2) . ')';
                    })->values()->implode(', '),
                    'invoiced_total' => round((float) $invoices->sum('total'), 2),
                ];
            }
        }

        $collection = collect($rows);
        $byCompany = $collection->groupBy('ruc')->map(function ($items, $ruc) {
            return [
                'ruc'      => $ruc,
                'company'  => $items->first()['company'],
                'stays'    => $items->count(),
                'amount'   => round($items->sum('amount'), 2),
                'invoiced' => round($items->sum('invoiced_total'), 2),
                'pending'  => $items->where('invoiced', false)->count(),
            ];
        })->sortByDesc('amount')->values()->all();

        $company = Company::first();
        $establishment = $establishmentId > 0 ? Establishment::find($establishmentId) : null;

        return [
            'company'          => $company,
            'establishment'    => $establishment,
            'hotelName'        => optional($establishment)->description ?: (optional($company)->trade_name ?: optional($company)->name),
            'printedAt'        => now()->format('d/m/Y H:i'),
            'userName'         => optional($user)->name,
            'title'            => 'Facturas a empresas',
            'is_admin'         => $isAdmin,
            'establishments'   => $isAdmin ? Establishment::orderBy('id')->get(['id', 'description']) : [],
            'establishment_id' => $establishmentId,
            'date_start'       => $from->format('Y-m-d'),
            'date_end'         => $to->format('Y-m-d'),
            'periodText'       => $from->format('d/m/Y') . ' al ' . $to->format('d/m/Y'),
            'status'           => $status,
            'rows'             => $rows,
            'by_company'       => $byCompany,
            'totals'           => [
                'stays'    => $collection->count(),
                'amount'   => round($collection->sum('amount'), 2),
                'invoiced' => $collection->where('invoiced', true)->count(),
                'pending'  => $collection->where('invoiced', false)->count(),
                'invoiced_total' => round($collection->sum('invoiced_total'), 2),
            ],
        ];
    }
}
