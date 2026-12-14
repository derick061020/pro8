<?php

namespace Tests\Feature\Api\Legacy\Catalog;

use Illuminate\Support\Str;
use Modules\Item\Models\Brand;
use Modules\Item\Models\Category;
use Tests\Feature\Api\Crud\CrudApiTestCase;

/**
 * API anterior de categorías y marcas (app móvil): registrar categoría y
 * listados categories-records / brands-records.
 *
 *   APP_ROUTES_CACHE=/tmp/no-existe-routes.php TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice vendor/bin/phpunit tests/Feature/Api/Legacy/Catalog/CategoriesBrandsApiTest.php
 */
class CategoriesBrandsApiTest extends CrudApiTestCase
{
    public function test_registrar_categoria_y_listarla()
    {
        $name = 'TEST CATEGORIA APP ' . Str::upper(Str::random(6));

        $response = $this->api('POST', 'categories', ['name' => $name])
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('category.name', $name);

        $category = Category::findOrFail($response->json('category.id'));
        $this->assertSame($name, $category->name);

        $row = collect($this->api('GET', 'categories-records')->assertOk()->assertJsonPath('success', true)->json('data'))
            ->firstWhere('id', $category->id);
        $this->assertNotNull($row);
        $this->assertSame($name, $row['name']);
        $this->assertArrayHasKey('image_url', $row);

        // Repetida: 400 sin crear otra
        $this->api('POST', 'categories', ['name' => $name])
            ->assertStatus(400)
            ->assertJsonPath('success', false)
            ->assertJsonPath('message', 'Esa categoría ya esta registrada');
        $this->assertSame(1, Category::where('name', $name)->count());

        // Sin nombre: 422
        $this->api('POST', 'categories', [])
            ->assertStatus(422)
            ->assertJsonPath('message', 'El nombre de Categoría debe ser obligatorio');
    }

    public function test_listado_de_marcas()
    {
        $brand = Brand::create(['name' => 'TEST MARCA APP ' . Str::upper(Str::random(6))]);

        $rows = collect($this->api('GET', 'brands-records')->assertOk()->assertJsonPath('success', true)->json('data'));
        $row = $rows->firstWhere('id', $brand->id);

        $this->assertNotNull($row);
        $this->assertSame($brand->name, $row['name']);
        $this->assertSame(Brand::count(), $rows->count());
    }
}
