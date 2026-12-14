<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\EstablishmentRequest;
use App\Http\Resources\Tenant\Api\Crud\EstablishmentResource;
use App\Models\Tenant\Establishment;
use App\Models\Tenant\Series;
use App\Models\Tenant\User;
use App\Services\Crud\EstablishmentLogoService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Modules\Inventory\Models\Warehouse;

/**
 * CRUD API de establecimientos (solo administradores). Misma lógica que
 * Tenant\EstablishmentController: al crear se crea su almacén; al editar el
 * código de domicilio fiscal no cambia y el almacén se renombra.
 */
class EstablishmentController extends CrudController
{
    /** Campos que se pueden escribir */
    private const FIELDS = [
        'description', 'country_id', 'department_id', 'province_id', 'district_id', 'address',
        'email', 'telephone', 'code', 'trade_address', 'web_address', 'aditional_information',
        'customer_id', 'template_pdf', 'template_ticket_pdf', 'has_igv_31556',
    ];

    public function __construct()
    {
        $this->adminOnly();
    }

    public function index(Request $request)
    {
        $query = Establishment::query()->orderBy('id');

        if ($search = trim((string) $request->input('search'))) {
            $query->where(fn ($q) => $q->where('description', 'like', "%{$search}%")->orWhere('code', 'like', "%{$search}%"));
        }

        return $this->paginated($query, $request, fn ($row) => (new EstablishmentResource($row))->resolve());
    }

    public function show($id)
    {
        return $this->ok((new EstablishmentResource($this->findOr404(Establishment::class, $id)))->resolve());
    }

    public function store(Request $request)
    {
        $validated = app(EstablishmentRequest::class);

        $establishment = DB::connection('tenant')->transaction(function () use ($validated) {
            $establishment = new Establishment();
            $establishment->fill($validated->only(self::FIELDS));
            $establishment->country_id = $establishment->country_id ?: 'PE';
            $establishment->has_igv_31556 = $validated->boolean('has_igv_31556');
            $establishment->save();

            $warehouse = new Warehouse();
            $warehouse->establishment_id = $establishment->id;
            $warehouse->description = 'Almacén - ' . $establishment->description;
            $warehouse->save();

            foreach ((array) $validated->input('addresses', []) as $row) {
                $establishment->addresses()->create($row);
            }

            return $establishment;
        });

        return $this->created((new EstablishmentResource($establishment->fresh()))->resolve(), 'Establecimiento registrado');
    }

    public function update(Request $request, $id)
    {
        $establishment = $this->findOr404(Establishment::class, $id);

        // Edición parcial; el código de domicilio fiscal no se cambia (igual que el web)
        $current = $establishment->only(self::FIELDS);
        $current['has_igv_31556'] = $establishment->has_igv_31556 ? 1 : 0;
        $request->merge(array_merge($current, $request->all(), ['code' => $establishment->code]));

        $validated = app(EstablishmentRequest::class);

        DB::connection('tenant')->transaction(function () use ($establishment, $validated) {
            $establishment->fill($validated->only(self::FIELDS));
            $establishment->has_igv_31556 = $validated->boolean('has_igv_31556');
            $establishment->save();

            $warehouse = Warehouse::where('establishment_id', $establishment->id)->first();
            if ($warehouse) {
                $warehouse->description = 'Almacén - ' . $establishment->description;
                $warehouse->save();
            }

            // Direcciones de partida: solo si se envían (el web las reemplaza siempre)
            if ($validated->has('addresses')) {
                $establishment->addresses()->delete();
                foreach ((array) $validated->input('addresses', []) as $row) {
                    unset($row['id']);
                    $establishment->addresses()->create($row);
                }
            }
        });

        return $this->ok((new EstablishmentResource($establishment->fresh()))->resolve(), 'Establecimiento actualizado');
    }

    /**
     * El web borra sin revisar nada y el almacén se va en cascada (con su
     * stock). Aquí se bloquea si tiene usuarios, series o movimientos de
     * inventario; los comprobantes los frena la FK (409).
     */
    public function destroy($id)
    {
        $establishment = $this->findOr404(Establishment::class, $id);

        if (Establishment::count() <= 1) {
            return $this->fail('No se puede eliminar el único establecimiento.', 409);
        }

        if (User::where('establishment_id', $establishment->id)->exists()) {
            return $this->fail('El establecimiento tiene usuarios asignados, no se puede eliminar.', 409);
        }

        if (Series::where('establishment_id', $establishment->id)->exists()) {
            return $this->fail('El establecimiento tiene series registradas, no se puede eliminar.', 409);
        }

        $warehouse_ids = Warehouse::where('establishment_id', $establishment->id)->pluck('id');
        if ($warehouse_ids->isNotEmpty() && DB::connection('tenant')->table('inventory_kardex')->whereIn('warehouse_id', $warehouse_ids)->exists()) {
            return $this->fail('El almacén del establecimiento tiene movimientos de inventario, no se puede eliminar.', 409);
        }

        try {
            DB::connection('tenant')->transaction(function () use ($establishment) {
                app(EstablishmentLogoService::class)->remove($establishment);
                // El almacén se borra con Eloquent y no por la cascada de la FK: así
                // sus eventos invalidan la caché de catálogos de almacenes.
                Warehouse::where('establishment_id', $establishment->id)->get()->each->delete();
                $establishment->delete();
            });
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok(['id' => (int) $id], 'Establecimiento eliminado con éxito');
    }

    /**
     * POST /api/establishments/{id}/logo (multipart, campo file)
     */
    public function uploadLogo(Request $request, $id)
    {
        $establishment = $this->findOr404(Establishment::class, $id);

        $request->validate(['file' => ['required', 'file', 'mimes:jpeg,png,jpg,webp', 'max:1024']]);

        try {
            app(EstablishmentLogoService::class)->replace($establishment, $request->file('file'));
        } catch (\Throwable $e) {
            return $this->handleException($e);
        }

        return $this->ok((new EstablishmentResource($establishment->fresh()))->resolve(), 'Logo actualizado');
    }

    /**
     * DELETE /api/establishments/{id}/logo
     */
    public function deleteLogo($id)
    {
        $establishment = $this->findOr404(Establishment::class, $id);

        app(EstablishmentLogoService::class)->remove($establishment);

        return $this->ok((new EstablishmentResource($establishment->fresh()))->resolve(), 'Logo eliminado con éxito');
    }
}
