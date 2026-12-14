<?php

/*
 * Feriados nacionales del Perú, usados para el cálculo de días hábiles
 * (App\Support\PeruHolidays): Libro de Reclamaciones, Trámite documentario, etc.
 * Jueves y Viernes Santo se calculan cada año a partir del Domingo de Pascua.
 */
return [
    // Feriados nacionales fijos (MM-DD).
    'peru' => [
        '01-01', // Año Nuevo
        '05-01', // Día del Trabajo
        '06-07', // Batalla de Arica y Día de la Bandera
        '06-29', // San Pedro y San Pablo
        '07-23', // Día de la Fuerza Aérea del Perú
        '07-28', // Fiestas Patrias
        '07-29', // Fiestas Patrias
        '08-06', // Batalla de Junín
        '08-30', // Santa Rosa de Lima
        '10-08', // Combate de Angamos
        '11-01', // Todos los Santos
        '12-08', // Inmaculada Concepción
        '12-09', // Batalla de Ayacucho
        '12-25', // Navidad
    ],

    // Feriados por única vez (YYYY-MM-DD), separados por coma en HOLIDAYS_EXTRA
    // (se mantiene CLAIMS_EXTRA_HOLIDAYS por compatibilidad).
    'extra' => array_values(array_filter(array_map('trim', explode(',', (string) env('HOLIDAYS_EXTRA', env('CLAIMS_EXTRA_HOLIDAYS', '')))))),
];
