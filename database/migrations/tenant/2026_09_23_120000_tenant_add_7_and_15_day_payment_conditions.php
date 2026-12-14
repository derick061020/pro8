<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

class TenantAdd7And15DayPaymentConditions extends Migration
{
    private const TEMPLATE_ID = '08';

    private const FIRST_ASSIGNABLE_ID = 11;

    private const CONDITIONS = [
        'A 7 días' => 7,
        'A 15 días' => 15,
    ];

    private const DEFAULTS = [
        'has_card' => false,
        'charge' => null,
        'is_credit' => true,
        'is_cash' => false,
        'destination_scope' => 'credit',
        'is_payment_medium' => false,
        'goes_to_cash_drawer' => false,
        'use_for_income' => false,
        'use_for_expense' => false,
        'logo' => 'logo/payment-methods/plazo.svg',
    ];

    public function up()
    {
        $connection = DB::connection('tenant');
        $columns = $connection->getSchemaBuilder()->getColumnListing('payment_method_types');

        $template = $connection->table('payment_method_types')->where('id', self::TEMPLATE_ID)->first();
        $template = $template ? (array) $template : self::DEFAULTS;

        $existing = $connection->table('payment_method_types')
            ->pluck('description')
            ->map(fn ($description) => mb_strtolower(trim($description)))
            ->all();

        $used_ids = $connection->table('payment_method_types')->pluck('id')->map(fn ($id) => (string) $id)->all();
        $next = self::FIRST_ASSIGNABLE_ID;

        $sort_order = max(0, (int) ($template['sort_order'] ?? 0) - count(self::CONDITIONS) - 1);

        foreach (self::CONDITIONS as $description => $days) {
            $sort_order++;

            if (in_array(mb_strtolower($description), $existing, true)) {
                continue;
            }

            while (in_array(str_pad($next, 2, '0', STR_PAD_LEFT), $used_ids, true)) {
                $next++;
            }

            $id = str_pad($next, 2, '0', STR_PAD_LEFT);

            if (strlen($id) > 2) {
                break;
            }

            $row = array_merge($template, [
                'id' => $id,
                'description' => $description,
                'number_days' => $days,
                'sort_order' => $sort_order,
                'is_active' => true,
                'is_visible' => true,
            ]);

            $connection->table('payment_method_types')->insert(array_intersect_key($row, array_flip($columns)));

            $used_ids[] = $id;
            $next++;
        }
    }

    public function down()
    {
        $connection = DB::connection('tenant');

        $ids = $connection->table('payment_method_types')
            ->whereIn('description', array_keys(self::CONDITIONS))
            ->where('id', '>=', str_pad(self::FIRST_ASSIGNABLE_ID, 2, '0', STR_PAD_LEFT))
            ->pluck('id')
            ->all();

        foreach ($ids as $id) {
            if ($this->isInUse($connection, $id)) {
                continue;
            }

            $connection->table('payment_method_types')->where('id', $id)->delete();
        }
    }

    /**
     * @return bool
     */
    private function isInUse($connection, $id)
    {
        $schema = $connection->getSchemaBuilder();

        foreach (['document_payments', 'sale_note_payments', 'quotation_payments', 'purchase_payments',
                  'income_payments', 'document_fee', 'sale_notes', 'documents'] as $table) {
            if ($schema->hasTable($table)
                && $schema->hasColumn($table, 'payment_method_type_id')
                && $connection->table($table)->where('payment_method_type_id', $id)->exists()) {
                return true;
            }
        }

        return false;
    }
}
