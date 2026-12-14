@extends('tenant.layouts.app')

@section('content')
    <tenant-order-notes-form
        :resource-id="{{json_encode($resourceId)}}"
        :configuration="{{\App\Models\Tenant\Configuration::getPublicConfig()}}"
        :type-user="{{json_encode(Auth::user()->type)}}"
        :auth-user="{{json_encode(Auth::user()->getDataOnlyAuthUser())}}"
    >
    </tenant-order-notes-form>
@endsection
