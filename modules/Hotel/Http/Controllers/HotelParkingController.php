<?php

namespace Modules\Hotel\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Modules\Hotel\Models\HotelRent;
use Modules\Hotel\Services\HotelPoints;

/**
 * Cochera del hotel (espacios de estacionamiento asignados a una estadía) y canje de puntos en
 * el checkout. Pedido de Junior, 21/12/2026.
 */
class HotelParkingController extends Controller
{
    // ------------------------------------------------------------------ cochera

    public function index()
    {
        return view('hotel::parking.index');
    }

    private function hasTable(): bool
    {
        return Schema::connection('tenant')->hasTable('hotel_parking_spots');
    }

    private function establishmentId(Request $request)
    {
        $user = auth()->user();
        $requested = $request->input('establishment_id');
        if ($requested && $user->type === 'admin') {
            return (int) $requested;
        }

        return (int) $user->establishment_id;
    }

    /** Cochera compartida por todas las sucursales: sus espacios van sin sucursal (NULL). */
    public static function isShared(): bool
    {
        return Schema::connection('tenant')->hasTable('hotel_parking_spots')
            && DB::connection('tenant')->table('hotel_parking_spots')->whereNull('establishment_id')->where('active', true)->exists();
    }

    /**
     * Sucursales que usan la cochera compartida ([] = todas). Junior (22/12): "¿la cochera
     * se puede seleccionar con qué sucursal compartirlo?". Se guarda en hotel_settings.
     */
    public static function sharedEstablishments(): array
    {
        return (array) (HotelSettingsController::current()['parking_shared_establishments'] ?? []);
    }

    /** ¿Esta sucursal usa la cochera compartida? Las que no, ven solo sus propios espacios. */
    public static function usesShared($establishmentId, ?bool $isShared = null): bool
    {
        if (!($isShared ?? self::isShared())) {
            return false;
        }
        $list = self::sharedEstablishments();

        return !$list || in_array((int) $establishmentId, $list, true);
    }

    /** Espacios de la cochera que se está viendo (compartida o de una sucursal). */
    private function scope($query, bool $shared, $establishmentId, string $column = 'establishment_id')
    {
        return $shared ? $query->whereNull($column) : $query->where($column, $establishmentId);
    }

    /** Libera los espacios cuya estadía ya terminó o ya no existe. */
    public static function releaseFinished(): void
    {
        $db = DB::connection('tenant');
        if (!Schema::connection('tenant')->hasTable('hotel_parking_spots')) {
            return;
        }
        $db->table('hotel_parking_spots as s')
            ->leftJoin('hotel_rents as r', 'r.id', '=', 's.hotel_rent_id')
            ->whereNotNull('s.hotel_rent_id')
            ->where(function ($q) {
                $q->whereNull('r.id')->orWhere('r.status', 'FINALIZADO');
            })
            ->update(['s.hotel_rent_id' => null, 's.license_plate' => null, 's.vehicle' => null, 's.assigned_at' => null, 's.assigned_by' => null, 's.updated_at' => now()]);
    }

    /** Al dar salida (o cancelar) la estadía, su espacio queda libre. */
    public static function releaseRent(int $rentId): void
    {
        if (!Schema::connection('tenant')->hasTable('hotel_parking_spots')) {
            return;
        }
        DB::connection('tenant')->table('hotel_parking_spots')->where('hotel_rent_id', $rentId)
            ->update(['hotel_rent_id' => null, 'license_plate' => null, 'vehicle' => null, 'assigned_at' => null, 'assigned_by' => null, 'updated_at' => now()]);
    }

    /**
     * Junior (30/12): si en el check-in se escribe la placa, se le asigna solo el primer
     * espacio libre de la cochera (la de su sucursal o la compartida). Si ya tiene uno
     * (p. ej. heredado de la reserva) o no hay libres, no hace nada. Devuelve el nombre.
     */
    public static function autoAssign(HotelRent $rent): ?string
    {
        try {
            $plate = mb_strtoupper(trim((string) $rent->license_plate));
            if ($plate === '' || $rent->is_reserve || !Schema::connection('tenant')->hasTable('hotel_parking_spots')) {
                return null;
            }
            $db = DB::connection('tenant');
            if ($db->table('hotel_parking_spots')->where('hotel_rent_id', $rent->id)->exists()) {
                return null;
            }
            self::releaseFinished();
            $establishmentId = (int) ($rent->establishment_id ?: optional($rent->room)->establishment_id ?: optional(auth()->user())->establishment_id);
            $shared = self::usesShared($establishmentId);
            $query = $db->table('hotel_parking_spots')->where('active', true)->whereNull('hotel_rent_id');
            $query = $shared ? $query->whereNull('establishment_id') : $query->where('establishment_id', $establishmentId);
            $spot = $query->orderBy('position')->orderBy('id')->first();
            if (!$spot) {
                return null;
            }
            $updated = $db->table('hotel_parking_spots')->where('id', $spot->id)->whereNull('hotel_rent_id')->update([
                'hotel_rent_id' => $rent->id,
                'license_plate' => $plate,
                'assigned_at'   => now(),
                'assigned_by'   => auth()->id(),
                'updated_at'    => now(),
            ]);

            return $updated ? $spot->name : null;
        } catch (\Throwable $e) {
            report($e);

            return null;
        }
    }

    public function data(Request $request)
    {
        if (!$this->hasTable()) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos de esta empresa.'];
        }
        self::releaseFinished();

        $db = DB::connection('tenant');
        $user = auth()->user();
        $establishmentId = $this->establishmentId($request);

        $sharedExists = self::isShared();
        // compartida solo para las sucursales elegidas; las demás ven su propia cochera
        $shared = self::usesShared($establishmentId, $sharedExists);
        $spots = $this->scope($db->table('hotel_parking_spots as s')
            ->leftJoin('hotel_rents as r', 'r.id', '=', 's.hotel_rent_id')
            ->leftJoin('hotel_rooms as h', 'h.id', '=', 'r.hotel_room_id')
            ->leftJoin('establishments as e', 'e.id', '=', 'h.establishment_id')
            ->leftJoin('users as u', 'u.id', '=', 's.assigned_by'), $shared, $establishmentId, 's.establishment_id')
            ->where('s.active', true)
            ->orderBy('s.position')->orderBy('s.id')
            ->get([
                's.id', 's.name', 's.position', 's.hotel_rent_id', 's.license_plate', 's.vehicle', 's.assigned_at',
                'h.name as room_name', 'e.description as establishment_name', 'r.customer', 'r.output_date', 'r.output_time', 'u.name as assigned_by_name',
            ])
            ->map(function ($s) {
                $customer = $s->customer ? json_decode($s->customer) : null;
                $s->customer_name = $customer->name ?? null;
                unset($s->customer);
                $s->output = $s->output_date
                    ? Carbon::parse($s->output_date)->format('d/m/Y') . ' ' . substr((string) $s->output_time, 0, 5)
                    : null;

                return $s;
            });

        // estadías en curso de la sucursal en la que está (para asignar). Aunque la
        // cochera sea compartida, cada sucursal solo ve sus habitaciones (Junior, 21/12).
        $assigned = $spots->pluck('hotel_rent_id')->filter()->all();
        $branches = $db->table('establishments')->pluck('description', 'id');
        // también las reservas (Junior, 26/12): se les puede guardar la cochera antes de llegar
        $rents = HotelRent::with('room:id,name,establishment_id')
            ->where('status', '!=', 'FINALIZADO')
            ->whereHas('room', function ($q) use ($establishmentId) {
                $q->where('establishment_id', $establishmentId);
            })
            ->get(['id', 'hotel_room_id', 'customer', 'license_plate', 'input_date', 'output_date', 'output_time', 'is_reserve'])
            ->map(function ($r) use ($assigned, $branches) {
                $room = optional($r->room)->name;
                if ($r->is_reserve) {
                    $room .= ' (reserva ' . ($r->input_date ? Carbon::parse($r->input_date)->format('d/m') : '') . ')';
                }
                return [
                    'id'            => $r->id,
                    'room'          => $room,
                    'is_reserve'    => (bool) $r->is_reserve,
                    'establishment' => $branches[optional($r->room)->establishment_id] ?? '',
                    'customer'      => $r->customer->name ?? '',
                    'license_plate' => $r->license_plate,
                    'has_spot'      => in_array($r->id, $assigned),
                ];
            })
            ->sortBy('room', SORT_NATURAL)
            ->values();

        $allBranches = $db->table('establishments')->orderBy('id')->get(['id', 'description']);
        $sharedList = self::sharedEstablishments();
        $sharedNames = $allBranches->filter(function ($e) use ($sharedList) {
            return !$sharedList || in_array((int) $e->id, $sharedList, true);
        });

        return [
            'success'          => true,
            'spots'            => $spots,
            'rents'            => $rents,
            'establishment_id' => $establishmentId,
            'shared'           => $shared,
            // hay cochera compartida (aunque esta sucursal no la use)
            'shared_exists'    => $sharedExists,
            // sucursales que la comparten ([] guardado = todas: se mandan todas)
            'shared_establishments' => $sharedNames->pluck('id')->map(function ($id) {
                return (int) $id;
            })->values(),
            'shared_names'     => $sharedNames->pluck('description')->values(),
            'shared_all'       => !$sharedList,
            'establishments'   => $user->type === 'admin' ? $allBranches : [],
            'is_admin'         => $user->type === 'admin',
        ];
    }

    /** Define cuántos espacios hay (crea o desactiva los que sobran, sin tocar los ocupados). */
    public function configure(Request $request)
    {
        if (auth()->user()->type !== 'admin') {
            return response()->json(['success' => false, 'message' => 'Solo un administrador puede configurar la cochera.'], 403);
        }
        $data = $request->validate([
            'quantity' => 'required|integer|min:0|max:200',
            'prefix'   => 'nullable|string|max:10',
            'shared'   => 'nullable|boolean',
            'shared_establishments'   => 'nullable|array',
            'shared_establishments.*' => 'integer',
            // ¿la pantalla mostraba la cochera compartida? (para no aplicar la cantidad a otra cochera)
            'viewing_shared'          => 'nullable|boolean',
        ]);
        $establishmentId = $this->establishmentId($request);
        $db = DB::connection('tenant');
        $prefix = trim((string) ($data['prefix'] ?? ''));

        // Cambiar entre cochera compartida y una por sucursal: los espacios de la sucursal
        // que se está viendo pasan a ser de todas (NULL) o vuelven a ella.
        $wasShared = self::isShared();
        $shared = array_key_exists('shared', $data) && $data['shared'] !== null ? (bool) $data['shared'] : $wasShared;

        // Sucursales que comparten la cochera (todas = [] para que una sucursal nueva también entre)
        $allIds = $db->table('establishments')->pluck('id')->map(function ($id) {
            return (int) $id;
        })->all();
        $oldList = self::sharedEstablishments();
        $viewerUsedShared = $wasShared && (!$oldList || in_array((int) $establishmentId, $oldList, true));
        $list = $oldList;
        if ($shared && array_key_exists('shared_establishments', $data) && $data['shared_establishments'] !== null) {
            $list = array_values(array_intersect($allIds, array_unique(array_map('intval', $data['shared_establishments']))));
            if (!$list) {
                return ['success' => false, 'message' => 'Elija al menos una sucursal que use la cochera compartida.'];
            }
            if (!array_diff($allIds, $list)) {
                $list = [];
            }
        }
        if (!$shared) {
            $list = [];
        }
        if ($list !== $oldList && !HotelSettingsController::saveKeys(['parking_shared_establishments' => $list])) {
            return ['success' => false, 'message' => 'Falta actualizar la base de datos de esta empresa para elegir las sucursales.'];
        }
        $inList = function ($id) use ($list) {
            return !$list || in_array((int) $id, $list, true);
        };

        if ($shared && !$wasShared) {
            // se usan los espacios de esta sucursal (si la comparte); si no tiene, los de
            // la sucursal de la lista que más espacios tenga
            $source = $inList($establishmentId) ? $establishmentId : null;
            if (!$source || !$db->table('hotel_parking_spots')->where('establishment_id', $source)->where('active', true)->exists()) {
                $query = $db->table('hotel_parking_spots')->where('active', true)->whereNotNull('establishment_id');
                if ($list) {
                    $query->whereIn('establishment_id', $list);
                }
                $source = $query->groupBy('establishment_id')->orderByRaw('count(*) desc')->value('establishment_id')
                    ?: ($inList($establishmentId) ? $establishmentId : null);
            }
            if ($source) {
                $db->table('hotel_parking_spots')->where('establishment_id', $source)
                    ->update(['establishment_id' => null, 'updated_at' => now()]);
            }
        } elseif (!$shared && $wasShared) {
            // vuelven a la sucursal que se está viendo si la usaba; si no, a la primera que la compartía
            $target = $viewerUsedShared ? $establishmentId : ($oldList[0] ?? $establishmentId);
            $db->table('hotel_parking_spots')->whereNull('establishment_id')
                ->update(['establishment_id' => $target, 'updated_at' => now()]);
        }

        // Los espacios que se editan: la compartida si esta sucursal la usa, si no los suyos
        $editShared = $shared && $inList($establishmentId);
        if ($shared && !$wasShared && !$editShared && !$db->table('hotel_parking_spots')->whereNull('establishment_id')->where('active', true)->exists()) {
            // ninguna sucursal de la lista tenía espacios: se crean como compartidos
            $editShared = true;
        }
        // Si la sucursal que se ve entró o salió de la cochera compartida, la cantidad que
        // estaba en pantalla era de la otra cochera: solo se guardan las sucursales.
        $viewingShared = array_key_exists('viewing_shared', $data) && $data['viewing_shared'] !== null
            ? (bool) $data['viewing_shared'] : $viewerUsedShared;
        $onlyBranches = $wasShared && $shared && $viewingShared !== $editShared;
        $shared = $editShared;
        if ($onlyBranches) {
            return ['success' => true, 'message' => $this->sharedMessage($list) . ' Revise la cantidad de espacios de esta sucursal.'];
        }

        $spots = $this->scope($db->table('hotel_parking_spots'), $shared, $establishmentId)
            ->orderBy('position')->orderBy('id')->get();
        $active = $spots->where('active', 1)->values();
        $quantity = (int) $data['quantity'];

        if ($active->count() > $quantity) {
            $toRemove = $active->slice($quantity);
            if ($toRemove->whereNotNull('hotel_rent_id')->count()) {
                return ['success' => false, 'message' => 'Hay espacios ocupados entre los que se quitarían. Libérelos primero.'];
            }
            $db->table('hotel_parking_spots')->whereIn('id', $toRemove->pluck('id'))->update(['active' => false, 'updated_at' => now()]);
        } else {
            // primero reactiva los desactivados, luego crea los que falten
            $missing = $quantity - $active->count();
            foreach ($spots->where('active', 0) as $spot) {
                if ($missing <= 0) {
                    break;
                }
                $db->table('hotel_parking_spots')->where('id', $spot->id)->update(['active' => true, 'updated_at' => now()]);
                $missing--;
            }
            $position = (int) $spots->max('position');
            for ($i = 0; $i < $missing; $i++) {
                $position++;
                $db->table('hotel_parking_spots')->insert([
                    'establishment_id' => $shared ? null : $establishmentId,
                    'name'             => $prefix . $position,
                    'position'         => $position,
                    'active'           => true,
                    'created_at'       => now(),
                    'updated_at'       => now(),
                ]);
            }
        }

        if ($prefix !== '') {
            foreach ($this->scope($db->table('hotel_parking_spots'), $shared, $establishmentId)->get(['id', 'position']) as $spot) {
                $db->table('hotel_parking_spots')->where('id', $spot->id)->update(['name' => $prefix . $spot->position]);
            }
        }

        return ['success' => true, 'message' => $shared || self::isShared() ? $this->sharedMessage($list) : 'Cochera actualizada.'];
    }

    private function sharedMessage(array $list): string
    {
        return $list
            ? 'Cochera compartida por: ' . DB::connection('tenant')->table('establishments')->whereIn('id', $list)->orderBy('id')->pluck('description')->implode(', ') . '.'
            : 'Cochera compartida por todas las sucursales.';
    }

    public function rename(Request $request, $id)
    {
        $data = $request->validate(['name' => 'required|string|max:30']);
        DB::connection('tenant')->table('hotel_parking_spots')->where('id', $id)
            ->update(['name' => trim($data['name']), 'updated_at' => now()]);

        return ['success' => true, 'message' => 'Nombre actualizado.'];
    }

    public function assign(Request $request, $id)
    {
        $data = $request->validate([
            'hotel_rent_id' => 'required|integer',
            'license_plate' => 'nullable|string|max:20',
            'vehicle'       => 'nullable|string|max:60',
        ]);
        $db = DB::connection('tenant');
        $spot = $db->table('hotel_parking_spots')->where('id', $id)->first();
        if (!$spot || !$spot->active) {
            return ['success' => false, 'message' => 'El espacio no existe.'];
        }
        self::releaseFinished();
        $spot = $db->table('hotel_parking_spots')->where('id', $id)->first();
        if ($spot->hotel_rent_id && (int) $spot->hotel_rent_id !== (int) $data['hotel_rent_id']) {
            return ['success' => false, 'message' => 'Ese espacio ya está ocupado.'];
        }
        $rent = HotelRent::with('room')->find($data['hotel_rent_id']);
        if (!$rent || $rent->status === 'FINALIZADO') {
            return ['success' => false, 'message' => 'La habitación ya no está ocupada ni reservada.'];
        }

        $plate = mb_strtoupper(trim((string) ($data['license_plate'] ?? '')));

        DB::connection('tenant')->transaction(function () use ($db, $id, $rent, $plate, $data) {
            // una estadía ocupa un solo espacio: si ya tenía otro, se mueve
            $db->table('hotel_parking_spots')->where('hotel_rent_id', $rent->id)->where('id', '!=', $id)
                ->update(['hotel_rent_id' => null, 'license_plate' => null, 'vehicle' => null, 'assigned_at' => null, 'assigned_by' => null, 'updated_at' => now()]);
            $db->table('hotel_parking_spots')->where('id', $id)->update([
                'hotel_rent_id' => $rent->id,
                'license_plate' => $plate ?: null,
                'vehicle'       => trim((string) ($data['vehicle'] ?? '')) ?: null,
                'assigned_at'   => now(),
                'assigned_by'   => auth()->id(),
                'updated_at'    => now(),
            ]);
            // la placa también queda en la estadía (sale en el check-in y en los reportes)
            if ($plate !== '' && $plate !== (string) $rent->license_plate) {
                $rent->license_plate = $plate;
                $rent->save();
            }
        });

        return ['success' => true, 'message' => 'Cochera ' . $spot->name . ' asignada a la habitación ' . optional($rent->room)->name . '.'];
    }

    public function release($id)
    {
        DB::connection('tenant')->table('hotel_parking_spots')->where('id', $id)
            ->update(['hotel_rent_id' => null, 'license_plate' => null, 'vehicle' => null, 'assigned_at' => null, 'assigned_by' => null, 'updated_at' => now()]);

        return ['success' => true, 'message' => 'Espacio liberado.'];
    }

    /** Espacio de cochera de una estadía (para mostrarlo en el checkout). */
    public static function spotOfRent(int $rentId)
    {
        if (!Schema::connection('tenant')->hasTable('hotel_parking_spots')) {
            return null;
        }

        return DB::connection('tenant')->table('hotel_parking_spots')->where('hotel_rent_id', $rentId)
            ->first(['id', 'name', 'license_plate', 'vehicle']);
    }

    // ------------------------------------------------------------------- puntos

    public function points($rentId)
    {
        $rent = HotelRent::findOrFail($rentId);

        return ['success' => true, 'points' => HotelPoints::summary($rent), 'parking' => self::spotOfRent($rent->id)];
    }

    public function redeem(Request $request, $rentId)
    {
        $request->validate(['points' => 'required|numeric|min:1']);
        try {
            $result = DB::connection('tenant')->transaction(function () use ($request, $rentId) {
                $rent = HotelRent::lockForUpdate()->findOrFail($rentId);

                return HotelPoints::redeem($rent, (float) $request->input('points'));
            });
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => $e->getMessage()];
        }

        return [
            'success' => true,
            'message' => 'Se canjearon ' . $result['points'] . ' puntos: descuento de S/ ' . number_format($result['amount'], 2) . '.',
        ];
    }

    public function undoRedeem($rentId)
    {
        try {
            DB::connection('tenant')->transaction(function () use ($rentId) {
                $rent = HotelRent::lockForUpdate()->findOrFail($rentId);
                HotelPoints::undoRedeem($rent);
            });
        } catch (\Throwable $e) {
            return ['success' => false, 'message' => $e->getMessage()];
        }

        return ['success' => true, 'message' => 'Se quitó el canje y los puntos volvieron al cliente.'];
    }
}
