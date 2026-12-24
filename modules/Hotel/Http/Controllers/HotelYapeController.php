<?php

namespace Modules\Hotel\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Avisos de Yape (Junior, 24/12).
 *
 * En el celular Android que recibe los Yape del hotel, una app que lee notificaciones
 * (MacroDroid, gratis) manda cada notificación de Yape/Plin a
 * POST /hotel-yape/webhook/{token}. Aquí se saca el nombre y el monto, se guarda, y la
 * recepción/caja lo ve al instante (aviso con sonido en todas las pantallas) y en
 * Hoteles → Avisos de Yape.
 */
class HotelYapeController extends Controller
{
    private const TABLE = 'hotel_yape_notifications';

    private function hasTable(): bool
    {
        return Schema::connection('tenant')->hasTable(self::TABLE);
    }

    private function table()
    {
        return DB::connection('tenant')->table(self::TABLE);
    }

    /** Token del webhook (se crea la primera vez). */
    public static function token(bool $regenerate = false): string
    {
        $settings = HotelSettingsController::current();
        $token = (string) ($settings['yape_token'] ?? '');
        if ($regenerate || strlen($token) < 20) {
            $token = Str::random(40);
            HotelSettingsController::saveKeys(['yape_token' => $token]);
        }

        return $token;
    }

    private function webhookUrl(): string
    {
        return rtrim(request()->getSchemeAndHttpHost(), '/') . '/hotel-yape/webhook/' . self::token();
    }

    private function isAdmin(): bool
    {
        return optional(auth()->user())->type === 'admin';
    }

    // ------------------------------------------------------------ webhook (sin sesión)

    public function webhook(Request $request, $token)
    {
        $stored = (string) (HotelSettingsController::current()['yape_token'] ?? '');
        // si en MacroDroid pegaron algo más detrás de la URL (p. ej. {not_title}), se usa solo el token
        $token = substr((string) $token, 0, strlen($stored) ?: 40);
        if (strlen($stored) < 20 || !hash_equals($stored, (string) $token)) {
            return response()->json(['ok' => false], 401);
        }
        if (!$this->hasTable()) {
            return response()->json(['ok' => false, 'message' => 'Falta actualizar la base de datos'], 503);
        }

        // MacroDroid manda lo que se configure; se aceptan varios nombres de campo
        $title = trim((string) ($request->input('title') ?? $request->input('not_title') ?? ''));
        $text = trim((string) ($request->input('text') ?? $request->input('notification') ?? $request->input('message') ?? ''));
        $appName = trim((string) ($request->input('app') ?? $request->input('package') ?? ''));
        if ($text === '' && $title === '') {
            return response()->json(['ok' => false, 'message' => 'Sin texto'], 422);
        }

        $parsed = self::parse($title, $text, $appName);
        // "Probar acciones" de MacroDroid manda las variables sin reemplazar ([notification]):
        // se guarda como prueba para que en el sistema se vea que la conexión funciona
        if (!$parsed['amount'] && preg_match('/[\[{](not_title|notification|not_app_name|not_text)[\]}]/i', $title . ' ' . $text)) {
            $id = $this->table()->insertGetId([
                'app'         => 'prueba',
                'payer_name'  => 'PRUEBA DESDE EL CELULAR',
                'amount'      => 0,
                'raw_title'   => Str::limit($title, 1000, ''),
                'raw_text'    => 'Conexión del celular OK (prueba de MacroDroid)',
                'device'      => Str::limit((string) $request->input('device', ''), 80, ''),
                'received_at' => Carbon::now(),
                'created_at'  => Carbon::now(),
                'updated_at'  => Carbon::now(),
            ]);

            return response()->json(['ok' => true, 'test' => true, 'id' => $id]);
        }
        if (!$parsed['amount']) {
            // no es un abono (p. ej. "Yape actualizado"): se ignora sin error para la app
            return response()->json(['ok' => true, 'ignored' => true]);
        }

        // la app a veces dispara dos veces la misma notificación
        $since = Carbon::now()->subMinutes(3);
        $dup = $this->table()
            ->where('received_at', '>=', $since)
            ->where('amount', $parsed['amount'])
            ->where('raw_text', $text)
            ->exists();
        if ($dup) {
            return response()->json(['ok' => true, 'duplicate' => true]);
        }

        $id = $this->table()->insertGetId([
            'app'           => $parsed['app'],
            'payer_name'    => $parsed['name'],
            'amount'        => $parsed['amount'],
            'security_code' => $parsed['code'],
            'raw_title'     => Str::limit($title, 1000, ''),
            'raw_text'      => Str::limit($text, 2000, ''),
            'device'        => Str::limit((string) $request->input('device', ''), 80, ''),
            'received_at'   => Carbon::now(),
            'created_at'    => Carbon::now(),
            'updated_at'    => Carbon::now(),
        ]);

        return response()->json(['ok' => true, 'id' => $id]);
    }

    /**
     * Saca app, nombre, monto y código de seguridad del texto de la notificación.
     * Ejemplos: "Yape! JUAN PEREZ te envió un pago por S/ 15. El cód. de seguridad es: 123",
     * "Juan P. te yapeó S/ 10.00", "Te plinearon S/ 20.00 de María López".
     */
    public static function parse(string $title, string $text, string $appName = ''): array
    {
        $all = trim($title . ' ' . $text);
        $amount = null;
        if (preg_match('/S\/\.?\s*([0-9]{1,3}(?:[.,][0-9]{3})*(?:[.,][0-9]{1,2})?|[0-9]+(?:[.,][0-9]{1,2})?)/iu', $all, $m)) {
            $raw = $m[1];
            // "1,250.50" / "1.250,50" / "15.5" / "15,50"
            if (preg_match('/^\d{1,3}([.,]\d{3})+([.,]\d{1,2})?$/', $raw)) {
                $raw = preg_replace('/[.,](?=\d{3}(\D|$))/', '', $raw);
            }
            $amount = round((float) str_replace(',', '.', $raw), 2);
            if ($amount <= 0) {
                $amount = null;
            }
        }

        $name = null;
        $patterns = [
            '/Yape!?\s*(.+?)\s+te\s+(?:envi[oó]|yape[oó])/iu',
            '/^(.+?)\s+te\s+(?:envi[oó]|yape[oó]|plin[eé][oó])/iu',
            '/\bde\s+([A-ZÁÉÍÓÚÑ][^\d\.\n]{2,60}?)(?:\.|,|$|\s+por\b|\s+el\b)/u',
        ];
        foreach ($patterns as $p) {
            if (preg_match($p, $text, $m) || preg_match($p, $all, $m)) {
                $candidate = trim($m[1], " .:-!¡");
                $candidate = preg_replace('/^(Yape!?|Plin!?|Confirmaci[oó]n de pago)\s*/iu', '', $candidate);
                if ($candidate !== '' && mb_strlen($candidate) <= 80 && !preg_match('/S\//', $candidate)) {
                    $name = $candidate;
                    break;
                }
            }
        }

        $code = null;
        if (preg_match('/seguridad\s*(?:es)?\s*:?\s*(\d{3,6})/iu', $all, $m)) {
            $code = $m[1];
        }

        $isPlin = preg_match('/plin/iu', $all . ' ' . $appName);

        return [
            'app'    => $isPlin ? 'plin' : 'yape',
            'name'   => $name,
            'amount' => $amount,
            'code'   => $code,
        ];
    }

    // ------------------------------------------------------------ panel

    public function index()
    {
        return view('hotel::yape.index');
    }

    private function row($r): array
    {
        return [
            'id'          => (int) $r->id,
            'app'         => $r->app,
            'payer_name'  => $r->payer_name,
            'amount'      => (float) $r->amount,
            'code'        => $r->security_code,
            'text'        => $r->raw_text,
            'received_at' => $r->received_at ? Carbon::parse($r->received_at)->format('Y-m-d H:i:s') : null,
            'checked'     => (bool) $r->checked_at,
            'checked_by'  => $r->checked_by_name ?? null,
            'checked_at'  => $r->checked_at ? Carbon::parse($r->checked_at)->format('H:i') : null,
        ];
    }

    public function data(Request $request)
    {
        $enabled = (bool) (HotelSettingsController::current()['yape_alerts'] ?? true);
        if (!$this->hasTable()) {
            return ['success' => true, 'ready' => false, 'records' => [], 'enabled' => $enabled];
        }
        $date = $request->input('date') ?: Carbon::now()->toDateString();
        $rows = $this->table()
            ->leftJoin('users', 'users.id', '=', self::TABLE . '.checked_by')
            ->whereDate(self::TABLE . '.received_at', $date)
            ->orderByDesc(self::TABLE . '.id')
            ->get([self::TABLE . '.*', 'users.name as checked_by_name']);
        $records = $rows->map(function ($r) {
            return $this->row($r);
        })->values();

        return [
            'success'   => true,
            'ready'     => true,
            'enabled'   => $enabled,
            'date'      => $date,
            'records'   => $records,
            // los avisos de prueba no suman
            'total'     => round($records->where('app', '!=', 'prueba')->sum('amount'), 2),
            'pending'   => $records->where('checked', false)->count(),
            'is_admin'  => $this->isAdmin(),
            'webhook'   => $this->isAdmin() ? $this->webhookUrl() : null,
        ];
    }

    /** Lo nuevo desde el último id visto (el aviso global consulta cada pocos segundos). */
    public function latest(Request $request)
    {
        if (!$this->hasTable() || !(HotelSettingsController::current()['yape_alerts'] ?? true)) {
            return ['success' => true, 'enabled' => false, 'records' => [], 'last_id' => 0];
        }
        $after = (int) $request->input('after', 0);
        $lastId = (int) $this->table()->max('id');
        if ($after <= 0) {
            // primera carga: no se repiten los avisos viejos
            return ['success' => true, 'enabled' => true, 'records' => [], 'last_id' => $lastId];
        }
        $rows = $this->table()->where('id', '>', $after)
            ->where('received_at', '>=', Carbon::now()->subHours(6))
            ->orderBy('id')->limit(20)->get();

        return [
            'success' => true,
            'enabled' => true,
            'records' => $rows->map(function ($r) {
                return $this->row($r);
            })->values(),
            'last_id' => $lastId,
        ];
    }

    public function check($id)
    {
        if (!$this->hasTable()) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos.'];
        }
        $this->table()->where('id', $id)->update([
            'checked_by' => auth()->id(),
            'checked_at' => Carbon::now(),
            'updated_at' => Carbon::now(),
        ]);

        return ['success' => true];
    }

    public function regenerate()
    {
        if (!$this->isAdmin()) {
            return ['success' => false, 'message' => 'Solo el administrador.'];
        }
        self::token(true);

        return ['success' => true, 'webhook' => $this->webhookUrl()];
    }

    /** Aviso de prueba (para comprobar que suena) sin pasar por el celular. */
    public function test()
    {
        if (!$this->isAdmin()) {
            return ['success' => false, 'message' => 'Solo el administrador.'];
        }
        if (!$this->hasTable()) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos.'];
        }
        $id = $this->table()->insertGetId([
            'app'         => 'prueba',
            'payer_name'  => 'PRUEBA DEL SISTEMA',
            'amount'      => 1,
            'raw_title'   => 'Prueba',
            'raw_text'    => 'Yape! PRUEBA DEL SISTEMA te envió un pago por S/ 1 (aviso de prueba)',
            'received_at' => Carbon::now(),
            'checked_by'  => auth()->id(),
            'checked_at'  => Carbon::now(),
            'created_at'  => Carbon::now(),
            'updated_at'  => Carbon::now(),
        ]);

        return ['success' => true, 'id' => $id];
    }
}
