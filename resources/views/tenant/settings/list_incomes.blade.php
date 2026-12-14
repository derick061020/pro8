@extends('tenant.layouts.app')

@section('content')
    <tenant-finance-reasons-index :type-user="{{json_encode(Auth::user()->type)}}"></tenant-finance-reasons-index>
@endsection
