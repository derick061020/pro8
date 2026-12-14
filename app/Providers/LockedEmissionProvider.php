<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\Tenant\Document;
use App\Models\Tenant\User;

use App\Models\Tenant\Configuration;
use Exception;
use Modules\Document\Helpers\DocumentHelper;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

use App\Models\Tenant\SaleNote;
use App\Models\Tenant\{
    Establishment
};
use App\Traits\LockedEmissionTrait;
use App\Helpers\UserControlHelper;
use App\Models\Tenant\Dispatch;
use App\Models\Tenant\Perception;
use App\Models\Tenant\PurchaseSettlement;
use App\Models\Tenant\Retention;
use App\Support\ResellerLimits;


class LockedEmissionProvider extends ServiceProvider
{

    use LockedEmissionTrait;

    /**
     * Register services.
     *
     * @return void
     */
    public function register()
    {

    }

    /**
     * Bootstrap services.
     *
     * @return void
     */
    public function boot()
    {
        $this->locked_emission();
        $this->locked_users();
        $this->update_quantity_documents();

        $this->lockedCreateEstablishments();

        $this->lockedEmissionSaleNotes();

        // después de los límites del plan: si el plan rechaza el documento, no llega a contarse
        $this->lockedResellerMonthlyDocuments();
    }


    /**
     *
     * Límite mensual de documentos tributarios de todo el reseller (LIMITE_DOCUMENTOS_MENSUAL)
     *
     * @return void
     */
    private function lockedResellerMonthlyDocuments()
    {
        $models = [Document::class, Dispatch::class, Retention::class, Perception::class, PurchaseSettlement::class];

        foreach ($models as $model) {

            // antes del insert: el documento no se guarda ni consume correlativo
            $model::creating(function () {
                if (ResellerLimits::monthlyDocumentsLimitReached()) {
                    $this->throwException(ResellerLimits::MONTHLY_DOCUMENTS_MESSAGE);
                }
            });

            // se cuenta al confirmar la transacción; si la emisión falla y se revierte, no suma
            $model::created(function ($record) {
                try {
                    $record->getConnection()->afterCommit(function () {
                        ResellerLimits::incrementMonthlyDocuments();
                    });
                } catch (\RuntimeException $e) {
                    // conexión sin gestor de transacciones: contar ya, el recuento corrige cualquier desfase
                    ResellerLimits::incrementMonthlyDocuments();
                }
            });

        }
    }


    private function update_quantity_documents()
    {
        Document::created(function ($document) {

            // El contador vive en la fila única de configurations: actualizarlo
            // dentro de la transacción de emisión deja esa fila bloqueada hasta
            // el commit y pone en fila a todas las emisiones del tenant. Además,
            // al guardar "valor leído + 1", dos emisiones simultáneas se pisaban.
            // Se incrementa de forma atómica una vez confirmada la emisión.
            DB::connection('tenant')->afterCommit(function () {
                Configuration::query()->orderBy('id')->limit(1)->increment('quantity_documents');
            });

        });
    }
    
    
    /**
     * 
     * Controlar limite de ventas y cantidad de documentos mensual
     *
     * @return void
     */
    private function locked_emission()
    {

        Document::created(function ($document) {

            $configuration = Configuration::firstOrFail();

            if($configuration->locked_emission)
            {
                $exceed_limit = (new DocumentHelper)->exceedLimitDocuments();
                if($exceed_limit['success']) throw new Exception($exceed_limit['message']);
            }


            //limite de ventas mensual
            if($configuration->isRestrictSalesLimit())
            {
                $exceed_sales_limit = $this->exceedSalesLimit();
                if($exceed_sales_limit['success']) $this->throwException($exceed_sales_limit['message']);
            }

            // $configuration = Configuration::first();
            // // $quantity_documents = Document::count();
            // $quantity_documents = $configuration->quantity_documents;

            // if($configuration->locked_emission && $configuration->limit_documents !== 0){
            //     if($quantity_documents >= $configuration->limit_documents)
            //         throw new Exception("Ha superado el límite permitido para la emisión de comprobantes");

            // }

        });

    }

    
    /**
     * 
     * Controlar limite de ventas y cantidad de documentos mensual
     *
     * @return void
     */
    private function lockedEmissionSaleNotes()
    {
        SaleNote::created(function ($sale_note) {
            
            if($this->getConfigurationColumn('locked_emission'))
            {
                $exceed_limit = (new DocumentHelper)->exceedLimitDocuments('sale-note');
                if($exceed_limit['success']) $this->throwException($exceed_limit['message']);
            }

            if($this->getConfigurationColumn('restrict_sales_limit'))
            {
                $exceed_sales_limit = $this->exceedSalesLimit('sale-note');
                if($exceed_sales_limit['success']) $this->throwException($exceed_sales_limit['message']);
            }

        });
    }


    private function locked_users()
    {

        User::creating(function ($document) {
            
            // (new UserControlHelper)->checkLimitUsers();

            /*
            $configuration = Configuration::first();

            $quantity_users = User::count();

            if($configuration->locked_users &&  $configuration->plan->limit_users !== 0){

                if($quantity_users >= $configuration->plan->limit_users )
                {
                    throw new Exception("Ha superado el límite permitido para la creación de usuarios");
                }
            }
            */

        });
    }

    private function update_quantity_sales_notes()
    {
        SaleNote::created(function ($document) {
            
            $configuration = Configuration::first();
            $configuration->quantity_sales_notes++; 
            $configuration->save();
        
        }); 
    }
    
    
    /**
     * 
     * Validar creacion de establecimientos en base al plan
     *
     * @return void
     */
    private function lockedCreateEstablishments()
    {
        Establishment::creating(function ($establishment) {
            
            $locked_create_establishments = $this->getConfigurationColumn('locked_create_establishments');

            if($locked_create_establishments)
            {
                $plan = $this->getClientPlan(['id', 'name', 'establishments_limit', 'establishments_unlimited']);

                if(!$plan->isEstablishmentsUnlimited())
                {
                    $establishments_quantity = $this->getQuantityByModel(Establishment::class);

                    if($establishments_quantity >= $plan->establishments_limit) $this->throwException('Ha superado el límite permitido para la creación de establecimientos');
                }
            }
        });
    }


}
