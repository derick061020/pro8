<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Item;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Modules\Item\Models\Brand;

/**
 * CRUD API de marcas (mismas reglas que Modules\Item BrandController: nombre único).
 */
class BrandController extends CatalogCrudController
{
    protected $feminine = true;

    protected $orderBy = 'name';

    protected $searchColumns = ['name'];

    protected function model(): string
    {
        return Brand::class;
    }

    protected function fields(): array
    {
        return ['name'];
    }

    protected function label(): string
    {
        return 'Marca';
    }

    protected function rules(Request $request, ?Model $record): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('tenant.brands', 'name')->ignore(optional($record)->id),
            ],
        ];
    }

    protected function inUseMessage(Model $record): ?string
    {
        return Item::where('brand_id', $record->id)->exists()
            ? 'La marca está siendo usada por productos, no se puede eliminar.'
            : null;
    }
}
