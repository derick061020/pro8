<?php

namespace App\Http\Resources\Tenant;

use Illuminate\Http\Resources\Json\JsonResource;

class BankAccountResource extends JsonResource
{
	/**
	 * Transform the resource into an array.
	 *
	 * @param  \Illuminate\Http\Request
	 * @return array
	 */
	public function toArray($request)
	{
		return [
			'id'                => $this->id,
			// Sin el tipo, al editar una pasarela el formulario la trataba como
			// cuenta bancaria y le pedia banco.
			'type'              => $this->getAccountType(),
			'receives_income'   => $this->receivesIncome(),
			'allows_payments'   => $this->allowsPayments(),
			'logo_url'          => $this->logo_url,
			'bank_id'           => $this->bank_id,
			'description'       => $this->description,
			'number'            => $this->number,
			'cci'               => $this->cci,
			'currency_type_id'  => $this->currency_type_id,
			'initial_balance'   => $this->initial_balance,
			'show_in_documents' => $this->show_in_documents,
			'establishment_id'  => $this->establishment_id,
		];
	}
}
