<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Models\Tenant\Item;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Modules\Item\Models\Category;

/**
 * CRUD API de categorías (mismas reglas que Modules\Item CategoryController: nombre
 * único). El alta ya existe en POST /api/categories (MobileApp): aquí solo se
 * registran listar, ver, editar y eliminar. La imagen no se gestiona por la API.
 */
class CategoryController extends CatalogCrudController
{
    protected $feminine = true;

    protected $orderBy = 'name';

    protected $searchColumns = ['name'];

    protected function model(): string
    {
        return Category::class;
    }

    protected function fields(): array
    {
        return ['name'];
    }

    protected function label(): string
    {
        return 'Categoría';
    }

    protected function rules(Request $request, ?Model $record): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:255',
                Rule::unique('tenant.categories', 'name')->ignore(optional($record)->id),
            ],
        ];
    }

    protected function inUseMessage(Model $record): ?string
    {
        return Item::where('category_id', $record->id)->exists()
            ? 'La categoría está siendo usada por productos, no se puede eliminar.'
            : null;
    }
}
