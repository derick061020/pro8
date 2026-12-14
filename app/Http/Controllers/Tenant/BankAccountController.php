<?php
namespace App\Http\Controllers\Tenant;

use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Http\Requests\Tenant\BankAccountRequest;
use App\Http\Resources\Tenant\BankAccountCollection;
use App\Http\Resources\Tenant\BankAccountResource;
use App\Models\Tenant\Bank;
use App\Models\Tenant\BankAccount;
use App\Models\Tenant\Catalogs\CurrencyType;
use App\Models\Tenant\{
    Establishment,
    Configuration
};
use Exception;


class BankAccountController extends Controller
{
    public function index()
    {
        return view('tenant.bank_accounts.index');
    }

    public function records()
    {
        $records = BankAccount::all();

        return new BankAccountCollection($records);
    }

    public function create()
    {
        return view('tenant.bank_accounts.index');
    }

    public function tables()
    {
        $banks = Bank::all();
        $currency_types = CurrencyType::whereActive()->get();
        $establishments = Establishment::filterDataForTables()->get();
        $select_establishment_bank_account = Configuration::getRecordIndividualColumn('select_establishment_bank_account');

        // Tipo de cuenta: banco, pasarela o billetera. Decide contra que se
        // cuadra el dinero que llega ahi.
        $account_types = BankAccount::accountTypes();

        return compact('banks', 'currency_types', 'establishments', 'select_establishment_bank_account',
                       'account_types');
    }


    public function record($id)
    {
        $record = new BankAccountResource(BankAccount::findOrFail($id));

        return $record;
    }

    /**
     * Logotipo del destino. Se sube el archivo oficial de la marca: no se
     * genera ninguna aproximacion.
     */
    public function uploadLogo(Request $request, $id)
    {
        $request->validate(['file' => 'required|image|mimes:jpeg,png,jpg,svg,webp|max:1024']);

        $account = BankAccount::findOrFail($id);
        $file = $request->file('file');

        $name = \Illuminate\Support\Str::slug($account->description).'-'.$account->id.'.'.$file->getClientOriginalExtension();
        $file->move(public_path('logo/payment-destinations'), $name);

        $account->logo = 'logo/payment-destinations/'.$name;
        $account->save();

        return ['success' => true, 'message' => 'Logotipo actualizado', 'logo_url' => $account->logo_url];
    }

    public function store(BankAccountRequest $request)
    {
        $id = $request->input('id');
        $bank_account = BankAccount::firstOrNew(['id' => $id]);
        $bank_account->fill($request->all());

        // Una pasarela o una billetera no pertenecen a un banco. Las cuentas
        // bancarias y las billeteras digitales (Yape, Plin) sí se pueden
        // imprimir en comprobantes si el usuario lo activa.
        if ($bank_account->getAccountType() !== BankAccount::TYPE_BANK) {
            $bank_account->bank_id = null;
            if ($bank_account->getAccountType() !== BankAccount::TYPE_WALLET) {
                $bank_account->show_in_documents = false;
            }
        }

        $bank_account->save();

        $label = BankAccount::TYPES[$bank_account->getAccountType()] ?? 'Cuenta';

        return [
            'success' => true,
            'message' => ($id) ? "{$label} editada con éxito" : "{$label} registrada con éxito"
        ];
    }

    public function destroy($id)
    {
        try {
            
            $bank_account = BankAccount::findOrFail($id);
            $bank_account->delete(); 

            return [
                'success' => true,
                'message' => 'Destino de cobro eliminado con éxito'
            ];

        } catch (Exception $e) {

            return ($e->getCode() == '23000') ? ['success' => false,'message' => 'La Cuenta bancaria esta siendo usada por otros registros, no puede eliminar'] : ['success' => false,'message' => 'Error inesperado, no se pudo eliminar la cuenta bancaria'];

        } 
    }
}