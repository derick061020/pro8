<?php

namespace Tests\Feature\Api\Crud;

use App\Models\Tenant\BankAccount;
use App\Models\Tenant\PaymentMethodType;
use Illuminate\Support\Str;
use Modules\Dispatch\Models\Dispatcher;
use Modules\Dispatch\Models\Driver;
use Modules\Dispatch\Models\Transport;
use Modules\Item\Models\Brand;
use Modules\Item\Models\Category;

/**
 * Catálogos de guías (conductores, vehículos, transportistas), de productos
 * (categorías, marcas) y cuentas bancarias: CRUD completo contra la tabla,
 * is_default único, 422 con el campo, en uso → 409 y 404.
 */
class DispatchAndProductCatalogsTest extends CrudApiTestCase
{
    public function test_conductores_listar_ver_editar_y_borrar()
    {
        $number = (string) random_int(10000000, 99999999);

        $this->api('POST', 'drivers', ['number' => $number])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['identity_document_type_id', 'name', 'license', 'telephone'], 'message');

        $id = $this->api('POST', 'drivers', [
            'identity_document_type_id' => '1',
            'number' => $number,
            'name' => 'TEST CONDUCTOR LISTA ' . $number,
            'license' => 'Q' . $number,
            'telephone' => '988888888',
        ])->assertStatus(201)->json('data.id');

        $this->api('GET', 'drivers?search=' . $number)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $id)
            ->assertJsonPath('data.0.license', 'Q' . $number);

        $this->api('GET', "drivers/{$id}")->assertOk()->assertJsonPath('data.number', $number);

        $this->api('PUT', "drivers/{$id}", ['license' => 'L-NUEVA', 'is_active' => false])->assertOk();
        $driver = Driver::find($id);
        $this->assertSame('L-NUEVA', $driver->license);
        $this->assertFalse((bool) $driver->is_active);
        // Filtro is_active del listado
        $this->api('GET', 'drivers?is_active=0&search=' . $number)->assertOk()->assertJsonCount(1, 'data');
        $this->api('GET', 'drivers?is_active=1&search=' . $number)->assertOk()->assertJsonCount(0, 'data');

        $this->api('DELETE', "drivers/{$id}")->assertOk();
        $this->assertNull(Driver::find($id));
        $this->api('GET', "drivers/{$id}")->assertStatus(404);
        $this->api('PUT', "drivers/{$id}", ['license' => 'X'])->assertStatus(404);
        $this->api('DELETE', "drivers/{$id}")->assertStatus(404);
    }

    public function test_vehiculos_crud_completo_placa_unica_y_por_defecto()
    {
        $plate = 'T' . strtoupper(Str::random(2)) . random_int(100, 999);

        $this->api('POST', 'transports', ['plate_number' => $plate])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['brand', 'model'], 'message');

        $first = $this->api('POST', 'transports', [
            'plate_number' => $plate,
            'brand' => 'TEST MARCA',
            'model' => 'TEST MODELO',
            'tuc' => 'TUC123',
            'is_default' => true,
        ])->assertStatus(201)
            ->assertJsonPath('data.plate_number', $plate)
            ->assertJsonPath('data.tuc', 'TUC123')
            ->json('data.id');
        $this->assertTrue((bool) Transport::find($first)->is_default);
        $this->assertSame(1, Transport::where('is_default', true)->count());

        // Placa repetida: 422
        $this->api('POST', 'transports', ['plate_number' => $plate, 'brand' => 'X', 'model' => 'Y'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('plate_number', 'message');

        $second = $this->api('POST', 'transports', [
            'plate_number' => $plate . 'B',
            'brand' => 'TEST MARCA 2',
            'model' => 'TEST MODELO 2',
            'is_default' => true,
        ])->assertStatus(201)->json('data.id');
        $this->assertFalse((bool) Transport::find($first)->is_default, 'El vehículo por defecto anterior no se desmarcó');
        $this->assertSame(1, Transport::where('is_default', true)->count());

        $this->api('GET', "transports/{$second}")->assertOk()->assertJsonPath('data.brand', 'TEST MARCA 2');
        $this->api('GET', 'transports?search=' . urlencode($plate))->assertOk()->assertJsonCount(2, 'data');

        // Editar la placa propia no choca con la regla unique (ignora su id)
        $this->api('PATCH', "transports/{$first}", ['model' => 'MODELO EDITADO', 'plate_number' => $plate])
            ->assertOk()
            ->assertJsonPath('data.model', 'MODELO EDITADO');
        $this->assertSame('MODELO EDITADO', Transport::find($first)->model);
        $this->api('PUT', "transports/{$first}", ['plate_number' => $plate . 'B'])->assertStatus(422);

        $this->api('DELETE', "transports/{$first}")->assertOk();
        $this->assertNull(Transport::find($first));
        $this->api('GET', "transports/{$first}")->assertStatus(404);
        $this->api('DELETE', "transports/{$first}")->assertStatus(404);
    }

    public function test_transportistas_crud_completo_ruc_y_por_defecto()
    {
        $ruc = '20' . random_int(100000000, 999999999);

        $this->api('POST', 'dispatchers', [
            'identity_document_type_id' => '6',
            'number' => '12345',
            'name' => 'TEST',
            'address' => 'AV TEST',
        ])->assertStatus(422)->assertJsonValidationErrors('number', 'message');

        $first = $this->api('POST', 'dispatchers', [
            'identity_document_type_id' => '6',
            'number' => $ruc,
            'name' => 'TEST TRANSPORTES SAC',
            'address' => 'AV TRANSPORTE 123',
            'number_mtc' => 'MTC123',
            'is_default' => true,
        ])->assertStatus(201)->json('data.id');
        $this->assertSame($ruc, Dispatcher::find($first)->number);

        $this->api('POST', 'dispatchers', [
            'identity_document_type_id' => '6', 'number' => $ruc, 'name' => 'OTRO', 'address' => 'AV OTRA',
        ])->assertStatus(422)->assertJsonValidationErrors('number', 'message');

        $ruc2 = '20' . random_int(100000000, 999999999);
        $second = $this->api('POST', 'dispatchers', [
            'identity_document_type_id' => '6',
            'number' => $ruc2,
            'name' => 'TEST CARGA SRL',
            'address' => 'AV CARGA 456',
            'is_default' => true,
        ])->assertStatus(201)->json('data.id');
        $this->assertFalse((bool) Dispatcher::find($first)->is_default);
        $this->assertTrue((bool) Dispatcher::find($second)->is_default);

        $this->api('GET', "dispatchers/{$first}")->assertOk()->assertJsonPath('data.number_mtc', 'MTC123');
        $this->api('GET', "dispatchers?search={$ruc2}")->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $second);

        $this->api('PATCH', "dispatchers/{$first}", ['name' => 'TEST TRANSPORTES EDITADO'])
            ->assertOk()
            ->assertJsonPath('data.number', $ruc);
        $this->assertSame('TEST TRANSPORTES EDITADO', Dispatcher::find($first)->name);

        $this->api('DELETE', "dispatchers/{$first}")->assertOk();
        $this->assertNull(Dispatcher::find($first));
        $this->api('GET', "dispatchers/{$first}")->assertStatus(404);
        $this->api('PUT', "dispatchers/{$first}", ['name' => 'X'])->assertStatus(404);
    }

    public function test_categorias_listar_ver_en_uso_y_nombre_unico()
    {
        $name = 'TEST CAT API ' . Str::random(5);
        $category = Category::create(['name' => $name]);
        $other = Category::create(['name' => $name . ' OTRA']);

        $this->api('GET', 'categories?search=' . urlencode($name))
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $category->id);
        $this->api('GET', "categories/{$category->id}")->assertOk()->assertJsonPath('data.name', $name);

        // Nombre de otra categoría: 422
        $this->api('PUT', "categories/{$category->id}", ['name' => $other->name])
            ->assertStatus(422)
            ->assertJsonValidationErrors('name', 'message');

        // Usada por un producto: 409
        $item = $this->newItem();
        $item->category_id = $category->id;
        $item->save();
        $this->api('DELETE', "categories/{$category->id}")->assertStatus(409);
        $this->assertNotNull(Category::find($category->id));

        $this->api('GET', 'categories/999999999')->assertStatus(404);
        $this->api('DELETE', "categories/{$other->id}")->assertOk();
        $this->assertNull(Category::find($other->id));
    }

    public function test_marca_en_uso_no_se_elimina()
    {
        $brand = Brand::create(['name' => 'TEST MARCA USO ' . Str::random(5)]);
        $item = $this->newItem();
        $item->brand_id = $brand->id;
        $item->save();

        $this->api('DELETE', "brands/{$brand->id}")->assertStatus(409);
        $this->assertNotNull(Brand::find($brand->id));

        $this->api('PUT', "brands/{$brand->id}", ['name' => ''])->assertStatus(422)->assertJsonValidationErrors('name', 'message');
        $this->api('DELETE', 'brands/999999999')->assertStatus(404);
    }

    public function test_cuentas_bancarias_listar_ver_editar_y_reglas()
    {
        // Vendedor: 403 también al escribir
        $this->api('POST', 'bank-accounts', ['type' => 'bank'], $this->user)->assertStatus(403);

        // Cuenta bancaria sin banco: 422
        $this->api('POST', 'bank-accounts', [
            'type' => BankAccount::TYPE_BANK,
            'description' => 'TEST BANCO SIN BANCO',
            'number' => '123',
            'currency_type_id' => 'PEN',
            'initial_balance' => 0,
            'show_in_documents' => true,
        ])->assertStatus(422)->assertJsonValidationErrors('bank_id', 'message');

        $this->api('POST', 'bank-accounts', ['type' => 'otro'])->assertStatus(422)->assertJsonValidationErrors('type', 'message');

        $number = 'TESTNUM' . random_int(10000, 99999);
        $id = $this->api('POST', 'bank-accounts', [
            'type' => BankAccount::TYPE_BANK,
            'bank_id' => $this->bank->bank_id,
            'description' => 'TEST CUENTA API',
            'number' => $number,
            'currency_type_id' => 'PEN',
            'initial_balance' => 50,
            'show_in_documents' => true,
        ])->assertStatus(201)->assertJsonPath('data.show_in_documents', true)->json('data.id');
        $this->assertSame($number, BankAccount::find($id)->number);

        $this->api('GET', "bank-accounts/{$id}")
            ->assertOk()
            ->assertJsonPath('data.number', $number)
            ->assertJsonStructure(['data' => ['bank_description', 'type_description']]);

        $this->api('GET', "bank-accounts?search={$number}&type=" . BankAccount::TYPE_BANK)
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $id);
        $this->api('GET', "bank-accounts?search={$number}&type=" . BankAccount::TYPE_WALLET)
            ->assertOk()->assertJsonCount(0, 'data');

        // Pasar a billetera: pierde el banco y no se imprime en los comprobantes
        $this->api('PATCH', "bank-accounts/{$id}", ['type' => BankAccount::TYPE_WALLET, 'status' => 0])
            ->assertOk()
            ->assertJsonPath('data.bank_id', null)
            ->assertJsonPath('data.show_in_documents', false);
        $account = BankAccount::find($id);
        $this->assertNull($account->bank_id);
        $this->assertFalse((bool) $account->show_in_documents);
        $this->assertSame('TEST CUENTA API', $account->description);
        $this->api('GET', "bank-accounts?search={$number}&status=0")->assertOk()->assertJsonCount(1, 'data');

        // Destino por defecto de un método de pago: 409
        PaymentMethodType::where('id', '04')->update(['default_destination_id' => (string) $id]);
        $this->api('DELETE', "bank-accounts/{$id}")->assertStatus(409);
        $this->assertNotNull(BankAccount::find($id));

        PaymentMethodType::where('id', '04')->update(['default_destination_id' => null]);
        $this->api('DELETE', "bank-accounts/{$id}")->assertOk();
        $this->assertNull(BankAccount::find($id));
        $this->api('GET', "bank-accounts/{$id}")->assertStatus(404);
        $this->api('PUT', "bank-accounts/{$id}", ['description' => 'X'])->assertStatus(404);
    }
}
