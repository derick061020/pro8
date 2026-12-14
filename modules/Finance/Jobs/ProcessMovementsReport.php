<?php

namespace Modules\Finance\Jobs;

use Illuminate\Bus\Queueable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Hyn\Tenancy\Models\Website;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Exception;
use App\Models\Tenant\DownloadTray;
use Hyn\Tenancy\Environment;
use App\CoreFacturalo\Helpers\Storage\StorageDocument;
use App\Models\Tenant\Company;
use App\Models\Tenant\Establishment;
use Modules\Inventory\Exports\InventoryExport;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Carbon\Carbon;
use App\Models\Tenant\Cash;
use Modules\Finance\Traits\FinanceTrait;
use Modules\Finance\Traits\MovementRelationsTrait;
use Modules\Finance\Traits\MovementRowsTrait;
use Modules\Finance\Models\GlobalPayment;
use Modules\Finance\Exports\MovementExport;


class ProcessMovementsReport implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels, StorageDocument, FinanceTrait, MovementRelationsTrait, MovementRowsTrait;

    public $params;
    public $tray_id;
    public $website_id;

    /**
     * Create a new job instance.
     *
     * @return void
     */
    public function __construct( Object $params, int $tray_id, int $website_id ) {
        $this->params = $params;
        $this->tray_id = $tray_id;
        $this->website_id = $website_id;
    }

    /**
     * Execute the job.
     *
     * @return void
     */
    public function handle()
    {
        Log::debug("ProcessMovementsReport Start WebsiteId => " . $this->website_id);

        $website = Website::find($this->website_id);
        $tenancy = app(Environment::class);
        $tenancy->tenant($website);

        $path = null;
        try {

            $tray = DownloadTray::find($this->tray_id);

            $qery = $this->getRecords($this->params ,GlobalPayment::class);
            $qery->orderBy('id');
            $records = $qery->get();
            // relaciones que lee cada fila: se cargan una sola vez
            $this->preloadMovementRelations($records);
            $this->preloadLedgerAmounts($records);

            // Todo el periodo de una vez: el saldo corre en orden de fecha
            $transformRecords = collect($this->withRunningBalance($records->map(function (GlobalPayment $row) {
                return $this->movementRow($row, 'Y-m-d H:i:s');
            })->all()));
            
            $company = Company::first();
            $establishment = Establishment::findOrFail($this->params->establishment_id);

            Log::debug("Render excel init");
            $MovementExport = new MovementExport();
            $MovementExport
            ->records($transformRecords)
            ->company($company)
            ->setNewFormat(true)
            ->establishment($establishment);

            Log::debug("Render excel finish");

            Log::debug("Upload excel init");

            $filename = 'FINANCES_Reporte_Movimientos__' . date('YmdHis');

            $MovementExport->store(DIRECTORY_SEPARATOR."download_tray_xlsx".DIRECTORY_SEPARATOR . $filename.'.xlsx', 'tenant');

            $tray->file_name = $filename;
            $path = 'download_tray_xlsx';


            
            $tray->date_end = date('Y-m-d H:i:s');
            $tray->status = 'FINISHED';
            $tray->path = $path;
            $tray->save();

        } catch (\Exception $e) {
            Log::debug("ProcessMovementsReport Error transaction ". $e);
            // Sin esto la bandeja quedaba IN_PROCESS para siempre
            if ($tray = DownloadTray::find($this->tray_id)) {
                $tray->date_end = date('Y-m-d H:i:s');
                $tray->status = 'ERROR';
                $tray->save();
            }
        }

        Log::debug("ProcessMovementsReport Finish transaction");
    }

     /**
     * The job failed to process.
     *
     * @param  Exception  $exception
     * @return void
     */
    public function failed(Exception $exception)
    {
        Log::error($exception->getMessage());
    }


    private function getRecords($request, $model){

        $data_of_period = $this->getDatesOfPeriod((array)$request);
        //$payment_type = $request->payment_type;
        //$destination_type = $request['destination_type'];
        $last_cash_opening = $request->last_cash_opening;

        $params = (object)[
            'date_start' => $data_of_period['d_start'],
            'date_end' => $data_of_period['d_end'],
            'user_id' => $request->user_id
        ];

        $records = GlobalPayment::WhereFilterPaymentType($params);

        if($last_cash_opening == 'true'){

            $cash =  Cash::where([['user_id', $request->user_id],['state',true]])->first();

            if($cash){

                return $records->whereDestinationType(Cash::class)
                                ->where('destination_id', $cash->id)->latest();
            }
        }
        return $records->latest();
    }
}
