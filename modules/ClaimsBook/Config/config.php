<?php

return [
    'name' => 'ClaimsBook',

    // Los feriados (fijos y por única vez) que no cuentan en el plazo de 15 días hábiles
    // están en config/holidays.php (App\Support\PeruHolidays).

    // Días hábiles antes del vencimiento en que se avisa al responsable.
    'due_reminder_days' => (int) env('CLAIMS_DUE_REMINDER_DAYS', 3),

    // Vigencia (días) de los enlaces firmados de constancias y adjuntos.
    'file_link_days' => (int) env('CLAIMS_FILE_LINK_DAYS', 7),
];
