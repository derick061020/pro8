<?php

namespace Tests\Unit;

use Exception;
use Modules\Item\Services\ItemVariationImportParser;
use PHPUnit\Framework\TestCase;

/**
 * Escape con \ de los separadores (, ; : |) dentro de nombres y valores de
 * la columna Variaciones, para que lo exportado se pueda reimportar.
 */
class ItemVariationImportParserTest extends TestCase
{
    private function values(array $variable): array
    {
        return array_column($variable['values'], 'value');
    }

    public function test_coma_escapada_es_parte_del_valor(): void
    {
        $variables = (new ItemVariationImportParser())->parse('Talla: 38\,5, 39');

        $this->assertSame(['38,5', '39'], $this->values($variables[0]));
    }

    public function test_punto_y_coma_y_dos_puntos_escapados_en_el_nombre(): void
    {
        $variables = (new ItemVariationImportParser())->parse('Med\;ida\: cm: 10, 20; Color: Rojo#FF0000');

        $this->assertSame('Med;ida: cm', $variables[0]['name']);
        $this->assertSame(['10', '20'], $this->values($variables[0]));
        $this->assertSame('Color', $variables[1]['name']);
        $this->assertSame('#FF0000', $variables[1]['values'][0]['color']);
    }

    public function test_barra_y_barra_invertida_escapadas(): void
    {
        $variables = (new ItemVariationImportParser())->parse('Acabado: Mate\|Brillo, A\\\\B');

        $this->assertSame(['Mate|Brillo', 'A\\B'], $this->values($variables[0]));
    }

    public function test_sin_escapes_se_lee_como_siempre(): void
    {
        $variables = (new ItemVariationImportParser())->parse('Talla: S, M, L; Color: Rojo#FF0000, Azul#0000FF');

        $this->assertSame(['S', 'M', 'L'], $this->values($variables[0]));
        $this->assertSame(['Rojo', 'Azul'], $this->values($variables[1]));
    }

    public function textos(): array
    {
        return [
            ['38,5'],
            ['a;b:c|d'],
            ['con \\ barra'],
            ['sin separadores'],
        ];
    }

    /**
     * @dataProvider textos
     */
    public function test_escape_y_unescape_son_inversos(string $text): void
    {
        $this->assertSame($text, ItemVariationImportParser::unescape(ItemVariationImportParser::escape($text)));
    }

    public function test_split_respeta_los_escapados(): void
    {
        $this->assertSame(['Color: Negro; Talla: S', ' Talla: L\|XL'], ItemVariationImportParser::splitEscaped('Color: Negro; Talla: S| Talla: L\|XL', '|'));
        $this->assertSame(['Talla', ' 38\:5: x'], ItemVariationImportParser::splitEscaped('Talla: 38\:5: x', ':', 2));
    }

    public function test_coma_sin_escapar_sigue_separando_valores(): void
    {
        $this->expectException(Exception::class);
        $this->expectExceptionMessage('valores duplicados');

        (new ItemVariationImportParser())->parse('Talla: 38,5, 38');
    }
}
