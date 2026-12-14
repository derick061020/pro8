@extends('errors::illustrated-layout')

@section('code', '404')
@section('title', 'Página no encontrada')

@section('image')
<div style="background-image: url({{ asset('/svg/404.svg') }});" class="absolute pin bg-cover bg-no-repeat md:bg-left lg:bg-center">
</div>
@endsection

@section('message', 'La dirección está mal escrita o el enlace no existe. Revísala en el navegador. No es una falla del sistema.')
