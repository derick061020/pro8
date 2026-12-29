<?php

namespace Modules\Hotel\Http\Controllers;

use App\Models\Tenant\Company;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Person;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Hotel\Models\HotelRent;

/**
 * Ficha de registro del huésped firmada con el dedo (Junior, 29/12/2026).
 * La firma (PNG en base64) se guarda en la propia estadía; el PDF la incluye.
 */
class HotelRegistrationCardController extends Controller
{
    private const REASONS = ['trabajo' => 'Trabajo', 'visita' => 'Visita', 'turismo' => 'Turismo', 'salud' => 'Salud',
        'estudio' => 'Estudios', 'estudios' => 'Estudios', 'negocios' => 'Negocios', 'familia' => 'Familia', 'otros' => 'Otros'];

    /** Datos para el diálogo de firma. */
    public function data($rentId)
    {
        $rent = HotelRent::with('room')->findOrFail($rentId);
        $info = $this->info($rent);

        return [
            'success'   => true,
            'ready'     => $this->hasColumns(),
            'card'      => $info,
            'signed'    => $this->hasColumns() && !empty($rent->registration_signature),
            'signed_at' => $this->hasColumns() && $rent->registration_signed_at
                ? Carbon::parse($rent->registration_signed_at)->format('d/m/Y H:i') : null,
        ];
    }

    /** Guarda (o reemplaza) la firma. */
    public function sign(Request $request, $rentId)
    {
        if (!$this->hasColumns()) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos.'];
        }
        $signature = (string) $request->input('signature');
        if (!preg_match('#^data:image/png;base64,([A-Za-z0-9+/=]+)$#', $signature, $m)) {
            return response(['success' => false, 'message' => 'Firma inválida.'], 422);
        }
        $png = base64_decode($m[1], true);
        if ($png === false || strlen($png) < 200 || strlen($png) > 2 * 1024 * 1024 || substr($png, 0, 8) !== "\x89PNG\r\n\x1a\n") {
            return response(['success' => false, 'message' => 'Firma inválida.'], 422);
        }
        $rent = HotelRent::findOrFail($rentId);
        DB::connection('tenant')->table('hotel_rents')->where('id', $rent->id)->update([
            'registration_signature' => $signature,
            'registration_signed_at' => now(),
        ]);

        return ['success' => true, 'message' => 'Firma guardada.'];
    }

    /** PDF de la ficha (con la firma si ya firmó). */
    public function pdf($rentId)
    {
        $rent = HotelRent::with('room.category')->findOrFail($rentId);
        $info = $this->info($rent);
        $company = Company::first();
        $establishment = Establishment::find(optional($rent->room)->establishment_id ?: $rent->establishment_id);

        $signaturePath = null;
        if ($this->hasColumns() && !empty($rent->registration_signature)
            && preg_match('#^data:image/png;base64,(.+)$#', $rent->registration_signature, $m)) {
            $signaturePath = tempnam(sys_get_temp_dir(), 'firma') . '.png';
            file_put_contents($signaturePath, base64_decode($m[1]));
        }
        $logoPath = (!empty($company->logo) && file_exists(public_path('storage/uploads/logos/' . $company->logo)))
            ? public_path('storage/uploads/logos/' . $company->logo) : null;

        // Encabezado como en la factura: casa principal y sucursales (Junior 29/12)
        $place = function ($e) {
            $parts = array_filter([
                optional($e->district)->description,
                optional($e->province)->description,
                optional($e->department)->description,
            ]);

            return $parts ? ' - ' . implode(', ', $parts) : '';
        };
        $branches = [];
        foreach (Establishment::with(['district', 'province', 'department'])->orderBy('code')->get() as $e) {
            $isMain = (string) $e->code === '0000';
            $address = $isMain ? $e->address : ($e->trade_address && $e->trade_address !== '-' ? $e->trade_address : $e->address);
            if (!$address || $address === '-') {
                continue;
            }
            $branches[] = [
                'label'   => $isMain ? 'Principal' : 'Sucursal',
                'name'    => $e->description,
                'address' => $address . $place($e),
            ];
        }

        $code = 'F-' . str_pad((string) $rent->id, 6, '0', STR_PAD_LEFT);
        $html = view('hotel::rent.registration_card_pdf', [
            'card'          => $info,
            'code'          => $code,
            'company'       => $company,
            'establishment' => $establishment,
            'hotelName'     => optional($establishment)->description ?: (optional($company)->trade_name ?: optional($company)->name),
            'logoPath'      => $logoPath,
            'branches'      => $branches,
            'signaturePath' => $signaturePath,
            'signedAt'      => $this->hasColumns() && $rent->registration_signed_at
                ? Carbon::parse($rent->registration_signed_at)->format('d/m/Y H:i') : null,
            'printedAt'     => now()->format('d/m/Y H:i'),
        ])->render();

        $pdf = new \Mpdf\Mpdf([
            'mode' => 'utf-8', 'format' => 'A4', 'default_font' => 'dejavusanscondensed',
            'margin_top' => 12, 'margin_bottom' => 12, 'margin_left' => 14, 'margin_right' => 14,
        ]);
        $pdf->SetTitle('Ficha de registro ' . $code);
        $pdf->WriteHTML($html);
        $out = $pdf->Output('', \Mpdf\Output\Destination::STRING_RETURN);
        if ($signaturePath) {
            @unlink($signaturePath);
        }
        $file = 'Ficha-registro-hab-' . preg_replace('/[^A-Za-z0-9-]/', '', (string) optional($rent->room)->name) . '-' . $code . '.pdf';

        return response($out, 200, [
            'Content-Type'        => 'application/pdf',
            'Content-Disposition' => 'inline; filename="' . $file . '"',
        ]);
    }

    private function hasColumns(): bool
    {
        static $has = null;

        return $has ?? ($has = Schema::connection('tenant')->hasColumn('hotel_rents', 'registration_signature'));
    }

    private function info(HotelRent $rent): array
    {
        $customer = $rent->customer ?: (object) [];
        $person = $rent->customer_id
            ? Person::with('nationality', 'country')->find($rent->customer_id) : null;
        $guests = app(HotelReservationRelationController::class)->guests($rent);
        $unit = ['hour' => ['hora', 'horas'], 'month' => ['mes', 'meses']][$rent->rental_period_type] ?? ['noche', 'noches'];
        $duration = (int) ($rent->duration ?: 1);

        return [
            'rent_id'     => $rent->id,
            'room'        => optional($rent->room)->name,
            'category'    => optional(optional($rent->room)->category)->description,
            'name'        => $customer->name ?? ($guests[0]['name'] ?? ''),
            'doc'         => $guests[0]['doc'] ?? 'Documento',
            'number'      => $customer->number ?? ($guests[0]['number'] ?? ''),
            'nationality' => $person ? mb_strtoupper((string) (optional($person->nationality)->description ?: optional($person->country)->description ?: '')) : '',
            'address'     => $person ? (string) $person->address : (string) ($customer->address ?? ''),
            'phone'       => $person ? (string) $person->telephone : (string) ($customer->telephone ?? ''),
            'email'       => $person ? (string) $person->email : (string) ($customer->email ?? ''),
            'plate'       => (string) $rent->license_plate,
            'reason'      => self::REASONS[strtolower((string) $rent->travel_reason)] ?? (string) $rent->travel_reason,
            'input'       => $rent->input_date ? Carbon::parse($rent->input_date)->format('d/m/Y') . ' ' . substr((string) $rent->input_time, 0, 5) : '',
            'output'      => $rent->output_date ? Carbon::parse($rent->output_date)->format('d/m/Y') . ' ' . substr((string) $rent->output_time, 0, 5) : '',
            'duration'    => $duration . ' ' . ($duration === 1 ? $unit[0] : $unit[1]),
            'adults'      => (int) $rent->adults,
            'children'    => (int) $rent->children,
            'companions'  => array_values(array_filter($guests, function ($g) {
                return empty($g['is_main']);
            })),
        ];
    }
}
