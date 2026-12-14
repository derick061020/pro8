<?php

namespace App\Exceptions;

use Exception;

/**
 * Una regla de caja impide la operacion.
 *
 * El mensaje es para el usuario: dice que paso y que hacer. Se devuelve como
 * 422 con `message`, igual que las validaciones de coherencia de FinanceTrait,
 * y si un controlador lo atrapa como Exception generica el texto sigue en
 * getMessage().
 */
class CashRuleException extends Exception
{
    public function render($request)
    {
        return response()->json([
            'success' => false,
            'message' => $this->getMessage(),
            // Marca para que el frontend lo muestre en cualquier pantalla: muchas
            // solo pintaban errores de campo y el aviso no se veia.
            'cash_rule' => true,
        ], 422);
    }
}
