<?php

namespace App\Exceptions;

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Symfony\Component\HttpKernel\Exception\HttpException;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\MethodNotAllowedHttpException;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;
use Illuminate\Http\Response;
use Throwable;


class Handler extends ExceptionHandler
{
    /**
     * A list of the exception types that are not reported.
     *
     * @var array<int, class-string<Throwable>>
     */
    protected $dontReport = [
        //
    ];

    /**
     * A list of the inputs that are never flashed for validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];


    /**
     * Envía a GlitchTip lo que se reporta (respeta $dontReport y las excepciones
     * internas de Laravel: validación, 404, autenticación, CSRF...). Sin DSN no hace nada.
     * Si el servidor aún no corrió composer install (sin el paquete), se omite.
     */
    public function register()
    {
        $this->reportable(function (Throwable $exception) {
            if (class_exists(\Sentry\Laravel\Integration::class)) {
                \Sentry\Laravel\Integration::captureUnhandledException($exception);
            }
        });
    }


    /**
     * Report or log an exception.
     *
     * @param  Throwable $exception
     * @return void
     * @throws Throwable
     */
    public function report(Throwable $exception)
    {
        parent::report($exception);
    }


    /**
    * Render an exception into an HTTP response.
    *
    * @param \Illuminate\Http\Request $request
    * @param Throwable $exception
    * @return \Symfony\Component\HttpFoundation\Response
    *
    * @throws Throwable
    */
    public function render($request, Throwable $exception)
    {
        if ($exception instanceof AuthenticationException)
        {
            if ($request->expectsJson())
            {
                return $this->errorResponse('No se encuentra autenticado', 401, $exception);
            }

            return redirect()->guest('login');
        }


        if($exception instanceof AuthorizationException)
        {
            return $this->errorResponse('No posee permisos para ejecutar esta acción', 403, $exception);
        }


        if ($exception instanceof ValidationException)
        {
            return $this->convertValidationExceptionToResponse($exception, $request);
        }


        // Las reglas de caja son errores del usuario: 422 con su mensaje también en la API,
        // no un 500 genérico (los clientes como Mozo/Vendeya solo leen `message`)
        if ($exception instanceof CashRuleException)
        {
            return $exception->render($request);
        }


        if($exception instanceof NotFoundHttpException)
        {
            if ($request->expectsJson() || !$this->isFrontend($request))
            {
                return $this->errorResponse($exception->getMessage() ?: 'No se encontró la URL especificada', 404, $exception);
            }

            return parent::render($request, $exception);
        }


        if($exception instanceof MethodNotAllowedHttpException)
        {
            if ($request->expectsJson())
            {
                return $this->errorResponse('El método especificado en la petición no es válido', 405, $exception);
            }

            return parent::render($request, $exception);
        }


        if (preg_match('/InventoryTrait.php/', $exception->getFile()))
        {
            return $this->errorResponse($exception->getMessage(), 405, $exception);
        }


        if (preg_match('/UploadFileHelper\.php/', $exception->getFile()))
        {
            return $this->errorResponse($exception->getMessage(), 422, $exception);
        }


        // abort(403), abort(404)... con su código real en la API (antes se
        // importaba otra clase HttpException y todo salía como 500). En el panel
        // web se mantiene la página de error de Laravel.
        if ($exception instanceof HttpException && !$this->isFrontend($request))
        {
            $status = $exception->getStatusCode();
            $defaults = [
                401 => 'No se encuentra autenticado.',
                403 => 'No tiene permiso para realizar esta acción.',
                404 => 'Registro no encontrado.',
                409 => 'La operación no se puede realizar en el estado actual del registro.',
                429 => 'Demasiadas solicitudes. Intente nuevamente en unos momentos.',
            ];

            return $this->errorResponse(
                $exception->getMessage() ?: ($defaults[$status] ?? 'No se pudo procesar la solicitud.'),
                $status,
                $exception
            );
        }


        // findOrFail / firstOrFail en la API: 404, no 500.
        if ($exception instanceof ModelNotFoundException && !$this->isFrontend($request))
        {
            return $this->errorResponse('Registro no encontrado.', 404, $exception);
        }


        if(!$this->isFrontend($request))
        {
            return $this->errorResponse('', 500, $exception);
        }

        return parent::render($request, $exception);
    }


    /**
     *
     * @param  ValidationException $e
     * @param  $request
     * @return Response
     */
    protected function convertValidationExceptionToResponse(ValidationException $e, $request)
    {
        $errors = $e->validator->errors()->getMessages();

        if ($this->isFrontend($request))
        {
            return $request->ajax()? response()->json($errors, 422):redirect()
                ->back()
                ->withInput($request->input())
                ->withErrors($errors);
        }

        return $this->errorResponse($errors, 422, $e);
    }

    private function isFrontend(Request $request)
    {
        return $request->acceptsHtml() && $request->route() && collect($request->route()->middleware())->contains('web');
    }


    private function errorResponse($message, $code, $exception)
    {
        $message = ($message === '')?$exception->getMessage():$message;
        $code = ($code === '')?$exception->getCode():$code;

        $payload = [
            'success' => false,
            'message' => $message,
        ];

        if (config('app.debug'))
        {
            $payload['file'] = $exception->getFile();
            $payload['line'] = $exception->getLine();
        }

        return response()->json($payload, $code);
    }
}