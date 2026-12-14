<?php

namespace App\CoreFacturalo\Requests\Api\Validation;

use App\Models\Tenant\Catalogs\AddressType;
use Exception;

class PurchaseSettlementValidation
{
    public static function validation($inputs) { 
        
        $inputs['establishment_id'] = auth()->user()->establishment_id;

        Functions::validateSeries($inputs);

        $inputs = self::addressTypes($inputs);

        $inputs['supplier_id'] = Functions::person($inputs['supplier'], 'suppliers');
        unset($inputs['supplier']);
        
        $inputs['items'] = self::items($inputs['items']);
        
        // Functions::DNI($inputs);
        
        return $inputs;
    }
    
    /**
     * SUNAT exige el tipo de domicilio del vendedor (2456). Si el proveedor no
     * trae codigo_tipo_direccion se usa el del lugar de la operación (o 01).
     */
    private static function addressTypes($inputs)
    {
        $operation_type = $inputs['operation_data']['address_type_id'] ?? null;
        if ($operation_type === null || $operation_type === '' || !AddressType::where('id', $operation_type)->exists()) {
            throw new Exception("El código de tipo de dirección '{$operation_type}' de datos_de_la_operacion es incorrecto.");
        }

        $supplier_type = $inputs['supplier']['address_type_id'] ?? null;
        if ($supplier_type === null || $supplier_type === '') {
            $inputs['supplier']['address_type_id'] = $operation_type;
        } elseif (!AddressType::where('id', $supplier_type)->exists()) {
            throw new Exception("El código de tipo de dirección '{$supplier_type}' del proveedor es incorrecto.");
        }

        return $inputs;
    }

    private static function items($inputs) {

        foreach ($inputs as &$row) {
            $row['item_id'] = Functions::item($row);
            unset($row['internal_id'], $row['description']);
            unset($row['item_type_id'], $row['item_code']);
            unset($row['item_code_gs1'], $row['unit_type_id']);
            unset($row['currency_type_id']);
        }
        
        return $inputs;
    }
}