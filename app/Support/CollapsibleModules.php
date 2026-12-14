<?php

namespace App\Support;

/**
 * Módulos cuyo menú del tenant está hecho solo de sus submódulos.
 * Si no queda ninguno marcado, el módulo grande se apaga.
 *
 * No entran los que tienen entradas fijas, sin casilla en el reseller:
 * Contabilidad (Libro mayor, SIRE), Tienda virtual (Conjuntos y packs),
 * Suscripción (Suscripciones, Recibos, Planes) e Inventario (Revisión de inventario).
 */
class CollapsibleModules
{
    public const VALUES = [
        'preventa',
        'documents',
        'purchases',
        'persons',
        'items',
        'finance',
        'guia',
        'comprobante',
        'advanced',
        'hotels',
        'digemid',
        'documentary-procedure',
        'configuration',
        'cuenta',
        'establishments',
    ];
}
