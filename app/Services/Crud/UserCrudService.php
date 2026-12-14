<?php

namespace App\Services\Crud;

use App\Helpers\UserControlHelper;
use App\Models\Tenant\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/**
 * Alta, edición y activación de usuarios con las reglas de
 * Tenant\UserController: límite de usuarios del plan, token y contraseña al
 * crear, cambio de contraseña solo si tenant.password_change, módulos del
 * usuario 1 nunca se tocan y marca "(SUSPENDIDO)" al inhabilitar.
 *
 * Diferencia con el web: en la edición solo se escriben los campos enviados
 * (el web pone en null todo lo que el formulario no manda).
 */
class UserCrudService
{
    /** Campos simples que se copian tal cual */
    public const FIELDS = [
        'name', 'email', 'type', 'establishment_id', 'document_id', 'series_id', 'restaurant_pin',
        'recreate_documents', 'permission_edit_cpe', 'create_payment', 'delete_payment',
        'edit_purchase', 'annular_purchase', 'delete_purchase', 'permission_force_send_by_summary',
        'permission_edit_item_prices', 'identity_document_type_id', 'number', 'address', 'names',
        'last_names', 'personal_email', 'corporate_email', 'personal_cell_phone', 'corporate_cell_phone',
        'date_of_birth', 'contract_date', 'position', 'multiple_default_document_types', 'bot_enabled',
    ];

    /**
     * Mensaje si se supera el límite de usuarios del plan; null si no.
     */
    public function limitMessage(bool $is_new): ?string
    {
        $helper = new UserControlHelper();
        $response = $is_new ? $helper->exceedLimitUsers() : $helper->exceedLimitUsersForUpdate();

        return $response['success'] ? $response['message'] : null;
    }

    public function save(array $data, ?User $user = null): User
    {
        return DB::connection('tenant')->transaction(function () use ($data, $user) {
            $is_new = !$user;
            $user = $user ?: new User();

            foreach (self::FIELDS as $field) {
                if (array_key_exists($field, $data)) {
                    $user->{$field} = $data[$field];
                }
            }

            if ($is_new) {
                $user->api_token = Str::random(50);
                $user->password = bcrypt($data['password']);
            } elseif (!empty($data['password']) && config('tenant.password_change')) {
                $user->password = bcrypt($data['password']);
            }

            if ($user->isDirty('password')) {
                $user->last_password_update = date('Y-m-d H:i:s');
            }

            $user->save();

            if (array_key_exists('default_document_types', $data)) {
                $user->default_document_types()->delete();
                foreach ((array) $data['default_document_types'] as $row) {
                    $user->default_document_types()->create([
                        'document_type_id' => $row['document_type_id'],
                        'series_id' => $row['series_id'],
                    ]);
                }
            }

            if ($user->id != 1 && (array_key_exists('modules', $data) || array_key_exists('levels', $data))) {
                $this->syncModules($user, (array) ($data['modules'] ?? []), (array) ($data['levels'] ?? []));
            }

            if (array_key_exists('app_modules', $data)) {
                $user->app_modules()->sync((array) $data['app_modules']);
            }

            return $user;
        });
    }

    /**
     * Activa o inhabilita. Devuelve un mensaje de error o null si se aplicó.
     */
    public function setActive(User $user, bool $active): ?string
    {
        if ((bool) $user->active === $active) {
            return null;
        }

        if ($active) {
            if ($message = $this->limitMessage(true)) {
                return $message;
            }
            $user->name = trim(str_replace(User::TEXT_INACTIVE_USER, '', $user->name));
        } else {
            $user->name = "{$user->name} " . User::TEXT_INACTIVE_USER;
        }

        $user->active = $active;
        $user->save();

        return null;
    }

    /**
     * Solo se asignan módulos y niveles que tiene contratados el tenant
     * (los del usuario 1), igual que el formulario web.
     */
    private function syncModules(User $user, array $modules, array $levels): void
    {
        $owner = User::find(1);
        if ($owner) {
            $modules = array_values(array_intersect(array_map('intval', $modules), $owner->getCurrentModuleByTenant()->pluck('module_id')->map('intval')->all()));
            $levels = array_values(array_intersect(array_map('intval', $levels), $owner->getCurrentModuleLevelByTenant()->pluck('module_level_id')->map('intval')->all()));
        }

        $user->setModuleAndLevelModule($modules, $levels);
    }
}
