<?php

namespace Tests\Unit;

use App\Models\Tenant\Company;
use GuzzleHttp\Client;
use GuzzleHttp\Exception\ServerException;
use GuzzleHttp\Handler\MockHandler;
use GuzzleHttp\HandlerStack;
use GuzzleHttp\Middleware;
use GuzzleHttp\Psr7\Response;
use Illuminate\Support\Facades\Cache;
use Modules\PseService\Http\Gior\Service;
use Tests\TestCase;

class PseServiceTokenTest extends TestCase
{
    private $history = [];

    protected function setUp(): void
    {
        parent::setUp();

        Cache::flush();
        $this->history = [];
    }

    public function test_reuses_the_token_across_the_calls_of_an_emission()
    {
        $service = $this->service([
            $this->token('abc'),
            $this->signed(),
            $this->sent(),
        ]);

        $service->getToken();
        $service->sendXml('<xml/>', '20563495457-01-F001-1');
        $service->sendXmlSigned('20563495457-01-F001-1', '<xml/>');

        $this->assertSame(['/token', '/generar', '/enviar'], $this->paths());
        $this->assertSame('Bearer abc', $this->history[1]['request']->getHeaderLine('Authorization'));
        $this->assertSame('Bearer abc', $this->history[2]['request']->getHeaderLine('Authorization'));
    }

    public function test_does_not_keep_a_token_without_expiration()
    {
        $service = $this->service([
            $this->token('abc', null),
            $this->token('def', null),
        ]);

        $service->getToken();
        $this->assertSame('def', $service->getToken()['token']);
        $this->assertCount(2, $this->history);
    }

    public function test_asks_for_a_new_token_when_the_pse_rejects_the_stored_one()
    {
        $service = $this->service([
            $this->token('vencido'),
            new Response(401, [], json_encode(['estado' => 401])),
            $this->token('nuevo'),
            $this->signed(),
        ]);

        $response = $service->sendXml('<xml/>', '20563495457-01-F001-1');

        $this->assertTrue($response['success']);
        $this->assertSame(['/token', '/generar', '/token', '/generar'], $this->paths());
        $this->assertSame('Bearer nuevo', $this->history[3]['request']->getHeaderLine('Authorization'));
        $this->assertSame('nuevo', $service->getToken()['token']);
    }

    public function test_a_token_is_never_shared_between_companies()
    {
        $first = $this->service([$this->token('empresa-1')], ['number' => '20563495457', 'user_pse' => 'uno']);
        $first->getToken();

        $second = $this->service([$this->token('empresa-2')], ['number' => '20100000001', 'user_pse' => 'dos']);

        $this->assertSame('empresa-2', $second->getToken()['token']);
        $this->assertSame('empresa-1', $first->getToken()['token']);
    }

    public function test_pse_errors_are_not_retried_and_calls_have_a_timeout()
    {
        $service = $this->service([
            $this->token('abc'),
            new Response(500, [], '<html></html>'),
        ]);

        try {
            $service->sendXml('<xml/>', '20563495457-01-F001-1');
            $this->fail('Se esperaba el error del PSE.');
        } catch (ServerException $e) {
            $this->assertSame(['/token', '/generar'], $this->paths());
        }

        foreach ($this->history as $call) {
            $this->assertSame(30.0, $call['options']['timeout']);
            $this->assertSame(10, $call['options']['connect_timeout']);
        }
    }

    private function service(array $responses, array $company = [])
    {
        $stack = HandlerStack::create(new MockHandler($responses));
        $stack->push(Middleware::history($this->history));

        $this->app->bind(Client::class, function () use ($stack) {
            return new Client(['handler' => $stack]);
        });

        return new Service((new Company)->forceFill(array_merge([
            'number' => '20563495457',
            'pse_provider_id' => 3,
            'soap_type_id' => '01',
            'user_pse' => 'usuario',
            'password_pse' => 'secreto',
        ], $company)));
    }

    private function paths()
    {
        return array_map(function ($call) {
            return '/'.basename($call['request']->getUri()->getPath());
        }, $this->history);
    }

    private function token($value, $expiresIn = 3600)
    {
        return new Response(200, [], json_encode(['token_acceso' => $value, 'expira_en' => $expiresIn]));
    }

    private function signed()
    {
        return new Response(200, [], json_encode([
            'estado' => 200,
            'xml' => base64_encode('<xml/>'),
            'codigo_hash' => 'hash',
            'mensaje' => 'ok',
        ]));
    }

    private function sent()
    {
        return new Response(200, [], json_encode(['estado' => 200, 'mensaje' => 'ok', 'cdr' => null]));
    }
}
