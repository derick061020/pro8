<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\Tenant\Document;
use App\Models\Tenant\Series;
use Illuminate\Http\Request;
use Carbon\Carbon;
use App\Traits\OfflineTrait;

class ReportConsistencyDocumentController extends Controller
{

    use OfflineTrait;

    /**
     * Display a listing of the resource.
     *
     * @return \Illuminate\Http\Response
     */
    public function index() {
        return view('tenant.reports.consistency-documents.index');
    }

    /**
     * Lists
     * @return \Illuminate\Http\Response
     */
    public function lists(Request $request) {
        $dates = [
            // Se usa la fecha de emisión, igual que el filtro
            'min' =>  Carbon::parse(Document::min('date_of_issue')),
            'max' =>  Carbon::parse(Document::max('date_of_issue')),
        ];
        // copy() para no modificar la fecha máxima
        $dates['start_date'] = $dates['max']->copy()->addMonth(-1);
        $dates['end_date'] = $dates['max']->copy();
        if ($request->has('date_start') && !empty($request->date_start) && is_array($request->date_start)) {
            // La vista puede enviar fechas ISO en UTC: se llevan a la zona horaria del sistema
            $start_date = Carbon::parse($request->date_start[0])->setTimezone(config('app.timezone'));
            $end_date = Carbon::parse($request->date_start[1])->setTimezone(config('app.timezone'));
            /*
             // Se remueve la validacion de  getIsClient por la aplicacion del issue #425
            if (!$this->getIsClient()) {
                $dates['start_date'] = ($start_date < Carbon::now()->startOfMonth()) ? $dates['start_date'] : $start_date;
                $dates['end_date'] = ($end_date > Carbon::now()) ? $dates['end_date'] : $end_date;
            } else {
                $dates['start_date'] = $start_date;
                $dates['end_date'] = $end_date;
            }
            */
            $dates['start_date'] = $start_date;
            $dates['end_date'] = $end_date;
        }

        return Series::query()
            ->select('number')
            ->with(['documents' => function ($queryDocuments) use ($dates) {
                // Por fecha de emisión, con el último día incluido
                $queryDocuments->whereDate('date_of_issue', '>=', $dates['start_date']->format('Y-m-d'))
                    ->whereDate('date_of_issue', '<=', $dates['end_date']->format('Y-m-d'));

                $queryDocuments->select('series', 'number', 'state_type_id');
            }])
            ->get()
            ->map(function ($serie) use ($dates) {
                $start = $serie->documents->min('number') ?? 0;
                $end = $serie->documents->max('number') ?? 0;
                $numbers = (count($serie->documents) > 0) ? $serie->documents->pluck('number')->toArray() : [0];
                // Estados calculados sobre los documentos ya filtrados por rango
                $byState = function ($state_type_id) use ($serie) {
                    return $serie->documents->where('state_type_id', $state_type_id)->pluck('number')->sort()->values()->toArray();
                };
                $registered = $byState('01');
                $sent = $byState('03');
                $accepted = $byState('05');
                $observed = $byState('07');
                $rejected = $byState('09');
                $canceled = $byState('11');
                $byVoiding = $byState('13');

                return [
                    'serie' => $serie,
                    'start' => $start,
                    'end' => $end,
                    'diff' => join(', ', array_diff(range($start, $end), $numbers)),
                    'registered' => join(', ', $registered),
                    'sent' => join(', ', $sent),
                    'accepted' => join(', ', $accepted),
                    'observed' => join(', ', $observed),
                    'rejected' => join(', ', $rejected),
                    'canceled' => join(', ', $canceled),
                    'byVoiding' => join(', ', $byVoiding),
                    'min' => $dates['min']->toIsoString(),
                    'max' => $dates['max']->toIsoString(),
                ];
            });
    }
}
