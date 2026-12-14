<?php

namespace App\Http\Resources\Tenant;

use App\Models\Tenant\Configuration;
use Illuminate\Http\Resources\Json\ResourceCollection;
use Illuminate\Support\Facades\Log;
use App\Models\Tenant\Catalogs\CurrencyType;
use App\Models\Tenant\PriceLabel;
use App\Models\Tenant\Item;
use App\Traits\LoadsCollectionRelations;

class PosCollection extends ResourceCollection
{
    use LoadsCollectionRelations;

    /**
     * Transform the resource collection into an array.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return mixed
     */
    public function toArray($request)
    {
        // Lo que no depende de la fila se consulta una sola vez para todo el listado
        $configuration = app(\App\Services\Items\ItemSearchService::class)->configuration();
        $allPricesLabel = PriceLabel::all();
        $default_currency = null;

        $relations = ['brand', 'category', 'sets.individual_item', 'item_unit_types.prices.priceLabel'];
        if ($configuration->active_warehouse_prices) $relations[] = 'warehousePrices';
        $items = $this->loadCollectionRelations($relations, Item::class);

        // stock del almacen del usuario, incluidas las variaciones ya cargadas
        $items_stock = collect($items->all());
        foreach ($items as $item) {
            if ($item->relationLoaded('variations')) $items_stock = $items_stock->merge($item->variations->all());
        }
        Item::preloadStockByWarehouse($items_stock);

        return $this->collection->transform(function ($row, $key) use ($configuration, $allPricesLabel, &$default_currency) {

            $sale_unit_price = $this->getSaleUnitPrice($row, $configuration);

            $currency = $row->currency_type;
            if(empty($currency )){
                $default_currency = $default_currency ?? CurrencyType::first();
                $currency = $default_currency;
            }

            $defaultImage = $configuration->product_default_image ?? 'imagen-no-disponible.jpg';
            $defaultImagePath = $defaultImage === 'imagen-no-disponible.jpg'
                ? asset('logo/imagen-no-disponible.jpg')
                : asset('storage/defaults/' . $defaultImage); 


            return [
                'stock' => $row->getStockByWarehouse(),
                'id' => $row->id,
                'item_id' => $row->id,
                'parent_item_id' => $row->parent_item_id,
                'variations_count' => (int) ($row->variations_count ?? 0),
                'variations_stock' => !is_null($row->variations_stock) ? (float) $row->variations_stock : null,
                'variations' => ($row->relationLoaded('variations') && ((int) ($row->variations_count ?? 0)) > 0)
                    ? collect($row->variations)->map(function ($variation) use ($defaultImagePath) {
                        return [
                            'id' => $variation->id,
                            'description' => $variation->description,
                            'variation_label' => $variation->variation_label,
                            'variation_attributes' => $variation->getVariationAttributesData(),
                            'internal_id' => $variation->internal_id,
                            'barcode' => $variation->barcode,
                            'stock' => $variation->getStockByWarehouse(),
                            'stock_min' => (float) $variation->stock_min,
                            'sale_unit_price' => (float) $variation->sale_unit_price,
                            'image_url' => ($variation->image && $variation->image !== 'imagen-no-disponible.jpg')
                                ? asset('storage/uploads/items/' . $variation->image)
                                : $defaultImagePath,
                        ];
                    })->values()
                    : [],
                'full_description' => ($row->internal_id) ? $row->internal_id . ' - ' . $row->description : $row->description,
                'name' => $row->name,
                'second_name' => $row->second_name,
                'description' => ($row->brand->name) ? $row->description.' - '.$row->brand->name : $row->description,
                'currency_type_id' => $row->currency_type_id,
                'internal_id' => $row->internal_id,
                'currency_type_symbol' => $currency->symbol,
                'sale_unit_price' => $sale_unit_price,
                'purchase_unit_price' => $row->purchase_unit_price,
                'unit_type_id' => $row->unit_type_id,
                'aux_unit_type_id' => $row->unit_type_id,
                'sale_affectation_igv_type_id' => $row->sale_affectation_igv_type_id,
                'purchase_affectation_igv_type_id' => $row->purchase_affectation_igv_type_id,
                'calculate_quantity' => (bool) $row->calculate_quantity,
                'has_igv' => (bool) $row->has_igv,
                'is_set' => (bool) $row->is_set,
                'active' => $row->active,
                'edit_unit_price' => false,
                'aux_quantity' => 1,
                'edit_sale_unit_price' => $sale_unit_price,
                'aux_sale_unit_price' => $sale_unit_price,
                'image_url' => ($row->image && $row->image !== 'imagen-no-disponible.jpg') 
                    ? asset('storage/uploads/items/' . $row->image)
                    : $defaultImagePath,
                'warehouses' => collect($row->warehouses)->transform(function ($row) {
                    return [
                        'warehouse_description' => $row->warehouse->description,
                        'stock' => $row->stock,
                    ];
                }),
                'category_id' => ($row->category) ? $row->category->id : null,
                'sets' => collect($row->sets)->transform(function ($r) {
                    return [
                        $r->individual_item->description,
                    ];
                }),
                'item_unit_types' => $row->getItemUnitTypesForPos($configuration, $allPricesLabel),
                'unit_type' => $row->item_unit_types,
                'category' => ($row->category) ? $row->category->name : null,
                'brand' => ($row->brand) ? $row->brand->name : null,
                'has_plastic_bag_taxes' => (bool) $row->has_plastic_bag_taxes,
                'amount_plastic_bag_taxes' => $row->amount_plastic_bag_taxes,

                'has_plastic_bag_taxes' => (bool) $row->has_plastic_bag_taxes,

                'has_isc' => (bool)$row->has_isc,
                'system_isc_type_id' => $row->system_isc_type_id,
                'percentage_isc' => $row->percentage_isc,
                
                'exchange_points' => $row->exchange_points,
                'quantity_of_points' => $row->quantity_of_points,
                'exchanged_for_points' => false, //para determinar si desea canjear el producto
                'used_points_for_exchange' => null, //total de puntos
                'allow_points_discount' => (bool) $row->allow_points_discount, // permite descuento por puntos
                'points_redeemed' => null, // puntos canjeados como descuento en la fila
                'original_affectation_igv_type_id' => $row->sale_affectation_igv_type_id,
                'restrict_sale_cpe' => $row->restrict_sale_cpe,
            ];
        });
    }

    
    private function getSaleUnitPrice($row, $configuration){

        $sale_unit_price = number_format($row->sale_unit_price, $configuration->decimal_quantity, ".", "");
        
        if($configuration->active_warehouse_prices){

            // la relacion ya viene cargada para todo el listado
            $warehouse_prices = $row->warehousePrices;
            $warehouse_price = $warehouse_prices->firstWhere('warehouse_id', auth()->user()->establishment->warehouse->id);

            if($warehouse_price){

                $sale_unit_price = number_format($warehouse_price->price, $configuration->decimal_quantity, ".", "");

            }else{

                if($warehouse_prices->count() > 0){
                    $sale_unit_price = number_format($warehouse_prices->first()->price, $configuration->decimal_quantity, ".", "");
                }

            }

        }

        return $sale_unit_price;
    }
    
}
