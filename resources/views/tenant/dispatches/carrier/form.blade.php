@extends('tenant.layouts.app')

@section('content')
    <tenant-dispatch_carrier-form
        :configuration="{{\App\Models\Tenant\Configuration::getPublicConfig()}}"
        :auth-user="{{json_encode(Auth::user()->getDataOnlyAuthUser())}}"
        :document="{{ json_encode($document ?? null) }}"
        :parent-table="{{ json_encode($parentTable ?? null) }}"
        :parent-id="{{ json_encode($parentId ?? null) }}"
    ></tenant-dispatch_carrier-form>
@endsection
