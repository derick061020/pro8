<?php

namespace App\Http\Resources\Tenant;

use App\Traits\LoadsCollectionRelations;
use Illuminate\Http\Resources\Json\ResourceCollection;

class BankAccountCollection extends ResourceCollection
{
	use LoadsCollectionRelations;

	/**
	 * Transform the resource collection into an array.
	 *
	 * @param  \Illuminate\Http\Request  $request
	 * @return mixed
	 */
	public function toArray($request)
	{
		// Relaciones que cada fila lee al transformarse: se cargan una sola vez
$this->loadCollectionRelations(['bank', 'currency_type']);

return $this->collection->transform(function ($row, $key) {
			return [
				'id'                        => $row->id,
				'type'                      => $row->getAccountType(),
				'type_label'                => $row->getAccountTypeLabel(),
				'reconciles_with'           => $row->getReconcilesWith(),
				// Una pasarela cobra pero no paga; la tarjeta de la empresa
				// paga pero no cobra.
				'receives_income'           => $row->receivesIncome(),
				'allows_payments'           => $row->allowsPayments(),
				'has_balance'               => $row->hasBalance(),
				'uses_label'                => $row->getUsesLabel(),
				// Sin sucursal, la cuenta es general y aparece en todas.
				'establishment_id'          => $row->establishment_id,
				'establishment_label'       => $row->getEstablishmentLabel(),
				'logo_url'                  => $row->logo_url,
				'initials'                  => $row->initials,
				'monogram_color'            => $row->monogram_color,
				// Una pasarela o una billetera no pertenecen a ningun banco.
				'bank_description'          => optional($row->bank)->description ?? '-',
				'description'               => $row->description,
				'number'                    => $row->number,
				'cci'                       => $row->cci,
				'currency_type_description' => $row->currency_type->description,
				'show_in_documents'         => $row->show_in_documents,
			];
		});
	}
}
