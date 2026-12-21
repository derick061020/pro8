<?php

namespace Modules\Hotel\Services;

use App\Models\Tenant\Person;
use Modules\Hotel\Models\HotelRent;

/**
 * Al guardar una estadía o reserva (pedido de Junior, 19/12/2026):
 *  - el celular escrito en el check-in queda en la ficha del titular (lo usan los
 *    avisos por WhatsApp: hora de salida, recordatorio de reserva, comprobante);
 *  - los acompañantes con documento quedan registrados en Clientes (antes solo
 *    el titular; los familiares solo vivían dentro de la estadía).
 *
 * Nunca debe romper el guardado de la estadía: todo va en try/catch.
 */
class HotelGuestRegistry
{
    public static function sync(HotelRent $rent): void
    {
        try {
            self::titularPhone($rent);
        } catch (\Throwable $e) {
            report($e);
        }
        try {
            self::companions($rent);
        } catch (\Throwable $e) {
            report($e);
        }
    }

    private static function titularPhone(HotelRent $rent): void
    {
        $customer = $rent->customer;
        $phone = trim((string) ($customer->telephone ?? ''));
        if (!$rent->customer_id || $phone === '' || strlen(preg_replace('/\D/', '', $phone)) < 9) {
            return;
        }
        $person = Person::find($rent->customer_id);
        if ($person && trim((string) $person->telephone) !== $phone) {
            $person->telephone = $phone;
            $person->save();
        }
    }

    private static function companions(HotelRent $rent): void
    {
        $titular = (string) ($rent->customer->number ?? '');
        foreach ((array) ($rent->data_persons ?: []) as $p) {
            $p = (array) $p;
            $typeId = (string) ($p['identity_document_type_id'] ?? '1');
            $number = trim((string) ($p['number'] ?? ''));
            $name = trim((string) ($p['name'] ?? ''));
            if (in_array($typeId, ['1', '6'], true)) {
                $number = preg_replace('/\D/', '', $number);
            }
            $valid = $typeId === '1' ? strlen($number) === 8 : ($typeId === '6' ? strlen($number) === 11 : strlen($number) >= 3);
            if (!$valid || $name === '' || $number === $titular || $typeId === '0') {
                continue;
            }
            if (Person::where('type', 'customers')->where('number', $number)->exists()) {
                continue;
            }
            $person = new Person();
            $person->type = 'customers';
            $person->identity_document_type_id = $typeId;
            $person->number = $number;
            $person->name = mb_substr($name, 0, 250);
            $person->country_id = 'PE';
            if (!empty($p['telephone'])) {
                $person->telephone = (string) $p['telephone'];
            }
            $person->save();
        }
    }
}
