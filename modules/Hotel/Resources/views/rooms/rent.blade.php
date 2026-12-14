@extends('tenant.layouts.app')

@section('content')
    <tenant-hotel-rent 
        :room='@json($room)' 
        :affectation-igv-types='@json($affectation_igv_types)'
        :all-series='{{ $series }}'
        :can-edit-price='@json($can_edit_price)'
    ></tenant-hotel-rent>
@endsection
