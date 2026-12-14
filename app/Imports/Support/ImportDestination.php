<?php

namespace App\Imports\Support;

use App\Models\Tenant\Establishment;
use App\Models\Tenant\Warehouse;
use Exception;
use Illuminate\Support\Collection;

/**
 * Resuelve el establecimiento de destino de un archivo importado y su almacén.
 *
 * Cada archivo que se sube puede apuntar a un establecimiento distinto, así que
 * el destino se resuelve por petición y no de forma global.
 */
class ImportDestination
{
    /** @var Establishment|null */
    private $establishment;

    /** @var Warehouse|null */
    private $warehouse;

    public function __construct(?Establishment $establishment, ?Warehouse $warehouse)
    {
        $this->establishment = $establishment;
        $this->warehouse = $warehouse;
    }

    /**
     * @param mixed $establishment_id
     * @param bool  $required Exige establecimiento y almacén asociado
     *
     * @throws Exception
     */
    public static function make($establishment_id, bool $required = false): self
    {
        $establishment_id = is_numeric($establishment_id) ? (int) $establishment_id : null;

        if (!$establishment_id) {
            if ($required) {
                throw new Exception('Seleccione el establecimiento de destino del archivo.');
            }

            return new self(null, null);
        }

        $establishment = self::availableEstablishments()
            ->firstWhere('id', $establishment_id);

        if (!$establishment) {
            throw new Exception('El establecimiento seleccionado no está disponible para su usuario.');
        }

        $warehouse = Warehouse::where('establishment_id', $establishment->id)
            ->orderBy('id')
            ->first();

        if ($required && !$warehouse) {
            throw new Exception("El establecimiento \"{$establishment->description}\" no tiene un almacén asociado.");
        }

        return new self($establishment, $warehouse);
    }

    /**
     * Establecimientos que el usuario autenticado puede usar como destino.
     */
    public static function availableEstablishments(): Collection
    {
        $user = auth()->user();

        $query = Establishment::query()->select('id', 'description', 'address');

        if ($user && $user->type !== 'admin') {
            $query->where('id', $user->establishment_id);
        }

        return $query->orderBy('id')->get();
    }

    public function establishment(): ?Establishment
    {
        return $this->establishment;
    }

    public function establishmentId(): ?int
    {
        return $this->establishment ? $this->establishment->id : null;
    }

    public function warehouse(): ?Warehouse
    {
        return $this->warehouse;
    }

    public function warehouseId(): ?int
    {
        return $this->warehouse ? $this->warehouse->id : null;
    }

    public function hasEstablishment(): bool
    {
        return !is_null($this->establishment);
    }

    public function description(): ?string
    {
        return $this->establishment ? $this->establishment->description : null;
    }
}
