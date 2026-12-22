@extends('tenant.layouts.app')

@section('content')
    <tenant-hotel-rent 
        :room='@json($room)' 
        :affectation-igv-types='@json($affectation_igv_types)'
        :all-series='{{ $series }}'
        :reservation='@json($reservation ?? null)'
        :show-emit-button='@json((bool) (\Modules\Hotel\Http\Controllers\HotelSettingsController::current()['rent_emit_button'] ?? true))'
        :momentary-hours='@json((int) (\Modules\Hotel\Http\Controllers\HotelSettingsController::current()['momentary_hours'] ?? 0))'
    ></tenant-hotel-rent>
@endsection
