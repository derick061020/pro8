<?php

namespace App\Http\Requests\Tenant;

use Illuminate\Validation\Rule;

use Illuminate\Foundation\Http\FormRequest;

class BankAccountRequest extends FormRequest
{
	public function authorize()
	{
		return true;
	}

	/**
	 * @return bool
	 */
	private function isBankAccount()
	{
		return $this->input('type', \App\Models\Tenant\BankAccount::TYPE_BANK) === \App\Models\Tenant\BankAccount::TYPE_BANK;
	}

	public function rules()
	{
		$id = $this->input('id');
		$select_establishment_bank_account = $this->input('select_establishment_bank_account') ?? false;
		
		return [
			'type' => [
				'required',
				\Illuminate\Validation\Rule::in(array_keys(\App\Models\Tenant\BankAccount::TYPES)),
			],
			// Solo una cuenta bancaria pertenece a un banco: una pasarela o una
			// billetera pertenecen a un proveedor del catalogo.
			'bank_id' => [
				$this->isBankAccount() ? 'required' : 'nullable',
			],

			'description' => [
				'required',
			],
			'number' => [
				'required',
			],
			'currency_type_id' => [
				'required',
			],
			'initial_balance' => [
				'required',
				'numeric',
				'min:0'
			],
			'show_in_documents' => [
				'required',
				'boolean'
			],
			// Sin sucursal, la cuenta es general: aparece en todas.
			'establishment_id' => [
				'nullable',
			],
		];
	}

	public function messages()
	{
		return [
			// 'initial_balance.gte' => 'El saldo inicial debe ser mayor o igual que 0.',
		];
	}
}
