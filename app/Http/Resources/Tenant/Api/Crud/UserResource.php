<?php

namespace App\Http\Resources\Tenant\Api\Crud;

use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Usuario para la API. A diferencia del web no expone api_token ni
 * restaurant_pin.
 */
class UserResource extends JsonResource
{
    /** @var bool incluir módulos y permisos (detalle) */
    protected $detail = false;

    public function detail(bool $detail = true): self
    {
        $this->detail = $detail;

        return $this;
    }

    public function toArray($request)
    {
        $data = [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'type' => $this->type,
            'active' => (bool) $this->active,
            'locked' => (bool) $this->locked,
            'establishment_id' => $this->establishment_id,
            'establishment_description' => optional($this->establishment)->description,
            'document_id' => $this->document_id,
            'series_id' => ($this->series_id == 0) ? null : $this->series_id,
            'identity_document_type_id' => $this->identity_document_type_id,
            'number' => $this->number,
            'names' => $this->names,
            'last_names' => $this->last_names,
            'personal_email' => $this->personal_email,
            'corporate_email' => $this->corporate_email,
            'personal_cell_phone' => $this->personal_cell_phone,
            'corporate_cell_phone' => $this->corporate_cell_phone,
            'position' => $this->position,
            'photo' => $this->getPhotoForView(),
        ];

        if (!$this->detail) {
            return $data;
        }

        return array_merge($data, [
            'address' => $this->address,
            'date_of_birth' => $this->date_of_birth,
            'contract_date' => $this->contract_date,
            'bot_enabled' => (bool) $this->bot_enabled,
            'recreate_documents' => $this->recreate_documents,
            'permission_edit_cpe' => $this->permission_edit_cpe,
            'create_payment' => $this->create_payment,
            'delete_payment' => $this->delete_payment,
            'edit_purchase' => $this->edit_purchase,
            'annular_purchase' => $this->annular_purchase,
            'delete_purchase' => $this->delete_purchase,
            'permission_force_send_by_summary' => $this->permission_force_send_by_summary,
            'permission_edit_item_prices' => $this->permission_edit_item_prices,
            'multiple_default_document_types' => $this->multiple_default_document_types,
            'default_document_types' => $this->default_document_types->map(fn ($row) => [
                'document_type_id' => $row->document_type_id,
                'series_id' => $row->series_id,
            ])->values(),
            'modules' => $this->getCurrentModuleByTenant()->pluck('module_id')->values(),
            'levels' => $this->getCurrentModuleLevelByTenant()->pluck('module_level_id')->values(),
            'app_modules' => $this->app_modules()->pluck('app_modules.id')->values(),
        ]);
    }
}
