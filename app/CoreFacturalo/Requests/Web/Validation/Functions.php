<?php

namespace App\CoreFacturalo\Requests\Web\Validation;

use App\Models\Tenant\{
    Configuration,
    Establishment,
    Document,
    Series,
    Person,
    Item
};
use App\Services\SeriesCodeGenerator;
use Exception;

class Functions
{
    public static function establishment($inputs)
    {
        $establishment = Establishment::where('code', $inputs['code'])->first();

        if ($establishment) {
            return $establishment->id;
        }

        throw new Exception("El código ingresado del establecimiento es incorrecto.");
    }

    public static function validateSeries($inputs)
    {
        $series = Series::query()
            ->where('number', $inputs['series'])
            ->where('document_type_id', $inputs['document_type_id'])
            ->where('establishment_id', $inputs['establishment_id'])
            ->first();

        if (!$series) {
            throw new Exception("La serie ingresada {$inputs['series']}, es incorrecta.");
        }

        self::validateNrusSeries($series);
    }

    public static function person($inputs, $type)
    {
        if (isset($inputs['id'])) return Person::find($inputs['id'])->id;

        $district_id = $inputs['district_id'];
        $province_id = ($district_id) ? substr($district_id, 0, 4) : null;
        $department_id = ($district_id) ? substr($district_id, 0, 2) : null;

        $person = Person::updateOrCreate([
            'type' => $type,
            'identity_document_type_id' => $inputs['identity_document_type_id'],
            'number' => $inputs['number'],
        ], [
            'name' => $inputs['name'],
            'trade_name' => $inputs['trade_name'],
            'country_id' => $inputs['country_id'],
            'department_id' => $department_id,
            'province_id' => $province_id,
            'district_id' => $district_id,
            'address' => $inputs['address'],
            'email' => $inputs['email'],
            'telephone' => $inputs['telephone'],
        ]);

        return $person->id;
    }

    public static function item($inputs)
    {
        $item = Item::updateOrCreate([
            'internal_id' => $inputs['internal_id'],
        ], [
            'description' => $inputs['description'],
            'item_type_id' => $inputs['item_type_id'],
            'item_code' => $inputs['item_code'],
            'item_code_gs1' => $inputs['item_code_gs1'],
            'unit_type_id' => $inputs['unit_type_id'],
            'currency_type_id' => $inputs['currency_type_id'],
            'unit_price' => $inputs['unit_price'],
        ]);

        return $item->id;
    }

    public static function findAffectedDocumentByExternalId($external_id)
    {
        $document = Document::where('external_id', $external_id)
            ->first();

        if (!$document) {
            throw new Exception("No se encontró el documento con código externo {$external_id}.");
        }
        return $document;
    }

    public static function findSeries($inputs)
    {
        if (array_key_exists('series_id', $inputs)) {
            $series = Series::find($inputs['series_id']);
            self::validateNrusSeries($series);
            return $series;
        }
        if (key_exists('series', $inputs)) {
            // si es string se busca directamente
            if(is_string($inputs['series'])) {
                // dd($inputs['series']);
                $series = Series::query()
                    ->where('number', $inputs['series'])
                    ->where('document_type_id', $inputs['document_type_id'])
                    ->where('establishment_id', $inputs['establishment_id'])
                    ->first();
                self::validateNrusSeries($series);
                return $series;
            }
            // si es array debe existir series_id para ser seleccionada
            if(is_array($inputs['series'])) {
                if (key_exists('series_id', $inputs)) {
                    $series = Series::find($inputs['series_id']);
                    self::validateNrusSeries($series);
                    return $series;
                }
                // si no, se utiliza la primera iteración (no debería llegar a este caso)
                $series = Series::find($inputs['series'][0]['id']);
                self::validateNrusSeries($series);
                return $series;
            }
        }
        throw new Exception("Problemas para identificar la serie para el documento");
        // if (key_exists('series', $inputs)) {
        //     return Series::query()
        //         ->where('number', $inputs['series'])
        //         ->where('document_type_id', $inputs['document_type_id'])
        //         ->where('establishment_id', $inputs['establishment_id'])
        //         ->first();
        // } else {
        //     if (!$inputs['series_id']) throw new Exception("La serie no existe");
        //     return Series::find($inputs['series_id']);
        // }
    }

    private static function validateNrusSeries($series): void
    {
        if (! $series || ! (bool) optional(Configuration::first())->isNrus()) {
            return;
        }

        if (! SeriesCodeGenerator::nrusAllowsSeries($series->document_type_id, $series->number)) {
            throw new Exception(SeriesCodeGenerator::NRUS_SERIES_ERROR);
        }
    }

    public static function findAffectedDocument($inputs)
    {
        return Document::find($inputs['affected_document_id']);
    }

    /**
     * Total del comprobante en soles: si se emite en otra moneda se convierte con el
     * tipo de cambio, porque el tope de S/ 700 de la boleta es en soles.
     *
     * @param array $inputs
     * @return float
     */
    public static function totalInPen($inputs)
    {
        $total = (float) ($inputs['total'] ?? 0);
        $currency_type_id = $inputs['currency_type_id'] ?? 'PEN';

        if ($currency_type_id === 'PEN') {
            return $total;
        }

        $exchange_rate_sale = (float) ($inputs['exchange_rate_sale'] ?? 0);

        if ($exchange_rate_sale <= 0) {
            throw new Exception('El tipo de cambio es obligatorio para comprobantes en moneda extranjera.');
        }

        return $total * $exchange_rate_sale;
    }

    public static function DNI($inputs)
    {

        if (($inputs['document_type_id'] == '03') && self::totalInPen($inputs) > 700) {
            $person = Person::query()
                ->with('identity_document_type')
                ->find($inputs['customer_id'] ?? null);

            if (!$person) {
                throw new Exception('No se encontró el cliente seleccionado. Verifique que exista y no haya sido eliminado.');
            }

            if (self::isNonDomiciled($person)) {
                self::validateNonDomiciledInternalSale($inputs);
                return;
            }

            if (!in_array($person->identity_document_type_id, ['1', '6', '4', '7'], true)) {
                throw new Exception("El tipo doc. identidad {$person->identity_document_type->description} del cliente no es valido.");
            }
        }

    }

    /**
     * Cliente no domiciliado sin RUC (tipo doc. identidad 0).
     *
     * @param Person $person
     * @return bool
     */
    public static function isNonDomiciled($person)
    {
        return (string) $person->identity_document_type_id === '0'
            && !$person->isVariousClients();
    }

    /**
     * La boleta a un no domiciliado puede superar los S/ 700 solo como venta interna (0101).
     *
     * @param array $inputs
     * @return void
     * @throws Exception
     */
    public static function validateNonDomiciledInternalSale($inputs)
    {
        if (($inputs['operation_type_id'] ?? null) !== '0101') {
            throw new Exception('Para un cliente no domiciliado con monto mayor a S/ 700, la boleta debe ser de tipo de operación Venta interna.');
        }
    }

    public static function identityDocumentTypeInvoice($inputs)
    {

        $person = Person::find($inputs['customer_id'] ?? null);

        if (!$person) {
            throw new Exception('No se encontró el cliente seleccionado. Verifique que exista y no haya sido eliminado.');
        }

        if (($inputs['operation_type_id'] == '0101')) {
            if (($inputs['document_type_id'] == '01')) {
                if (!in_array($person->identity_document_type_id, ['6'], true)) throw new Exception("El tipo doc. identidad {$person->identity_document_type->description} del cliente no es válido.");
            }
        }

        // if ($inputs['document_type_id'] === '01') {
        //     if (!in_array($person->identity_document_type_id, ['6'], true)) {
        //         throw new Exception("El tipo doc. identidad {$person->identity_document_type->description} del cliente no es válido.");
        //     }
        // }

        if ($inputs['document_type_id'] === '03') {
            if (self::totalInPen($inputs) >= 700) {
                if (self::isNonDomiciled($person)) {
                    self::validateNonDomiciledInternalSale($inputs);
                } elseif ($person->isVariousClients()) {
                    throw new Exception("El tipo doc. identidad {$person->identity_document_type->description} del cliente no es válido, el monto supera el monto base.");
                }
            }
        }

    }

}
