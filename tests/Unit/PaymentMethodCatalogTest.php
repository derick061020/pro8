<?php

namespace Tests\Unit;

use App\Models\Tenant\PaymentMethodType;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

/**
 * Fija las reglas del codigo interno del catalogo de metodos de pago.
 *
 * El codigo no viaja a SUNAT ni se imprime en ningun comprobante: es un
 * identificador interno. Pero los diez primeros tienen significado incrustado
 * en PHP y en Vue, asi que asignarlos de nuevo no es inocuo.
 */
class PaymentMethodCatalogTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.connections.tenant' => [
                'driver' => 'sqlite',
                'database' => ':memory:',
                'prefix' => '',
            ],
        ]);

        Schema::connection('tenant')->create('payment_method_types', function ($table) {
            $table->string('id')->primary();
            $table->string('description');
            $table->unsignedInteger('sort_order')->default(0);
            $table->boolean('is_credit')->default(false);
            $table->boolean('is_active')->default(true);
            $table->boolean('is_payment_medium')->default(true);
        });
    }

    protected function tearDown(): void
    {
        Schema::connection('tenant')->dropIfExists('payment_method_types');

        parent::tearDown();
    }

    private function seedCatalog(array $ids): void
    {
        foreach ($ids as $position => $id) {
            PaymentMethodType::create([
                'id' => $id,
                'description' => "Metodo {$id}",
                'sort_order' => ($position + 1) * 10,
            ]);
        }
    }

    public function test_el_codigo_nuevo_arranca_despues_del_catalogo_legado(): void
    {
        $this->seedCatalog(['01', '02', '03', '04', '08']);

        $this->assertSame('11', PaymentMethodType::nextAvailableId());
    }

    /**
     * El caso que importa: en una instalacion nueva los codigos 05, 06, 07, 09
     * y 10 quedan libres porque se retiran del catalogo. Reciclarlos haria que
     * ['05','08','09'] -que en nueve componentes significa "a credito, no pide
     * destino"- marcara como credito a un metodo que no lo es, y ese cobro se
     * registraria sin destino.
     */
    public function test_no_recicla_los_huecos_del_catalogo_legado(): void
    {
        $this->seedCatalog(['01', '02', '03', '04', '08', '11', '12']);

        $next = PaymentMethodType::nextAvailableId();

        $this->assertSame('13', $next);
        $this->assertNotContains($next, ['05', '06', '07', '09', '10']);
    }

    public function test_rellena_los_huecos_por_encima_del_legado(): void
    {
        $this->seedCatalog(['01', '11', '13']);

        $this->assertSame('12', PaymentMethodType::nextAvailableId());
    }

    public function test_sin_codigos_libres_devuelve_null(): void
    {
        $ids = [];

        for ($n = 11; $n <= 99; $n++) {
            $ids[] = (string) $n;
        }

        $this->seedCatalog($ids);

        $this->assertNull(PaymentMethodType::nextAvailableId());
    }

    public function test_lo_nuevo_se_coloca_al_final_del_listado(): void
    {
        $this->seedCatalog(['01', '02', '03']);

        $this->assertSame(40, PaymentMethodType::nextSortOrder());
    }

    public function test_el_orden_no_depende_del_codigo(): void
    {
        $this->seedCatalog(['01', '02']);

        // Un metodo con codigo alto puede ir primero: el codigo identifica, el
        // orden lo decide sort_order.
        PaymentMethodType::create([
            'id' => '40',
            'description' => 'Primero de la lista',
            'sort_order' => 5,
        ]);

        $this->assertSame(
            ['40', '01', '02'],
            PaymentMethodType::ordered()->pluck('id')->all()
        );
    }
}
