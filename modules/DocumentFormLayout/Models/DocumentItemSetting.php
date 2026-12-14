<?php

namespace Modules\DocumentFormLayout\Models;

use App\Models\Tenant\ModelTenant;

class DocumentItemSetting extends ModelTenant
{
    protected $table = 'document_item_settings';

    protected $fillable = [
        'variant',
        'settings',
        'updated_by_user_id',
    ];

    protected $casts = [
        'settings' => 'array',
    ];

    public const ALLOWED_VARIANTS = ['invoice'];
}
