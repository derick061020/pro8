<template>
    <div>
        <div class="page-header pe-0">
            <h2>
                <a href="/hotels/reception">
                    <svg  xmlns="http://www.w3.org/2000/svg" style="margin-top: -5px;" width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-building-skyscraper"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 21l18 0" /><path d="M5 21v-14l8 -4v18" /><path d="M19 21v-10l-6 -4" /><path d="M9 9l0 .01" /><path d="M9 12l0 .01" /><path d="M9 15l0 .01" /><path d="M9 18l0 .01" /></svg>
                </a>
            </h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Vista general recepción</span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <div class="btn-group flex-wrap dropdown">
                    <button
                        aria-expanded="false"
                        class="btn btn-custom btn-sm mt-2 me-2 dropdown-toggle"
                        data-bs-toggle="dropdown"
                        type="button"
                    >
                        <i class="fa fa-download"></i> Exportar
                        <span class="caret"></span>
                    </button>
                    <div
                        class="dropdown-menu"
                        role="menu"
                        style="
                            position: absolute;
                            will-change: transform;
                            top: 0px;
                            left: 0px;
                            transform: translate3d(0px, 42px, 0px);
                        "
                        x-placement="bottom-start"
                    >
                        <a
                            class="dropdown-item text-1"
                            href="#"
                            @click.prevent="clickExport()"
                        >Reporte recepción</a>
                        <a
                            class="dropdown-item text-1"
                            href="#"
                            @click.prevent="clickExportCleaning()"
                        >Reporte limpieza</a>
                        <a
                            class="dropdown-item text-1"
                            href="#"
                            @click.prevent="openOccupiedSummary()"
                        >Habitaciones ocupadas</a>
                        <a
                            class="dropdown-item text-1"
                            href="#"
                            @click.prevent="$refs.extras.openDebtors()"
                        >Reporte de deudores</a>
                        <a
                            class="dropdown-item text-1"
                            href="#"
                            @click.prevent="$refs.extras.openGuestBookDialog()"
                        >Libro de huéspedes</a>
                        <a
                            class="dropdown-item text-1"
                            href="#"
                            @click.prevent="$refs.extras.openOccupancy()"
                        >Estadística de ocupación</a>

                    </div>
                </div>
            </div>

        </div>
        <!-- Aviso de caja abierta, deudores y libro de huéspedes -->
        <ReceptionExtras ref="extras" />
        <div class="card tab-content-default row-new mb-0">
            <!-- <div class="card-header bg-info">
                <h3 class="my-0">Vista general recepción</h3>
            </div> -->
            <div class="card-body">
                <div class="row">
                    <!-- piso -->
                    <div class="col-md-3 col-sm-12 pb-2">
                        <el-select
                            v-model="hotel_floor_id"
                            :disabled="loading"
                            clearable
                            placeholder="Ubicación"
                            @change="searchRooms"
                        >
                            <el-option
                                v-for="f in floors"
                                :key="f.id"
                                :label="f.description"
                                :value="f.id"
                            >
                            </el-option>
                        </el-select>
                    </div>
                    <!-- Campo de busqueda -->
                    <div class="col-md-4 col-sm-12 pb-2">
                        <el-input
                            v-model="hotel_name_room"
                            clearable
                            autocomplete="off"
                            name="room-search"
                            placeholder="Buscar habitación"
                            prefix-icon="el-icon-search"
                            style="width: 100%;"
                            @input="searchRooms"
                        >
                        </el-input>
                    </div>
                    <!-- filtro de status con contadores y colores por estado -->
                    <div class="col-md-3 col-sm-12 pb-2 text-end ms-auto">
                        <el-select
                            v-model="hotel_status_room"
                            :disabled="loading"
                            clearable
                            placeholder="Estado"
                            popper-class="status-select-dropdown"
                            :class="['status-select', 'status-select-' + (hotel_status_room || 'all')]"
                            style="width: 100%;"
                            @change="onFilterByStatus"
                            @clear="onFilterByStatus('')"
                        >
                            <el-option
                                v-for="opt in statusOptions"
                                :key="opt.value"
                                :label="`${opt.label} (${opt.count})`"
                                :value="opt.value"
                            >
                                <span class="status-opt-dot" :style="{ background: opt.color }"></span>
                                <span class="status-opt-label">{{ opt.label }}</span>
                                <span class="status-count-badge">{{ opt.count }}</span>
                            </el-option>
                        </el-select>
                    </div>
                </div>
                <div class="room-container mt-3">
                    <div v-for="ro in filteredItems"
                         :key="ro.id"
                         class="card hotel-rooms m-0">
                        <el-card
                            :class="onGetColorStatus(ro)"
                            shadow="never"
                            class="room-el-card"
                        >
                            <!-- Chip-contador de reservas vigentes.
                                 Se oculta cuando la habitación ya muestra el badge "Reservada"
                                 y solo existe esa reserva (sería redundante). -->
                            <div
                                v-if="showsReservationsChip(ro) && !showsRing(ro)"
                                class="reservations-count-chip"
                                :style="(!ro.has_reservation || ro.status !== 'DISPONIBLE') ? 'margin-top:40px;' : ''"
                                :class="{ 'chip-on-reserved': ro.is_active_reservation }"
                                @click.stop="onOpenReservationsList(ro)"
                                :title="`${ro.reservations_count} reserva${ro.reservations_count === 1 ? '' : 's'} vigente${ro.reservations_count === 1 ? '' : 's'} — clic para ver detalle`"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                    <line x1="16" y1="2" x2="16" y2="6"></line>
                                    <line x1="8" y1="2" x2="8" y2="6"></line>
                                    <line x1="3" y1="10" x2="21" y2="10"></line>
                                </svg>
                                <span style="color:black!important;" class="reservations-count-num">{{ ro.reservations_count }}</span>
                            </div>
                            
                            <div class="card-rent">
                                <!-- <h4>{{ ro.status }}</h4> -->

                                   <span class="text-muted" style="text-transform: uppercase;">{{ ro.category?.description }}</span>
                                   <h2 class="mt-0">
                                    <svg  xmlns="http://www.w3.org/2000/svg"  width="32"  height="32"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-door"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M14 12v.01" /><path d="M3 21h18" /><path d="M6 21v-16a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v16" /></svg>
                                      <b>{{ ro.name }}</b>
                                    </h2>
                                   <p v-if="ro.description" class="description">{{ ro.description }}</p>

                                <template v-if="ro.status === 'LIMPIEZA'">
                                    <!-- Si hay un rent activo (limpieza rápida sobre habitación
                                         ocupada), mostrar info del huésped para no perder el
                                         contexto de quién está ocupando la habitación. -->
                                    <div v-if="ro.rent && ro.rent.customer" class="cleaning-with-guest">
                                        <p class="mb-1">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                <path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0"/>
                                                <path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/>
                                            </svg>
                                            <strong>{{ ro.rent.customer.name }}</strong>
                                            <span class="badge badge-warning ml-2" style="margin-left:6px">Limpieza rápida</span>
                                        </p>
                                    </div>
                                    <el-button
                                        v-if="canManageCleaning && !ro.has_cleaner_assigned"
                                        :disabled="loading"
                                        :loading="loading"
                                        title="Asignar limpiador"
                                        class="btn btn-block btn-info w-100"
                                        @click="onAssignCleaner(ro)"
                                    >
                                    <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-user-plus"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M16 19h6" /><path d="M19 16v6" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4" /></svg>
                                        Asignar Limpiador
                                    </el-button>
                                    <el-button
                                        v-else-if="canManageCleaning && ro.has_cleaner_assigned"
                                        :disabled="loading"
                                        :loading="loading"
                                        title="Finalizar limpieza"
                                        class="btn btn-block btn-info w-100"
                                        @click="onFinalizeClean(ro)"
                                    >
                                    <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-spray"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 10m0 2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2z" /><path d="M6 10v-4a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v4" /><path d="M15 7h.01" /><path d="M18 9h.01" /><path d="M18 5h.01" /><path d="M21 3h.01" /><path d="M21 7h.01" /><path d="M21 11h.01" /><path d="M10 7h1" /></svg>
                                        Finalizar limpieza
                                    </el-button>
                                    <div
                                        v-if="ro.has_cleaner_assigned && ro.cleaner_name && userType !== 'limpiador'"
                                        class="cleaner-who"
                                    >
                                        Limpia: <strong>{{ ro.cleaner_name }}</strong>
                                        <a
                                            v-if="userType === 'admin'"
                                            href="#"
                                            class="cleaner-who__change"
                                            @click.prevent.stop="onReassignCleaner(ro)"
                                        >Cambiar</a>
                                    </div>
                                    <div v-else-if="!ro.has_cleaner_assigned" class="text-center cleaner-waiting">
                                        <small>Esperando asignación de limpiador...</small>
                                    </div>
                                </template>
                                <template v-if="ro.status === 'MANTENIMIENTO'">
                                    <h4 class="text-center mb-0" style="color: #ff1500 !important;">
                                    <svg style="color: #ff1500 !important;" xmlns="http://www.w3.org/2000/svg"  width="20"  height="20"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-tool"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 10h3v-3l-3.5 -3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1 -3 3l-6 -6a6 6 0 0 1 -8 -8l3.5 3.5" /></svg>
                                        <b style="color: #ff1500 !important;">En mantenimiento:</b>
                                    </h4>
                                    <p class="text-center">Debe cambiar el estado a <b>Disponible</b> en el módulo Habitaciones.</p>
                                </template>

                                <template v-if="ro.status === 'OCUPADO' || (ro.is_active_reservation && ro.status === 'DISPONIBLE')">
                                    <div>
                                        <p>
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-user"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" /></svg>
                                    <span class="">{{ ro.rent.customer.name }}</span>
                                    <span v-if="ro.rent.customer.person_type && ro.rent.customer.person_type_id" class="customer-type-badge ml-2" style="height: 100%;margin-left: 10px;">
                                        {{ ro.rent.customer.person_type?.description }}
                                    </span>
                                    </p>
                                    <!-- Contenedor para contador y tooltip en esquina superior derecha -->
                                    <div class="room-top-right-elements">
                                        <!-- Con círculo, el chip de reservas va en esta misma fila
                                             (a la izquierda) para no taparlo ni tapar al huésped. -->
                                        <div
                                            v-if="showsReservationsChip(ro) && showsRing(ro)"
                                            class="reservations-count-chip chip-inline"
                                            @click.stop="onOpenReservationsList(ro)"
                                            :title="`${ro.reservations_count} reserva${ro.reservations_count === 1 ? '' : 's'} vigente${ro.reservations_count === 1 ? '' : 's'} — clic para ver detalle`"
                                        >
                                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                                <line x1="3" y1="10" x2="21" y2="10"></line>
                                            </svg>
                                            <span style="color:black!important;" class="reservations-count-num">{{ ro.reservations_count }}</span>
                                        </div>
                                        <!-- Contador regresivo -->
                                    <room-countdown v-if="ro.rent" :rent="ro.rent"></room-countdown>
                                        <!-- Indicador de observaciones: abre el hilo
                                             completo. Antes era un tooltip al pasar el
                                             ratón y sólo enseñaba la última. -->
                                        <button
                                            v-if="ro.rent && ro.rent.notes"
                                            type="button"
                                            class="observations-indicator"
                                            title="Ver observaciones"
                                            @click.stop="onViewEditObservations(ro)"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                                <circle cx="12" cy="12" r="10"></circle>
                                                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>
                                                <line x1="12" y1="17" x2="12.01" y2="17"></line>
                                            </svg>
                                        </button>
                                    </div>
                                    <!---<p>
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-calendar"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M4 11h16" /><path d="M11 15h1" /><path d="M12 15v3" /></svg>
                                        <span class="">{{ formatDate(ro.rent.output_date) }}
                                        <el-button
                                            title="Extender Tiempo"
                                            class="btn btn-xs"
                                            @click="ShowDialogExtendTimeRoom(ro)"
                                        > Modificar
                                        </el-button>
                                        <br>
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-clock"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" /><path d="M12 7v5l3 3" /></svg>
                                        {{ ro.rent.output_time }}
                                    </span>
                                    </p>-->

                                </div>
                                <!-- Fecha de salida y placa, justo encima de los botones -->
                                <div
                                    v-if="ro.rent && (ro.rent.output_date || ro.rent.license_plate)"
                                    class="stay-dates-row"
                                >
                                    <!-- placa a la izquierda (con un carrito de verdad) y salida a la derecha (Junior 31/12) -->
                                    <span class="license-plate-display" v-if="ro.rent.license_plate">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                                            <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                            <circle cx="7" cy="17" r="2"></circle>
                                            <circle cx="17" cy="17" r="2"></circle>
                                            <path d="M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5"></path>
                                        </svg>
                                        {{ String(ro.rent.license_plate).toUpperCase() }}
                                    </span>
                                    <span v-if="ro.rent.output_date" :class="['stay-date', 'stay-out', 'stay-out--' + stayOut(ro.rent).kind]"
                                          :title="'Salida: ' + formatStayDate(ro.rent.output_date) + (ro.rent.output_time ? ' ' + String(ro.rent.output_time).slice(0, 5) : '')">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" /><path d="M16 3v4" /><path d="M8 3v4" /><path d="M4 11h16" /></svg>
                                        <b>{{ stayOut(ro.rent).text }}</b>
                                    </span>
                                </div>
                                <div class="row" style="margin-right:0px;margin-left:0px;margin-top: auto;">
                                    <div
                                        :class="['col-12', 'room-actions-right', {
                                            'has-debt': (ro.status !== 'DISPONIBLE' || ro.is_active_reservation) && getRoomDebt(ro) > 0
                                        }]"
                                        style="padding-left:0px;padding-right:0px;position:relative;"
                                    >
                                        <!-- Deuda pendiente: en medio de los dos botones y ocupando
                                             todo el espacio libre; los botones se ajustan a su
                                             contenido para no quitarle ancho. -->
                                        <span
                                            v-if="(ro.status !== 'DISPONIBLE' || ro.is_active_reservation) && getRoomDebt(ro) > 0"
                                            class="debt-indicator-btn"
                                            style="background:#ffffff !important;border:2px solid #dc2626 !important;color:#dc2626 !important;"
                                        >
                                            <svg class="debt-wallet-icon" xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12" /><path d="M20 12v4h-4a2 2 0 0 1 0 -4h4" /></svg>
                                            <span class="debt-text" style="color:#dc2626 !important;">Debe: {{ getFormattedDebt(ro) }}</span>
                                        </span>
                                        <!-- Habitación reservada: el botón hace Check-in -->
                                        <button
                                            v-if="ro.is_active_reservation"
                                            title="Hacer check-in"
                                            class="btn btn-block btn-success px-0 py-2 w-100"
                                            style="color: black !important;"
                                            @click="onCheckIn(ro)"
                                        >Reservado
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-user-check"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4" /><path d="M15 19l2 2l4 -4" /></svg>
                                        </button>
                                        <!-- Habitación ocupada: abre el modal de opciones -->
                                        <button
                                            v-else
                                            title="Opciones de habitación ocupada"
                                            :class="[
                                                'btn btn-block px-0 py-2 w-100',
                                                ro.rent && ro.rent.rental_period_type === 'month'
                                                    ? 'btn-secondary'
                                                    : 'btn-danger'
                                            ]"
                                            :style="ro.rent && ro.rent.rental_period_type === 'month'
                                                ? 'background-color: white !important; color: #6c757d !important; border: 1px solid #6c757d !important;'
                                                : 'background-color: white !important; color: black !important; border-color: white !important;'"
                                            @click="showOccupiedModalWithDebug(ro)"
                                        >Ocupado
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-door-exit"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M13 12v.01" /><path d="M3 21h18" /><path d="M5 21v-16a2 2 0 0 1 2 -2h7.5m2.5 10.5v7.5" /><path d="M14 7h7m-3 -3l3 3l-3 3" /></svg>
                                        </button>
                                        <!-- Productos: botón blanco al costado de Ocupado -->
                                        <button
                                            title="Agregar productos"
                                            class="btn btn-products-room py-2"
                                            data-toggle="tooltip"
                                            @click="onGoToAddProducts(ro)"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 21l18 0" /><path d="M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4" /><path d="M5 21l0 -10.15" /><path d="M19 21l0 -10.15" /><path d="M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4" /></svg>
                                        </button>
                                    </div>
                                </div>
                                </template>
                                <el-button
                                    v-if="ro.status === 'DISPONIBLE' && !ro.is_active_reservation && canManageRooms"
                                    class="btn btn-block btn-success w-100"
                                    style="margin-top: 27px;"
                                    @click="onToRent(ro)"
                                >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-door-enter">
                                        <g transform="scale(-1 1) translate(-24 0)">
                                            <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                            <path d="M13 12v.01" />
                                            <path d="M3 21h18" />
                                            <path d="M5 21v-16a2 2 0 0 1 2 -2h6m4 10.5v7.5" />
                                            <path d="M21 7h-7m3 -3l-3 3l3 3" />
                                        </g>
                                    </svg> 
                                    <span v-if="ro.status === 'DISPONIBLE'">Disponible</span>
                                    <span v-else-if="ro.status === 'OCUPADO' && ro.has_reservation">Reservar (Checkout futuro)</span>
                                </el-button>
                            </div>

                        </el-card>
                    </div>
                </div>
            </div>
        </div>
        <ModalRoomRates
            :room="room"
            :visible.sync="openModalRoomRates"
            @onAddRoomRate="onAddRoomRate"
            @onDeleteRate="onDeleteRate"
        ></ModalRoomRates>
        <ExtendTimeRoom
            :room="roomToExtend"
            :visible.sync="openDialogExtendTimeRoom"
            @onRefresh="onRefresh">
        </ExtendTimeRoom>
        <!-- Ocupadas desde que se abrió la caja: pagado / debe (pedido de Junior) -->
        <el-dialog :title="occupiedTitle" :visible.sync="occupied.visible" width="960px" custom-class="occupied-summary-dialog" append-to-body>
            <div v-loading="occupied.loading">
                <div class="occupied-toolbar mb-2">
                    <el-radio-group v-model="occupied.mode" size="small" @change="loadOccupiedSummary(occupied.mode)">
                        <el-radio-button label="current">Ocupadas ahora</el-radio-button>
                        <el-radio-button label="cash">Desde apertura de caja</el-radio-button>
                        <el-radio-button label="dates">Por fechas</el-radio-button>
                    </el-radio-group>
                    <el-button size="small" type="primary" icon="el-icon-printer" @click="previewOccupiedPdf">Previsualizar PDF</el-button>
                </div>
                <div class="occupied-dates mb-2" v-if="occupied.mode === 'dates'">
                    <div>
                        <label class="small text-muted d-block mb-0">Fecha inicio</label>
                        <el-date-picker v-model="occupied.date_start" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy"
                                        :clearable="false" size="small" placeholder="Fecha inicio" @change="loadOccupiedSummary('dates')"></el-date-picker>
                    </div>
                    <div>
                        <label class="small text-muted d-block mb-0">Fecha término</label>
                        <el-date-picker v-model="occupied.date_end" type="date" value-format="yyyy-MM-dd" format="dd/MM/yyyy"
                                        :clearable="false" size="small" placeholder="Fecha término" @change="loadOccupiedSummary('dates')"></el-date-picker>
                    </div>
                </div>
                <p class="mb-2 text-muted">
                    <template v-if="occupied.mode === 'current'">Todas las habitaciones ocupadas en este momento, entren el día que entren (pagadas y con deuda).</template>
                    <template v-else-if="occupied.mode === 'dates'">Ingresos del {{ occupied.since }}</template>
                    <template v-else>Desde {{ occupied.since }}<span v-if="!occupied.has_cash"> (no tiene caja abierta: se muestra el día de hoy)</span></template>
                </p>
                <el-table :data="occupied.rows" size="mini" border max-height="460" :empty-text="occupied.mode === 'current' ? 'No hay habitaciones ocupadas' : 'Sin habitaciones en este periodo'">
                    <el-table-column prop="room" label="Hab." width="70"></el-table-column>
                    <el-table-column label="Huésped" min-width="180">
                        <template slot-scope="{row}">{{ row.customer }}<div class="text-muted small">{{ row.number }}</div></template>
                    </el-table-column>
                    <el-table-column prop="input" label="Ingreso" width="125"></el-table-column>
                    <el-table-column label="Días" width="60" align="center">
                        <template slot-scope="{row}">{{ row.days_in === 0 ? 'Hoy' : row.days_in }}</template>
                    </el-table-column>
                    <el-table-column label="Estado" width="95">
                        <template slot-scope="{row}"><el-tag size="mini" :type="row.in_house ? '' : 'info'">{{ row.in_house ? 'En curso' : 'Salió' }}</el-tag></template>
                    </el-table-column>
                    <el-table-column label="Importe" width="85" align="right">
                        <template slot-scope="{row}">{{ row.total.toFixed(2) }}</template>
                    </el-table-column>
                    <el-table-column label="Pagado" width="85" align="right">
                        <template slot-scope="{row}">{{ row.paid.toFixed(2) }}</template>
                    </el-table-column>
                    <el-table-column label="Debe" width="80" align="right">
                        <template slot-scope="{row}"><b :class="row.debt > 0 ? 'text-danger' : ''">{{ row.debt.toFixed(2) }}</b></template>
                    </el-table-column>
                    <el-table-column label="" width="90" align="center">
                        <template slot-scope="{row}"><el-tag size="mini" :type="row.is_paid ? 'success' : 'danger'" effect="dark">{{ row.is_paid ? 'Pagado' : 'Debe' }}</el-tag></template>
                    </el-table-column>
                </el-table>
                <div class="mt-2 text-end" v-if="occupied.totals">
                    {{ occupied.totals.rooms }} habitación(es) · {{ occupied.totals.paid_rooms }} pagadas ·
                    Importe S/ {{ occupied.totals.total.toFixed(2) }} · Pagado S/ {{ occupied.totals.paid.toFixed(2) }} ·
                    <b class="text-danger">Debe S/ {{ occupied.totals.debt.toFixed(2) }}</b>
                </div>
            </div>
        </el-dialog>

        <reception-export
            :showDialog.sync="showExportDialog"
            :user-type="userType"
            :establishment-id="establishmentId"
        >
        </reception-export>
        <cleaning-export
            :showDialog.sync="showCleaningExportDialog"
            :user-type="userType"
            :establishment-id="establishmentId"
        >
        </cleaning-export>
        
        <!-- Modal para opciones de habitación ocupada -->
        <el-dialog
            :title="selectedRoom ? `Opciones - Habitación ${selectedRoom.name}` : 'Opciones de habitación ocupada'"
            :visible.sync="showOccupiedOptionsModal"
            width="600px"
            :close-on-click-modal="false"
        >
            <div class="occupied-options-grid">
                <button
                    class="btn btn-primary occupied-option-btn"
                    @click="onGoToCheckout(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-door-exit">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <path d="M13 12v.01" />
                        <path d="M3 21h18" />
                        <path d="M5 21v-16a2 2 0 0 1 2 -2h7.5m2.5 10.5v7.5" />
                        <path d="M14 7h7m-3 -3l3 3l-3 3" />
                    </svg>
                    Checkout
                </button>
                
                <button
                    v-if="canManageRooms"
                    class="btn btn-info occupied-option-btn"
                    @click="onQuickClean(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-spray">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <path d="M4 10m0 2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2z" />
                        <path d="M6 10v-4a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v4" />
                        <path d="M15 7h.01" />
                        <path d="M18 9h.01" />
                        <path d="M18 5h.01" />
                        <path d="M21 3h.01" />
                        <path d="M21 7h.01" />
                        <path d="M21 11h.01" />
                        <path d="M10 7h1" />
                    </svg>
                    Limpieza rápida
                </button>
                
                <button
                    v-if="canManageRooms"
                    class="btn btn-warning occupied-option-btn"
                    @click="ShowDialogExtendTimeRoom(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-clock">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <path d="M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" />
                        <path d="M12 7v5l3 3" />
                    </svg>
                    Extender estadía
                </button>
                
                <button
                    v-if="canManageRooms"
                    class="btn btn-secondary occupied-option-btn"
                    @click="onViewEditObservations(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-file-text">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <path d="M14 3v4a1 1 0 0 0 1 1h4" />
                        <path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" />
                        <path d="M9 9l1 0" />
                        <path d="M9 13l6 0" />
                        <path d="M9 17l6 0" />
                    </svg>
                    Ver/editar observaciones
                </button>
                
                <button
                    v-if="canManageRooms"
                    class="btn btn-success occupied-option-btn"
                    @click="onChangeRoom(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-arrows-exchange">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <path d="M7 10h10l-3 -3m0 6l3 3" />
                        <path d="M17 14h-10l3 3m0 -6l-3 -3" />
                    </svg>
                    Cambiar de habitación
                </button>
                
                <button
                    v-if="canManageRooms"
                    class="btn btn-primary occupied-option-btn"
                    @click="onAdvancePayment(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-cash">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <rect x="7" y="9" width="14" height="10" rx="2"/>
                        <circle cx="14" cy="14" r="2"/>
                        <path d="M17 9v-2a2 2 0 0 0 -2 -2h-10a2 2 0 0 0 -2 2v6a2 2 0 0 0 2 2h2"/>
                    </svg>
                    Adelanto de pago
                </button>

                <button
                    v-if="canManageRooms && selectedRoom && selectedRoom.rent"
                    class="btn btn-info occupied-option-btn"
                    @click="onEditGuests(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-users-plus">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <path d="M5 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
                        <path d="M3 21v-2a4 4 0 0 1 4 -4h4c.96 0 1.84 .338 2.53 .901" />
                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                        <path d="M16 19h6" />
                        <path d="M19 16v6" />
                    </svg>
                    Editar / agregar familiares
                </button>

                <button
                    v-if="selectedRoom && selectedRoom.rent"
                    class="btn btn-dark occupied-option-btn"
                    @click="onRegistrationCard(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-signature">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <path d="M3 17c3.333 -3.333 5 -6 5 -8c0 -3 -1 -3 -2 -3s-2.032 1.085 -2 3c.034 2.048 1.658 4.877 2.5 6c1.5 2 2.5 2.5 3.5 1l2 -3c.333 2.667 1.333 4 3 4c.53 0 2.639 -2 3 -2c.517 0 1.517 .667 3 2" />
                    </svg>
                    Ficha de registro (firma)
                </button>

                <!-- "Historial" se quitó a pedido de Junior: su lugar lo ocupa
                     "Editar / agregar familiares". El historial sigue dentro de Salida. -->

                <button
                    v-if="canManageRooms"
                    class="btn btn-danger occupied-option-btn"
                    @click="onDeleteRecord(selectedRoom)"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash">
                        <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                        <path d="M4 7l16 0" />
                        <path d="M10 11l0 6" />
                        <path d="M14 11l0 6" />
                        <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
                        <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
                    </svg>
                    Eliminar registro
                </button>
            </div>
        </el-dialog>

        <!-- Modal para cambiar de habitación -->
        <el-dialog
            title="Cambiar de habitación"
            :visible.sync="showChangeRoomModal"
            width="500px"
            :close-on-click-modal="false"
        >
            <div class="change-room-container">
                <div class="current-room-info">
                    <h4>Habitación actual:</h4>
                    <div class="room-details">
                        <strong>{{ selectedRoom?.name }}</strong> - {{ selectedRoom?.category?.description }}
                    </div>
                    <div class="customer-info">
                        <small>Cliente: {{ selectedRoom?.rent?.customer?.name }}</small>
                    </div>
                </div>
                
                <div class="new-room-selection">
                    <h4>Seleccionar nueva habitación:</h4>
                    <el-select
                        v-model="selectedNewRoom"
                        placeholder="Buscar habitación disponible..."
                        filterable
                        clearable
                        :loading="loadingChangeRoom"
                        style="width: 100%;"
                        @change="onNewRoomSelected"
                    >
                        <el-option
                            v-for="room in availableRooms"
                            :key="room.id"
                            :label="`${room.name} - ${room.category?.description || ''}`"
                            :value="room.id"
                        >
                            <div class="room-option">
                                <span class="room-name">{{ room.name }}</span>
                                <span class="room-category">{{ room.category?.description || '' }}</span>
                            </div>
                        </el-option>
                    </el-select>
                    
                    <!-- Select de tarifas para la nueva habitación -->
                    <div v-if="selectedNewRoom" class="rate-selection">
                        <h4>Seleccionar tarifa:</h4>
                        <el-select
                            v-model="selectedNewRate"
                            placeholder="Seleccionar tarifa..."
                            style="width: 100%;"
                            @change="onRateChanged"
                        >
                            <el-option
                                v-for="rate in availableRates"
                                :key="rate.id"
                                :label="`${rate.description} - S/ ${rate.price}`"
                                :value="rate.id"
                            >
                                <div class="rate-option">
                                    <span class="rate-name">{{ rate.description }}</span>
                                    <span class="rate-price">S/ {{ rate.price }}</span>
                                </div>
                            </el-option>
                        </el-select>
                        
                        <div v-if="selectedNewRate" class="rate-preview">
                            <small>
                                <strong>Tarifa seleccionada:</strong> {{ getSelectedRateDescription() }}<br>
                                <strong>Precio:</strong> S/ {{ getSelectedRatePrice() }}
                            </small>
                        </div>
                    </div>

                    <!-- Resumen del cambio (consumido / restante / diferencia) -->
                    <div v-if="changePreview" class="change-room-preview">
                        <div class="preview-row">
                            <span>Consumido en {{ selectedRoom?.name }}:</span>
                            <strong>{{ changePreview.consumed }} {{ changePreview.unit }} · S/ {{ changePreview.consumedTotal.toFixed(2) }}</strong>
                        </div>
                        <div class="preview-row">
                            <span>Restante en nueva habitación:</span>
                            <strong>{{ changePreview.remaining }} {{ changePreview.unit }} · S/ {{ changePreview.remainingTotal.toFixed(2) }}</strong>
                        </div>
                        <div class="preview-row preview-diff" :class="changePreview.charge >= 0 ? 'is-up' : 'is-down'">
                            <span>{{ changePreview.invoiced ? 'Se cobrará (diferencia de tarifa):' : 'Diferencia de precio (restante):' }}</span>
                            <strong>S/ {{ changePreview.charge.toFixed(2) }}</strong>
                        </div>
                        <div v-if="changePreview.invoiced" class="preview-note">
                            <i class="fa fa-info-circle"></i>
                            La estadía ya tiene comprobante: las {{ changePreview.remaining }} {{ changePreview.unit }} restantes ya están facturadas y no se vuelven a cobrar.
                            <template v-if="changePreview.diff < 0">La nueva tarifa es menor; si corresponde devolver la diferencia, emita una nota de crédito.</template>
                        </div>
                    </div>
                </div>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="showChangeRoomModal = false">Cancelar</el-button>
                <el-button
                    type="primary"
                    @click="confirmRoomChange"
                    :loading="loadingChangeRoom"
                    :disabled="!selectedNewRoom || !selectedNewRate"
                >
                    Cambiar habitación
                </el-button>
            </span>
        </el-dialog>

        <!-- Modal para seleccionar limpiador -->
        <el-dialog
            :title="getCleanerModalTitle()"
            :visible.sync="showCleanerModal"
            width="400px"
            @close="showCleanerModal = false"
        >
            <div class="form-group">
                <label class="control-label">Seleccionar Limpiador</label>
                <el-select
                    v-model="selectedCleaner"
                    placeholder="Seleccione un limpiador"
                    style="width: 100%"
                    :loading="loadingCleaners"
                >
                    <el-option
                        v-for="cleaner in cleaners"
                        :key="cleaner.id"
                        :label="cleaner.name"
                        :value="cleaner.id"
                    >
                        <span>{{ cleaner.name }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ cleaner.email }}</span>
                    </el-option>
                </el-select>
            </div>
            
            <!-- Pedido de Junior (2026-12-14): al iniciar solo se asigna la
                 limpieza; los artículos (se puso / se cambió) se marcan al
                 completarla. Se planifican todos (resetPlannedChecklist). -->
            <div class="form-group" v-if="!reassignMode">
                <label class="control-label">Notas (opcional)</label>
                <el-input
                    type="textarea"
                    v-model="cleaningNotes"
                    placeholder="Notas sobre la limpieza..."
                    :rows="3"
                ></el-input>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="showCleanerModal = false">Cancelar</el-button>
                <el-button 
                    type="primary" 
                    @click="confirmStartCleaning"
                    :loading="loadingStartCleaning"
                    :disabled="!selectedCleaner"
                >
                    {{ reassignMode ? 'Cambiar encargada' : 'Iniciar Limpieza' }}
                </el-button>
            </span>
        </el-dialog>

        <!-- Completar limpieza: la encargada marca lo que fue haciendo. Cada
             casilla guarda su hora en el momento de marcarla. -->
        <el-dialog
            :visible.sync="showFinalizeCleanModal"
            width="560px"
            :close-on-click-modal="false"
            append-to-body
            custom-class="clk-dialog"
        >
            <template slot="title">
                <div class="clk-title">
                    <span class="clk-title-main">Completar limpieza</span>
                    <span v-if="finalizeCleanRoom" class="clk-title-room">
                        Habitación {{ finalizeCleanRoom.name }}
                    </span>
                </div>
            </template>

            <div v-loading="loadingChecklist" class="clk-body">
                <div class="clk-progress">
                    <div class="clk-progress-bar">
                        <div class="clk-progress-fill" :style="{ width: checklistProgress + '%' }"></div>
                    </div>
                    <span class="clk-progress-text">
                        {{ checklistDoneCount }} de {{ checklistPlannedCount }} tareas
                    </span>
                </div>

                <div class="clk-sections">
                    <div v-for="sec in checklist" :key="sec.section" class="clk-section">
                        <div class="clk-section-head">{{ sec.label }}</div>
                        <div class="clk-rows">
                            <label
                                v-for="it in sec.items.filter(i => i.planned)"
                                :key="it.id"
                                class="clk-row"
                                :class="{ 'clk-row-done': it.done }"
                            >
                                <el-checkbox
                                    :value="it.done"
                                    @change="toggleChecklistItem(it, $event)"
                                >{{ it.label }}</el-checkbox>
                                <span v-if="it.done && it.done_time" class="clk-row-time">
                                    {{ it.done_time }}
                                    <template v-if="it.done_by">· {{ it.done_by }}</template>
                                </span>
                            </label>
                            <p v-if="!sec.items.filter(i => i.planned).length" class="clk-none">
                                Sin tareas en esta sección.
                            </p>
                        </div>
                    </div>
                </div>

                <p v-if="checklistPendingCount > 0" class="clk-warning">
                    Quedan {{ checklistPendingCount }}
                    {{ checklistPendingCount === 1 ? 'tarea pendiente' : 'tareas pendientes' }}.
                    Puedes completar igual si no hacían falta.
                </p>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="showFinalizeCleanModal = false">Cancelar</el-button>
                <el-button
                    type="primary"
                    :loading="loadingFinalizeClean"
                    @click="confirmFinalizeClean"
                >Completar limpieza</el-button>
            </span>
        </el-dialog>

        <!-- Observaciones de la habitación: hilo de mensajes con autor y fecha.
             Antes era un campo único que se sobrescribía en cada edición. -->
        <el-dialog
            :visible.sync="showObservationsModal"
            width="620px"
            :close-on-click-modal="false"
            custom-class="obs-dialog"
            append-to-body
        >
            <template slot="title">
                <div class="obs-title">
                    <span class="obs-title-main">Observaciones</span>
                    <span v-if="selectedRoom" class="obs-title-room">
                        Habitación {{ selectedRoom.name }}
                        <template v-if="selectedRoom.rent && selectedRoom.rent.customer">
                            · {{ selectedRoom.rent.customer.name }}
                        </template>
                    </span>
                </div>
            </template>

            <div class="obs-body" v-loading="loadingObservations">
                <!-- Redactor -->
                <div class="obs-composer">
                    <div class="obs-avatar obs-avatar-me">{{ initials(currentUserName) }}</div>
                    <div class="obs-composer-main">
                        <el-input
                            type="textarea"
                            :rows="3"
                            resize="none"
                            placeholder="Escribe una observación..."
                            v-model="observationsText"
                            @keydown.native.ctrl.enter="addObservation"
                            @keydown.native.meta.enter="addObservation"
                        ></el-input>
                        <div class="obs-composer-actions">
                            <span class="obs-hint">Ctrl + Enter para enviar</span>
                            <el-button
                                type="primary"
                                size="small"
                                :loading="sendingObservation"
                                :disabled="!observationsText.trim()"
                                @click="addObservation"
                            >Enviar</el-button>
                        </div>
                    </div>
                </div>

                <!-- Historial -->
                <div class="obs-thread-title" v-if="observationNotes.length">
                    Historial · {{ observationNotes.length }}
                    {{ observationNotes.length === 1 ? 'observación' : 'observaciones' }}
                </div>

                <div class="obs-thread">
                    <div v-for="note in observationNotes" :key="note.id" class="obs-note">
                        <div class="obs-avatar" :class="{ 'obs-avatar-me': note.mine }">
                            {{ initials(note.author) }}
                        </div>
                        <div class="obs-note-main">
                            <div class="obs-note-head">
                                <span class="obs-note-author">{{ note.author }}</span>
                                <span class="obs-note-date">
                                    {{ relativeTime(note.created_at) }}
                                    <span class="obs-note-exact">({{ exactDateTime(note.created_at) }})</span>
                                    <span
                                        v-if="note.edited"
                                        class="obs-note-edited"
                                        :title="'Editada el ' + exactDateTime(note.edited_at)"
                                    >· editada</span>
                                </span>
                                <span class="obs-note-actions" v-if="editingNoteId !== note.id">
                                    <button
                                        v-if="note.can_edit"
                                        class="obs-note-act"
                                        title="Editar observación"
                                        @click="startEditObservation(note)"
                                    >
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
                                    </button>
                                    <button
                                        v-if="note.can_delete"
                                        class="obs-note-act obs-note-del"
                                        title="Eliminar observación"
                                        @click="removeObservation(note)"
                                    >
                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6l-.9 12.1a2 2 0 0 1-2 1.9H7.9a2 2 0 0 1-2-1.9L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>
                                    </button>
                                </span>
                            </div>

                            <!-- Edición en línea -->
                            <div v-if="editingNoteId === note.id" class="obs-note-edit">
                                <el-input
                                    type="textarea"
                                    :rows="3"
                                    resize="none"
                                    v-model="editingNoteBody"
                                    @keydown.native.ctrl.enter="saveEditObservation(note)"
                                    @keydown.native.meta.enter="saveEditObservation(note)"
                                    @keydown.native.esc="cancelEditObservation"
                                ></el-input>
                                <div class="obs-note-edit-actions">
                                    <el-button size="mini" @click="cancelEditObservation">Cancelar</el-button>
                                    <el-button
                                        size="mini"
                                        type="primary"
                                        :loading="savingEdit"
                                        :disabled="!editingNoteBody.trim()"
                                        @click="saveEditObservation(note)"
                                    >Guardar</el-button>
                                </div>
                            </div>
                            <div v-else class="obs-note-body">{{ note.body }}</div>
                        </div>
                    </div>

                    <div v-if="!observationNotes.length && !loadingObservations" class="obs-empty">
                        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                        </svg>
                        <p>Todavía no hay observaciones en esta habitación.</p>
                    </div>
                </div>
            </div>

            <span slot="footer" class="dialog-footer">
                <el-button @click="showObservationsModal = false">Cerrar</el-button>
            </span>
        </el-dialog>

        <!-- Modal: Reservas vigentes de la habitación -->
        <el-dialog
            :visible.sync="showReservationsListModal"
            width="640px"
            :close-on-click-modal="true"
            append-to-body
            custom-class="reservations-list-dialog"
        >
            <template slot="title">
                <div>
                    <span style="font-weight:600">Reservas vigentes</span>
                    <span v-if="reservationsListRoom" style="color:#6b7280; margin-left:8px">— {{ reservationsListRoom.name }}</span>
                </div>
            </template>

            <div v-if="!reservationsListRoom || !reservationsListRoom.upcoming_reservations || !reservationsListRoom.upcoming_reservations.length"
                 class="reservations-empty">
                No hay reservas vigentes para esta habitación.
            </div>

            <ul v-else class="reservations-list">
                <li
                    v-for="r in reservationsListRoom.upcoming_reservations"
                    :key="r.id"
                    class="reservations-list-item"
                    :class="{ 'is-current': r.is_current }"
                >
                    <div class="rli-left">
                        <div class="rli-customer">{{ r.customer_name }}</div>
                        <div class="rli-dates">
                            <span>{{ r.input_date }} {{ (r.input_time || '').slice(0,5) }}</span>
                            <span class="rli-arrow">→</span>
                            <span>{{ r.output_date }} {{ (r.output_time || '').slice(0,5) }}</span>
                        </div>
                        <div class="rli-meta">
                            <span v-if="r.duration">{{ r.duration }} {{ r.duration === 1 ? 'noche' : 'noches' }}</span>
                            <span v-if="r.license_plate" class="rli-plate">{{ r.license_plate }}</span>
                            <span v-if="r.notes" class="rli-notes" :title="r.notes">📝</span>
                        </div>
                    </div>
                    <div class="rli-right">
                        <span v-if="r.is_current" class="rli-tag tag-current">En curso</span>
                        <span v-else-if="r.is_future" class="rli-tag tag-future">Próxima</span>
                        <span v-else class="rli-tag tag-other">{{ r.status }}</span>
                        <el-button size="mini" @click="onGoToReservationFromList(r)" plain>Abrir</el-button>
                    </div>
                </li>
            </ul>

            <span slot="footer" class="dialog-footer">
                <el-button size="small" @click="showReservationsListModal = false">Cerrar</el-button>
                <el-button size="small" type="primary" @click="onGoToCalendarFromList">Ir al calendario</el-button>
            </span>
        </el-dialog>

        <!-- Modal de Pagos (mismo modal/lógica que Checkout.vue) -->
        <el-dialog
            :title="currentRoomDebt > 0 ? 'Registrar pago' : 'Agregar adelanto de pago'"
            :visible.sync="showAdvancePaymentModal"
            width="420px"
            :close-on-click-modal="false"
            :close-on-press-escape="false"
            custom-class="payment-dialog"
            append-to-body
        >
            <div class="pay-modal" v-if="selectedRoom && selectedRoom.rent">
                <!-- Resumen de deuda -->
                <div class="pay-debt">
                    <span class="pay-debt__label">{{ currentRoomDebt > 0 ? 'Deuda pendiente' : 'Sin deuda' }}</span>
                    <span class="pay-debt__amount" :class="{ 'is-zero': currentRoomDebt <= 0 }">
                        S/ {{ Math.max(currentRoomDebt, 0).toFixed(2) }}
                    </span>
                </div>

                <!-- Monto recibido -->
                <div class="pay-field">
                    <label>Monto recibido</label>
                    <el-input
                        v-model="paymentForm.received"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        @input="calculateChange"
                        size="medium"
                    >
                        <template slot="prepend">S/</template>
                    </el-input>
                </div>

                <!-- Método de pago (de la API) y caja/destino -->
                <div class="pay-grid">
                    <div class="pay-field">
                        <label>Método de pago</label>
                        <el-select
                            v-model="paymentForm.payment_method_type_id"
                            placeholder="Seleccionar"
                            style="width: 100%"
                            size="medium"
                        >
                            <el-option
                                v-for="option in paymentMethodTypes"
                                :key="option.id"
                                :label="option.description"
                                :value="option.id"
                            >
                                <span class="pm-badge">
                                    <img v-if="option.logo_url" :src="option.logo_url" alt="" class="pm-badge__logo">
                                    <span v-else class="pm-badge__monogram" :style="{ backgroundColor: option.monogram_color || '#64748b' }">{{ option.initials }}</span>
                                    <span>{{ option.description }}</span>
                                </span>
                            </el-option>
                        </el-select>
                    </div>
                    <div class="pay-field">
                        <label>Destino (caja)</label>
                        <el-select
                            v-model="paymentForm.payment_destination_id"
                            placeholder="Seleccionar"
                            style="width: 100%"
                            size="medium"
                        >
                            <el-option
                                v-for="option in paymentDestinations"
                                :key="option.id"
                                :label="option.description"
                                :value="option.id"
                            ></el-option>
                        </el-select>
                    </div>
                </div>

                <!-- Referencia -->
                <div class="pay-field">
                    <label>Referencia <span class="pay-optional">(opcional)</span></label>
                    <el-input
                        v-model="paymentForm.reference"
                        placeholder="N° de operación, últimos 4 dígitos…"
                        size="medium"
                    ></el-input>
                </div>

                <!-- Vuelto -->
                <div class="pay-change" :class="getPaymentSummaryClass()" v-if="paymentForm.received > 0">
                    <span class="pay-change__label">{{ getPaymentMessage() }}</span>
                    <span class="pay-change__amount">S/ {{ Math.abs(paymentForm.change).toFixed(2) }}</span>
                </div>
            </div>

            <div slot="footer" class="pay-footer">
                <el-button @click="showAdvancePaymentModal = false" size="small" plain>Cancelar</el-button>
                <el-button
                    type="success"
                    @click="confirmAdvancePayment"
                    :disabled="!canSaveAdvancePayment"
                    :loading="loadingAdvancePayment"
                    size="small"
                    icon="el-icon-check"
                >Guardar pago</el-button>
            </div>
        </el-dialog>

        <registration-card :visible.sync="showRegistrationCard" :rent-id="registrationRentId"></registration-card>

    </div>
</template>
<style>
/* ============================================================
   REDISEÑO RECEPCIÓN — CARDS DE HABITACIÓN
   Objetivo: que las cards siempre se vean bien sin importar el
   tamaño de pantalla. Layout flex column con footer anclado,
   contenido que se adapta, botones nunca se cortan.
   ============================================================ */

.room-container {
    display: grid !important;
    gap: 14px !important;
    /* Máximo 4 columnas; se reduce gradualmente en pantallas más
       angostas hasta llegar a 1 columna en móvil. */
    grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
    align-items: stretch;
    justify-content: start;
}

@media (max-width: 1199px) {
    .room-container {
        grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
    }
}
@media (max-width: 899px) {
    .room-container {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    }
}
@media (max-width: 599px) {
    .room-container {
        grid-template-columns: 1fr !important;
        gap: 12px !important;
    }
}

.room-container > .card.hotel-rooms {
    width: 100%;
    margin: 0 !important;
    display: flex;
    background: transparent;
    border: none;
    box-shadow: none;
}

/* Sobrescribimos la regla global `.hotel-rooms .el-card { height: 180px }`
   de theme.css. Altura FIJA para que TODAS las cards sean uniformes
   (armonía visual independiente del estado/contenido). */
.room-container .room-el-card,
.hotel-rooms .room-el-card.el-card {
    width: 100%;
    height: 230px !important;
    min-height: 230px;
    display: flex;
    flex-direction: column;
    border-radius: 14px !important;
    overflow: hidden;
    position: relative;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08) !important;
    transition: transform .18s ease, box-shadow .18s ease;
}

/* Estado MANTENIMIENTO: degradado amarillo intenso y texto oscuro legible. */
.room-container .room-el-card.maintenance,
.hotel-rooms .room-el-card.maintenance.el-card {
    background: linear-gradient(135deg, #ffe259 0%, #ffc400 45%, #ffa000 100%) !important;
    border: 0px !important;
    box-shadow: 0 4px 14px rgba(255, 160, 0, 0.45) !important;
}
.room-container .room-el-card.maintenance .el-card__body {
    background: transparent !important;
}
.room-container .room-el-card.maintenance .card-rent,
.room-container .room-el-card.maintenance .card-rent h2,
.room-container .room-el-card.maintenance .card-rent h2 b,
.room-container .room-el-card.maintenance .card-rent p,
.room-container .room-el-card.maintenance .card-rent .text-muted {
    color: #3a2c00 !important;
}
.room-container .room-el-card.maintenance .card-rent h2 svg {
    stroke: #3a2c00 !important;
}
/* Solo el texto "En mantenimiento:" y su icono en naranja */
.room-container .room-el-card.maintenance .card-rent h4.maintenance-title,
.room-container .room-el-card.maintenance .card-rent h4.maintenance-title b {
    color: #f5871f !important;
}
.room-container .room-el-card.maintenance .card-rent h4.maintenance-title svg {
    stroke: #f5871f !important;
}

/* Estados base con degradado 135° (mismo tono, claro → oscuro) para
   armonizar con MANTENIMIENTO y los demás estados especiales. Sobrescriben
   los colores planos de theme.css (.hotel-rooms .available/.occupied/...). */
.room-container .room-el-card.available,
.hotel-rooms .room-el-card.available.el-card {
    background: linear-gradient(135deg, #4caf50 0%, #2e7d32 100%) !important;
    border: 0 !important;
    box-shadow: 0 4px 14px rgba(46, 125, 50, 0.35) !important;
}
.room-container .room-el-card.occupied,
.hotel-rooms .room-el-card.occupied.el-card {
    background: linear-gradient(135deg, #ef5350 0%, #c62828 100%) !important;
    border: 0 !important;
    box-shadow: 0 4px 14px rgba(198, 40, 40, 0.38) !important;
}
/* Ocupada HOY: rojo mucho más intenso que el de las ocupaciones de días
   anteriores, para que los ingresos de la jornada salten a la vista. Necesita
   la misma especificidad que .occupied más la propia clase, si no el rojo base
   gana por orden. */
.room-container .room-el-card.occupied.occupied-today,
.hotel-rooms .room-el-card.occupied.occupied-today.el-card {
    background: linear-gradient(135deg, #ff1e3c 0%, #e00020 38%, #a3000f 72%, #6d0009 100%) !important;
    border: 0 !important;
    box-shadow: 0 6px 20px rgba(200, 0, 20, 0.55) !important;
}
.room-container .room-el-card.occupied.occupied-today .el-card__body {
    background: transparent !important;
}

.room-container .room-el-card.occupied-last,
.hotel-rooms .room-el-card.occupied-last.el-card {
    background: linear-gradient(135deg, #a855f7 0%, #6b21a8 100%) !important;
    border: 0 !important;
    box-shadow: 0 4px 14px rgba(107, 33, 168, 0.38) !important;
}
/* Próxima a vencer (≤ 1h): degradado de morado a rojo (Junior 29/12); al vencer
   queda morada entera (.occupied-last). Necesita la misma especificidad que
   .occupied, si no el rojo base gana. */
.room-container .room-el-card.occupied-soon,
.hotel-rooms .room-el-card.occupied-soon.el-card {
    background: linear-gradient(135deg, #a855f7 0%, #c026d3 35%, #e11d48 70%, #e00020 100%) !important;
    border: 0 !important;
    box-shadow: 0 4px 16px rgba(225, 29, 72, 0.42) !important;
}
.room-container .room-el-card.cleaning,
.hotel-rooms .room-el-card.cleaning.el-card {
    background: linear-gradient(135deg, #29b6f6 0%, #0277bd 100%) !important;
    border: 0 !important;
    box-shadow: 0 4px 14px rgba(2, 119, 189, 0.38) !important;
}
.room-container .room-el-card.available .el-card__body,
.room-container .room-el-card.occupied .el-card__body,
.room-container .room-el-card.occupied-last .el-card__body,
.room-container .room-el-card.occupied-soon .el-card__body,
.room-container .room-el-card.cleaning .el-card__body {
    background: transparent !important;
}

.room-container .room-el-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.12) !important;
}

.room-container .room-el-card .el-card__body {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 6px !important;
    min-height: 0;
    gap: 0;
    overflow: hidden;
}
/* SOLO PC */
@media (min-width: 1024px) {
  .room-container .room-el-card .el-card__body {
    padding: 9px !important;
  }
}

.room-container .room-el-card .card-rent {
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    gap: 4px;
}

/* La categoría (Matrimonial / Doble) — chip pequeño sobre el título */
.room-container .room-el-card .card-rent > .text-muted {
    font-size: 12px;
    line-height: 1.2;
    opacity: 0.85;
    margin-bottom: 0;
}

/* Título / número de habitación: tamaño adaptable, sin padding extra */
.room-container .room-el-card .card-rent h2 {
    margin: 0 !important;
    padding: 0 !important;
    font-size: clamp(22px, 2.2vw, 30px);
    line-height: 1.1;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px;
    word-break: break-word;
}

.room-container .room-el-card .card-rent h2 svg {
    flex-shrink: 0;
    width: 28px;
    height: 28px;
}

.room-container .room-el-card .card-rent p {
    margin: 0;
    word-break: break-word;
    overflow-wrap: break-word;
    line-height: 1.35;
}

.room-container .room-el-card .card-rent p.description {
    font-size: 12px;
    opacity: 0.85;
}

/* El footer de acciones SIEMPRE pegado al fondo */
.room-container .room-el-card .card-rent > .row:last-child,
.room-container .room-el-card .card-rent > .el-button:last-child,
.room-container .room-el-card .card-rent > button:last-child {
    margin-top: auto !important;
}

/* Footer de botones: el row de "agregar productos + Ocupado" */
.room-container .room-el-card .card-rent > .row {
    margin-left: 0 !important;
    margin-right: 0 !important;
    display: flex;
    flex-wrap: nowrap;
    gap: 6px;
    width: 100%;
}

.room-container .room-el-card .card-rent > .row > [class*="col-"] {
    padding: 0 !important;
}

/* Las columnas de Bootstrap (col-3 + col-9) ya suman 100%; con el `gap:6px`
   del row el total se iba a 100%+6px y el botón derecho se desbordaba,
   quedando más pegado al borde derecho que el contenido al izquierdo.
   Hacemos que la columna grande sea flexible para que el gap se reparta
   dentro del 100% y el padding quede simétrico a ambos lados. */
.room-container .room-el-card .card-rent > .row > .col-3 {
    flex: 0 0 40px;
    max-width: 40px;
}
.room-container .room-el-card .card-rent > .row > .col-12 {
    flex: 1 1 auto;
    max-width: 100%;
    width: auto;
}

/* Botones del footer: tamaño consistente, no se cortan */
.room-container .room-el-card .card-rent .btn,
.room-container .room-el-card .card-rent .el-button {
    min-height: 40px;
    padding: 8px 10px !important;
    font-size: 13px;
    font-weight: 600;
    border-radius: 8px !important;
    display: inline-flex !important;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.room-container .room-el-card .card-rent .btn svg,
.room-container .room-el-card .card-rent .el-button svg {
    width: 18px;
    height: 18px;
    flex-shrink: 0;
}

/* La fila de acciones (agregar productos + Ocupado/Reservado) va compacta: el
   elemento que debe destacar en la tarjeta es el aviso de deuda, que ocupa su
   propia línea justo encima. */
.room-container .room-el-card .card-rent > .row .btn {
    /* Mismo alto que el botón grande "Disponible"; lo que se reduce es el
       ancho, no la altura. */
    min-height: 40px;
    padding: 5px 8px !important;
    font-size: 12px;
}

.room-container .room-el-card .card-rent > .row .btn svg {
    width: 16px;
    height: 16px;
}

/* El botón grande (Disponible / Check-in) anclado al final */
.room-container .room-el-card .card-rent > .el-button {
    margin-top: auto !important;
    width: 100%;
    margin-left: 0 !important;
    margin-right: 0 !important;
}

/* Forzar reset del margin-top:27px inline que rompe el layout en cards
   con contenido cuando el botón hereda height del row anterior. */
.room-container .room-el-card .card-rent > .el-button[style*="margin-top: 27px"] {
    margin-top: auto !important;
}

/* Reposicionamos el countdown: en lugar de absolute en la esquina
   (que choca con el nombre de la habitación), lo integramos en el
   flujo cuando el espacio es reducido. */
.room-container .room-el-card .room-top-right-elements {
    position: absolute;
    top: 10px;
    right: 10px;
    display: flex;
    align-items: center;
    gap: 6px;
    z-index: 5;
    max-width: 55%;
    flex-wrap: wrap;
    justify-content: flex-end;
}

/* Fechas de la estadía (entrada / salida) justo encima de la fila de botones. */
.room-container .room-el-card .stay-dates-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px 10px;
    margin-top: auto;
    margin-bottom: 8px;
    font-size: 12px;
    line-height: 1.3;
    opacity: 0.95;
}

/* Cuando hay línea de fechas, es ella la que absorbe el espacio libre; la fila
   de botones va pegada debajo (si no, el `margin-top:auto` de ambas se reparte
   el hueco y las separa). */
.room-container .room-el-card .card-rent > .stay-dates-row + .row {
    margin-top: 0 !important;
}

.room-container .room-el-card .stay-date {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
}

.room-container .room-el-card .stay-out {
    margin-left: auto;
    padding: 2px 8px;
    border-radius: 12px;
    background: rgba(0, 0, 0, 0.18);
}
.room-container .room-el-card .stay-out--today {
    background: #16a34a;
    color: #fff;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.6);
}
.room-container .room-el-card .stay-out--tomorrow {
    /* fondo oscuro: el texto de la tarjeta siempre es blanco (Junior 31/12: blanco no se veía) */
    background: rgba(17, 24, 39, 0.55);
    color: #fff;
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.35);
}
.room-container .room-el-card .stay-date svg {
    flex-shrink: 0;
    opacity: 0.85;
}

/* Fila de acciones de la habitación ocupada/reservada: el botón de estado
   (Ocupado / Reservado) ocupa todo el ancho disponible. */
.room-container .room-el-card .card-rent > .row > .col-12.room-actions-right {
    display: flex;
    align-items: stretch;
    gap: 6px;
}

.room-container .room-el-card .card-rent > .row > .col-12.room-actions-right > .btn {
    flex: 1 1 auto;
    min-width: 0;
}

/* Con deuda, el botón de estado se ajusta a su texto (lo más angosto posible)
   para que el aviso de deuda se quede con todo el espacio libre. */
.room-container .room-el-card .card-rent > .row > .col-12.room-actions-right.has-debt > .btn {
    flex: 0 0 auto;
    width: auto !important;
}

/* Deuda en blanco con texto rojo (pedido de Junior). Las tarjetas fuerzan
   `.card-rent span { color: white !important }`, por eso el !important. */
.debt-indicator-btn .debt-text,
.debt-indicator-btn .debt-wallet-icon {
    color: #dc2626 !important;
}
.debt-indicator-btn .debt-wallet-icon { flex-shrink: 0; }

/* Productos: botón blanco cuadrado, ícono rojo, al final de la fila. */
.room-container .room-el-card .card-rent > .row > .col-12.room-actions-right > .btn.btn-products-room {
    flex: 0 0 44px;
    width: 44px !important;
    padding-left: 0;
    padding-right: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: #ffffff !important;
    color: #dc2626 !important;
    border: 1px solid #ffffff !important;
    border-radius: 8px;
}
.room-container .room-el-card .card-rent > .row > .col-12.room-actions-right > .btn.btn-products-room:hover {
    background: #fef2f2 !important;
}

/* Aviso de deuda: el elemento más grande de la fila, en medio de los dos botones. */
.debt-indicator-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 1 1 auto;
    min-width: 0;
    /* Más bajo que los botones: no se estira con la fila. */
    align-self: center;
    min-height: 30px;
    padding: 4px 8px;
    background: #ffffff;
    color: #dc2626 !important;
    border: 2px solid #dc2626;
    gap: 8px;
    border-radius: 8px;
    font-size: 15px;
    font-weight: 700;
    line-height: 1.3;
    animation: pulse 2s infinite;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
    pointer-events: none;
}

/* AGENTE VENDEDOR / customer-type-badge — que no rompa el layout */
.customer-type-badge {
    display: inline-block;
    padding: 2px 8px;
    background-color: #6c757d;
    color: white;
    font-size: 10px;
    font-weight: 600;
    border-radius: 6px;
    line-height: 1.4;
    text-transform: uppercase;
    letter-spacing: 0.4px;
    margin-left: 6px !important;
    vertical-align: middle;
    white-space: nowrap;
}

/* Placa: va en la misma línea que la fecha de salida, sin romper el layout. */
.license-plate-display {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin: 0 !important;
    padding: 2px 6px;
    background: rgba(255, 255, 255, 0.2);
    border: 1px solid rgba(255, 255, 255, 0.25);
    border-radius: 4px;
    font-size: 11px;
    font-weight: 600;
    color: #ffffff;
    letter-spacing: 0.5px;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.license-plate-display svg {
    flex-shrink: 0;
    opacity: 0.9;
}

/* Info de cliente reservado */
.reservation-customer-info {
    margin-top: 10px;
}
.reservation-customer-info p {
    margin: 4px 0 !important;
    font-size: 13px !important;
    line-height: 1.4;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 4px;
}

/* Separación entre el nombre de la habitación (h2) y el bloque
   de información del cliente (OCUPADO / reserva / limpieza). */
.room-container .room-el-card .card-rent h2 + div,
.room-container .room-el-card .card-rent h2 + .reservation-customer-info,
.room-container .room-el-card .card-rent h2 + .cleaning-with-guest {
    margin-top: 10px;
}

/* ----- Responsive: tablets ----- */
@media (max-width: 991px) {
    .room-container .room-el-card,
    .hotel-rooms .room-el-card.el-card {
        height: 220px !important;
        min-height: 220px;
    }
    .room-container .room-el-card .card-rent h2 {
        font-size: 22px;
    }
    .room-container .room-el-card .room-top-right-elements {
        max-width: 50%;
    }
}

/* ----- Responsive: móvil ----- */
@media (max-width: 599px) {
    .room-container .room-el-card,
    .hotel-rooms .room-el-card.el-card {
        height: 210px !important;
        min-height: 210px;
    }
    .room-container .room-el-card .el-card__body {
        padding: 12px !important;
    }
    .room-container .room-el-card .card-rent h2 {
        font-size: 22px;
    }
    /* En móvil reducimos el countdown para que no aplaste el nombre */
    .room-container .room-el-card .room-top-right-elements {
        max-width: 60%;
        top: 8px;
        right: 8px;
    }
    .countdown-display {
        padding: 3px 6px !important;
    }
    .countdown-value {
        font-size: 10px !important;
    }
    .countdown-label {
        font-size: 6px !important;
    }
    .countdown-separator {
        width: 4px !important;
    }
    /* Botones más cómodos al tacto */
    .room-container .room-el-card .card-rent .btn,
    .room-container .room-el-card .card-rent .el-button {
        min-height: 44px;
        font-size: 14px;
    }
}

.occupied-summary-dialog {
    max-width: 96vw;
}
.occupied-toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
}
.occupied-dates {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: 10px;
}
.occupied-dates .el-date-editor.el-input {
    width: 150px;
}
.occupied-options-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 1rem;
}

.occupied-option-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem;
    min-height: 100px;
    border-radius: 8px;
    transition: all 0.3s ease;
}

.occupied-option-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.occupied-option-btn svg {
    font-size: 2rem;
}

/* Indicador de observaciones */
.observations-indicator {
    /* Es un <button>: se anulan el padding y la apariencia del navegador. */
    padding: 0;
    appearance: none;
    right: 10px;
    width: 24px;
    height: 24px;
    background: rgba(255, 255, 255, 0.9);
    border: 2px solid #ff9800;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    backdrop-filter: blur(4px);
    z-index: 10;
}

.observations-indicator:hover {
    background: rgba(255, 255, 255, 1);
    transform: scale(1.1);
    box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
}

.observations-indicator svg {
    width: 12px;
    height: 12px;
    color: #ff9800;
    opacity: 0.8;
}

.observations-indicator:hover svg {
    opacity: 1;
}

/* Contenedor para elementos en esquina superior derecha */
.room-top-right-elements {
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    align-items: flex-start;
    gap: 6px;
    z-index: 10;
    flex-wrap: wrap;
    max-width: 180px;
}

/* Responsive: apilar verticalmente en pantallas pequeñas */
@media (max-width: 768px) {
    .room-top-right-elements {
        flex-direction: column;
        align-items: flex-end;
        max-width: 150px;
    }
}

/* Contador regresivo estilo compacto con unidades */
.rent-countdown-simple {
    display: inline-block;
}

.countdown-display {
    background: rgba(0, 0, 0, 0.15);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 8px;
    padding: 4px 8px;
    display: flex;
    align-items: center;
    gap: 2px;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    transition: all 0.3s ease;
}

.countdown-display:hover {
    background: rgba(0, 0, 0, 0.25);
    transform: scale(1.02);
}

.countdown-unit {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 20px;
}

.countdown-value {
    font-size: 11px;
    font-weight: 600;
    color: #ffffff;
    line-height: 1;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

.countdown-label {
    font-size: 7px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.8);
    text-transform: uppercase;
    letter-spacing: 0.3px;
    line-height: 1;
    margin-top: 1px;
}

.countdown-separator {
    width: 8px;
}

/* Cuando hay limpieza rápida sobre una habitación ocupada, mantenemos el
   fondo de LIMPIEZA pero damos contraste al recuadro del huésped para que
   se vea con claridad. */
.cleaning-with-guest {
    background: rgba(255,255,255,0.18);
    border-radius: 6px;
    padding: 6px 10px;
    margin-bottom: 6px;
}
.cleaning-with-guest p { color: #fff !important; }
.cleaning-with-guest .badge { color: #5d4037; }

/* Badge de contador dentro del el-option */
.status-count-badge {
    float: right;
    background: #f3f4f6;
    color: #374151;
    border-radius: 999px;
    padding: 0 8px;
    font-size: 12px;
    font-weight: 700;
    line-height: 18px;
    margin-left: 8px;
}

/* Punto de color por estado dentro de cada opción del desplegable */
.status-opt-dot {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    margin-right: 8px;
    vertical-align: middle;
}
.status-opt-label {
    vertical-align: middle;
}

/* Color del borde izquierdo del select según el estado seleccionado,
   para reflejar el color del estado activo en el propio control. */
.status-select .el-input__inner {
    border-left-width: 4px;
}
.status-select-all .el-input__inner { border-left-color: #9ca3af; }
.status-select-DISPONIBLE .el-input__inner { border-left-color: #22c55e; }
.status-select-OCUPADO .el-input__inner { border-left-color: #ef4444; }
.status-select-LIMPIEZA .el-input__inner { border-left-color: #06b6d4; }
.status-select-MANTENIMIENTO .el-input__inner { border-left-color: #f59e0b; }
.status-select-RESERVADA .el-input__inner { border-left-color: #0ea5e9; }

/* Resaltado de la opción seleccionada en el popper del desplegable */
.status-select-dropdown .el-select-dropdown__item .status-count-badge {
    float: none;
    margin-left: 8px;
}

/* Indicador de observaciones - ajustado para estar en el contenedor */
.observations-indicator {
    padding: 0;
    appearance: none;
    width: 20px;
    height: 20px;
    background: rgba(255, 255, 255, 0.9);
    border: 2px solid #ff9800;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.3s ease;
    backdrop-filter: blur(4px);
    flex-shrink: 0;
    margin-top: 2px;
}

.observations-indicator:hover {
    background: rgba(255, 255, 255, 1);
    transform: scale(1.1);
    box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
}

.observations-indicator svg {
    width: 12px;
    height: 12px;
    color: #ff9800;
    opacity: 0.8;
}

.observations-indicator:hover svg {
    opacity: 1;
}

/* ============================================================
   CHECKLIST DE LIMPIEZA
   ============================================================ */
.cleaner-waiting { margin-top: 6px; color: #fff; font-weight: 600; text-shadow: 0 1px 2px rgba(0,0,0,.35); }
.cleaner-who { margin-top: 6px; text-align: center; font-size: 12px; opacity: .95; }
.cleaner-who__change { margin-left: 6px; color: #fde68a !important; text-decoration: underline; font-weight: 600; }
/* Planificación (modal de asignar limpiador) */
.clk-plan { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.clk-plan-col {
    border: 1px solid #e5e7eb; border-radius: 6px; padding: 10px 12px; background: #fbfcfd;
}
.clk-plan-head {
    padding-bottom: 8px; margin-bottom: 8px; border-bottom: 1px solid #eef1f5;
}
.clk-plan-head .el-checkbox__label { font-weight: 700; color: #111827; }
.clk-plan-list { display: flex; flex-direction: column; gap: 4px; }
.clk-plan-list .el-checkbox { margin-right: 0; display: block; }

/* Completado */
.clk-title { display: flex; flex-direction: column; gap: 2px; }
.clk-title-main { font-size: 16px; font-weight: 600; color: #111827; }
.clk-title-room { font-size: 12.5px; color: #6b7280; }

.clk-body { min-height: 120px; }

.clk-progress { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; }
.clk-progress-bar {
    flex: 1; height: 7px; border-radius: 999px; background: #eef1f5; overflow: hidden;
}
.clk-progress-fill {
    height: 7px; border-radius: 999px; background: #10b981; transition: width .25s;
}
.clk-progress-text { font-size: 12px; color: #6b7280; white-space: nowrap; }

.clk-sections { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
@media (max-width: 620px) { .clk-sections, .clk-plan { grid-template-columns: 1fr; } }

.clk-section { border: 1px solid #e5e7eb; border-radius: 6px; overflow: hidden; }
.clk-section-head {
    padding: 8px 12px; background: #f8fafc; border-bottom: 1px solid #eef1f5;
    font-size: 11.5px; font-weight: 700; color: #374151;
    text-transform: uppercase; letter-spacing: .5px;
}
.clk-rows { padding: 6px 12px 10px; }

.clk-row {
    display: flex; align-items: center; justify-content: space-between;
    gap: 8px; padding: 5px 0; margin: 0; cursor: pointer;
}
.clk-row + .clk-row { border-top: 1px solid #f6f8fa; }
.clk-row-time { font-size: 11px; color: #9ca3af; white-space: nowrap; }
.clk-row-done .el-checkbox__label { color: #059669; text-decoration: line-through; }

.clk-none { margin: 6px 0; font-size: 12px; color: #b6bec9; }

.clk-warning {
    margin: 14px 0 0; padding: 8px 12px; border-radius: 6px;
    background: #fffbeb; border-left: 3px solid #f59e0b;
    font-size: 12.5px; color: #92400e;
}

/* ============================================================
   OBSERVACIONES — hilo de mensajes (estilo chatter)
   ============================================================ */
.obs-title { display: flex; flex-direction: column; gap: 2px; }
.obs-title-main { font-size: 16px; font-weight: 600; color: #111827; }
.obs-title-room { font-size: 12.5px; color: #6b7280; }

.obs-dialog .el-dialog__body { padding: 16px 20px 8px; }

.obs-body { min-height: 140px; }

/* Redactor */
.obs-composer { display: flex; gap: 10px; align-items: flex-start; }
.obs-composer-main { flex: 1; min-width: 0; }
.obs-composer-actions {
    display: flex; align-items: center; justify-content: space-between;
    margin-top: 8px;
}
.obs-hint { font-size: 11px; color: #9ca3af; }

/* Avatar con iniciales */
.obs-avatar {
    flex: 0 0 34px; width: 34px; height: 34px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    background: #e5e7eb; color: #4b5563;
    font-size: 12px; font-weight: 700; letter-spacing: .3px;
    user-select: none;
}
.obs-avatar-me { background: #e0e7ff; color: #4338ca; }

/* Historial */
.obs-thread-title {
    margin: 18px 0 10px;
    font-size: 11px; font-weight: 700; color: #6b7280;
    text-transform: uppercase; letter-spacing: .6px;
    border-top: 1px solid #eef1f5; padding-top: 14px;
}
.obs-thread { max-height: 340px; overflow-y: auto; padding-right: 4px; }

.obs-note { display: flex; gap: 10px; padding: 10px 0; }
.obs-note + .obs-note { border-top: 1px solid #f4f6f8; }
.obs-note-main { flex: 1; min-width: 0; }

.obs-note-head { display: flex; align-items: center; gap: 8px; }
.obs-note-author { font-size: 13px; font-weight: 600; color: #111827; }
.obs-note-date { font-size: 11.5px; color: #9ca3af; }
.obs-note-exact { color: #c3cad4; }

.obs-note-edited { color: #c3cad4; font-style: italic; }

.obs-note-actions { margin-left: auto; display: flex; gap: 2px; }
.obs-note-act {
    border: 0; background: transparent; cursor: pointer;
    color: #cbd5e1; padding: 2px 4px; border-radius: 4px; line-height: 0;
    transition: all .12s;
}
.obs-note-act:hover { color: #4f46e5; background: #eef2ff; }
.obs-note-del:hover { color: #dc2626; background: #fef2f2; }

.obs-note-edit { margin-top: 6px; }
.obs-note-edit-actions {
    display: flex; justify-content: flex-end; gap: 6px; margin-top: 6px;
}

.obs-note-body {
    margin-top: 3px; font-size: 13.5px; color: #374151;
    white-space: pre-wrap; word-break: break-word;
}

.obs-empty {
    text-align: center; padding: 26px 10px; color: #b6bec9;
}
.obs-empty p { margin: 8px 0 0; font-size: 13px; }

/* Responsive: opciones del modal de habitación ocupada */
@media (max-width: 768px) {
    .occupied-options-grid {
        grid-template-columns: 1fr;
    }
}

/* Estilos para modal de cambiar habitación */
.change-room-container {
    padding: 0;
}

.current-room-info {
    background: #f8f9fa;
    padding: 16px;
    border-radius: 8px;
    margin-bottom: 20px;
    border-left: 4px solid #409eff;
}

.current-room-info h4 {
    margin: 0 0 8px 0;
    color: #333;
    font-size: 16px;
}

.room-details {
    margin-bottom: 8px;
    font-size: 14px;
    color: #555;
}

.customer-info {
    font-size: 12px;
    color: #777;
}

.new-room-selection h4 {
    margin: 0 0 12px 0;
    color: #333;
    font-size: 16px;
}

.room-option {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.room-name {
    font-weight: 600;
    color: #333;
}

.room-category {
    font-size: 12px;
    color: #666;
}

/* Estilos para selección de tarifas */
.rate-selection {
    margin-top: 20px;
    padding: 16px;
    background: #f0f8ff;
    border-radius: 8px;
    border: 1px solid #e1f5fe;
}

.rate-selection h4 {
    margin: 0 0 12px 0;
    color: #1976d2;
    font-size: 15px;
    font-weight: 600;
}

.rate-option {
    display: flex;
    justify-content: space-between;
    align-items: center;
    width: 100%;
}

.rate-name {
    font-weight: 500;
    color: #333;
}

.rate-price {
    font-weight: 600;
    color: #4caf50;
    background: #e8f5e8;
    padding: 2px 8px;
    border-radius: 4px;
    font-size: 12px;
}

.rate-preview {
    margin-top: 12px;
    padding: 12px;
    background: #fff;
    border: 1px solid #e0e0e0;
    border-radius: 6px;
    font-size: 13px;
    line-height: 1.4;
}

.rate-preview strong {
    color: #333;
}

/* Resumen del cambio de habitación */
.change-room-preview {
    margin-top: 16px;
    padding: 14px 16px;
    background: #fff;
    border: 1px solid #e0e0e0;
    border-radius: 8px;
    font-size: 13px;
}

.change-room-preview .preview-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 4px 0;
    color: #444;
}

.change-room-preview .preview-row strong {
    color: #222;
}

.change-room-preview .preview-diff {
    margin-top: 6px;
    padding-top: 8px;
    border-top: 1px dashed #e0e0e0;
}

.change-room-preview .preview-diff.is-up strong {
    color: #d32f2f;
}

.change-room-preview .preview-diff.is-down strong {
    color: #2e7d32;
}

.change-room-preview .preview-note {
    margin-top: 8px;
    padding: 8px 10px;
    border-radius: 6px;
    background: #fff8e1;
    border: 1px solid #ffe0a3;
    color: #7a5b12;
    font-size: 12px;
    line-height: 1.45;
}

.change-room-preview .preview-note i {
    margin-right: 4px;
}

/* Estilos para información adicional de habitación */
.room-additional-info {
    margin: 8px 0;
    padding: 8px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

/* Estilos para indicador de deuda */
.debt-indicator {
    margin-top: 4px;
    padding: 2px 6px;
    background: #ff4757;
    color: white;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 600;
    text-align: center;
    line-height: 1.2;
    animation: pulse 2s infinite;
}

/* Estilos para indicador de deuda inline (al lado del nombre) */
.debt-indicator-inline {
    margin-left: 8px;
    padding: 2px 8px;
    background: #ff4757;
    color: white;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    display: inline-block;
    animation: pulse 2s infinite;
    vertical-align: middle;
}

@keyframes pulse {
    0% { opacity: 1; }
    50% { opacity: 0.7; }
    100% { opacity: 1; }
}

.info-row {
    display: flex;
    align-items: center;
    gap: 6px;
    margin: 4px 0;
    font-size: 12px;
    color: rgba(255, 255, 255, 0.9);
}

.info-row svg {
    flex-shrink: 0;
    opacity: 0.8;
}

.info-label {
    font-weight: 500;
    opacity: 0.8;
    min-width: 50px;
}

.info-value {
    font-weight: 600;
    color: #ffffff;
    text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
}

/* ===== Modal de pago minimalista (mismo estilo que Checkout.vue) ===== */
.payment-dialog .el-dialog__header {
    padding: 18px 22px 10px;
}
.payment-dialog .el-dialog__title {
    font-size: 16px;
    font-weight: 600;
}
.payment-dialog .el-dialog__body {
    padding: 10px 22px 4px;
}
.pay-modal {
    display: flex;
    flex-direction: column;
    gap: 14px;
}
.pay-debt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 14px;
    background: #f7f8fa;
    border: 1px solid #ebeef5;
    border-radius: 8px;
}
.pay-debt__label {
    font-size: 13px;
    color: #909399;
}
.pay-debt__amount {
    font-size: 18px;
    font-weight: 700;
    color: #f56c6c;
}
.pay-debt__amount.is-zero {
    color: #67c23a;
}
.pay-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
}
.pay-field > label {
    font-size: 13px;
    font-weight: 500;
    color: #606266;
    margin: 0;
}
.pay-optional {
    font-weight: 400;
    color: #c0c4cc;
}
.pay-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}
.pay-change {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
    border-radius: 8px;
    font-weight: 600;
}
.pay-change.payment-success {
    background: #f0f9eb;
    color: #67c23a;
}
.pay-change.payment-warning {
    background: #fdf6ec;
    color: #e6a23c;
}
.pay-change__label {
    font-size: 13px;
}
.pay-change__amount {
    font-size: 16px;
}
.pay-footer {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
}
@media (max-width: 480px) {
    .pay-grid {
        grid-template-columns: 1fr;
    }
}
</style>
<script>
import {destinationForMethod, findMethod} from '@helpers/paymentDestination'
import moment from 'moment';
import ExtendTimeRoom from './partials/ExtendTimeRoom.vue';
import ModalRoomRates from "./RoomRates.vue";
import ReceptionExport from './partials/ReceptionExport.vue';
import CleaningExport from './partials/CleaningExport.vue';
import RoomCountdown from './partials/RoomCountdown.vue';
import ReceptionExtras from './partials/ReceptionExtras.vue';
import RegistrationCard from './partials/RegistrationCard.vue';

export default {
    components: {
        RegistrationCard,
        ModalRoomRates,
        ExtendTimeRoom,
        ReceptionExport,
        CleaningExport,
        RoomCountdown,
        ReceptionExtras,
    },
    props: {
        roomStatus: {
            type: Array,
            required: true,
        },
        floors: {
            type: Array,
            required: true,
        },
        rooms: {
            type: Array,
            required: true,
            default: [],
        },
        userType: {
            type: String,
            required: true,
        },
        establishmentId: {
            type: Number,
            required: true,
        },
        establishments: {
            type: Array,
            required: true,
        },
    },
    data() {
        return {
            hotel_floor_id: "",
            hotel_name_room: null,
            hotel_status_room: null,
            loading: false,
            items: [],
            room: null,
            openModalRoomRates: false,
            roomToExtend: {},
            openDialogExtendTimeRoom: false,
            showExportDialog: false,
            showCleaningExportDialog: false,
            occupied: { visible: false, loading: false, mode: 'current', since: '', has_cash: true, by_dates: false, date_start: null, date_end: null, rows: [], totals: null },
            showOccupiedOptionsModal: false,
            showRegistrationCard: false,
            registrationRentId: null,
            selectedRoom: null,
            showObservationsModal: false,
            observationsText: "",
            loadingObservations: false,
            // Hilo de observaciones: cada mensaje con su autor y su fecha.
            observationNotes: [],
            sendingObservation: false,
            editingNoteId: null,
            editingNoteBody: "",
            savingEdit: false,
            currentUserName: "",
            // Modal: lista de reservas vigentes
            showReservationsListModal: false,
            reservationsListRoom: null,
            timeRemaining: {},
            countdownInterval: null,
            showChangeRoomModal: false,
            availableRooms: [],
            selectedNewRoom: null,
            loadingChangeRoom: false,
            availableRates: [],
            selectedNewRate: null,
            showCleanerModal: false,
            // Checklist de la limpieza. Cada sección tiene SUS artículos: los
            // consumibles se reponen ("se puso") y la ropa de cama y baño se
            // sustituye ("se cambió"). Copia de la constante CHECKLIST del
            // modelo HotelCleaningChecklistItem: si cambia allí, cambia aquí.
            checklistPlan: [
                {
                    key: 'placed', label: 'Se puso',
                    items: [
                        { key: 'toilet_paper', label: 'Papel higiénico' },
                        { key: 'soap',         label: 'Jabón' },
                        { key: 'sheets',       label: 'Sábanas' },
                    ],
                },
                {
                    key: 'changed', label: 'Se cambió',
                    items: [
                        { key: 'towels',  label: 'Toallas' },
                        { key: 'duvets',  label: 'Edredones' },
                        { key: 'pillows', label: 'Cojines' },
                    ],
                },
            ],
            plannedChecklist: [],
            showFinalizeCleanModal: false,
            finalizeCleanRoom: null,
            finalizeCleaning: null,
            checklist: [],
            loadingChecklist: false,
            loadingFinalizeClean: false,
            cleaners: [],
            reassignMode: false,
            selectedCleaner: null,
            cleaningNotes: '',
            loadingCleaners: false,
            loadingStartCleaning: false,
            showAdvancePaymentModal: false,
            loadingAdvancePayment: false,
            // Métodos de pago y cajas reales (misma API que Checkout.vue).
            paymentMethodTypes: [],
            paymentDestinations: [],
            // Mismo formulario/estructura que el modal de pagos de Checkout.vue.
            paymentForm: {
                received: 0,
                change: 0,
                payment_method_type_id: null,
                payment_destination_id: null,
                reference: '',
            },
            observationsRefreshInterval: null,
        };
    },
    computed: {
        occupiedTitle() {
            if (this.occupied.mode === 'cash') return 'Habitaciones ocupadas desde la apertura de caja';
            if (this.occupied.mode === 'dates') return 'Habitaciones ocupadas por fecha';
            return 'Habitaciones ocupadas';
        },
        /** Tareas planificadas del checklist de completado. */
        checklistPlannedCount() {
            return this.checklist.reduce(
                (n, sec) => n + sec.items.filter(i => i.planned).length, 0);
        },
        checklistDoneCount() {
            return this.checklist.reduce(
                (n, sec) => n + sec.items.filter(i => i.planned && i.done).length, 0);
        },
        checklistPendingCount() {
            return this.checklistPlannedCount - this.checklistDoneCount;
        },
        checklistProgress() {
            if (!this.checklistPlannedCount) return 100;
            return Math.round(100 * this.checklistDoneCount / this.checklistPlannedCount);
        },
        canManageCleaning() {
            return this.userType === 'admin' || this.userType === 'limpiador';
        },
        canManageRooms() {
            return this.userType === 'admin' || this.userType === 'recepcion';
        },
        currentRoomDebt() {
            // Deuda de la habitación seleccionada (para el modal de pagos).
            if (!this.selectedRoom || !this.selectedRoom.rent) return 0;
            return this.getRoomDebt(this.selectedRoom);
        },
        canSaveAdvancePayment() {
            // Mismas condiciones que Checkout.vue: monto recibido > 0, método y
            // destino seleccionados, y que no se esté guardando ya.
            return (parseFloat(this.paymentForm.received) > 0) &&
                   !!this.paymentForm.payment_method_type_id &&
                   !!this.paymentForm.payment_destination_id &&
                   !this.loadingAdvancePayment;
        },
        getRoomDebt() {
            return (room) => {
                if (!room.rent) return 0;

                // Preferir el valor calculado por el backend (misma fórmula que Checkout.vue:
                // Σ items.item.total (excluyendo PAY) - Σ pagos netos + arrears).
                if (room.rent.total_debt !== undefined && room.rent.total_debt !== null) {
                    return parseFloat(room.rent.total_debt) || 0;
                }

                // Fallback defensivo: cálculo local si el backend no envió el balance.
                if (!Array.isArray(room.rent.items)) return 0;

                const totalItems = room.rent.items
                    .filter(i => i.type !== 'PAY')
                    .reduce((sum, i) => sum + (parseFloat(i.item?.total) || 0), 0);

                const savedPayments = Array.isArray(room.rent.saved_payments)
                    ? room.rent.saved_payments : [];
                const netPayments = savedPayments
                    .reduce((sum, p) => sum + (parseFloat(p.payment) || 0), 0);

                const arrears = parseFloat(room.rent.arrears) || 0;
                return totalItems - netPayments + arrears;
            };
        },
        getFormattedDebt() {
            return (room) => {
                const debt = this.getRoomDebt(room);
                return `S/ ${debt.toFixed(2)}`;
            };
        },
        statusCounts() {
            // Cuenta cuántas habitaciones hay en cada estado real, excluyendo
            // las que están solo "reservadas" del conteo de OCUPADAS.
            const counts = {
                DISPONIBLE: 0,
                OCUPADO: 0,
                LIMPIEZA: 0,
                MANTENIMIENTO: 0,
                RESERVADA: 0,
                total: 0,
            };
            const source = Array.isArray(this.items) ? this.items : [];
            source.forEach(r => {
                counts.total++;
                // Reservada = habitación con reserva activa (no rent real).
                if (r.is_active_reservation) {
                    counts.RESERVADA++;
                    return;
                }
                const st = r.status || 'DISPONIBLE';
                if (counts[st] !== undefined) counts[st]++;
            });
            return counts;
        },
        statusOptions() {
            // Lista de estados para el desplegable, con color y contador.
            // Incluye "Todos" + los estados reales + el estado virtual RESERVADA.
            const colors = {
                DISPONIBLE: '#22c55e',
                OCUPADO: '#ef4444',
                LIMPIEZA: '#06b6d4',
                MANTENIMIENTO: '#f59e0b',
                RESERVADA: '#0ea5e9',
            };
            const counts = this.statusCounts;
            const options = [
                { value: '', label: 'Todos', color: '#9ca3af', count: counts.total },
            ];
            (this.roomStatus || []).forEach(st => {
                options.push({
                    value: st,
                    label: st,
                    color: colors[st] || '#9ca3af',
                    count: counts[st] || 0,
                });
            });
            // RESERVADA es virtual (no viene en roomStatus): se agrega al final.
            options.push({
                value: 'RESERVADA',
                label: 'RESERVADA',
                color: colors.RESERVADA,
                count: counts.RESERVADA || 0,
            });
            return options;
        },
        filteredItems() {
            // Filtra por estado seleccionado en el cliente para que los
            // contadores siempre tengan datos totales (items) y la grilla
            // muestre solo lo elegido. Soporta filtro virtual "RESERVADA".
            const source = Array.isArray(this.items) ? this.items : [];
            const st = this.hotel_status_room;

            let result;
            if (!st) {
                result = source.slice();
            } else if (st === 'RESERVADA') {
                result = source.filter(r => !!r.is_active_reservation);
            } else {
                result = source.filter(r => !r.is_active_reservation && r.status === st);
            }

            // Ordenar por número de habitación de forma natural: 1, 2, 3, 11,
            // 12, 101 (no alfabética, que pondría "101" antes que "11").
            return result.sort((a, b) =>
                String(a.name ?? '').localeCompare(String(b.name ?? ''), undefined, {
                    numeric: true,
                    sensitivity: 'base',
                })
            );
        },
        changePreview() {
            if (!this.selectedRoom?.rent || !this.selectedNewRate) return null;

            const rent = this.selectedRoom.rent;
            const inputAt = new Date(`${rent.input_date}T${(rent.input_time || '14:00').slice(0,5)}:00`);
            const outputAt = new Date(`${rent.output_date}T${(rent.output_time || '12:00').slice(0,5)}:00`);
            const now = new Date();
            if (isNaN(inputAt) || isNaN(outputAt)) return null;

            const period = rent.rental_period_type || 'day';
            const unit = period === 'hour' ? 'hora(s)' : period === 'month' ? 'mes(es)' : 'noche(s)';

            const duration = Math.max(1, parseInt(rent.duration, 10) || 1);

            // Noches: se cuentan por CALENDARIO (igual que el backend en
            // calculateRoomChangeSplit). Quien entra el 20 a las 14:00 y cambia
            // de habitación el 22 a las 10:00 ya durmió 2 noches en la anterior,
            // aunque solo hayan pasado 1.83 días. Horas/meses siguen usando el
            // período completo transcurrido (floor).
            let elapsed;
            if (period === 'hour') {
                elapsed = Math.floor(Math.max(0, (now - inputAt) / 3600e3));
            } else if (period === 'month') {
                elapsed = Math.floor(Math.max(0, (now - inputAt) / (30 * 86400e3)));
            } else {
                const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
                elapsed = Math.max(0, Math.round(
                    (startOfDay(now) - startOfDay(inputAt)) / 86400e3
                ));
            }

            const consumed = Math.max(0, Math.min(elapsed, duration - 1));
            const remaining = Math.max(1, duration - consumed);

            const items = Array.isArray(rent.items) ? rent.items : [];
            const habItems = items.filter(it => it && it.type === 'HAB');

            // Tarifa vigente: la del último cargo HAB (extensión más reciente),
            // con respaldo en rental_price.
            const latestHab = habItems.reduce((latest, it) => {
                if (!latest) return it;
                return (parseInt(it.id, 10) || 0) >= (parseInt(latest.id, 10) || 0) ? it : latest;
            }, null);

            const oldUnit = parseFloat(latestHab?.item?.unit_price)
                || parseFloat(rent.rental_price)
                || 0;
            const newUnit = parseFloat(this.getSelectedRatePrice()) || 0;

            // Estadía ya facturada = todos los cargos de habitación tienen
            // comprobante. En ese caso las noches restantes NO se vuelven a
            // cobrar (ya están en el comprobante); solo se cobra la diferencia
            // de tarifa cuando la nueva habitación es más cara.
            const invoiced = habItems.length > 0 && habItems.every(
                it => it.document_id != null || it.sale_note_id != null
            );

            const diff = (newUnit - oldUnit) * remaining;
            const charge = invoiced ? Math.max(0, diff) : diff;

            return {
                consumed,
                remaining,
                unit,
                invoiced,
                consumedTotal: oldUnit * consumed,
                remainingTotal: newUnit * remaining,
                diff,
                charge,
            };
        }
    },
    mounted() {
        this.items = this.rooms;
        this.initializeCountdown();
        // Cargar métodos de pago y cajas reales (misma API que Checkout.vue).
        this.fetchPaymentTables();
        // Polling para que las observaciones (y otros campos del rent) se
        // actualicen automáticamente sin necesidad de recargar la página.
        this.observationsRefreshInterval = setInterval(() => {
            if (!this.loading
                && !this.showObservationsModal
                && !this.showOccupiedOptionsModal
                && !this.showChangeRoomModal
                && !this.showCleanerModal
                && !this.showAdvancePaymentModal) {
                this.searchRooms();
            }
        }, 30000); // cada 30s
    },
    beforeDestroy() {
        if (this.countdownInterval) {
            clearInterval(this.countdownInterval);
        }
        if (this.observationsRefreshInterval) {
            clearInterval(this.observationsRefreshInterval);
        }
    },
    /*
    watch: {
        showCleanerModal(v) {
            if (!v) this.reassignMode = false;
        },
        // Si el navegador mete el usuario (correo) en el buscador, se borra: si no, se
        // ocultaban todas las habitaciones (Junior 30/12).
        hotel_name_room(v) {
            if (v && String(v).includes('@')) {
                this.hotel_name_room = '';
                this.searchRooms();
            }
        },
        'paymentForm.payment_method_type_id'(id) {
            // Efectivo → caja; Yape/Plin/transferencia → su cuenta (reglas de pro9)
            const m = findMethod(this.paymentMethodTypes, id)
            this.paymentForm.payment_destination_id = destinationForMethod(m, this.paymentDestinations, this.paymentForm.payment_destination_id)
        },
        hotel_floor_id() {
            this.onFilterByStatus();
        },
    },
    */
    methods: {
        // La tarjeta muestra el círculo de cuenta regresiva (misma condición
        // que el bloque del huésped + datos que necesita <room-countdown>).
        // Chip-contador de reservas vigentes; se oculta si la habitación ya
        // muestra "Reservada" y solo existe esa reserva (sería redundante).
        showsReservationsChip(ro) {
            return ro.reservations_count > 0 && !(ro.is_active_reservation && ro.reservations_count === 1);
        },
        showsRing(ro) {
            return !!(ro && ro.rent && ro.rent.output_date && ro.rent.output_time
                && (ro.status === 'OCUPADO' || (ro.is_active_reservation && ro.status === 'DISPONIBLE')));
        },
        onAssignCleaner(room) {
            this.selectedRoom = room;
            this.selectedCleaner = null;
            this.cleaningNotes = '';
            this.resetPlannedChecklist();
            this.showCleanerModal = true;
            this.loadCleaners();
        },
        getCleanerModalTitle() {
            if (!this.selectedRoom) return 'Seleccionar Limpiador';
            if (this.reassignMode) return `Cambiar encargada — Hab. ${this.selectedRoom.name}`;
            
            const isPendingCleaning = this.selectedRoom.status === 'LIMPIEZA' && !this.selectedRoom.has_cleaner_assigned;
            return isPendingCleaning ? 'Asignar Limpiador para Checkout' : 'Iniciar Limpieza Rápida';
        },
        /**
         * Abre el checklist antes de dar la limpieza por terminada. Sustituye
         * al confirm de sí/no: ahora la encargada marca qué hizo y cada casilla
         * guarda su hora.
         */
        async onFinalizeClean(room) {
            this.finalizeCleanRoom = room;
            this.finalizeCleaning = null;
            this.checklist = [];
            this.showFinalizeCleanModal = true;

            this.loadingChecklist = true;
            try {
                const { data } = await this.$http.get('/hotels/reception/active-cleanings');
                const cleaning = (data.cleanings || []).find(c => c.hotel_room_id == room.id);

                if (!cleaning) {
                    // Sin limpieza activa no hay checklist que marcar: la
                    // habitación se libera directamente al confirmar.
                    this.loadingChecklist = false;
                    return;
                }

                this.finalizeCleaning = cleaning;
                const res = await this.$http.get(`/hotels/reception/cleaning/${cleaning.id}/checklist`);
                this.checklist = res.data.checklist || [];
            } catch (e) {
                this.$message.error('No se pudo cargar el checklist de la limpieza');
            } finally {
                this.loadingChecklist = false;
            }
        },
        /**
         * Marca o desmarca una tarea. Se guarda al instante para que quede la
         * hora real en que se hizo, no la del botón final.
         */
        async toggleChecklistItem(item, done) {
            if (!this.finalizeCleaning) return;

            const previous = item.done;
            item.done = done; // respuesta inmediata en pantalla

            try {
                const { data } = await this.$http.put(
                    `/hotels/reception/cleaning/${this.finalizeCleaning.id}/checklist/${item.id}`,
                    { done }
                );
                this.checklist = data.checklist || this.checklist;
            } catch (e) {
                item.done = previous; // revertir si el guardado falló
                this.$message.error(
                    e.response?.data?.message || 'No se pudo guardar la tarea'
                );
            }
        },
        confirmFinalizeClean() {
            const room = this.finalizeCleanRoom;
            if (!room) return;

            this.loadingFinalizeClean = true;
            this.showFinalizeCleanModal = false;

                this.loading = true;
                
                // Usar el endpoint de completar limpieza en lugar de cambiar estado directamente
                this.$http
                    .get(`/hotels/reception/active-cleanings`)
                    .then(response => {
                        if (response.data.success) {
                            // Buscar la limpieza activa para esta habitación
                            const cleaning = response.data.cleanings.find(c => c.hotel_room_id == room.id);
                            if (cleaning) {
                                // Completar la limpieza usando el endpoint adecuado
                                return this.$http.post(`/hotels/reception/complete-cleaning/${cleaning.id}`);
                            } else {
                                // Si no hay limpieza activa, cambiar estado directamente
                                return this.$http.post(`/hotels/rooms/${room.id}/change-status`, {
                                    status: "DISPONIBLE"
                                });
                            }
                        }
                    })
                    .then((response) => {
                        // Usar el estado actualizado desde el backend
                        if (response.data.success && response.data.cleaning) {
                            // Obtener el estado actualizado de la habitación desde el backend
                            this.$http.get(`/hotels/reception/rooms/${room.id}`)
                                .then(roomResponse => {
                                    if (roomResponse.data.success) {
                                        const updatedRoom = roomResponse.data.room;
                                        this.items = this.items.map((r) => {
                                            if (r.id === room.id) {
                                                return {
                                                    ...r,
                                                    status: updatedRoom.status,
                                                    has_cleaner_assigned: false
                                                };
                                            }
                                            return r;
                                        });
                                    }
                                })
                                .catch(() => {
                                    // Si hay error, actualizar con valores por defecto
                                    room.has_cleaner_assigned = false;
                                    this.items = this.items.map((r) => {
                                        if (r.id === room.id) {
                                            return room;
                                        }
                                        return r;
                                    });
                                });
                        }
                        
                        this.$message({
                            type: "success",
                            message: response.data.message || 'Limpieza completada exitosamente',
                        });
                    })
                    .catch((error) => {
                        console.error('Error al finalizar limpieza:', error);
                        this.$message({
                            type: "error",
                            message: 'Error al finalizar la limpieza',
                        });
                    })
                    .finally(() => {
                        this.loading = false;
                        this.loadingFinalizeClean = false;
                    });
        },
        onGoToCheckout(room) {
            window.location.href = `/hotels/reception/${room.rent.id}/rent/checkout`;
        },
        // Misma pantalla que "Editar" en el calendario: ahí se agregan los
        // acompañantes (Huéspedes registrados) del alquiler en curso.
        onRegistrationCard(room) {
            if (!room || !room.rent) return;
            this.registrationRentId = room.rent.id;
            this.showOccupiedOptionsModal = false;
            this.showRegistrationCard = true;
        },
        onEditGuests(room) {
            if (!room || !room.rent) return;
            const params = new URLSearchParams({
                reservation_id: String(room.rent.id),
                edit_mode: 'true',
                source: 'reception_edit',
                t: String(Date.now()),
            });
            window.location.href = `/hotels/reception/${room.id}/rent?${params.toString()}`;
        },
        onGoToHistory(room) {
            // Abre el checkout con el historial de cambios de la habitación
            // desplegado automáticamente.
            window.location.href = `/hotels/reception/${room.rent.id}/rent/checkout?show_history=1`;
        },
        onGoToAddProducts(room) {
            window.location.href = `/hotels/reception/${room.rent.id}/rent/products`;
        },
        onDeleteRate(rateId) {
            this.room.rates = this.room.rates.filter((r) => r.id !== rateId);
        },
        onAddRoomRate(rate) {
            this.room.rates.push(rate);
        },
        onCheckIn(room) {
            if (!room.rent || !room.rent.id) {
                this.$message.error('No se encontró la información de la reserva');
                return;
            }
            
            // Redirigir a la página de rent con el parámetro checkin=true.
            // Se envía la reserva concreta que muestra la tarjeta: si la
            // habitación tiene varias reservas, el backend cargaba la última
            // creada y no la que corresponde a este check-in.
            window.location.href = `/hotels/reception/${room.id}/rent?checkin=true&reservation_id=${room.rent.id}`;
        },
        onToRent(room) {
            if (room.rates.length > 0) {
                window.location.href = `/hotels/reception/${room.id}/rent`;
            } else {
                this.room = room;
                this.openModalRoomRates = true;
            }
        },
        searchRooms() {
            this.loading = true;
            // No enviamos hotel_status_room al backend: filtramos por estado
            // en el cliente para que los contadores siempre reflejen el
            // total de habitaciones del piso/búsqueda actual.
            let form = {
                hotel_name_room: this.hotel_name_room,
                hotel_floor_id: this.hotel_floor_id,
            }
            this.$http
                .post("/hotels/reception/search", form)
                .then((response) => {
                    this.items = response.data.rooms;

                    // Re-apuntar las referencias que mantenemos (modales abiertos
                    // o reabiertos) a los objetos frescos del servidor. Sin esto,
                    // roomToExtend/selectedRoom quedan con la data previa y, p.ej.,
                    // el modal de "Extender estadía" no refleja la última extensión.
                    this.syncHeldRoomRefs();

                    // Cargar limpiezas activas para determinar si tienen limpiador asignado
                    this.$http.get('/hotels/reception/active-cleanings')
                        .then(cleaningResponse => {
                            if (cleaningResponse.data.success) {
                                const activeCleanings = cleaningResponse.data.cleanings;
                                
                                // Marcar las habitaciones con limpiador asignado
                                this.items = this.items.map(room => {
                                    if (room.status === 'LIMPIEZA') {
                                        const cleaning = activeCleanings.find(c => c.hotel_room_id == room.id);
                                        room.has_cleaner_assigned = cleaning && cleaning.user_id !== null;
                                        room.cleaner_name = cleaning ? cleaning.cleaner_name : null;
                                    } else {
                                        room.has_cleaner_assigned = false;
                                        room.cleaner_name = null;
                                    }
                                    return room;
                                });
                            }
                        })
                        .catch(error => {
                            console.error('Error al cargar limpiezas activas:', error);
                            // En caso de error, asumir que no tienen limpiador asignado
                            this.items = this.items.map(room => ({
                                ...room,
                                has_cleaner_assigned: false
                            }));
                        })
                        .finally(() => {
                            // Reinicializar el contador con las nuevas habitaciones
                            this.updateCountdown();
                        });
                })
                .finally(() => {
                    this.loading = false;
                })
        },
        onFilterByStatus(status = "") {
            // El filtrado por estado es ahora 100% en el cliente vía
            // filteredItems, así no se golpea el backend al cambiar filtro.
            this.hotel_status_room = (status === "" || status == null) ? null : status;
        },
        /**
         * ¿El registro es de la jornada de hoy?
         *
         * La jornada va de las 05:00 a las 23:59 del día en curso. Un ingreso
         * de madrugada (p. ej. 01:00 con salida al mediodía) NO cuenta como
         * ingreso del día: pertenece al turno de la noche anterior y se queda
         * con el rojo normal.
         */
        isOccupiedToday(ro) {
            if (!ro.rent || !ro.rent.input_date) return false;

            const fecha = String(ro.rent.input_date).substring(0, 10);
            const hora  = String(ro.rent.input_time || '00:00').substring(0, 5);
            const ingreso = moment(`${fecha} ${hora}`, 'YYYY-MM-DD HH:mm');

            if (!ingreso.isValid()) return false;

            const inicioJornada = moment().startOf('day').add(5, 'hours');  // hoy 05:00
            const finJornada    = moment().endOf('day');                    // hoy 23:59:59

            return ingreso.isSameOrAfter(inicioJornada) && ingreso.isSameOrBefore(finJornada);
        },
        onGetColorStatus(ro) {
            const status = ro.status;

            // Solo aplicar el estilo "reservada" cuando la reserva está activa
            // (su hora de ingreso ya llegó y no hay rent real ocupando la habitación).
            if (ro.is_active_reservation) {
                return "has-reservation";
            }

            // Reserva para hoy (futura, dentro del día actual) → azul
            if (status === "DISPONIBLE" && ro.reservations_count > 0 && Array.isArray(ro.upcoming_reservations)) {
                const today = new Date();
                const todayStr = today.getFullYear() + '-' +
                    String(today.getMonth() + 1).padStart(2, '0') + '-' +
                    String(today.getDate()).padStart(2, '0');
                const hasTodayReservation = ro.upcoming_reservations.some(
                    r => r.input_date === todayStr && !r.is_current
                );
                if (hasTodayReservation) {
                    return "available reserved-today";
                }
            }

            if (status === "DISPONIBLE") {
                return "available";
            } else if (status === "MANTENIMIENTO") {
                return "maintenance";
            } else if (status === "OCUPADO") {
                // Check if countdown has reached 0
                if (this.timeRemaining[ro.id] &&
                    this.timeRemaining[ro.id].days === 0 &&
                    this.timeRemaining[ro.id].hours === 0 &&
                    this.timeRemaining[ro.id].minutes === 0 &&
                    this.timeRemaining[ro.id].seconds === 0) {
                    return "occupied-last occupied";
                }
                // Menos de 1 hora restante: marcar morado (próximo a vencer)
                if (this.timeRemaining[ro.id] &&
                    this.timeRemaining[ro.id].totalMs > 0 &&
                    this.timeRemaining[ro.id].totalMs <= 3600000) {
                    return "occupied-soon occupied";
                }
                // Alquiler por mes: gris (plomo) mientras está vigente. Va
                // DESPUÉS de las de vencimiento: si iba antes, un mes ya
                // terminado seguía gris en vez de ponerse morado.
                if (ro.rent && ro.rent.rental_period_type === 'month') {
                    return "occupied-monthly";
                }
                // Ocupada HOY frente a ocupada de días anteriores: recepción
                // necesita distinguir de un vistazo los ingresos de la jornada.
                // Va después de las de vencimiento (moradas), que son más
                // urgentes y deben seguir ganando.
                return this.isOccupiedToday(ro) ? "occupied occupied-today" : "occupied";
            } else if (status === "LIMPIEZA") {
                return "cleaning";
            }
            return "";
        },
        ShowDialogExtendTimeRoom(room) {
            this.roomToExtend = room
            if(this.roomToExtend){
                this.openDialogExtendTimeRoom = true
            }
        },
        syncHeldRoomRefs() {
            // Re-vincula las referencias de habitación que conservamos fuera de
            // la lista (usadas por modales) al objeto recién traído del servidor,
            // emparejando por id. Así los modales reabiertos muestran data fresca.
            const findFresh = (ref) => {
                if (!ref || !ref.id) return ref;
                return this.items.find(r => r.id === ref.id) || ref;
            };
            this.roomToExtend = findFresh(this.roomToExtend);
            this.selectedRoom = findFresh(this.selectedRoom);
        },
        onRefresh() {
            this.searchRooms()
        },
        clickExport() {
            this.showExportDialog = true;
        },
        openOccupiedSummary() {
            this.occupied.visible = true;
            this.occupied.mode = 'current';
            this.loadOccupiedSummary('current');
        },
        previewOccupiedPdf() {
            // Igual que el reporte de caja: el PDF se abre en otra pestaña para ver e imprimir.
            const params = new URLSearchParams({ mode: this.occupied.mode });
            if (this.occupied.mode === 'dates' && this.occupied.date_start) {
                params.set('date_start', this.occupied.date_start);
                params.set('date_end', this.occupied.date_end || this.occupied.date_start);
            }
            window.open(`/hotels/reception/occupied-summary/pdf?${params.toString()}`, '_blank');
        },
        loadOccupiedSummary(mode) {
            this.occupied.loading = true;
            const params = { mode };
            if (mode === 'dates' && this.occupied.date_start) {
                params.date_start = this.occupied.date_start;
                params.date_end = this.occupied.date_end || this.occupied.date_start;
            }
            this.$http.get('/hotels/reception/occupied-summary', { params }).then(({data}) => {
                this.occupied.since = data.since;
                this.occupied.has_cash = data.has_cash;
                this.occupied.by_dates = !!data.by_dates;
                this.occupied.mode = data.mode || mode;
                this.occupied.date_start = data.date_start;
                this.occupied.date_end = data.date_end;
                this.occupied.rows = data.rows || [];
                this.occupied.totals = data.totals || null;
            }).catch(() => {
                this.$message.error('No se pudo cargar la lista de ocupadas');
            }).finally(() => {
                this.occupied.loading = false;
            });
        },
        clickExportCleaning() {
            this.showCleaningExportDialog = true;
        },
        clickChangeEstablishment(establishment_id){
            this.loading = true;
            const payload = {
                establishment_id: establishment_id,
            };
            this.$http
                .post(`/hotels/reception/change-user-establishment`, payload)
                .then((response) => {
                    this.$message({
                        type: "success",
                        message: response.data.message,
                    });
                    location.reload();
                })
                .finally(() => (this.loading = false));
        },
        formatDate(dateString) {
            if (!dateString) return "";
            const [year, month, day] = dateString.split("-");
            return `${day}/${month}`;
        },
        // Fecha de entrada/salida de la estadía en formato d/m/aaaa (14/9/2026)
        // "Sale hoy" (verde), "Sale mañana", "Sale el jueves" (esta semana); si ya pasó o
        // falta más de una semana, la fecha (Junior 31/12).
        stayOut(rent) {
            const raw = String((rent && rent.output_date) || '').split('T')[0].split(' ')[0];
            const [y, m, d] = raw.split('-').map(n => parseInt(n, 10));
            if (!y || !m || !d) return {kind: 'date', text: 'Salida: ' + this.formatStayDate(raw)};
            const out = new Date(y, m - 1, d);
            const now = new Date();
            const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            const days = Math.round((out - today) / 86400000);
            const hour = rent.output_time ? ' ' + String(rent.output_time).slice(0, 5) : '';
            if (days === 0) return {kind: 'today', text: 'Sale hoy' + hour};
            if (days === 1) return {kind: 'tomorrow', text: 'Sale mañana' + hour};
            if (days > 1 && days < 7) {
                const names = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
                return {kind: 'week', text: 'Sale el ' + names[out.getDay()]};
            }
            if (days < 0) return {kind: 'past', text: 'Salida: ' + this.formatStayDate(raw)};
            return {kind: 'date', text: 'Salida: ' + this.formatStayDate(raw)};
        },
        formatStayDate(dateString) {
            if (!dateString) return "—";
            const [year, month, day] = String(dateString).split("T")[0].split(" ")[0].split("-");
            if (!year || !month || !day) return dateString;
            return `${parseInt(day, 10)}/${parseInt(month, 10)}/${year}`;
        },
        showOccupiedModal(room) {
            this.selectedRoom = room;
            this.showOccupiedOptionsModal = true;
        },
        showOccupiedModalWithDebug(room) {
            console.log('=== CLICK BOTÓN OCUPADO ===');
            console.log('Room:', room);
            console.log('Deuda calculada:', this.getRoomDebt(room));
            console.log('Deuda formateada:', this.getFormattedDebt(room));
            
            this.selectedRoom = room;
            this.showOccupiedOptionsModal = true;
        },
        onQuickClean(room) {
            this.selectedRoom = room;
            this.selectedCleaner = null;
            this.cleaningNotes = '';
            this.resetPlannedChecklist();
            this.showCleanerModal = true;
            this.loadCleaners();
        },
        onViewEditObservations(room) {
            this.selectedRoom = room;
            this.observationsText = "";
            this.observationNotes = [];
            this.cancelEditObservation();
            this.showObservationsModal = true;
            this.loadObservationNotes();
        },
        async loadObservationNotes() {
            if (!this.selectedRoom?.rent?.id) return;

            this.loadingObservations = true;
            try {
                const { data } = await this.$http.get(
                    `/hotels/reception/${this.selectedRoom.rent.id}/observations/notes`
                );
                this.observationNotes = data.notes || [];
                this.currentUserName = data.current_user || "";
            } catch (e) {
                this.$message({
                    type: "error",
                    message: e.response?.data?.message || "No se pudo cargar el historial de observaciones",
                });
            } finally {
                this.loadingObservations = false;
            }
        },
        async addObservation() {
            const body = this.observationsText.trim();
            if (!body || this.sendingObservation) return;

            this.sendingObservation = true;
            try {
                const { data } = await this.$http.post(
                    `/hotels/reception/${this.selectedRoom.rent.id}/observations/notes`,
                    { body }
                );
                this.observationNotes = data.notes || [];
                this.observationsText = "";
                // El indicador y el tooltip de la tarjeta leen rent.notes, que
                // el servidor deja con la última observación.
                if (this.selectedRoom.rent) {
                    this.selectedRoom.rent.notes = data.notes_field || null;
                }
            } catch (e) {
                this.$message({
                    type: "error",
                    message: e.response?.data?.message || "No se pudo guardar la observación",
                });
            } finally {
                this.sendingObservation = false;
            }
        },
        startEditObservation(note) {
            this.editingNoteId = note.id;
            this.editingNoteBody = note.body;
        },
        cancelEditObservation() {
            this.editingNoteId = null;
            this.editingNoteBody = "";
        },
        async saveEditObservation(note) {
            const body = this.editingNoteBody.trim();
            if (!body || this.savingEdit) return;

            if (body === note.body) {   // sin cambios: no se molesta al servidor
                this.cancelEditObservation();
                return;
            }

            this.savingEdit = true;
            try {
                const { data } = await this.$http.put(
                    `/hotels/reception/${this.selectedRoom.rent.id}/observations/notes/${note.id}`,
                    { body }
                );
                this.observationNotes = data.notes || [];
                if (this.selectedRoom.rent) {
                    this.selectedRoom.rent.notes = data.notes_field || null;
                }
                this.cancelEditObservation();
            } catch (e) {
                this.$message.error(
                    e.response?.data?.message || 'No se pudo editar la observación'
                );
            } finally {
                this.savingEdit = false;
            }
        },
        async removeObservation(note) {
            try {
                await this.$confirm("¿Eliminar esta observación?", "Confirmar", {
                    confirmButtonText: "Eliminar",
                    cancelButtonText: "Cancelar",
                    type: "warning",
                });
            } catch (e) {
                return; // cancelado
            }

            try {
                const { data } = await this.$http.delete(
                    `/hotels/reception/${this.selectedRoom.rent.id}/observations/notes/${note.id}`
                );
                this.observationNotes = data.notes || [];
                if (this.selectedRoom.rent) {
                    this.selectedRoom.rent.notes = data.notes_field || null;
                }
            } catch (e) {
                this.$message({
                    type: "error",
                    message: e.response?.data?.message || "No se pudo eliminar la observación",
                });
            }
        },
        /** Iniciales para el avatar del mensaje. */
        initials(name) {
            const parts = (name || "?").trim().split(/\s+/).slice(0, 2);
            return parts.map(p => p.charAt(0).toUpperCase()).join("") || "?";
        },
        /**
         * Antigüedad en lenguaje natural: "ahora mismo", "hace 5 min",
         * "hace 3 h", "ayer", "hace 12 días"... La fecha y hora exactas van
         * aparte, entre paréntesis, para no tener que pasar el ratón por encima.
         */
        relativeTime(value) {
            if (!value) return "";

            const date = moment(value, "YYYY-MM-DD HH:mm:ss");
            if (!date.isValid()) return value;

            const minutes = moment().diff(date, "minutes");
            if (minutes < 1) return "ahora mismo";
            if (minutes < 60) return `hace ${minutes} min`;

            const hours = moment().diff(date, "hours");
            if (hours < 24) return `hace ${hours} h`;

            const days = moment().diff(date, "days");
            if (days === 1) return "ayer";
            if (days < 30) return `hace ${days} días`;

            const months = moment().diff(date, "months");
            if (months < 12) return `hace ${months} ${months === 1 ? "mes" : "meses"}`;

            const years = moment().diff(date, "years");
            return `hace ${years} ${years === 1 ? "año" : "años"}`;
        },
        /** Fecha y hora exactas: "26/09/2026 17:14". */
        exactDateTime(value) {
            if (!value) return "";

            const date = moment(value, "YYYY-MM-DD HH:mm:ss");
            return date.isValid() ? date.format("DD/MM/YYYY HH:mm") : value;
        },
        initializeCountdown() {
            // El contador visible (segundos) lo maneja ahora cada tarjeta con el
            // componente <room-countdown>, que tiene su propio timer y NO
            // re-renderiza toda la grilla. Aquí solo mantenemos timeRemaining
            // para el COLOR de la tarjeta (onGetColorStatus: morado ≤1h, rojo al
            // vencer), que tolera baja frecuencia. Pasar de 1s a 20s reduce
            // drásticamente los re-render de toda la vista de recepción.
            this.updateCountdown();
            this.countdownInterval = setInterval(() => {
                this.updateCountdown();
            }, 20000); // Solo para el color de estado
        },
        updateCountdown() {
            const now = new Date();
            
            this.items.forEach(room => {
                if ((room.status === 'OCUPADO' || room.has_reservation) && room.rent
                    && room.rent.output_date && room.rent.output_time) {
                    // Parsear la fecha de salida (YYYY-MM-DD)
                    const dateParts = room.rent.output_date.split('-');
                    const year = parseInt(dateParts[0]);
                    const month = parseInt(dateParts[1]) - 1; // Los meses en JS son 0-11
                    const day = parseInt(dateParts[2]);
                    
                    // Parsear la hora de salida (HH:MM)
                    const timeParts = room.rent.output_time.split(':');
                    const hours = parseInt(timeParts[0]);
                    const minutes = parseInt(timeParts[1]);
                    
                    // Crear la fecha de salida en la zona horaria local
                    const outputDate = new Date(year, month, day, hours, minutes, 0, 0);
                    
                    const difference = outputDate - now;
                    
                    if (difference > 0) {
                        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
                        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
                        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
                        
                        this.$set(this.timeRemaining, room.id, {
                            days,
                            hours,
                            minutes,
                            seconds,
                            isExpired: false,
                            totalMs: difference
                        });
                    } else {
                        // Tiempo expirado
                        this.$set(this.timeRemaining, room.id, {
                            days: 0,
                            hours: 0,
                            minutes: 0,
                            seconds: 0,
                            isExpired: true,
                            totalMs: 0
                        });
                    }
                }
            });
        },
        formatTimeRemaining(timeData) {
            if (!timeData) return '';
            
            if (timeData.isExpired) {
                return 'Vencido';
            }
            
            // Mostrar solo la unidad de tiempo más significativa
            if (timeData.days > 0) {
                return `Salida en ${timeData.days} ${timeData.days === 1 ? 'día' : 'días'}`;
            } else if (timeData.hours > 0) {
                return `Salida en ${timeData.hours} ${timeData.hours === 1 ? 'hora' : 'horas'}`;
            } else if (timeData.minutes > 0) {
                return `Salida en ${timeData.minutes} ${timeData.minutes === 1 ? 'minuto' : 'minutos'}`;
            } else if (timeData.seconds > 0) {
                return `Salida en ${timeData.seconds} ${timeData.seconds === 1 ? 'segundo' : 'segundos'}`;
            } else {
                return 'Ahora';
            }
        },
        getTravelReasonLabel(reason) {
            const reasons = {
                'visita': 'Visita',
                'trabajo': 'Trabajo',
                'estudio': 'Estudio',
                'religion': 'Religión',
                'salud': 'Salud',
                'compras': 'Compras',
                'otros': 'Otros'
            };
            return reasons[reason] || reason;
        },
        onChangeRoom(room) {
            this.selectedRoom = room;
            this.selectedNewRoom = null;
            this.availableRooms = [];
            this.showChangeRoomModal = true;
            this.loadAvailableRooms();
        },
        onOpenReservationsList(room) {
            this.reservationsListRoom = room;
            this.showReservationsListModal = true;
        },
        onGoToReservationFromList(reservation) {
            // Abre el calendario centrado en la fecha de la reserva
            // (la vista del calendario maneja la apertura del detalle al cargar)
            if (!reservation) return;
            const date = reservation.input_date || '';
            window.location.href = `/hotels/reservations/calendar${date ? `?date=${date}` : ''}`;
        },
        onGoToCalendarFromList() {
            window.location.href = '/hotels/reservations/calendar';
        },
        loadAvailableRooms() {
            this.loadingChangeRoom = true;
            this.$http
                .get('/hotels/reception/available-rooms')
                .then((response) => {
                    this.availableRooms = response.data.rooms || [];
                })
                .catch((error) => {
                    this.$message({
                        type: 'error',
                        message: error.response?.data?.message || 'Error al cargar habitaciones disponibles'
                    });
                })
                .finally(() => {
                    this.loadingChangeRoom = false;
                });
        },
        onNewRoomSelected(roomId) {
            // Limpiar tarifa seleccionada anterior
            this.selectedNewRate = null;
            this.availableRates = [];
            
            if (!roomId) return;
            
            // Cargar tarifas disponibles para la nueva habitación
            this.$http
                .get(`/hotels/rooms/${roomId}/rates`)
                .then((response) => {
                    // Transformar los datos al formato esperado
                    this.availableRates = response.data.room_rates.map(roomRate => ({
                        id: roomRate.rate.id,
                        description: roomRate.rate.description,
                        price: roomRate.price
                    }));
                    console.log('Tarifas cargadas:', this.availableRates);
                })
                .catch((error) => {
                    console.error('Error al cargar tarifas:', error);
                    this.$message.error('Error al cargar las tarifas de la habitación');
                });
        },
        onRateChanged(rateId) {
            console.log('Tarifa cambiada:', rateId);
            // Aquí puedes agregar lógica adicional si necesitas
        },
        getSelectedRateDescription() {
            const rate = this.availableRates.find(r => r.id === this.selectedNewRate);
            return rate ? rate.description : '';
        },
        getSelectedRatePrice() {
            const rate = this.availableRates.find(r => r.id === this.selectedNewRate);
            return rate ? rate.price : 0;
        },
        confirmRoomChange() {
            if (!this.selectedRoom || !this.selectedRoom.rent) {
                this.$message.error('No se encontró la información del alquiler');
                return;
            }

            if (!this.selectedNewRoom) {
                this.$message.error('Debe seleccionar una nueva habitación');
                return;
            }

            if (!this.selectedNewRate) {
                this.$message.error('Debe seleccionar la tarifa para la nueva habitación');
                return;
            }

            const newRoom = this.availableRooms.find(room => room.id === this.selectedNewRoom);
            const rateInfo = this.getSelectedRateDescription();
            const ratePrice = this.getSelectedRatePrice();

            let confirmMessage = `¿Está seguro de cambiar de ${this.selectedRoom.name} a ${newRoom?.name}?`;
            confirmMessage += `\n\nTarifa: ${rateInfo} (S/ ${ratePrice})`;

            if (this.changePreview) {
                confirmMessage += `\nConsumido: ${this.changePreview.consumed} ${this.changePreview.unit}`;
                confirmMessage += `\nRestante: ${this.changePreview.remaining} ${this.changePreview.unit}`;
            }

            this.$confirm(confirmMessage, 'Confirmar cambio', {
                confirmButtonText: 'Si, cambiar',
                cancelButtonText: 'Cancelar',
                type: 'warning'
            })
            .then(() => {
                this.loadingChangeRoom = true;
                const now = new Date();
                const pad = n => String(n).padStart(2, '0');
                const payload = {
                    new_room_id: this.selectedNewRoom,
                    new_rate_id: this.selectedNewRate,
                    change_date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
                    change_time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
                };

                this.$http
                    .post(`/hotels/reception/${this.selectedRoom.rent.id}/change-room`, payload)
                    .then(response => {
                        if (response.data.success) {
                            this.$message.success(response.data.message);
                            this.showChangeRoomModal = false;
                            this.searchRooms();
                            this.$emit('refresh');
                        } else {
                            this.$message.error(response.data.message);
                        }
                    })
                    .catch(error => {
                        const msg = error.response?.data?.message || 'Error al cambiar de habitación';
                        this.$message.error(msg);
                    })
                    .finally(() => {
                        this.loadingChangeRoom = false;
                    });
            })
            .catch(() => {
                // Usuario canceló
            });
        },
        loadCleaners() {
            this.loadingCleaners = true;
            this.$http
                .get('/hotels/reception/cleaners')
                .then(response => {
                    if (response.data.success) {
                        this.cleaners = response.data.cleaners;
                    }
                })
                .catch(error => {
                    this.$message.error('Error al cargar limpiadores');
                })
                .finally(() => {
                    this.loadingCleaners = false;
                });
        },
        /** Todas las casillas marcadas: es el valor por defecto al asignar. */
        resetPlannedChecklist() {
            this.plannedChecklist = this.checklistPlan.flatMap(
                sec => sec.items.map(it => `${sec.key}:${it.key}`));
        },
        sectionKeys(sec) {
            return sec.items.map(it => `${sec.key}:${it.key}`);
        },
        isSectionAllChecked(sec) {
            return this.sectionKeys(sec).every(k => this.plannedChecklist.includes(k));
        },
        isSectionIndeterminate(sec) {
            const n = this.sectionKeys(sec).filter(k => this.plannedChecklist.includes(k)).length;
            return n > 0 && n < sec.items.length;
        },
        toggleSection(sec, checked) {
            const keys = this.sectionKeys(sec);
            this.plannedChecklist = checked
                ? Array.from(new Set([...this.plannedChecklist, ...keys]))
                : this.plannedChecklist.filter(k => !keys.includes(k));
        },
        /** Cambiar la encargada de una limpieza en curso (se asignó a otra por error). */
        onReassignCleaner(room) {
            this.selectedRoom = room;
            this.reassignMode = true;
            this.selectedCleaner = null;
            this.cleaningNotes = '';
            this.showCleanerModal = true;
            this.loadCleaners();
        },
        confirmStartCleaning() {
            if (!this.selectedCleaner) {
                this.$message.warning('Por favor seleccione un limpiador');
                return;
            }
            if (this.reassignMode) {
                this.loadingStartCleaning = true;
                this.$http.post('/hotels/reception/reassign-cleaner', {
                    room_id: this.selectedRoom.id,
                    cleaner_id: this.selectedCleaner,
                }).then(({data}) => {
                    if (data.success) {
                        this.$message.success(data.message);
                        this.showCleanerModal = false;
                        this.searchRooms();
                    } else {
                        this.$message.error(data.message);
                    }
                }).catch(error => {
                    this.$message.error((error.response && error.response.data && error.response.data.message) || 'No se pudo cambiar la encargada');
                }).finally(() => {
                    this.loadingStartCleaning = false;
                });
                return;
            }

            this.loadingStartCleaning = true;
            
            // Determinar si es limpieza pendiente de checkout o limpieza rápida
            const isPendingCleaning = this.selectedRoom.status === 'LIMPIEZA' && !this.selectedRoom.has_cleaner_assigned;
            const endpoint = isPendingCleaning ? '/hotels/reception/assign-cleaner-start' : '/hotels/reception/start-cleaning';
            
            this.$http
                .post(endpoint, {
                    room_id: this.selectedRoom.id,
                    cleaner_id: this.selectedCleaner,
                    notes: this.cleaningNotes || (isPendingCleaning ? 'Limpieza asignada desde checkout' : 'Limpieza rápida'),
                    checklist: this.plannedChecklist
                })
                .then(response => {
                    if (response.data.success) {
                        this.$message.success(response.data.message);
                        this.showCleanerModal = false;
                        
                        // Actualizar la habitación para reflejar que tiene limpiador asignado
                        if (isPendingCleaning) {
                            this.selectedRoom.has_cleaner_assigned = true;
                            this.items = this.items.map((r) => {
                                if (r.id === this.selectedRoom.id) {
                                    return {...r, has_cleaner_assigned: true};
                                }
                                return r;
                            });
                        } else {
                            // Para limpieza rápida, actualizar la lista completa
                            this.searchRooms();
                        }
                        this.$emit('refresh');
                    } else {
                        this.$message.error(response.data.message);
                    }
                })
                .catch(error => {
                    this.$message.error('Error al iniciar la limpieza');
                })
                .finally(() => {
                    this.loadingStartCleaning = false;
                });
        },
        async fetchPaymentTables() {
            // Traer métodos de pago y cajas/destinos reales (misma API que usa
            // Checkout.vue vía sus props), para no usar valores hardcodeados.
            try {
                const { data } = await this.$http.get('/hotels/reception/tables');
                this.paymentMethodTypes = data.payment_method_types || [];
                this.paymentDestinations = data.payment_destinations || [];
            } catch (error) {
                this.paymentMethodTypes = [];
                this.paymentDestinations = [];
            }
        },
        getDefaultPaymentValues() {
            // Primer método de pago del sistema y caja general (o primer destino).
            const method = (this.paymentMethodTypes && this.paymentMethodTypes.length)
                ? this.paymentMethodTypes[0].id
                : null;

            let destination = null;
            if (this.paymentDestinations && this.paymentDestinations.length) {
                const cash = _.find(this.paymentDestinations, { id: 'cash' });
                destination = cash ? cash.id : this.paymentDestinations[0].id;
            }

            return { method, destination };
        },
        clearPaymentForm() {
            const { method, destination } = this.getDefaultPaymentValues();
            this.paymentForm = {
                received: 0,
                change: 0,
                payment_method_type_id: method,
                payment_destination_id: destination,
                reference: '',
            };
        },
        calculateChange() {
            // Vuelto = recibido - deuda (misma fórmula que Checkout.vue).
            const received = parseFloat(this.paymentForm.received) || 0;
            const totalDebt = parseFloat(this.currentRoomDebt) || 0;
            this.paymentForm.change = received - totalDebt;
        },
        getPaymentSummaryClass() {
            const change = parseFloat(this.paymentForm.change) || 0;
            return change >= 0 ? 'payment-success' : 'payment-warning';
        },
        getPaymentMessage() {
            const change = parseFloat(this.paymentForm.change) || 0;
            if (change > 0) return 'Vuelto';
            if (change < 0) return 'Falta dinero';
            return 'Pago exacto';
        },
        async onAdvancePayment(room) {
            this.selectedRoom = room;
            // Asegurar que los métodos/cajas estén cargados antes de fijar defaults.
            if (!this.paymentMethodTypes.length || !this.paymentDestinations.length) {
                await this.fetchPaymentTables();
            }
            this.clearPaymentForm();
            this.calculateChange();
            this.showOccupiedOptionsModal = false;
            this.showAdvancePaymentModal = true;
        },
        async confirmAdvancePayment() {
            // Misma lógica/payload que el savePayment de Checkout.vue.
            if (!this.selectedRoom || !this.selectedRoom.rent) {
                this.$message.error('No se encontró información de la habitación');
                return;
            }
            const receivedAmount = parseFloat(this.paymentForm.received) || 0;
            if (receivedAmount <= 0) {
                this.$message.warning('Ingrese un monto mayor a cero');
                return;
            }
            try {
                this.loadingAdvancePayment = true;
                const payload = {
                    hotel_rent_id: this.selectedRoom.rent.id,
                    amount: receivedAmount, // monto completo recibido
                    payment_method_type_id: this.paymentForm.payment_method_type_id,
                    payment_destination_id: this.paymentForm.payment_destination_id,
                    reference: this.paymentForm.reference,
                    received: this.paymentForm.received,
                    change: this.paymentForm.change,
                };
                const response = await this.$http.post(
                    `/hotels/reception/${this.selectedRoom.rent.id}/rent/save-payment`,
                    payload
                );
                if (response.data.success) {
                    this.$message.success(response.data.message || 'Pago guardado correctamente');
                    this.showAdvancePaymentModal = false;
                    this.clearPaymentForm();
                    this.searchRooms();
                } else {
                    this.$message.error(response.data.message || 'No se pudo registrar el pago');
                }
            } catch (error) {
                this.$message.error(error.response?.data?.message || 'Error al registrar el pago');
            } finally {
                this.loadingAdvancePayment = false;
            }
        },
        onDeleteRecord(room) {
            this.$confirm(`¿Está seguro de eliminar el registro de la habitación ${room.name}? Esta acción no se puede deshacer.`, "Atención", {
                confirmButtonText: "Si, eliminar",
                cancelButtonText: "No, cancelar",
                type: "warning",
            })
                .then(() => {
                    this.loading = true;
                    this.$http
                        .delete(`/hotels/rooms/${room.rent?.id}/delete-record`)
                        .then((response) => {
                            this.$message({
                                type: "success",
                                message: response.data.message || "Registro eliminado exitosamente",
                            });
                            // Cerrar el modal
                            this.showOccupiedOptionsModal = false;
                            // Actualizar la lista de habitaciones
                            this.searchRooms();
                        })
                        .catch((error) => {
                            this.$message({
                                type: "error",
                                message: error.response?.data?.message || "Error al eliminar el registro",
                            });
                        })
                        .finally(() => {
                            this.loading = false;
                        });
                })
                .catch(() => {
                    // Usuario canceló la acción
                });
        },
    },
};
</script>

<style scoped>
/* Estilos para badge de tipo de cliente */
.customer-type-badge {
    display: inline-block;
    padding: 2px 6px;
    background-color: #6c757d;
    color: white;
    font-size: 10px;
    font-weight: 500;
    border-radius: 4px;
    line-height: 1;
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

/* Estilos específicos por tipo de documento */
.customer-type-badge[data-type="DNI"] {
    background-color: #007bff;
}

.customer-type-badge[data-type="RUC"] {
    background-color: #28a745;
}

.customer-type-badge[data-type="CE"] {
    background-color: #ffc107;
    color: #212529;
}

.customer-type-badge[data-type="PAS"] {
    background-color: #17a2b8;
}

/* Habitación disponible pero con reserva para hoy (futura): azul */
.reserved-today {
    background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%) !important;
    border: 2px solid #1d4ed8 !important;
    color: white !important;
}
.reserved-today .card-rent h2,
.reserved-today .card-rent p,
.reserved-today .card-rent span {
    color: white !important;
}

/* Estilo para habitaciones ocupadas próximas a vencer (< 1h restante) - morado */
.occupied-soon {
    background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%) !important;
    border: 2px solid #6d28d9 !important;
    color: white !important;
    animation: pulse 2s infinite;
}
.occupied-soon .card-rent h2,
.occupied-soon .card-rent p,
.occupied-soon .card-rent span {
    color: white !important;
}

/* Estilo para habitaciones ocupadas por mes (color plomo/gris) */
.occupied-monthly {
    background-color: #6c757d !important;
    border-color: #6c757d !important;
    color: white !important;
}

.occupied-monthly .room-status,
.occupied-monthly .room-info {
    background-color: #6c757d !important;
    border-color: #6c757d !important;
}

/* Estilo para habitaciones con reserva (celeste tirando a azul) */
.has-reservation {
    background: linear-gradient(135deg, #0ea5e9 0%, #00334f 100%) !important;
    border: 0px solid #075985 !important;
    color: white !important;
    position: relative;
    overflow: hidden;
}

/* Estilo para habitaciones ocupadas con reserva futura */
.occupied-with-future-reservation {
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important;
    border: 2px solid #d97706 !important;
    color: white !important;
    position: relative;
    overflow: hidden;
}

.occupied-with-future-reservation::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #fbbf24, #f59e0b);
}

.has-reservation .card-rent h2,
.has-reservation .card-rent p,
.has-reservation .card-rent span {
    color: white !important;
}

/* El contador (absolute, arriba-derecha) se superpone sobre el nombre de
   la habitación. Reservamos espacio en la parte superior del contenido
   para que el nombre/número fluya DEBAJO y no quede tapado. */
.ready-checkin .card-rent {
    padding-top: 42px;
}

/* Estilo para habitaciones listas para check-in (color verde) */
.ready-checkin {
    background: linear-gradient(135deg, #10b981 0%, #059669 100%) !important;
    border: 2px solid #059669 !important;
    color: white !important;
    position: relative;
    overflow: hidden;
}

.ready-checkin::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, #fbbf24, #f59e0b);
    animation: pulse 2s infinite;
}

.ready-checkin .card-rent h2,
.ready-checkin .card-rent p,
.ready-checkin .card-rent span {
    color: white !important;
}

/* Indicador de reserva */
.reservation-indicator {
    position: absolute;
    top: 8px;
    left: 8px;
    background: rgba(255, 255, 255, 0.9);
    color: #0284c7;
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    z-index: 10;
}

/* Chip-contador de reservas vigentes */
.reservations-count-chip {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 11;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 8px;
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid rgba(124, 58, 237, 0.25);
    color: #000000;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: background-color .15s ease, transform .15s ease;
    box-shadow: 0 1px 2px rgba(0,0,0,0.06);
}
.reservations-count-chip:hover {
    background: #f5f3ff;
    transform: translateY(-1px);
}
.reservations-count-chip svg { color: #000000; }
.reservations-count-chip .reservations-count-num { line-height: 1; }
.reservations-count-chip.chip-on-reserved {
    /* Cuando la propia habitación ya está marcada como Reservada,
       el chip se pinta con borde más sutil para no competir con el badge. */
    border-color: rgba(255,255,255,0.5);
    background: rgba(255,255,255,0.92);
}

/* Posicionamiento del chip de reservas cuando la habitación está ocupada */
.occupied-monthly .reservations-count-chip,
.ready-checkin .reservations-count-chip {
    top: auto;
    bottom: 8px;
    right: 8px;
}

/* En las habitaciones RESERVADAS el contador regresivo ocupa la esquina
   superior derecha (top:10px, ~37px de alto). Colocamos el chip de
   reservas JUSTO DEBAJO de él, alineado al mismo borde derecho, en vez
   de mandarlo a la esquina inferior. */
.has-reservation .reservations-count-chip {
    top: 42px;
    bottom: auto;
    right: 10px;
}

/* Móvil: el contador se achica y sube (top:8px), así que el chip se
   acerca para seguir quedando inmediatamente debajo, sin hueco. */
@media (max-width: 599px) {
    .has-reservation .reservations-count-chip {
        top: 36px;
        right: 8px;
    }
}

/* Chip de reservas dentro de la fila del círculo (flex): sin posición absoluta. */
.room-el-card .room-top-right-elements .reservations-count-chip.chip-inline {
    position: static !important;
    margin: 0 !important;
}

/* Modal de reservas */
.reservations-list-dialog .el-dialog__body { padding: 16px 20px; }
.reservations-empty {
    text-align: center;
    color: #9ca3af;
    padding: 24px 0;
    font-size: 13px;
}
.reservations-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.reservations-list-item {
    display: flex; justify-content: space-between; align-items: center; gap: 12px;
    padding: 12px 14px;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    background: #fafafa;
}
.reservations-list-item.is-current {
    border-color: #c4b5fd;
    background: #f5f3ff;
}
.reservations-list-item .rli-left { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.reservations-list-item .rli-customer { font-weight: 600; color: #111827; font-size: 14px; }
.reservations-list-item .rli-dates { font-size: 12px; color: #4b5563; display: flex; gap: 6px; flex-wrap: wrap; }
.reservations-list-item .rli-arrow { color: #9ca3af; }
.reservations-list-item .rli-meta { font-size: 11px; color: #6b7280; margin-top: 2px; display: flex; gap: 8px; flex-wrap: wrap; }
.reservations-list-item .rli-plate {
    background: #fff; border: 1px solid #e5e7eb; padding: 1px 6px; border-radius: 6px;
    font-family: ui-monospace, SFMono-Regular, monospace;
}
.reservations-list-item .rli-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.reservations-list-item .rli-tag {
    font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 999px;
    text-transform: uppercase; letter-spacing: .3px;
}
.rli-tag.tag-current { background: #ddd6fe; color: #5b21b6; }
.rli-tag.tag-future  { background: #dbeafe; color: #1e40af; }
.rli-tag.tag-other   { background: #f3f4f6; color: #6b7280; }

/* Indicador de check-in */
.checkin-indicator {
    position: absolute;
    top: 8px;
    left: 8px;
    background: rgba(255, 255, 255, 0.9);
    color: #059669;
    padding: 4px 8px;
    border-radius: 12px;
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    z-index: 10;
    animation: pulse 2s infinite;
}
</style>
