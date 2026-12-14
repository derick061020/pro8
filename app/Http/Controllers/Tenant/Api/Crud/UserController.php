<?php

namespace App\Http\Controllers\Tenant\Api\Crud;

use App\Http\Requests\Tenant\Api\Crud\UserRequest;
use App\Http\Resources\Tenant\Api\Crud\UserResource;
use App\Models\Tenant\User;
use App\Services\Crud\UserCrudService;
use Illuminate\Http\Request;

/**
 * Usuarios del tenant (solo administradores): listar, ver, crear, editar y
 * activar/inhabilitar. No hay eliminar: el web lo tiene, pero borra un
 * usuario con comprobantes, cajas y pagos a su nombre; se inhabilita.
 */
class UserController extends CrudController
{
    /** @var UserCrudService */
    private $service;

    public function __construct(UserCrudService $service)
    {
        $this->service = $service;
        $this->adminOnly();
    }

    public function index(Request $request)
    {
        $query = User::query()->with('establishment')->orderBy('id');

        if ($search = trim((string) $request->input('search'))) {
            $query->where(fn ($q) => $q->where('name', 'like', "%{$search}%")->orWhere('email', 'like', "%{$search}%"));
        }

        if ($request->filled('type')) {
            $query->where('type', $request->input('type'));
        }

        if ($request->has('active')) {
            $query->where('active', filter_var($request->input('active'), FILTER_VALIDATE_BOOLEAN));
        }

        if ($request->filled('establishment_id')) {
            $query->where('establishment_id', $request->input('establishment_id'));
        }

        return $this->paginated($query, $request, fn ($row) => (new UserResource($row))->resolve());
    }

    public function show($id)
    {
        return $this->ok((new UserResource($this->findOr404(User::class, $id)))->detail()->resolve());
    }

    public function store(Request $request)
    {
        $validated = app(UserRequest::class);

        if ($message = $this->service->limitMessage(true)) {
            return $this->fail($message, 409);
        }

        $user = $this->service->save($validated->except(['id', 'password_confirmation']));

        return $this->created((new UserResource($user->fresh()))->detail()->resolve(), 'Usuario registrado');
    }

    public function update(Request $request, $id)
    {
        $user = $this->findOr404(User::class, $id);

        // Edición parcial: los obligatorios se completan con el valor actual
        $request->merge(array_merge($user->only(['name', 'email', 'type', 'establishment_id']), $request->all()));

        $validated = app(UserRequest::class);

        if ($message = $this->service->limitMessage(false)) {
            return $this->fail($message, 409);
        }

        if ((int) $user->id === (int) $request->user()->id && $validated->input('type') !== 'admin') {
            return $this->fail('No puedes quitarte el tipo administrador a ti mismo.', 409);
        }

        $user = $this->service->save($validated->except(['id', 'password_confirmation']), $user);

        return $this->ok((new UserResource($user->fresh()))->detail()->resolve(), 'Usuario actualizado');
    }

    /**
     * POST /api/users/{id}/toggle  {active: bool}  (sin active: invierte el estado)
     */
    public function toggle(Request $request, $id)
    {
        $request->validate(['active' => ['sometimes', 'boolean']]);

        $user = $this->findOr404(User::class, $id);
        $active = $request->has('active') ? $request->boolean('active') : !$user->active;

        if (!$active && (int) $user->id === (int) $request->user()->id) {
            return $this->fail('No puedes inhabilitar tu propio usuario.', 409);
        }

        if (!$active && (int) $user->id === 1) {
            return $this->fail('No se puede inhabilitar al usuario principal de la empresa.', 409);
        }

        if ($message = $this->service->setActive($user, $active)) {
            return $this->fail($message, 409);
        }

        return $this->ok((new UserResource($user->fresh()))->resolve(), $active ? 'Usuario habilitado con éxito.' : 'Usuario inhabilitado con éxito.');
    }
}
