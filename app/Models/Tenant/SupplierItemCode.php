<?php

namespace App\Models\Tenant;

/**
 * Código con el que un proveedor identifica uno de nuestros productos en sus facturas.
 *
 * @property int $id
 * @property int $person_id
 * @property string $supplier_code
 * @property int $item_id
 * @property int|null $item_unit_type_id
 */
class SupplierItemCode extends ModelTenant
{
    protected $table = 'supplier_item_codes';

    protected $fillable = [
        'person_id',
        'supplier_code',
        'item_id',
        'item_unit_type_id',
    ];

    public function item()
    {
        return $this->belongsTo(Item::class);
    }

    public function item_unit_type()
    {
        return $this->belongsTo(ItemUnitType::class);
    }

    public function person()
    {
        return $this->belongsTo(Person::class);
    }
}
