<?php

namespace App\CoreFacturalo\Helpers\Dispatch;

use Illuminate\Support\Carbon;

/**
 * Fechas de emisión y traslado de la guía de remisión.
 *
 * SUNAT rechaza la guía cuando la fecha de emisión del XML no corresponde
 * al día en que se envía. La fecha llegaba del navegador y se colaba una
 * fecha vieja al generar la guía desde un comprobante, al editarla o con
 * el formulario abierto desde otro día.
 */
class DispatchIssueDate
{
    /**
     * Errores de fecha por campo, vacío si las fechas son válidas.
     *
     * @param  bool $allowPastIssueDate  la API admite fechas pasadas (las controla el integrador)
     * @return array<string, string>
     */
    public static function errors($dateOfIssue, $dateOfShipping, bool $allowPastIssueDate = false): array
    {
        $today = Carbon::today()->format('Y-m-d');
        $issue = self::normalize($dateOfIssue);
        $shipping = self::normalize($dateOfShipping);
        $errors = [];

        if (!$issue) {
            $errors['date_of_issue'] = 'La fecha de emisión es obligatoria.';
        } elseif ($issue > $today) {
            $errors['date_of_issue'] = "La fecha de emisión ({$issue}) no puede ser posterior a hoy ({$today}).";
        } elseif (!$allowPastIssueDate && $issue < $today) {
            $errors['date_of_issue'] = "La fecha de emisión ({$issue}) debe ser la de hoy ({$today}); SUNAT rechaza la guía con fecha pasada.";
        }

        if (!$shipping) {
            $errors['date_of_shipping'] = 'La fecha de traslado es obligatoria.';
        } elseif ($issue && $shipping < $issue) {
            $errors['date_of_shipping'] = "La fecha de traslado ({$shipping}) no puede ser anterior a la fecha de emisión ({$issue}).";
        }

        return $errors;
    }

    /**
     * Segundos que se atrasa la hora de emisión respecto al servidor. SUNAT
     * rechaza con 2108 una guía cuya fecha/hora sea mayor a la de recepción,
     * y basta que nuestro reloj vaya unos segundos por delante del suyo.
     */
    public const ISSUE_TIME_MARGIN_SECONDS = 30;

    /**
     * Hora de emisión tomada del servidor cuando la guía es de hoy: el reloj
     * del navegador puede estar adelantado o atrasado, o la hora quedarse
     * fija desde que se abrió el formulario. Se resta un margen para quedar
     * siempre antes de la recepción en SUNAT, sin pasar al día anterior.
     */
    public static function timeOfIssue($dateOfIssue, $timeOfIssue)
    {
        if (self::normalize($dateOfIssue) === Carbon::today()->format('Y-m-d')) {
            return self::serverIssueTime();
        }

        return $timeOfIssue ?: self::serverIssueTime();
    }

    private static function serverIssueTime(): string
    {
        $now = Carbon::now();
        $issue = $now->copy()->subSeconds(self::ISSUE_TIME_MARGIN_SECONDS);

        // Recién pasada la medianoche el margen cambiaría la fecha: se usa el inicio del día.
        if (!$issue->isSameDay($now)) {
            return '00:00:00';
        }

        return $issue->format('H:i:s');
    }

    /**
     * Reloj del servidor para que el formulario calcule "hoy" en hora de Lima
     * aunque la PC tenga la fecha o la zona horaria mal.
     */
    public static function serverClock(): array
    {
        $now = Carbon::now();

        return [
            'timestamp' => $now->getTimestamp(),
            'utc_offset' => $now->utcOffset(),
            'date' => $now->format('Y-m-d'),
        ];
    }

    /**
     * Y-m-d de lo que llegue (string, ISO con hora o Carbon); null si no es una fecha.
     */
    public static function normalize($date): ?string
    {
        if ($date instanceof \DateTimeInterface) {
            return $date->format('Y-m-d');
        }

        if (!is_string($date) || trim($date) === '') {
            return null;
        }

        $date = trim($date);

        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $date)) {
            $parsed = \DateTime::createFromFormat('!Y-m-d', $date);

            return ($parsed && $parsed->format('Y-m-d') === $date) ? $date : null;
        }

        try {
            // Fecha ISO con zona (p. ej. un Date serializado por el navegador): se lleva a la hora de Lima.
            return Carbon::parse($date)->setTimezone(config('app.timezone'))->format('Y-m-d');
        } catch (\Throwable $e) {
            return null;
        }
    }
}
