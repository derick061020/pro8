<?php

namespace Tests\Feature\Items;

use App\Http\Controllers\SearchItemController;
use App\Http\Controllers\Tenant\PosController;
use App\Models\Tenant\Item;
use App\Services\Items\ItemSearchService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\Feature\Inventory\TenantTestCase;

/**
 * Velocidad de la búsqueda de productos: texto híbrido (FULLTEXT + LIKE) y número de consultas
 * constante sin importar cuántos resultados salgan.
 *
 *   TEST_SYSTEM_DATABASE=pro9 TEST_TENANT_UUID=tenancy_nice php -d memory_limit=4G vendor/bin/phpunit tests/Feature/Items/ItemSearchPerformanceTest.php
 *
 * Los items creados en el test no entran al índice FULLTEXT (InnoDB lo actualiza al hacer commit y el
 * test corre en una transacción), así que esos casos prueban el respaldo LIKE. El camino FULLTEXT se
 * prueba con items que ya existen en el tenant.
 */
class ItemSearchPerformanceTest extends TenantTestCase
{
    private $token;

    protected function setUp(): void
    {
        parent::setUp();
        config(['cache.default' => 'array']);
        Cache::flush();
        $this->token = 'ZQ' . Str::upper(Str::random(6));
    }

    private function service(): ItemSearchService
    {
        // instancia nueva: cada llamada simula un request
        app()->forgetScopedInstances();
        return app(ItemSearchService::class);
    }

    private function item(string $suffix, array $attributes = []): Item
    {
        return $this->makeItem(5, array_merge([
            'description' => "{$this->token} {$suffix}",
            'internal_id' => "{$this->token}-" . Str::upper(Str::random(4)),
            'barcode' => (string) random_int(10000000000, 99999999999),
        ], $attributes));
    }

    private function countQueries(callable $fn): int
    {
        $connection = DB::connection('tenant');
        $connection->flushQueryLog();
        $connection->enableQueryLog();
        $fn();
        $count = count($connection->getQueryLog());
        $connection->disableQueryLog();

        return $count;
    }

    // ------------------------------------------------------------------ texto híbrido

    public function test_only_whole_indexable_words_go_to_fulltext(): void
    {
        $settings = ['min_token_size' => 3, 'stopwords' => ['the' => true]];
        $service = $this->service();

        $this->assertTrue($service->isFulltextWord('tornillo', $settings));
        $this->assertTrue($service->isFulltextWord('Ñandú', $settings));
        $this->assertTrue($service->isFulltextWord('7751234', $settings));
        $this->assertFalse($service->isFulltextWord('ab', $settings), 'más corta que min_token_size');
        $this->assertFalse($service->isFulltextWord('THE', $settings), 'stopword');
        $this->assertFalse($service->isFulltextWord('A-12', $settings), 'el guion la parte en el índice');
        $this->assertFalse($service->isFulltextWord('1.5', $settings));
        $this->assertFalse($service->isFulltextWord('+torn*', $settings), 'operadores del modo boolean');
    }

    public function test_existing_words_use_the_fulltext_index_with_same_results_as_like(): void
    {
        $service = $this->service();
        $settings = $service->fulltextSettings();
        if ($settings === null) {
            $this->markTestSkipped('No se pudo leer la configuración FULLTEXT del servidor');
        }

        $word = $this->existingIndexedWord($settings);
        if ($word === null) {
            $this->markTestSkipped('El tenant no tiene productos con text_filter indexable');
        }

        $plan = $service->textPlan($word);
        $this->assertSame('+' . $word . '*', $plan['fulltext']);

        $fulltext_ids = Item::query()->where($service->keywordsClosure($word))->pluck('id')->sort()->values()->all();
        $like_ids = Item::query()->where(function ($query) use ($word) {
            $query->where('text_filter', 'like', $word . '%')
                ->orWhere('text_filter', 'like', '% ' . $word . '%')
                ->orWhere('barcode', $word)
                ->orWhere('internal_id', $word);
        })->pluck('id')->sort()->values()->all();

        $infix_ids = Item::query()->where('text_filter', 'like', '%' . $word . '%')->pluck('id')->all();

        // inicio de palabra: encuentra todo lo que empieza con la palabra (el índice además corta en
        // signos como "(" o "-") y nada que no la contenga
        $this->assertNotEmpty($fulltext_ids);
        $this->assertSame([], array_values(array_diff($like_ids, $fulltext_ids)));
        $this->assertSame([], array_values(array_diff($fulltext_ids, $infix_ids)));
    }

    public function test_short_words_are_filtered_with_like_inside_the_fulltext_rows(): void
    {
        $service = $this->service();
        $settings = $service->fulltextSettings();
        $word = $settings ? $this->existingIndexedWord($settings) : null;
        if ($word === null) {
            $this->markTestSkipped('Sin palabra indexable en el tenant');
        }

        $plan = $service->textPlan($word . ' zq');
        $this->assertSame('+' . $word . '*', $plan['fulltext']);
        $this->assertSame(['zq'], $plan['like']);
    }

    public function test_falls_back_to_like_when_the_index_has_no_match(): void
    {
        $item = $this->item('TORNILLO HEXAGONAL');
        $infix = substr($this->token, 2) . ' nillo';

        $plan = $this->service()->textPlan($infix);
        $found = SearchItemController::getItemsToDocuments(new Request(['input' => $infix]));

        $this->assertNull($plan['fulltext'], 'sin coincidencias en el índice se usa LIKE');
        $this->assertSame([$item->id], collect($found)->pluck('id')->all(), 'texto en medio de una palabra');
    }

    public function test_exact_internal_id_is_found_without_text_filter(): void
    {
        $item = $this->item('CODIGO', ['internal_id' => $this->token . '-X1']);
        Item::query()->whereKey($item->id)->toBase()->update(['text_filter' => null]);

        $found = Item::query()->where($this->service()->keywordsClosure($this->token . '-X1'))->pluck('id')->all();

        $this->assertSame([$item->id], $found);
    }

    // ------------------------------------------------------------------ consultas constantes

    public function test_documents_search_runs_the_same_queries_for_few_or_many_results(): void
    {
        $this->assertConstantQueries(function () {
            $this->service();
            Cache::flush();
            return SearchItemController::getItemsToDocuments(new Request(['input' => $this->token]));
        });
    }

    public function test_sale_notes_search_runs_the_same_queries_for_few_or_many_results(): void
    {
        $this->assertConstantQueries(function () {
            $this->service();
            return SearchItemController::getItemsToSaleNote(new Request(['input' => $this->token]));
        });
    }

    public function test_pos_search_runs_the_same_queries_for_few_or_many_results(): void
    {
        $this->assertConstantQueries(function () {
            $this->service();
            return (new PosController())->search_items(new Request(['input_item' => $this->token]))['items'];
        });
    }

    private function assertConstantQueries(callable $search): void
    {
        $this->item('UNO');
        $this->item('DOS', ['is_set' => false]);
        $result = null;
        $few = $this->countQueries(function () use ($search, &$result) {
            $result = $search();
        });
        $this->assertCount(2, $result);

        for ($i = 0; $i < 10; $i++) {
            $this->item('MAS ' . $i);
        }
        $many = $this->countQueries(function () use ($search, &$result) {
            $result = $search();
        });
        $this->assertCount(12, $result);

        $this->assertSame($few, $many, "consultas con 2 resultados: $few, con 12: $many");
    }

    /**
     * Una palabra indexable de un producto activo ya guardado (está en el índice FULLTEXT).
     */
    private function existingIndexedWord(array $settings)
    {
        $service = app(ItemSearchService::class);
        $rows = Item::query()->whereNotNull('text_filter')->where('active', true)->orderBy('id')->limit(50)->pluck('text_filter');
        foreach ($rows as $text) {
            foreach (preg_split('/\s+/u', mb_strtolower($text, 'UTF-8'), -1, PREG_SPLIT_NO_EMPTY) as $word) {
                if ($service->isFulltextWord($word, $settings) && preg_match('/^[a-z]+$/', $word)) {
                    return $word;
                }
            }
        }

        return null;
    }
}
