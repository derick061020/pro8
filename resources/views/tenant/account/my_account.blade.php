@extends('tenant.layouts.app')

@section('content')
    @php
        $accountUser = $account['user'];
        $accountCompany = $account['company'];
        $accountPlan = $account['plan'];

        $hasAccountModule = in_array('cuenta', $vc_modules);
        $canSeePayments = $hasAccountModule && in_array('account_users_list', $vc_module_levels);
        $canChangePlan = $hasAccountModule && in_array('account_users_settings', $vc_module_levels);

        $companyLinks = array_filter([
            in_array('configuration', $vc_modules)
                ? ['href' => route('tenant.companies.create'), 'icon' => 'ti-building', 'label' => 'Datos de la empresa'] : null,
            in_array('users', $vc_module_levels)
                ? ['href' => route('tenant.users.index'), 'icon' => 'ti-users', 'label' => 'Usuarios'] : null,
            in_array('users_establishments', $vc_module_levels)
                ? ['href' => route('tenant.establishments.index'), 'icon' => 'ti-building-store', 'label' => 'Establecimientos'] : null,
            in_array('configuration', $vc_modules) && in_array('configuration_global', $vc_module_levels)
                ? ['href' => url('list-settings'), 'icon' => 'ti-settings', 'label' => 'Configuración general'] : null,
        ]);

        $accountData = array_filter([
            'Empresa' => $accountCompany['name'],
            'RUC' => $accountCompany['number'],
            'Establecimiento' => $accountUser['establishment'],
            'Nombres' => trim($accountUser['names'] . ' ' . $accountUser['last_names']),
            'Cargo' => $accountUser['position'],
            'Documento' => $accountUser['number'],
            'Teléfono' => $accountUser['phone'],
            'Correo corporativo' => $accountUser['corporate_email'] !== $accountUser['email'] ? $accountUser['corporate_email'] : null,
            'Último cambio de contraseña' => $accountUser['last_password_update'],
            'Usuario desde' => $accountUser['created_at'],
        ]);
    @endphp

    <div class="page-header pr-0">
        <span class="module-title-marker" data-page-title="Mi cuenta"></span>
        <h2>
            <a href="/dashboard">
                <i class="fas fa-home"></i>
            </a>
        </h2>
        <ol class="breadcrumbs">
            <li class="active">
                <span>Dashboard</span>
            </li>
            <li>
                <span class="text-muted">Mi cuenta</span>
            </li>
        </ol>
    </div>

    <div class="row tab-content-default row-new bg-transparent border-0 dashboard-cards" style="background: transparent !important;">
        <div class="col-12 col-xl-4 mb-4">
            <div class="card card-dashboard card-reports">
                <div class="card-body">
                    <div class="profile-summary mb-3">
                        <span class="profile-summary__avatar">
                            @if($accountUser['photo'])
                                <img src="{{ $accountUser['photo'] }}" alt="{{ $accountUser['name'] }}">
                            @else
                                {{ $accountUser['initials'] }}
                            @endif
                        </span>
                        <div class="profile-summary__identity">
                            <h5 class="profile-summary__name">{{ $accountUser['name'] }}</h5>
                            <span class="profile-summary__email text-muted">{{ $accountUser['email'] }}</span>
                            <span>
                                <span class="badge badge-info">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-shield-check" style="margin-top: -4px"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M11.46 20.846a12 12 0 0 1 -7.96 -14.846a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 -.09 7.06" /><path d="M15 19l2 2l4 -4" /></svg>
                                    {{ $accountUser['type'] }}
                                </span>
                            </span>
                        </div>
                    </div>

                    <dl class="info-list">
                        @foreach($accountData as $label => $value)
                            <div class="info-list__row">
                                <dt class="text-muted">{{ $label }}</dt>
                                <dd>{{ $value }}</dd>
                            </div>
                        @endforeach
                    </dl>
                </div>
            </div>
        </div>

        <div class="col-12 col-xl-8 mb-4">
            <div class="card-grid">
                @if($hasAccountModule)
                    <div class="card-grid__full">
                        <div class="card card-dashboard card-reports">
                            <div class="card-body">
                                <h6 class="card-title">Mi suscripción</h6>
                                @if($accountPlan)
                                    <div class="plan-summary px-2">
                                        <div class="plan-summary__main">
                                            <span class="plan-summary__name">{{ $accountPlan['name'] }}</span>
                                            @if($accountPlan['active'])
                                                <span class="badge badge-success">Activo</span>
                                            @else
                                                <span class="badge badge-danger">Vencido</span>
                                            @endif
                                            <div class="text-muted">
                                                @if(!is_null($accountPlan['price']))
                                                    S/ {{ number_format((float) $accountPlan['price'], 2) }} ·
                                                @endif
                                                {{ $accountPlan['period'] }}
                                            </div>
                                        </div>
                                        <dl class="info-list plan-summary__facts">
                                            @if($accountPlan['ending'])
                                                <div class="info-list__row">
                                                    <dt class="text-muted">{{ $accountPlan['active'] ? 'Próximo vencimiento' : 'Venció el' }}</dt>
                                                    <dd>{{ $accountPlan['ending'] }}</dd>
                                                </div>
                                            @endif
                                            <div class="info-list__row">
                                                <dt class="text-muted">Pagos pendientes</dt>
                                                <dd>
                                                    @if($accountPlan['pending_count'] > 0)
                                                        {{ $accountPlan['pending_count'] }} · S/ {{ number_format($accountPlan['pending_amount'], 2) }}
                                                    @else
                                                        Ninguno
                                                    @endif
                                                </dd>
                                            </div>
                                        </dl>
                                    </div>
                                @else
                                    <p class="text-muted mb-0">No encontramos la suscripción de esta empresa. Si crees que es un error, comunícate con soporte.</p>
                                @endif

                                @if($canSeePayments || $canChangePlan)
                                    <div class="form-actions text-end mt-3">
                                        @if($canChangePlan)
                                            <a href="{{ route('tenant.configuration.index') }}" class="btn btn-default btn-sm second-buton me-2">Cambiar de plan</a>
                                        @endif
                                        @if($canSeePayments)
                                            <a href="{{ route('tenant.payment.index') }}" class="btn btn-primary btn-sm">Ver mis pagos</a>
                                        @endif
                                    </div>
                                @endif
                            </div>
                        </div>
                    </div>
                @endif

                @if(count($companyLinks))
                    <div>
                        <div class="card card-dashboard card-reports">
                            <div class="card-body">
                                <h6 class="card-title">Mi empresa</h6>
                                <ul class="card-report-links card-report-links--icons">
                                    @foreach($companyLinks as $link)
                                        <li>
                                            <a href="{{ $link['href'] }}"><i class="ti {{ $link['icon'] }}"></i>{{ $link['label'] }}</a>
                                        </li>
                                    @endforeach
                                </ul>
                            </div>
                        </div>
                    </div>
                @endif
                <div>
                    <div class="card card-dashboard card-reports">
                        <div class="card-body">
                            <h6 class="card-title">Preferencias y actividad</h6>
                            <ul class="card-report-links card-report-links--icons">
                                <li>
                                    <a href="#" class="style-switcher-open"><i class="ti ti-palette"></i>Estilos y temas</a>
                                </li>
                                @if(in_array('reports', $vc_modules))
                                    <li>
                                        <a href="{{ route('tenant.system_activity_logs.generals.index') }}"><i class="ti ti-history"></i>Actividad del sistema</a>
                                    </li>
                                    <li>
                                        <a href="{{ route('tenant.system_activity_logs.transactions.index') }}"><i class="ti ti-file-certificate"></i>Actividad de comprobantes electrónicos</a>
                                    </li>
                                @endif
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
@endsection
