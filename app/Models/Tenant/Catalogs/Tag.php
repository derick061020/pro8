<?php

namespace App\Models\Tenant\Catalogs;

use App\Models\Tenant\Catalogs\Cache\CachesCatalogQueries;
use Illuminate\Database\Eloquent\Builder;
use App\Models\Tenant\ModelTenant;

class Tag extends ModelTenant
{
    use CachesCatalogQueries;

    protected static function boot()
    {
        parent::boot();

        static::addGlobalScope('active', function (Builder $builder) {
            $builder->where('status', 1);
        });
    }
    //use UsesTenantConnection;
    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = ['name', 'description', 'status'];
}
