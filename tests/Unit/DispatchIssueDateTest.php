<?php

namespace Tests\Unit;

use App\CoreFacturalo\Helpers\Dispatch\DispatchIssueDate;
use App\Http\Requests\Tenant\DispatchRequest;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Validator;
use Tests\TestCase;

/**
 * Fechas de la guía de remisión: SUNAT la rechaza por fuera de plazo cuando
 * la fecha de emisión del XML no es la del día del envío.
 */
class DispatchIssueDateTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::create(2026, 11, 9, 10, 30, 15, 'America/Lima'));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    /** Caso normal: emisión y traslado hoy. */
    public function test_today_issue_and_shipping_is_valid(): void
    {
        $this->assertSame([], DispatchIssueDate::errors('2026-11-09', '2026-11-09'));
    }

    /** Traslado programado para otro día, posterior a la emisión. */
    public function test_shipping_after_issue_is_valid(): void
    {
        $this->assertSame([], DispatchIssueDate::errors('2026-11-09', '2026-11-12'));
    }

    /** Guía generada desde una factura antigua: arrastraba la fecha de la factura. */
    public function test_issue_date_copied_from_old_invoice_is_rejected(): void
    {
        $errors = DispatchIssueDate::errors('2026-10-15', '2026-10-15');

        $this->assertArrayHasKey('date_of_issue', $errors);
        $this->assertStringContainsString('2026-10-15', $errors['date_of_issue']);
        $this->assertArrayNotHasKey('date_of_shipping', $errors);
    }

    /** Formulario abierto ayer y guardado hoy sin tocar la fecha. */
    public function test_issue_date_from_yesterday_is_rejected(): void
    {
        $this->assertArrayHasKey('date_of_issue', DispatchIssueDate::errors('2026-11-08', '2026-11-09'));
    }

    /** Reloj del navegador adelantado. */
    public function test_future_issue_date_is_rejected(): void
    {
        $errors = DispatchIssueDate::errors('2026-11-10', '2026-11-10');

        $this->assertArrayHasKey('date_of_issue', $errors);
        $this->assertStringContainsString('posterior a hoy', $errors['date_of_issue']);
    }

    /** Editar una guía y dejar el traslado con la fecha antigua. */
    public function test_shipping_before_issue_is_rejected(): void
    {
        $errors = DispatchIssueDate::errors('2026-11-09', '2026-11-05');

        $this->assertArrayHasKey('date_of_shipping', $errors);
        $this->assertArrayNotHasKey('date_of_issue', $errors);
    }

    public function test_missing_or_invalid_dates_are_rejected(): void
    {
        $errors = DispatchIssueDate::errors(null, '');
        $this->assertArrayHasKey('date_of_issue', $errors);
        $this->assertArrayHasKey('date_of_shipping', $errors);

        $this->assertArrayHasKey('date_of_issue', DispatchIssueDate::errors('2026-02-30', '2026-11-09'));
    }

    /** La API deja fechas pasadas (las controla el integrador), pero no futuras. */
    public function test_api_mode_allows_past_but_not_future(): void
    {
        $this->assertSame([], DispatchIssueDate::errors('2026-11-01', '2026-11-02', true));
        $this->assertArrayHasKey('date_of_issue', DispatchIssueDate::errors('2026-11-10', '2026-11-10', true));
        $this->assertArrayHasKey('date_of_shipping', DispatchIssueDate::errors('2026-11-05', '2026-11-04', true));
    }

    /** Un Date serializado por el navegador en UTC se lee en hora de Lima. */
    public function test_normalize_reads_iso_dates_in_lima_time(): void
    {
        // 03:00 UTC del 10 = 22:00 del 9 en Lima.
        $this->assertSame('2026-11-09', DispatchIssueDate::normalize('2026-11-10T03:00:00.000Z'));
        $this->assertSame('2026-11-09', DispatchIssueDate::normalize(Carbon::now()));
        $this->assertNull(DispatchIssueDate::normalize('no es fecha'));
    }

    /** La hora de una guía de hoy sale del servidor, no del navegador. */
    public function test_time_of_issue_comes_from_server_for_today(): void
    {
        // Servidor 10:30:15 menos el margen de 30 s
        $this->assertSame('10:29:45', DispatchIssueDate::timeOfIssue('2026-11-09', '23:59:00'));
        $this->assertSame('08:00:00', DispatchIssueDate::timeOfIssue('2026-11-08', '08:00:00'));
        $this->assertSame('10:29:45', DispatchIssueDate::timeOfIssue('2026-11-08', null));
    }

    /** PC adelantada: la hora del navegador va por delante de la recepción en SUNAT (2108). */
    public function test_time_of_issue_ignores_browser_clock_ahead(): void
    {
        // La PC marca 10:30:17 (2 s adelantada); se usa el servidor menos el margen.
        $this->assertSame('10:29:45', DispatchIssueDate::timeOfIssue('2026-11-09', '10:30:17'));
    }

    /** El margen no puede llevar la hora al día anterior. */
    public function test_time_of_issue_margin_does_not_cross_midnight(): void
    {
        Carbon::setTestNow(Carbon::create(2026, 11, 9, 0, 0, 10, 'America/Lima'));

        $this->assertSame('00:00:00', DispatchIssueDate::timeOfIssue('2026-11-09', null));
    }

    /** El formulario toma "hoy" del servidor (hora de Lima), no de la PC. */
    public function test_server_clock_is_lima_time(): void
    {
        $clock = DispatchIssueDate::serverClock();

        $this->assertSame('2026-11-09', $clock['date']);
        $this->assertSame(-300, $clock['utc_offset']);
        $this->assertSame(Carbon::now()->getTimestamp(), $clock['timestamp']);
    }

    /** El request web devuelve el error en el campo y pone la hora del servidor. */
    public function test_dispatch_request_validates_dates_and_sets_server_time(): void
    {
        $invalid = $this->validateRequest(['date_of_issue' => '2026-10-15', 'date_of_shipping' => '2026-10-15', 'time_of_issue' => '09:00:00']);
        $this->assertTrue($invalid['validator']->errors()->has('date_of_issue'));

        $valid = $this->validateRequest(['date_of_issue' => '2026-11-09', 'date_of_shipping' => '2026-11-09', 'time_of_issue' => '23:59:00']);
        $this->assertFalse($valid['validator']->errors()->has('date_of_issue'));
        $this->assertFalse($valid['validator']->errors()->has('date_of_shipping'));
        $this->assertSame('10:29:45', $valid['request']->input('time_of_issue'));
    }

    private function validateRequest(array $dates): array
    {
        $data = array_merge(['unit_type_id' => 'KGM', 'document_type_id' => '31'], $dates);

        $request = DispatchRequest::create('/dispatches', 'POST', $data);
        $request->setContainer($this->app);

        $prepare = new \ReflectionMethod($request, 'prepareForValidation');
        $prepare->setAccessible(true);
        $prepare->invoke($request);

        $validator = Validator::make($request->all(), $request->rules(), $request->messages());
        $request->withValidator($validator);
        $validator->passes();

        return ['validator' => $validator, 'request' => $request];
    }
}
