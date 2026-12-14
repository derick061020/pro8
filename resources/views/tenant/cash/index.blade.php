@extends('tenant.layouts.app')

@section('content')

    <cash-index :type-user="{{json_encode(Auth::user()->type)}}"
        :configuration="{{\App\Models\Tenant\Configuration::CashReportSettings()}}"
        :has-cash-reports="{{ json_encode(count(array_filter(\Modules\CashReport\Services\CashReportRegistry::catalog(), fn ($c) => count($c['reports']))) > 0) }}"></cash-index>

@endsection
