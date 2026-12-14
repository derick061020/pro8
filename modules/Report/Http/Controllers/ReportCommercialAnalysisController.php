<?php

namespace Modules\Report\Http\Controllers;

use App\Models\Tenant\Catalogs\DocumentType;
use App\Http\Controllers\Controller;
use Barryvdh\DomPDF\Facade\Pdf as PDF;
use Modules\Report\Exports\CommercialAnalysisExport;
use Illuminate\Http\Request;
use Modules\Report\Traits\ReportTrait;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Document;
use App\Models\Tenant\Item;
use App\Models\Tenant\Person;
use App\Models\Tenant\PersonType;
use Modules\Item\Models\Category;
use App\Models\Tenant\Company;
use Carbon\Carbon;
use Modules\Report\Http\Resources\CommercialAnalysisCollection;

class ReportCommercialAnalysisController extends Controller
{
   
    public function columns()
    {
        $categories = Category::all()->pluck('name')->toArray();
        return compact('categories');
            
    }
    public function filter() {

        $document_types = [];

        $establishments = Establishment::all()->transform(function($row) {
            return [
                'id' => $row->id,
                'name' => $row->description
            ];
        });

        $categories = Category::all();
        
        return compact('document_types','establishments', 'categories');
    }
      

    public function index() {
       
        return view('report::commercial_analysis.index');
    }
   
    public function records(Request $request)
    {
        $records = $this->getRecords($request->all(), Person::class);

        return new CommercialAnalysisCollection($records->paginate(config('tenant.items_per_page')));
    }

    
    public function getRecords($request, $model){
 
 
        $records = $this->data($request, $model);

        return $records;

    }


    private function data($request, $model)
    {
        $number = $request['number'];
        $person_type_id = $request['person_type_id'];
        $category_id = $request['category_id'];

        $data = $model::whereType('customers')
            ->where('number', 'like', '%' . $number . '%');
            
        // Filtra solo si se eligió un tipo, con igualdad exacta (no excluye clientes sin tipo)
        if (!empty($person_type_id) && $person_type_id !== 'all') {
            $data->where('person_type_id', $person_type_id);
        }

        if ($category_id) {
            $data->whereHas('documents.items.m_item.category', function($q) use($category_id){
                $q->where('id', $category_id);
            });
        }

        $data->latest();

        return $data;
    }
  

    public function excel(Request $request) {
    
        $company = Company::first();
        $establishment = ($request->establishment_id) ? Establishment::findOrFail($request->establishment_id) : auth()->user()->establishment; 
        
        $records = $this->getRecords($request->all(), Person::class)->get();

        // Comprobantes de cada cliente y productos vendidos: una sola consulta por tipo
        $records->loadMissing('documents');

        $item_ids = $records->pluck('documents')->flatten()
                        ->pluck('items')->flatten()
                        ->pluck('item_id')->filter()->unique()->values()->all();

        $items = empty($item_ids) ? collect() : Item::whereFilterWithOutRelations()
                        ->with('category')
                        ->whereIn('id', $item_ids)
                        ->get()
                        ->keyBy('id');

        return (new CommercialAnalysisExport)
                ->records($records)
                ->company($company)
                ->categories(Category::all()->pluck('name')->toArray())
                ->items($items)
                ->download('Reporte_Analisis_comercial_'.Carbon::now().'.xlsx');
    }


    public function data_table()
    {
        
        // $customers = $this->table('customers'); 
        $person_types = PersonType::get();
        $categories = Category::get(); 

        return compact( 'person_types', 'categories');

    }

}
