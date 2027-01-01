<?php

namespace Modules\Hotel\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Asistencia del personal (Junior 01/01/2027, S/ 50).
 *
 * - Hoteles → Marcar asistencia: el trabajador pone su PIN y marca Entrada o Salida. Solo desde
 *   las PCs de recepción que el administrador autorizó (token guardado en ese navegador), para
 *   que nadie marque desde su casa o su celular. Las PCs no tienen cámara: sin foto.
 * - Hoteles → Asistencia (administrador): personal con PIN y horario, PCs autorizadas, reporte
 *   por día con entrada/salida, horas, tardanzas y faltas, corrección manual y Excel (CSV).
 */
class HotelAttendanceController extends Controller
{
    private const MAX_PIN_TRIES = 5;

    private function db()
    {
        return DB::connection('tenant');
    }

    private function ready(): bool
    {
        try {
            return Schema::connection('tenant')->hasTable('hotel_attendances');
        } catch (\Throwable $e) {
            return false;
        }
    }

    private function isAdmin(): bool
    {
        return optional(auth()->user())->type === 'admin';
    }

    private function denied()
    {
        return response()->json(['success' => false, 'message' => 'Solo un administrador puede hacer esto.'], 403);
    }

    private function notReady(): array
    {
        return ['success' => false, 'message' => 'Falta actualizar la base de datos de esta empresa (asistencia).'];
    }

    private function branches()
    {
        return $this->db()->table('establishments')->orderBy('id')->get(['id', 'description as name']);
    }

    // ------------------------------------------------------------------ páginas

    public function index()
    {
        return view('hotel::attendance.index');
    }

    public function kiosk()
    {
        return view('hotel::attendance.kiosk');
    }

    // ------------------------------------------------------------------ personal

    public function staff()
    {
        if (!$this->ready()) {
            return ['success' => true, 'ready' => false, 'records' => [], 'branches' => $this->branches(), 'is_admin' => $this->isAdmin()];
        }
        $records = $this->db()->table('hotel_staff')->orderByDesc('active')->orderBy('name')->get()
            ->map(function ($s) {
                return $this->staffRow($s);
            });

        return ['success' => true, 'ready' => true, 'records' => $records, 'branches' => $this->branches(), 'is_admin' => $this->isAdmin()];
    }

    private function staffRow($s): array
    {
        return [
            'id'                => (int) $s->id,
            'name'              => $s->name,
            'establishment_id'  => $s->establishment_id ? (int) $s->establishment_id : null,
            'start_time'        => substr((string) $s->start_time, 0, 5),
            'end_time'          => substr((string) $s->end_time, 0, 5),
            'tolerance_minutes' => (int) $s->tolerance_minutes,
            'work_days'         => array_values(array_map('intval', array_filter(explode(',', (string) $s->work_days)))),
            'active'            => (bool) $s->active,
        ];
    }

    public function saveStaff(Request $request)
    {
        if (!$this->isAdmin()) {
            return $this->denied();
        }
        if (!$this->ready()) {
            return $this->notReady();
        }
        $id = (int) $request->input('id');
        $request->validate([
            'name'              => 'required|string|max:150',
            'establishment_id'  => 'nullable|integer',
            'pin'               => ($id ? 'nullable' : 'required') . '|digits:4',
            'start_time'        => ['required', 'regex:/^\d{2}:\d{2}$/'],
            'end_time'          => ['required', 'regex:/^\d{2}:\d{2}$/'],
            'tolerance_minutes' => 'nullable|integer|min:0|max:120',
            'work_days'         => 'required|array|min:1',
            'work_days.*'       => 'integer|min:1|max:7',
            'active'            => 'boolean',
        ], [
            'pin.required'       => 'Ponga un PIN de 4 dígitos.',
            'pin.digits'         => 'El PIN debe tener 4 dígitos.',
            'work_days.required' => 'Marque al menos un día de trabajo.',
        ]);

        $pin = (string) $request->input('pin', '');
        if ($pin !== '' && $this->findByPin($pin, $id ?: null)) {
            return response()->json(['success' => false, 'message' => 'Ese PIN ya lo usa otro trabajador. Elija otro.'], 422);
        }

        $days = collect($request->input('work_days'))->map(function ($d) {
            return (int) $d;
        })->unique()->sort()->values()->all();
        $data = [
            'name'              => trim($request->input('name')),
            'establishment_id'  => $request->input('establishment_id') ?: null,
            'start_time'        => $request->input('start_time') . ':00',
            'end_time'          => $request->input('end_time') . ':00',
            'tolerance_minutes' => (int) $request->input('tolerance_minutes', 10),
            'work_days'         => implode(',', $days),
            'active'            => $request->boolean('active', true),
            'updated_at'        => now(),
        ];
        if ($pin !== '') {
            $data['pin_hash'] = Hash::make($pin);
        }

        if ($id) {
            $this->db()->table('hotel_staff')->where('id', $id)->update($data);
        } else {
            $data['created_at'] = now();
            $id = $this->db()->table('hotel_staff')->insertGetId($data);
        }

        return ['success' => true, 'message' => 'Trabajador guardado.', 'id' => $id];
    }

    public function deleteStaff($id)
    {
        if (!$this->isAdmin()) {
            return $this->denied();
        }
        if (!$this->ready()) {
            return $this->notReady();
        }
        // con marcas se desactiva (el reporte histórico se conserva); sin marcas se borra
        if ($this->db()->table('hotel_attendances')->where('hotel_staff_id', $id)->exists()) {
            $this->db()->table('hotel_staff')->where('id', $id)->update(['active' => false, 'updated_at' => now()]);

            return ['success' => true, 'message' => 'Tiene marcas registradas: se desactivó (ya no puede marcar) y su historial se conserva.'];
        }
        $this->db()->table('hotel_staff')->where('id', $id)->delete();

        return ['success' => true, 'message' => 'Trabajador eliminado.'];
    }

    private function findByPin(string $pin, ?int $exceptId = null)
    {
        $rows = $this->db()->table('hotel_staff')->where('active', true)
            ->when($exceptId, function ($q) use ($exceptId) {
                $q->where('id', '!=', $exceptId);
            })->get();
        foreach ($rows as $row) {
            if (Hash::check($pin, $row->pin_hash)) {
                return $row;
            }
        }

        return null;
    }

    // ------------------------------------------------------------------ PCs autorizadas

    public function devices()
    {
        if (!$this->isAdmin()) {
            return $this->denied();
        }
        if (!$this->ready()) {
            return ['success' => true, 'records' => []];
        }
        $names = $this->branches()->pluck('name', 'id');
        $records = $this->db()->table('hotel_attendance_devices')->orderBy('id')->get()->map(function ($d) use ($names) {
            return [
                'id'           => (int) $d->id,
                'label'        => $d->label,
                'branch'       => $d->establishment_id ? ($names[$d->establishment_id] ?? '') : '',
                'last_used_at' => $d->last_used_at ? Carbon::parse($d->last_used_at)->format('d/m/Y H:i') : null,
                'created_at'   => Carbon::parse($d->created_at)->format('d/m/Y H:i'),
            ];
        });

        return ['success' => true, 'records' => $records];
    }

    /** Autoriza el navegador desde el que se pide: devuelve el token una sola vez. */
    public function authorizeDevice(Request $request)
    {
        if (!$this->isAdmin()) {
            return $this->denied();
        }
        if (!$this->ready()) {
            return $this->notReady();
        }
        $request->validate(['label' => 'required|string|max:100', 'establishment_id' => 'nullable|integer'], [
            'label.required' => 'Ponga un nombre a esta PC (ej. Recepción Buendía II).',
        ]);
        $token = Str::random(48);
        $id = $this->db()->table('hotel_attendance_devices')->insertGetId([
            'label'            => trim($request->input('label')),
            'token_hash'       => hash('sha256', $token),
            'establishment_id' => $request->input('establishment_id') ?: optional(auth()->user())->establishment_id,
            'created_by'       => auth()->id(),
            'created_at'       => now(),
            'updated_at'       => now(),
        ]);

        return ['success' => true, 'message' => 'Esta PC ya puede marcar asistencia.', 'id' => $id, 'token' => $token];
    }

    public function revokeDevice($id)
    {
        if (!$this->isAdmin()) {
            return $this->denied();
        }
        if (!$this->ready()) {
            return $this->notReady();
        }
        $this->db()->table('hotel_attendance_devices')->where('id', $id)->delete();

        return ['success' => true, 'message' => 'Se quitó la autorización de esa PC.'];
    }

    private function deviceFromToken(?string $token)
    {
        if (!$token || strlen($token) < 20 || !$this->ready()) {
            return null;
        }

        return $this->db()->table('hotel_attendance_devices')->where('token_hash', hash('sha256', $token))->first();
    }

    /** La pantalla de marcar pregunta si este navegador está autorizado. */
    public function deviceStatus(Request $request)
    {
        if (!$this->ready()) {
            return ['success' => true, 'ready' => false, 'authorized' => false, 'is_admin' => $this->isAdmin()];
        }
        $device = $this->deviceFromToken($request->header('X-Attendance-Device') ?: $request->input('token'));
        $branch = $device && $device->establishment_id
            ? $this->db()->table('establishments')->where('id', $device->establishment_id)->value('description') : null;

        return [
            'success'    => true,
            'ready'      => true,
            'authorized' => (bool) $device,
            'label'      => $device->label ?? null,
            'branch'     => $branch,
            'is_admin'   => $this->isAdmin(),
            'branches'   => $this->isAdmin() ? $this->branches() : [],
            'user_branch' => optional(auth()->user())->establishment_id,
            'staff_count' => (int) $this->db()->table('hotel_staff')->where('active', true)->count(),
        ];
    }

    // ------------------------------------------------------------------ marcar

    public function mark(Request $request)
    {
        if (!$this->ready()) {
            return $this->notReady();
        }
        $request->validate(['pin' => 'required|digits:4', 'type' => 'required|in:in,out']);
        $device = $this->deviceFromToken($request->header('X-Attendance-Device') ?: $request->input('token'));
        if (!$device) {
            return ['success' => false, 'message' => 'Esta PC no está autorizada para marcar asistencia. Pídale al administrador que la autorice.'];
        }

        // después de varios PIN errados seguidos se bloquea un rato (que no adivinen PIN ajenos)
        $triesKey = 'attendance-tries:' . $this->db()->getDatabaseName() . ':' . $device->id;
        $tries = (int) Cache::get($triesKey, 0);
        if ($tries >= self::MAX_PIN_TRIES) {
            return ['success' => false, 'message' => 'Demasiados PIN incorrectos. Espere 5 minutos e intente de nuevo.'];
        }
        $staff = $this->findByPin((string) $request->input('pin'));
        if (!$staff) {
            Cache::put($triesKey, $tries + 1, now()->addMinutes(5));

            return ['success' => false, 'message' => 'PIN incorrecto.'];
        }
        Cache::forget($triesKey);

        $now = Carbon::now();
        $type = $request->input('type');
        $today = $this->db()->table('hotel_attendances')->where('hotel_staff_id', $staff->id)
            ->whereDate('marked_at', $now->toDateString())->orderBy('marked_at')->get();
        $last = $today->last();
        if ($type === 'in' && $last && $last->type === 'in') {
            return ['success' => false, 'message' => "{$this->firstName($staff->name)}, ya marcaste tu entrada a las " . Carbon::parse($last->marked_at)->format('H:i') . '. ¿Querías marcar tu salida?'];
        }
        if ($type === 'out' && (!$last || $last->type !== 'in')) {
            return ['success' => false, 'message' => "{$this->firstName($staff->name)}, primero marca tu entrada."];
        }
        // doble clic: la misma marca en menos de un minuto no se repite
        if ($last && $last->type === $type && $now->diffInSeconds(Carbon::parse($last->marked_at)) < 60) {
            return ['success' => false, 'message' => 'Ya quedó registrada hace un momento.'];
        }

        $this->db()->table('hotel_attendances')->insert([
            'hotel_staff_id'   => $staff->id,
            'establishment_id' => $device->establishment_id,
            'type'             => $type,
            'marked_at'        => $now,
            'device_id'        => $device->id,
            'ip'               => $request->ip(),
            'created_at'       => $now,
            'updated_at'       => $now,
        ]);
        $this->db()->table('hotel_attendance_devices')->where('id', $device->id)->update(['last_used_at' => $now]);

        $name = $this->firstName($staff->name);
        if ($type === 'in') {
            $late = $this->lateMinutes($staff, $now);
            $greeting = $now->hour < 12 ? 'Buenos días' : ($now->hour < 19 ? 'Buenas tardes' : 'Buenas noches');

            return [
                'success' => true,
                'type'    => 'in',
                'name'    => $staff->name,
                'time'    => $now->format('H:i'),
                'late'    => $late,
                'message' => "{$greeting}, {$name}. Entrada {$now->format('H:i')}" . ($late > 0 ? " — tardanza de {$late} min." : ' — ¡puntual!'),
            ];
        }

        $worked = $this->workedMinutes($today->push((object) ['type' => 'out', 'marked_at' => $now->toDateTimeString()]));

        return [
            'success' => true,
            'type'    => 'out',
            'name'    => $staff->name,
            'time'    => $now->format('H:i'),
            'worked'  => $this->hours($worked),
            'message' => "Hasta luego, {$name}. Salida {$now->format('H:i')} — hoy trabajaste {$this->hours($worked)}.",
        ];
    }

    private function firstName(string $name): string
    {
        $name = trim($name);

        return Str::title(mb_strtolower(explode(' ', $name)[0] ?: $name));
    }

    /** Minutos tarde: si pasó la tolerancia se cuenta desde la hora de entrada. */
    private function lateMinutes($staff, Carbon $at): int
    {
        $start = Carbon::parse($at->toDateString() . ' ' . $staff->start_time);
        $minutes = (int) floor(($at->getTimestamp() - $start->getTimestamp()) / 60);

        return $minutes > (int) $staff->tolerance_minutes ? $minutes : 0;
    }

    /** Suma de los tramos entrada → salida del día. */
    private function workedMinutes($marks): int
    {
        $total = 0;
        $in = null;
        foreach ($marks as $m) {
            $at = Carbon::parse($m->marked_at);
            if ($m->type === 'in') {
                $in = $at;
            } elseif ($in) {
                $total += max(0, (int) floor(($at->getTimestamp() - $in->getTimestamp()) / 60));
                $in = null;
            }
        }

        return $total;
    }

    private function hours(int $minutes): string
    {
        return intdiv($minutes, 60) . 'h ' . str_pad((string) ($minutes % 60), 2, '0', STR_PAD_LEFT) . 'min';
    }

    // ------------------------------------------------------------------ reporte

    public function report(Request $request)
    {
        if (!$this->isAdmin()) {
            return $this->denied();
        }
        if (!$this->ready()) {
            return ['success' => true, 'ready' => false, 'rows' => [], 'summary' => []];
        }

        return ['success' => true, 'ready' => true] + $this->buildReport($request);
    }

    private function buildReport(Request $request): array
    {
        $from = $this->date($request->input('from'), Carbon::now()->startOfMonth());
        $to = $this->date($request->input('to'), Carbon::now());
        if ($to->lt($from)) {
            [$from, $to] = [$to, $from];
        }
        if ($from->diffInDays($to) > 92) {
            $from = $to->copy()->subDays(92);
        }
        $branch = $request->input('establishment_id');
        $staffId = $request->input('staff_id');

        $staff = $this->db()->table('hotel_staff')
            ->when($branch, function ($q) use ($branch) {
                $q->where('establishment_id', $branch);
            })
            ->when($staffId, function ($q) use ($staffId) {
                $q->where('id', $staffId);
            })
            ->orderBy('name')->get();
        $marks = $this->db()->table('hotel_attendances')
            ->whereIn('hotel_staff_id', $staff->pluck('id')->all() ?: [0])
            ->whereBetween('marked_at', [$from->copy()->startOfDay(), $to->copy()->endOfDay()])
            ->orderBy('marked_at')->get()
            ->groupBy(function ($m) {
                return $m->hotel_staff_id . '|' . Carbon::parse($m->marked_at)->toDateString();
            });
        $branchNames = $this->branches()->pluck('name', 'id');
        $now = Carbon::now();
        $rows = [];
        $summary = [];

        foreach ($staff as $s) {
            $sum = ['staff_id' => (int) $s->id, 'name' => $s->name, 'days' => 0, 'late_count' => 0, 'late_minutes' => 0,
                'absences' => 0, 'worked_minutes' => 0, 'no_exit' => 0];
            $days = array_map('intval', array_filter(explode(',', (string) $s->work_days)));
            $createdDay = Carbon::parse($s->created_at)->startOfDay();
            for ($d = $from->copy(); $d->lte($to); $d->addDay()) {
                $key = $s->id . '|' . $d->toDateString();
                $dayMarks = $marks->get($key, collect())->values();
                $isWorkDay = in_array($d->dayOfWeekIso, $days, true);
                $row = [
                    'date'      => $d->toDateString(),
                    'day'       => ['', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'][$d->dayOfWeekIso],
                    'staff_id'  => (int) $s->id,
                    'name'      => $s->name,
                    'branch'    => $s->establishment_id ? ($branchNames[$s->establishment_id] ?? '') : '',
                    'schedule'  => substr($s->start_time, 0, 5) . '–' . substr($s->end_time, 0, 5),
                    'in'        => null,
                    'out'       => null,
                    'worked'    => null,
                    'late'      => 0,
                    'early'     => 0,
                    'status'    => '',
                    'marks'     => $dayMarks->map(function ($m) {
                        return ['id' => (int) $m->id, 'type' => $m->type, 'time' => Carbon::parse($m->marked_at)->format('H:i'),
                            'manual' => (bool) $m->edited_by, 'note' => $m->note];
                    })->all(),
                ];

                if ($dayMarks->isEmpty()) {
                    // falta: día laborable, ya pasó su hora de entrada y el trabajador ya existía
                    $startAt = Carbon::parse($d->toDateString() . ' ' . $s->start_time)->addMinutes((int) $s->tolerance_minutes);
                    if ($isWorkDay && $s->active && $d->gte($createdDay) && $now->gt($startAt)) {
                        $row['status'] = 'Falta';
                        $sum['absences']++;
                        $rows[] = $row;
                    }
                    continue;
                }

                $firstIn = $dayMarks->firstWhere('type', 'in');
                $lastOut = $dayMarks->where('type', 'out')->last();
                $worked = $this->workedMinutes($dayMarks);
                $row['in'] = $firstIn ? Carbon::parse($firstIn->marked_at)->format('H:i') : null;
                $row['out'] = $lastOut ? Carbon::parse($lastOut->marked_at)->format('H:i') : null;
                $row['worked'] = $worked ? $this->hours($worked) : null;
                $row['late'] = $firstIn ? $this->lateMinutes($s, Carbon::parse($firstIn->marked_at)) : 0;
                if ($lastOut) {
                    $end = Carbon::parse($d->toDateString() . ' ' . $s->end_time);
                    $outAt = Carbon::parse($lastOut->marked_at);
                    $row['early'] = $outAt->lt($end) ? (int) floor(($end->getTimestamp() - $outAt->getTimestamp()) / 60) : 0;
                }
                $open = $dayMarks->last()->type === 'in';
                $statuses = [];
                if ($row['late'] > 0) {
                    $statuses[] = 'Tardanza';
                    $sum['late_count']++;
                    $sum['late_minutes'] += $row['late'];
                }
                if ($open) {
                    if ($d->lt($now->copy()->startOfDay())) {
                        $statuses[] = 'Sin salida';
                        $sum['no_exit']++;
                    } else {
                        $statuses[] = 'Trabajando';
                    }
                } elseif ($row['early'] > 0) {
                    $statuses[] = 'Salió antes';
                }
                $row['status'] = $statuses ? implode(' · ', $statuses) : 'Puntual';
                $sum['days']++;
                $sum['worked_minutes'] += $worked;
                $rows[] = $row;
            }
            $sum['worked'] = $this->hours($sum['worked_minutes']);
            $summary[] = $sum;
        }

        usort($rows, function ($a, $b) {
            return [$b['date'], $a['name']] <=> [$a['date'], $b['name']];
        });

        return ['from' => $from->toDateString(), 'to' => $to->toDateString(), 'rows' => $rows, 'summary' => $summary];
    }

    private function date($value, Carbon $default): Carbon
    {
        try {
            return $value ? Carbon::parse($value)->startOfDay() : $default->copy()->startOfDay();
        } catch (\Throwable $e) {
            return $default->copy()->startOfDay();
        }
    }

    /** Excel: CSV con separador ; y BOM para que Excel respete las tildes. */
    public function export(Request $request)
    {
        if (!$this->isAdmin()) {
            abort(403);
        }
        abort_unless($this->ready(), 404);
        $data = $this->buildReport($request);
        $lines = [['Fecha', 'Día', 'Trabajador', 'Sucursal', 'Horario', 'Entrada', 'Salida', 'Horas', 'Tardanza (min)', 'Salió antes (min)', 'Estado']];
        foreach ($data['rows'] as $r) {
            $lines[] = [Carbon::parse($r['date'])->format('d/m/Y'), $r['day'], $r['name'], $r['branch'], $r['schedule'],
                $r['in'] ?: '', $r['out'] ?: '', $r['worked'] ?: '', $r['late'] ?: '', $r['early'] ?: '', $r['status']];
        }
        $lines[] = [];
        $lines[] = ['Resumen', '', 'Trabajador', 'Días trabajados', 'Tardanzas', 'Min. de tardanza', 'Faltas', 'Sin salida', 'Horas trabajadas'];
        foreach ($data['summary'] as $s) {
            $lines[] = ['', '', $s['name'], $s['days'], $s['late_count'], $s['late_minutes'], $s['absences'], $s['no_exit'], $s['worked']];
        }
        $csv = "\xEF\xBB\xBF";
        foreach ($lines as $line) {
            $csv .= implode(';', array_map(function ($v) {
                $v = (string) $v;

                return preg_match('/[;"\n]/', $v) ? '"' . str_replace('"', '""', $v) . '"' : $v;
            }, $line)) . "\r\n";
        }
        $name = 'asistencia_' . $data['from'] . '_al_' . $data['to'] . '.csv';

        return response($csv, 200, [
            'Content-Type'        => 'text/csv; charset=UTF-8',
            'Content-Disposition' => 'attachment; filename="' . $name . '"',
        ]);
    }

    // ------------------------------------------------------------------ corrección manual

    /** El administrador agrega una marca olvidada (queda como "manual" con su nota). */
    public function addMark(Request $request)
    {
        if (!$this->isAdmin()) {
            return $this->denied();
        }
        if (!$this->ready()) {
            return $this->notReady();
        }
        $request->validate([
            'staff_id' => 'required|integer',
            'type'     => 'required|in:in,out',
            'date'     => 'required|date',
            'time'     => ['required', 'regex:/^\d{2}:\d{2}$/'],
            'note'     => 'nullable|string|max:190',
        ]);
        $staff = $this->db()->table('hotel_staff')->where('id', $request->input('staff_id'))->first();
        if (!$staff) {
            return ['success' => false, 'message' => 'Trabajador no encontrado.'];
        }
        $at = Carbon::parse($request->input('date') . ' ' . $request->input('time') . ':00');
        if ($at->gt(Carbon::now()->addMinutes(5))) {
            return ['success' => false, 'message' => 'No se puede registrar una marca en el futuro.'];
        }
        $this->db()->table('hotel_attendances')->insert([
            'hotel_staff_id'   => $staff->id,
            'establishment_id' => $staff->establishment_id,
            'type'             => $request->input('type'),
            'marked_at'        => $at,
            'edited_by'        => auth()->id(),
            'note'             => $request->input('note') ?: 'Agregada por el administrador',
            'created_at'       => now(),
            'updated_at'       => now(),
        ]);

        return ['success' => true, 'message' => 'Marca agregada.'];
    }

    public function deleteMark($id)
    {
        if (!$this->isAdmin()) {
            return $this->denied();
        }
        if (!$this->ready()) {
            return $this->notReady();
        }
        $this->db()->table('hotel_attendances')->where('id', $id)->delete();

        return ['success' => true, 'message' => 'Marca eliminada.'];
    }
}
