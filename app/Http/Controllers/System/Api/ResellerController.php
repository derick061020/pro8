<?php

namespace App\Http\Controllers\System\Api;

use App\Http\Controllers\Controller;
use Carbon\Carbon;
use Exception;
use Hyn\Tenancy\Contracts\Repositories\HostnameRepository;
use Hyn\Tenancy\Contracts\Repositories\WebsiteRepository;
use App\Http\Resources\System\ClientCollection;
use App\Http\Requests\System\ClientRequest;
use Hyn\Tenancy\Environment;
use App\Models\System\Client;
use App\Models\System\Plan;
use App\Models\System\Configuration;
use Hyn\Tenancy\Models\Hostname;
use Hyn\Tenancy\Models\Website;
use Illuminate\Support\Facades\DB;
use App\Models\Tenant\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
// use App\Models\System\Configuration;
use App\Http\Controllers\System\ClientController;
use App\Support\ResellerLimits;

class ResellerController extends Controller
{

    public function resellerDetail()
    {

        $records = Client::latest()->get();

        foreach ($records as &$row) {
            $tenancy = app(Environment::class);
            $tenancy->tenant($row->hostname->website);
            $row->count_doc = DB::connection('tenant')->table('documents')->count();
            $row->count_user = DB::connection('tenant')->table('users')->count();
        }

        return new ClientCollection($records);
    }

    public function login(Request $request)
    {
        $credentials = request(['email', 'password']);
        if (!Auth::attempt($credentials)) {
            return [
                'success' => false,
                'message' => 'No Autorizado'
            ];
        }

        $user = $request->user();
        return [
            'success' => true,
            'name' => $user->name,
            'email' => $user->email,
            'token' => $user->api_token,
        ];
    }

    public function lockedAdmin(Request $request)
    {
        // dd($request->locked_admin);

        $configuration = Configuration::first();
        $configuration->locked_admin = $request->locked_admin;
        $configuration->save();


        $clients = Client::get();

        foreach ($clients as $client) {

            $client->locked_tenant = $configuration->locked_admin;
            $client->save();

            $tenancy = app(Environment::class);
            $tenancy->tenant($client->hostname->website);
            DB::connection('tenant')->table('configurations')->where('id', 1)->update(['locked_tenant' => $client->locked_tenant]);

        }

        return [
            'success' => true,
            'message' => ($configuration->locked_admin) ? 'Cuenta bloqueada' : 'Cuenta desbloqueada'
        ];

    }

    /**
     * cambio de acceso a clientes mediante url y json api
     */
    function lockedTenant(Request $request)
    {
        // App\Http\Controllers\System\ClientController;
        $response = (new ClientController)->lockedTenant($request);
        return $response;
    }

    public function detailsLimitReseller(Request $request)
    {
        return $this->generalResponse(true, [
            'total' => ResellerLimits::totalClients(),
            'limite' => ResellerLimits::maxClients(),
            'almacenamiento' => ResellerLimits::storageSummary(),
            'documentos_mensual' => ResellerLimits::monthlyDocumentsSummary(),
        ]);
    }

    /**
     * Límites del reseller: campo de la API => columna de configurations
     */
    const LIMIT_FIELDS = [
        'clientes' => 'limit_clients',
        'documentos_mensual' => 'limit_documents_monthly',
        'almacenamiento_gb' => 'limit_storage_gb',
    ];

    public function limits(Request $request)
    {
        if ($denied = $this->denyNonMaster()) return $denied;

        return $this->generalResponse(true, ResellerLimits::summary());
    }

    /**
     * Cambia los límites sin tocar el .env. 0 = ilimitado, null = volver al valor del .env.
     * Solo se modifican los campos enviados.
     */
    public function updateLimits(Request $request)
    {
        if ($denied = $this->denyNonMaster()) return $denied;

        $request->validate([
            'clientes' => 'nullable|integer|min:0',
            'documentos_mensual' => 'nullable|integer|min:0',
            'almacenamiento_gb' => 'nullable|numeric|min:0',
        ]);

        $values = [];
        foreach (self::LIMIT_FIELDS as $field => $column) {
            if ($request->exists($field)) $values[$column] = $request->input($field);
        }

        if (empty($values)) {
            return response()->json($this->generalResponse(false, 'Envíe al menos uno de: ' . implode(', ', array_keys(self::LIMIT_FIELDS))), 422);
        }

        // al activar documentos se recuentan todas las empresas, puede tardar
        set_time_limit(300);
        ResellerLimits::updateOverrides($values);

        return $this->generalResponse(true, ResellerLimits::summary());
    }

    /**
     * Quita los límites fijados por API para que vuelva a mandar el .env.
     * ?campos=clientes,almacenamiento_gb quita solo esos; sin campos quita todos.
     * Por query y no por body: varios clientes HTTP no envían body en un DELETE.
     */
    public function destroyLimits(Request $request)
    {
        if ($denied = $this->denyNonMaster()) return $denied;

        $fields = $request->input('campos');
        $fields = is_array($fields) ? $fields : array_filter(array_map('trim', explode(',', (string) $fields)));
        $fields = $fields ?: array_keys(self::LIMIT_FIELDS);

        $invalid = array_diff($fields, array_keys(self::LIMIT_FIELDS));
        if ($invalid) {
            return response()->json($this->generalResponse(false, 'Campos no válidos: ' . implode(', ', $invalid) . '. Use: ' . implode(', ', array_keys(self::LIMIT_FIELDS))), 422);
        }

        $values = [];
        foreach ($fields as $field) {
            $values[self::LIMIT_FIELDS[$field]] = null;
        }

        // si el .env tiene límite de documentos o almacenamiento se recuenta, puede tardar
        set_time_limit(300);
        ResellerLimits::updateOverrides($values);

        return $this->generalResponse(true, ResellerLimits::summary());
    }

    /**
     * Mide el disco y recuenta los documentos del mes sin esperar al scheduler, por ejemplo
     * después de limpiar archivos. Corre aunque el límite esté en 0: es una acción explícita.
     * ?tipo=documentos|almacenamiento hace solo uno.
     */
    public function recalculateLimits(Request $request)
    {
        if ($denied = $this->denyNonMaster()) return $denied;

        $request->validate([
            'tipo' => 'nullable|in:documentos,almacenamiento',
        ]);

        $type = $request->input('tipo');

        // el recuento de documentos entra a la base de cada empresa, puede tardar
        set_time_limit(300);

        if ($type !== 'almacenamiento') ResellerLimits::countMonthlyDocuments();
        if ($type !== 'documentos') ResellerLimits::measureStorage();

        return $this->generalResponse(true, ResellerLimits::summary());
    }

    /**
     * Los límites los fija el usuario principal; un subadministrador con token no puede cambiarlos
     */
    protected function denyNonMaster()
    {
        $user = auth('system_api')->user();

        if ($user && $user->isSystemMaster()) return null;

        return response()->json($this->generalResponse(false, 'Solo el usuario principal puede gestionar los límites'), 403);
    }



    // public function lockedAdmin(Request $request)
    // {

    //     $configuration = Configuration::first();
    //     $configuration->locked_admin = $request->locked_admin;
    //     $configuration->save();


    //     $clients = Client::get();

    //     foreach ($clients as $client) {

    //         $client->locked_tenant = $configuration->locked_admin;
    //         $client->save();

    //         $tenancy = app(Environment::class);
    //         $tenancy->tenant($client->hostname->website);
    //         DB::connection('tenant')->table('configurations')->where('id', 1)->update(['locked_tenant' => $client->locked_tenant]);

    //     }

    //     return [
    //         'success' => true,
    //         'message' => ($configuration->locked_admin) ? 'Cuenta bloqueada' : 'Cuenta desbloqueada'
    //     ];

    // }


}
