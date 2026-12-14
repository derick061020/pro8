<?php

use App\Services\Tenant\SunatCredentials;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Credenciales SUNAT unificadas (usuario SOL, clave SOL, Client ID, Client Secret).
 *
 * Antes se configuraban por separado en Entorno del sistema, Guías electrónicas
 * y SIRE. Se agregan columnas nuevas y se rellenan con el valor vigente según
 * SunatCredentials: usuario/clave de Entorno si factura a SUNAT en producción,
 * si no de Guías y luego de SIRE; Client ID/Secret de Guías y luego de SIRE.
 *
 * Las columnas históricas no se modifican ni se eliminan.
 */
class TenantAddUnifiedSunatCredentialsToCompanies extends Migration
{
    private const COLUMNS = ['sunat_sol_username', 'sunat_sol_password', 'sunat_client_id', 'sunat_client_secret'];

    public function up()
    {
        Schema::table('companies', function (Blueprint $table) {
            if (!Schema::hasColumn('companies', 'sunat_sol_username')) {
                $table->string('sunat_sol_username')->nullable();
            }
            if (!Schema::hasColumn('companies', 'sunat_sol_password')) {
                $table->string('sunat_sol_password')->nullable();
            }
            if (!Schema::hasColumn('companies', 'sunat_client_id')) {
                $table->string('sunat_client_id')->nullable();
            }
            if (!Schema::hasColumn('companies', 'sunat_client_secret')) {
                $table->string('sunat_client_secret')->nullable();
            }
        });

        DB::table('companies')->orderBy('id')->get()->each(function ($company) {
            $credentials = SunatCredentials::fromCompany($company);

            DB::table('companies')->where('id', $company->id)->update([
                'sunat_sol_username' => $credentials->username(),
                'sunat_sol_password' => $credentials->password(),
                'sunat_client_id' => $credentials->clientId(),
                'sunat_client_secret' => $credentials->clientSecret(),
            ]);
        });
    }

    public function down()
    {
        Schema::table('companies', function (Blueprint $table) {
            foreach (self::COLUMNS as $column) {
                if (Schema::hasColumn('companies', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
}
