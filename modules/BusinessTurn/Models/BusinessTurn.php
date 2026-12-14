<?php

namespace Modules\BusinessTurn\Models;

use App\Models\Tenant\Catalogs\Cache\CachesCatalogQueries;
 
use App\Models\Tenant\Configuration;
use App\Models\Tenant\ModelTenant;
use Illuminate\Support\Facades\DB;

class BusinessTurn extends ModelTenant
{
    use CachesCatalogQueries;

    protected $catalogCacheTtl = 3600;

    public const TENANT_ADMIN_USER_ID = 1;

    public const REQUIRED_MODULE = [
        'hotel' => 'hotels',
        'restaurant' => 'restaurant_app',
        'pharmacy' => 'digemid',
        'tap' => 'grifos_placas',
    ];

    protected $fillable = [
        'value',
        'name',
        'active',
    ];

    /**
     * Giros que el tenant puede ver y usar: los que tienen su módulo habilitado. El módulo es
     * lo que manda, así que todo giro de esta lista llega activo y el cliente no puede apagarlo.
     *
     * @return \Illuminate\Support\Collection
     */
    public static function availableForTenant()
    {
        $enabled_modules = self::enabledModuleValues();

        return self::get()
            ->filter(function ($row) use ($enabled_modules) {
                return self::moduleIsEnabled($row->value, $enabled_modules);
            })
            ->values();
    }

    /**
     *
     * @param string     $turn_value
     * @param array|null $enabled_modules
     *
     * @return bool
     */
    public static function moduleIsEnabled($turn_value, array $enabled_modules = null)
    {
        $module = self::REQUIRED_MODULE[$turn_value] ?? null;

        if ($module === null) {
            return false;
        }

        $enabled_modules = $enabled_modules ?? self::enabledModuleValues();

        return in_array($module, $enabled_modules, true);
    }

    /**
     * Módulos que el cliente tiene contratados.
     *
     * @return array
     */
    public static function enabledModuleValues()
    {
        return DB::connection('tenant')
            ->table('modules')
            ->join('module_user', 'module_user.module_id', '=', 'modules.id')
            ->where('module_user.user_id', self::TENANT_ADMIN_USER_ID)
            ->pluck('modules.value')
            ->all();
    }

    /**
     *
     * @param bool $active
     *
     * @return void
     */
    public function setActiveState(bool $active): void
    {
        $this->active = $active;
        $this->save();

        if ($this->value === 'pharmacy') {
            $configuration = Configuration::first();

            if ($configuration) {
                $configuration->is_pharmacy = $active;
                $configuration->save();
            }
        }
    }

    /**
     *
     * @return bool
     */
    public function isEnabledByModule(): bool
    {
        return self::moduleIsEnabled($this->value);
    }

    /**
     *
     * @return \Illuminate\Support\Collection
     */
    public static function syncWithModules()
    {
        $enabled_modules = self::enabledModuleValues();

        return self::get()
            ->filter(function ($row) use ($enabled_modules) {
                if (!array_key_exists($row->value, self::REQUIRED_MODULE)) {
                    return false;
                }

                $enabled = self::moduleIsEnabled($row->value, $enabled_modules);

                if ((bool) $row->active !== $enabled) {
                    $row->setActiveState($enabled);
                }

                return $enabled;
            })
            ->values();
    }

    public static function configurationTaps()
    {
        return collect(DB::connection('tenant')->table('configuration_taps')->get())->except(['id', 'created_at', 'updated_at'])->transform(function($row) {
            return [
                'save_plates_client' => (bool)$row->save_plates_client,
            ];
        });
    }

}