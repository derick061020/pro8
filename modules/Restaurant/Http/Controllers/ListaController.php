<?php

namespace Modules\Restaurant\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Routing\Controller;
use App\Models\Tenant\Item;
use Modules\Item\Models\Category;
use Modules\Inventory\Models\InventoryConfiguration;
use Modules\Restaurant\Http\Resources\ItemCollection;
use App\Models\Tenant\Promotion;
use App\Http\Controllers\Tenant\Api\ServiceController;
use App\Models\Tenant\ConfigurationEcommerce;
use App\Models\Tenant\Order;
use Exception;
use Illuminate\Support\Facades\Validator;
use stdClass;
use Illuminate\Support\Str;
use App\Http\Controllers\Tenant\EmailController;
use App\Mail\Tenant\CulqiEmail;
use Modules\Restaurant\Models\RestaurantConfiguration;
use Modules\Restaurant\Models\RestaurantNote;


class ListaController extends Controller
{

    public function index()
{
    $categories = Category::all();

    // Productos de todas las categorias en una sola consulta, no una por categoria
    $empty_products = Item::query()->getModel()->newCollection();
    $products_by_category = $categories->isEmpty()
        ? collect()
        : Item::where('apply_restaurant', 1)
            ->whereIn('category_id', $categories->pluck('id'))
            ->get()
            ->groupBy('category_id');

    // Solo las categorias con platos publicados: las demas (por ejemplo, de la tienda) quedarian vacias en la carta
    $categoriesWithProducts = $categories->map(function ($category) use ($products_by_category, $empty_products) {
        $products = $products_by_category->get($category->id, $empty_products);

        return [
            'category' => $category,
            'products' => $products,
        ];
    })->filter(fn ($categoryData) => $categoryData['products']->isNotEmpty())->values();

    // La vista toma el logo de la empresa
    $company = \App\Models\Tenant\Company::first();

    return view('restaurant::lista', compact('categoriesWithProducts', 'company'));
}


}
