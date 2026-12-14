<?php

namespace Tests\Feature\Cash;

use App\Http\Controllers\Tenant\CashController;
use App\Models\Tenant\Cash;
use Modules\Restaurant\Models\RestaurantTable;
use Modules\Restaurant\Models\RestaurantTableEnv;

class ClosingBlockerMessageTest extends CashTenantTestCase
{
    /**
     * @dataProvider blockingCombinations
     */
    public function test_informa_todas_las_categorias_que_bloquean_el_cierre(array $categories, string $message): void
    {
        $cash = $this->openRestaurantCash();

        foreach ($categories as $category) {
            $environment = $this->environment($category, $category === 'delivery', $category === 'takeaway');
            $this->pendingTable($environment->name);
        }

        $response = app(CashController::class)->close($cash->id);

        $this->assertFalse($response['success']);
        $this->assertSame($message, $response['message']);
    }

    public function blockingCombinations(): array
    {
        return [
            'mesas' => [
                ['tables'],
                'No se puede cerrar la caja: hay mesas con consumo pendiente de cobro.',
            ],
            'delivery' => [
                ['delivery'],
                'No se puede cerrar la caja: hay pedidos de delivery pendientes de cobro.',
            ],
            'para llevar' => [
                ['takeaway'],
                'No se puede cerrar la caja: hay pedidos para llevar pendientes de cobro.',
            ],
            'mesas y delivery' => [
                ['tables', 'delivery'],
                'No se puede cerrar la caja: hay mesas con consumo pendiente de cobro y pedidos de delivery pendientes de cobro.',
            ],
            'mesas y para llevar' => [
                ['tables', 'takeaway'],
                'No se puede cerrar la caja: hay mesas con consumo pendiente de cobro y pedidos para llevar pendientes de cobro.',
            ],
            'delivery y para llevar' => [
                ['delivery', 'takeaway'],
                'No se puede cerrar la caja: hay pedidos de delivery pendientes de cobro y pedidos para llevar pendientes de cobro.',
            ],
            'todas las categorias' => [
                ['tables', 'delivery', 'takeaway'],
                'No se puede cerrar la caja: hay mesas con consumo pendiente de cobro, pedidos de delivery pendientes de cobro y pedidos para llevar pendientes de cobro.',
            ],
        ];
    }

    public function test_no_bloquea_por_registros_pagados_inactivos_o_con_otro_estado(): void
    {
        $cash = $this->openRestaurantCash();
        $environment = $this->environment('sin bloqueo', false, false);

        $this->pendingTable($environment->name, true, false, 'notavailable');
        $this->pendingTable($environment->name, false, false, 'available');
        $this->pendingTable($environment->name, false, true, 'notavailable');

        $response = app(CashController::class)->close($cash->id);

        $this->assertTrue($response['success']);
    }

    public function test_un_entorno_inexistente_se_informa_como_mesa_y_mantiene_el_bloqueo(): void
    {
        $cash = $this->openRestaurantCash();
        $this->pendingTable('entorno inexistente');

        $response = app(CashController::class)->close($cash->id);

        $this->assertFalse($response['success']);
        $this->assertSame('No se puede cerrar la caja: hay mesas con consumo pendiente de cobro.', $response['message']);
    }

    public function test_indicadores_contradictorios_se_informan_como_mesa_y_mantienen_el_bloqueo(): void
    {
        $cash = $this->openRestaurantCash();
        $environment = $this->environment('contradictorio', true, true);
        $this->pendingTable($environment->name);

        $response = app(CashController::class)->close($cash->id);

        $this->assertFalse($response['success']);
        $this->assertSame('No se puede cerrar la caja: hay mesas con consumo pendiente de cobro.', $response['message']);
    }

    private function openRestaurantCash(): Cash
    {
        $cash = $this->openCash();
        $cash->update(['apply_restaurant' => true]);

        return $cash->fresh();
    }

    private function environment(string $name, bool $is_delivery, bool $is_takeaway): RestaurantTableEnv
    {
        return RestaurantTableEnv::create([
            'name' => 'TEST '.$name,
            'active' => true,
            'tables_quantity' => 1,
            'is_delivery' => $is_delivery,
            'is_takeaway' => $is_takeaway,
        ]);
    }

    private function pendingTable(string $environment, bool $is_paid = false, bool $is_active = true, string $status = 'notavailable'): RestaurantTable
    {
        return RestaurantTable::create([
            'status' => $status,
            'products' => null,
            'total' => 0,
            'personas' => 1,
            'label' => 'TEST',
            'shape' => 'square',
            'environment' => $environment,
            'is_active' => $is_active,
            'is_paid' => $is_paid,
        ]);
    }
}
