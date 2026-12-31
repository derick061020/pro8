<template>
    <div>
        <div class="page-header pe-0">
            <h2>
                <a href="/hotels/reception">
                    <svg  xmlns="http://www.w3.org/2000/svg" style="margin-top: -5px;" width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-building-skyscraper"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M3 21l18 0" /><path d="M5 21v-14l8 -4v18" /><path d="M19 21v-10l-6 -4" /><path d="M9 9l0 .01" /><path d="M9 12l0 .01" /><path d="M9 15l0 .01" /><path d="M9 18l0 .01" /></svg>
                </a>
            </h2>
            <ol class="breadcrumbs">
                <li class="active"><span>CHECK-IN (Asignar habitación<template v-if="room && room.name"> {{ room.name }}</template>)</span></li>
            </ol>
        </div>
        <div class="card mb-0 tab-content-default row-new">
            <div class="card-body invoice p-3">
                <template v-if="canMakePayment">
                    <div class="row rent-layout">
                    <!-- Encabezado: habitación y tarifas lado a lado (diseño de Junior 30/12) -->
                    <div class="col-12 col-lg-6">
                        <div class="card rent-head-card">
                            <div class="card-body p-4">
                                <h4 class="my-0 rent-sec-title">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><g transform="scale(-1 1) translate(-24 0)"><path stroke="none" d="M0 0h24v24H0z" fill="none"></path><path d="M13 12v.01"></path><path d="M3 21h18"></path><path d="M5 21v-16a2 2 0 0 1 2 -2h6m4 10.5v7.5"></path><path d="M21 7h-7m3 -3l-3 3l3 3"></path></g></svg>
                                    Entrada · Datos de habitación
                                </h4>
                                <div class="row rent-room-info">
                                    <div class="col-4"><small>Número</small><b>{{ room.name }}</b></div>
                                    <div class="col-4"><small>Categoría</small><b>{{ (room.category || {}).description || '' }}</b></div>
                                    <div class="col-4"><small>Estado</small><b :class="onGetStatus(room.status)">{{ room.status }}</b></div>
                                    <div class="col-12 mt-2" v-if="room.description"><small class="text-muted">{{ room.description }}</small></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="col-12 col-lg-6">
                        <div class="card rent-head-card">
                            <div class="card-body p-4">
                                    <p class="m-0">
                                    <svg  xmlns="http://www.w3.org/2000/svg"  width="20"  height="20"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-coins"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z" /><path d="M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4" /><path d="M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z" /><path d="M3 6v10c0 .888 .772 1.45 2 2" /><path d="M3 11c0 .888 .772 1.45 2 2" /></svg> <b class="text-xs"> Tarifas disponibles</b> <span class="text-muted">(Seleccione una tarifa para esta habitación)</span>
                                </p>
                                    <div class="row">
                                        <div
                                            class="col-12 col-md-6 form-group"
                                            :class="{ 'has-danger': errors.hotel_rate_id }"
                                        >
                                            <label class="control-label" for="rate">Tarifa</label>
                                            <el-select
                                                v-model="form.hotel_rate_id"
                                                @change="onSelectedRate"
                                            >
                                                <el-option
                                                    v-for="option in room.rates"
                                                    :key="option.hotel_rate_id"
                                                    :value="option.hotel_rate_id"
                                                    :label="option.rate.description"
                                                ></el-option>
                                            </el-select>
                                            <small
                                                class="form-control-feedback"
                                                v-if="errors.hotel_rate_id"
                                                v-text="errors.hotel_rate_id[0]"
                                            ></small>
                                        </div>

                                        <!-- afectación igv -->
                                        <div
                                            class="col-12 col-md-6 form-group"
                                            :class="{ 'has-danger': errors.affectation_igv_type_id }"
                                        >
                                            <label class="control-label" for="rate">Tipo de afectación</label>

                                            <el-select
                                                v-model="form.affectation_igv_type_id"
                                            >
                                                <el-option
                                                    v-for="option in getAllowedAffectationIgvTypes"
                                                    :key="option.id"
                                                    :value="option.id"
                                                    :label="option.description"
                                                ></el-option>
                                            </el-select>

                                            <small
                                                class="form-control-feedback"
                                                v-if="errors.affectation_igv_type_id"
                                                v-text="errors.affectation_igv_type_id[0]"
                                            ></small>
                                        </div>
                                        <!-- afectación igv -->
                                        <h3 class="col-12 text-center m-0 rate-display">
                                            <template v-if="Number(rate_unit_value) > 0">
                                                <span class="text-muted text-xs">Tarifa de alojamiento: </span> <b>S/ {{ Number(rate_unit_value).toFixed(2) }}</b> <span class="text-muted text-xs">por noche</span>
                                            </template>
                                            <template v-else>
                                                <span class="text-muted text-xs">Seleccione una tarifa</span>
                                            </template>
                                        </h3>
                                    </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-12 col-xl-8">
                    <div class="card">
                        <div class="card-body p-4">
                            <div class="rent-sec-head">
                                <h4 class="my-0 rent-sec-title"><svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-user-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h3.5" /><path d="M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39z" /></svg> Datos del cliente y huéspedes</h4>
                                <el-button size="small" plain type="success" class="rent-family-btn" @click.prevent="clickAddPerson">
                                    <i class="el-icon-plus"></i> Registrar Familiares
                                    <span v-show="form.customer_id" class="rent-family-badge">{{ form.quantity_persons }}</span>
                                </el-button>
                            </div>
                                <small class="form-control-feedback d-block" v-if="errors.quantity_persons" v-text="errors.quantity_persons[0]"></small>
                            <div class="row">
                                <div
                                    class="form-group col-12 col-md-6 position-relative"
                                    :class="{ 'has-danger': errors.customer_id }"
                                >
                                    <label class="control-label font-weight-bold text-info">
                                        Cliente
                                    </label>
                                    <el-select
                                        v-model="form.customer_id"
                                        filterable
                                        remote
                                        class="border-left rounded-left border-info"
                                        popper-class="el-select-customers"
                                        placeholder="Haga clic o escriba para buscar"
                                        :remote-method="searchRemoteCustomers"
                                        :loading="loading"
                                        @change="changeCustomer"
                                        @visible-change="onCustomerDropdownOpen"
                                    >
                                        <el-option
                                            v-for="option in customers"
                                            :key="option.id"
                                            :value="option.id"
                                            :label="option.description"
                                        ></el-option>
                                        <template slot="empty">
                                            <p v-if="loading_search" class="el-select-dropdown__empty">
                                                Cargando...
                                            </p>

                                            <p v-else class="el-select-dropdown__empty">
                                                No se encontraron resultados
                                            </p>

                                            <div
                                                v-if="!loading_search"
                                                class="el-select-dropdown__item new-option"
                                                @click.stop="openNewPersonDialog"
                                            >
                                                <span>{{ customerSearchTerm ? `Crear cliente "${customerSearchTerm}"` : 'Crear cliente' }}</span>
                                            </div>
                                        </template>
                                    </el-select>
                                    <template v-if="form.customer_id">
                                        <span class="btn-add-new btn-edit-person btn-add-new-invoice"
                                              @click.prevent="clickEditPerson"
                                              title="Editar cliente">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-user-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M6 21v-2a4 4 0 0 1 4 -4h3.5" /><path d="M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39" /></svg>
                                        </span>
                                    </template>
                                    <span class="btn-add-new btn-add-new-invoice"
                                          @click.prevent="clickNewPerson"
                                          title="Agregar nuevo cliente">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-user-plus"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" /><path d="M16 19h6" /><path d="M19 16v6" /><path d="M6 21v-2a4 4 0 0 1 4 -4h4" /></svg>
                                    </span>
                                    <el-checkbox v-model="search_item_by_barcode" class="d-none"
                                                :disabled="recordItem != null">Buscar por
                                        código de
                                        barras
                                    </el-checkbox>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.customer_id"
                                        v-text="errors.customer_id[0]"
                                    ></small>
                                    
                                </div>
                                <div
                                    class="form-group col-12 col-md-3"
                                    :class="{ 'has-danger': errors['customer.address'] }"
                                >
                                    <label class="control-label">Dirección (Opcional)</label>
                                    <el-input v-model="form.customer.address"></el-input>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors['customer.address']"
                                        v-text="errors['customer.address'][0]"
                                    ></small>
                                </div>
                                <div class="form-group col-12 col-md-3">
                                    <label class="control-label">Celular (WhatsApp)</label>
                                    <el-input v-model="form.customer.telephone" placeholder="999 111 222" maxlength="20"
                                              @input="$set(form.customer, 'telephone', $event)"></el-input>
                                </div>
                                <div
                                    class="form-group col-12"
                                    v-if="form.customer && form.customer.observation"
                                >
                                    <div class="alert alert-danger mb-2 py-2" style="font-size: 0.85em;">
                                        <div class="d-flex align-items-center">
                                            <i class="fa fa-exclamation-triangle mr-2"></i>
                                            <strong>Observaciones:</strong>
                                        </div>
                                        <p class="mb-0 mt-1">{{ form.customer.observation }}</p>
                                    </div>
                                </div>
                            </div>
                            <div class="row d-none">
                                <div
                                    class="form-group col-12 col-md-4"
                                    :class="{ 'has-danger': errors.adults }"
                                >
                                    <label class="control-label" for="adults">Adultos</label>
                                    <el-input v-model="form.adults" type="number" min="1" placeholder="Número de adultos"></el-input>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.adults"
                                        v-text="errors.adults[0]"
                                    ></small>
                                </div>
                                <div
                                    class="form-group col-12 col-md-4"
                                    :class="{ 'has-danger': errors.children }"
                                >
                                    <label class="control-label" for="children">Niños</label>
                                    <el-input v-model="form.children" type="number" min="0" placeholder="Número de niños"></el-input>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.children"
                                        v-text="errors.children[0]"
                                    ></small>
                                </div>
                                <div
                                    class="form-group col-12 col-md-4"
                                    :class="{ 'has-danger': errors.quantity_persons }"
                                >
                                    <label class="control-label" for="quantity_persons">Total de personas</label>
                                    <el-input v-model="form.quantity_persons" type="number" min="1" readonly placeholder="Total de huéspedes"></el-input>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.quantity_persons"
                                        v-text="errors.quantity_persons[0]"
                                    ></small>
                                </div>
                            </div>
                            <div class="row" v-if="customerHistory">
                                <div class="col-12 form-group">
                                    <!-- Cliente frecuente (Junior 29/12) -->
                                    <div class="rent-frequent mt-0" :class="customerHistory.visits > 0 ? 'is-frequent' : 'is-new'">
                                        <template v-if="customerHistory.visits > 0">
                                            <b><i class="el-icon-star-on"></i> {{ customerHistory.visits >= 3 ? 'Cliente frecuente' : 'Ya se hospedó antes' }}</b>
                                            · {{ customerHistory.visits }} {{ customerHistory.visits === 1 ? 'visita' : 'visitas' }}
                                            <span v-if="customerHistory.nights"> · {{ customerHistory.nights }} {{ customerHistory.nights === 1 ? 'noche' : 'noches' }}</span>
                                            · gastó S/ {{ Number(customerHistory.spent).toFixed(2) }}
                                            <span v-if="customerPoints && customerPoints.enabled"> · {{ fmtPoints(customerPoints.balance) }} puntos</span>
                                            <br>
                                            <small>Última vez: {{ customerHistory.last_visit }}<span v-if="customerHistory.last_room"> (hab. {{ customerHistory.last_room }})</span><span v-if="customerHistory.top_room && customerHistory.visits > 1"> · Su habitación habitual: {{ customerHistory.top_room }}</span></small>
                                        </template>
                                        <template v-else>
                                            <i class="el-icon-user"></i> Cliente nuevo: primera vez que se hospeda.
                                        </template>
                                    </div>
                                </div>
                            </div>
                            <!-- Factura a empresa al costado de "Motivo de viaje" (Junior 30/12) -->
                            <div class="row">
                                <div
                                    class="form-group col-6 col-md-3"
                                    :class="{ 'has-danger': errors.travel_reason }"
                                >
                                    <label class="control-label" for="travel_reason">Motivo de viaje</label>
                                    <el-select
                                        v-model="form.travel_reason"
                                        placeholder="Seleccione motivo"
                                        clearable
                                    >
                                        <el-option label="Visita" value="visita"></el-option>
                                        <el-option label="Trabajo" value="trabajo"></el-option>
                                        <el-option label="Estudio" value="estudio"></el-option>
                                        <el-option label="Religión" value="religion"></el-option>
                                        <el-option label="Salud" value="salud"></el-option>
                                        <el-option label="Compras" value="compras"></el-option>
                                        <el-option label="Otros" value="otros"></el-option>
                                    </el-select>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.travel_reason"
                                        v-text="errors.travel_reason[0]"
                                    ></small>
                                </div>
                                <div
                                    class="form-group col-6 col-md-3"
                                    :class="{ 'has-danger': errors.license_plate }"
                                >
                                    <label class="control-label" for="license_plate">Matrícula del vehículo</label>
                                    <el-input v-model="form.license_plate" placeholder="Ej: ABC-123" class="input-plate" @input="v => form.license_plate = (v || '').toUpperCase()"></el-input>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.license_plate"
                                        v-text="errors.license_plate[0]"
                                    ></small>
                                </div>
                                <div
                                    class="form-group col-6 col-md-3"
                                    :class="{ 'has-danger': errors.towels }"
                                >
                                    <label class="control-label" for="towels">Toallas</label>
                                    <el-input-number v-model="form.towels" controls-position="right" :min="0" :step="1" :precision="0" class="w-100"></el-input-number>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.towels"
                                        v-text="errors.towels[0]"
                                    ></small>
                                </div>
                                <div
                                    v-if="isReservationContext"
                                    class="form-group col-6 col-md-3"
                                    :class="{ 'has-danger': errors.reservation_origin }"
                                >
                                    <label class="control-label" for="reservation_origin">Origen de la reserva</label>
                                    <el-select
                                        v-model="form.reservation_origin"
                                        placeholder="¿Por qué medio se reservó?"
                                        clearable
                                        style="width: 100%"
                                    >
                                        <el-option label="WhatsApp" value="whatsapp"></el-option>
                                        <el-option label="Correo" value="correo"></el-option>
                                        <el-option label="Celular" value="celular"></el-option>
                                        <el-option label="Presencial" value="presencial"></el-option>
                                    </el-select>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.reservation_origin"
                                        v-text="errors.reservation_origin[0]"
                                    ></small>
                                </div>
                                <div class="form-group col-6 col-md-3">
                                    <label class="control-label">Comprobante</label>
                                    <el-checkbox v-model="form.company_invoice.enabled" class="rent-company-check">
                                        Factura a empresa (RUC)
                                    </el-checkbox>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-12 mb-1" v-if="form.company_invoice.enabled">
                                    <small class="text-muted">Queda anotada en la estadía y al dar salida la empresa sale como cliente del comprobante.</small>
                                </div>
                                <div v-if="form.company_invoice.enabled" class="col-12 mb-2">
                                    <div class="row rent-company-box">
                                        <div class="col-12 col-md-4 form-group mb-2">
                                            <label class="control-label m-0">RUC</label>
                                            <el-input v-model="form.company_invoice.ruc" maxlength="11" placeholder="20xxxxxxxxx" @keyup.enter.native="searchCompanyRuc">
                                                <el-button slot="append" icon="el-icon-search" :loading="loadingCompanyRuc" @click="searchCompanyRuc"></el-button>
                                            </el-input>
                                        </div>
                                        <div class="col-12 col-md-8 form-group mb-2">
                                            <label class="control-label m-0">Razón social</label>
                                            <el-input v-model="form.company_invoice.name" placeholder="Se llena al buscar el RUC"></el-input>
                                        </div>
                                        <div class="col-6 col-md-3 form-group mb-2">
                                            <label class="control-label m-0">Monto S/</label>
                                            <el-input v-model="form.company_invoice.amount" type="number" min="0" step="0.01"></el-input>
                                        </div>
                                        <div class="col-6 col-md-3 form-group mb-2">
                                            <label class="control-label m-0">Celular</label>
                                            <el-input v-model="form.company_invoice.phone" maxlength="20"></el-input>
                                        </div>
                                        <div class="col-12 col-md-6 form-group mb-2">
                                            <label class="control-label m-0">Observación</label>
                                            <el-input v-model="form.company_invoice.note" placeholder="Ej.: lunes a viernes"></el-input>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>


                    <div class="card my-0" v-if="Number(rate_unit_value) > 0">
                        <div class="card-body p-4">
                    <div class="row">
                        <!-- Rediseño pedido por Junior (30/12): estadía y pago a la izquierda, tarifa y total en el resumen de la derecha -->
                        <div class="col-12 rent-sec-head">
                            <h4 class="my-0 rent-sec-title"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-door-enter">
                                        <g transform="scale(-1 1) translate(-24 0)">
                                            <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                            <path d="M13 12v.01" />
                                            <path d="M3 21h18" />
                                            <path d="M5 21v-16a2 2 0 0 1 2 -2h6m4 10.5v7.5" />
                                            <path d="M21 7h-7m3 -3l-3 3l3 3" />
                                        </g>
                                    </svg> Estadía</h4>
                            <div class="rent-sec-tools">
                                <span class="text-muted small">Tipo de renta</span>
                                <el-select v-model="form.rental_period_type" placeholder="Seleccionar" size="small" style="width: 150px" @change="onRentalPeriodChange" clearable>
                                    <!-- orden pedido por Junior (23/12): Estándar al final -->
                                    <el-option label="Por Día" value="day"></el-option>
                                    <el-option label="Por Hora" value="hour"></el-option>
                                    <el-option label="Por Mes" value="month"></el-option>
                                    <el-option label="Estándar (por día)" value=""></el-option>
                                </el-select>
                                <el-checkbox v-if="momentaryHours > 0 && !isEditMode && !form.is_reservation && !form.is_checkin_from_reservation"
                                             v-model="isMomentary" @change="onMomentaryChange">
                                    Momentáneo ({{ momentaryHours }} {{ momentaryHours === 1 ? 'hora' : 'horas' }})
                                </el-checkbox>
                            </div>
                        </div>
                                <div
                                    class="col-6 col-md-3 form-group"
                                    :class="{ 'has-danger': errors.input_date }"
                                >
                                    <label class="control-label m-0">Fecha de entrada</label>
                                    <el-date-picker
                                        v-model="form.input_date"
                                        type="date"
                                        value-format="yyyy-MM-dd"
                                        placeholder="Seleccione una fecha"
                                    ></el-date-picker>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.input_date"
                                        v-text="errors.input_date[0]"
                                    ></small>
                                </div>
                                <div
                                    class="col-6 col-md-3 form-group"
                                    :class="{ 'has-danger': errors.input_time }"
                                >
                                    <label class="control-label m-0">Hora de entrada</label>
                                    <el-time-picker
                                        v-model="form.input_time"
                                        format="HH:mm"
                                        value-format="HH:mm"
                                        placeholder="Seleccione hora"
                                        :picker-options="{ format: 'HH:mm' }"
                                    >
                                    </el-time-picker>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.input_time"
                                        v-text="errors.input_time[0]"
                                    ></small>
                                </div>
                                    <div
                                    class="col-6 col-md-3 form-group"
                                    :class="{ 'has-danger': errors.output_date }"
                                >
                                    <label class="control-label m-0">Fecha de salida</label>
                                    <el-date-picker
                                        v-model="form.output_date"
                                        type="date"
                                        placeholder="Seleccione una fecha"
                                        value-format="yyyy-MM-dd"
                                    ></el-date-picker>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.output_date"
                                        v-text="errors.output_date[0]"
                                    ></small>
                                </div>
                                <div
                                    class="col-6 col-md-3 form-group"
                                    :class="{ 'has-danger': errors.output_time }"
                                >
                                    <label class="control-label m-0">Hora de salida</label>
                                    <el-time-picker
                                        v-model="form.output_time"
                                        format="HH:mm"
                                        value-format="HH:mm"
                                        placeholder="Seleccione hora"
                                        :picker-options="{ format: 'HH:mm' }"
                                    >
                                    </el-time-picker>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.output_time"
                                        v-text="errors.output_time[0]"
                                    ></small>
                                </div>
                                <div class="col-12 mt-n2 mb-2" v-if="isMomentary">
                                    <small class="text-muted">La salida es a las {{ momentaryHours }} h del ingreso. Se cobra el "Precio" elegido por las {{ momentaryHours }} horas.</small>
                                </div>
                    </div>

                    <!-- Productos al ingresar (Junior 30/12): se cargan a la habitación y suman al total -->
                    <div class="row" v-if="!isEditMode && (!isReservationContext || form.is_checkin_from_reservation)">
                        <div class="col-12 rent-sec-head mt-2">
                            <h4 class="my-0 rent-sec-title"><i class="el-icon-shopping-cart-2"></i> Productos <small class="text-muted font-weight-normal">(opcional)</small></h4>
                            <el-button size="small" type="primary" plain icon="el-icon-plus" @click="openCheckinProducts">Agregar producto</el-button>
                        </div>
                        <div class="col-12 mb-2" v-if="checkinProducts.length">
                            <table class="table table-sm rent-products-table mb-1">
                                <thead><tr><th>Producto</th><th class="text-center" width="90">Cant.</th><th class="text-right" width="110">P. unit.</th><th class="text-right" width="110">Total</th><th width="40"></th></tr></thead>
                                <tbody>
                                    <tr v-for="(p, i) in checkinProducts" :key="i">
                                        <td>{{ (p.item && (p.item.description || p.item.name)) || p.name_product_pdf || 'Producto' }}</td>
                                        <td class="text-center">{{ Number(p.quantity) }}</td>
                                        <td class="text-right">S/ {{ Number(p.unit_price).toFixed(2) }}</td>
                                        <td class="text-right"><b>S/ {{ Number(p.total).toFixed(2) }}</b></td>
                                        <td class="text-center"><el-button type="danger" icon="el-icon-delete" size="mini" circle @click="checkinProducts.splice(i, 1)"></el-button></td>
                                    </tr>
                                </tbody>
                            </table>
                            <small class="text-muted">Se cobran con el mismo estado y método de pago de la habitación (Opciones de pago).</small>
                        </div>
                        <div class="col-12 mb-2" v-else>
                            <small class="text-muted">Gaseosas, agua, snacks… se cargan a la habitación desde el ingreso y suman al total a pagar.</small>
                        </div>
                    </div>


                        </div>
                    </div>
                    <br>
                    <div class="card my-0" v-if="Number(rate_unit_value) > 0">
                        <div class="card-body">
                            <div class="row">
                                <h4 class="col-12 my-0">
                                    <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" /><path d="M16 5l3 3" /></svg> Información adicional</h4>
                                <div class="form-group col-12"
                                            :class="{ 'has-danger': errors.notes }"
                                    >
                                    <label class="control-label mt-0" for="notes">Notas</label>
                                    <el-input v-model="form.notes"></el-input>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.notes"
                                        v-text="errors.notes[0]"
                                    ></small>
                                </div>
                            </div>
                        </div>
                    </div>
                    </div>

                    <!-- Resumen fijo a la derecha -->
                    <div class="col-12 col-xl-4">
                        <div class="card rent-summary">
                            <div class="card-body p-4">
                                <h4 class="my-0 rent-sec-title"><svg  xmlns="http://www.w3.org/2000/svg"  width="20"  height="20"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-coins"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z" /><path d="M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4" /><path d="M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z" /><path d="M3 6v10c0 .888 .772 1.45 2 2" /><path d="M3 11c0 .888 .772 1.45 2 2" /></svg> Tarifa final y resumen</h4>
                                <div class="row" v-if="Number(rate_unit_value) > 0">
                                    <div
                                    class="col-6 form-group"
                                    :class="{ 'has-danger': errors.rate_price }"
                                    v-if="rate"
                                >
                                    <label class="control-label m-0" for="rate">Precio</label>
                                    <el-input-number
                                        v-model="form.rate_price"
                                        controls-position="right"
                                        :min="0"
                                        @change="onManualRatePrice"
                                    ></el-input-number>
                                    <small v-if="seasonNights.length" class="d-block text-success" style="line-height:1.2">
                                        <i class="el-icon-date"></i> Tarifa automática:
                                        <span v-for="(n, i) in seasonNights" :key="i">{{ i ? ' · ' : '' }}{{ n.label }} S/ {{ n.price.toFixed(2) }}<template v-if="n.rule"> ({{ n.rule }})</template></span>
                                    </small>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.rate_price"
                                        v-text="errors.rate_price[0]"
                                    ></small>
                                </div>
                                <div
                                    class="col-6 form-group"
                                    :class="{ 'has-danger': errors.duration }"
                                    v-if="rate"
                                >
                                    <label class="control-label m-0" for="rate">
                                        {{ form.rental_period_type === 'hour' ? 'Cant. horas' : 
                                           form.rental_period_type === 'month' ? 'Cant. meses' : 'Cant. noches' }}
                                    </label>
                                    <el-input-number
                                        v-model="form.duration"
                                        controls-position="right"
                                        @change="onUpdateTotalToPay"
                                        :disabled="isMomentary"
                                        :min="1"
                                        :step="form.rental_period_type === 'hour' ? 1 : 1"
                                    ></el-input-number>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.duration"
                                        v-text="errors.duration[0]"
                                    ></small>
                                </div>
                                <div class="col-12 form-group" v-if="form.rental_period_type">
                                    <label class="control-label m-0">Precio Personalizado</label>
                                    <el-input
                                        v-model="form.rental_price"
                                        placeholder="0.00"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        @change="onUpdateTotalToPay"
                                    >
                                        <template slot="prepend">S/</template>
                                    </el-input>
                                </div>
                                <div class="col-12">
                            <div class="row rent-summary-pay">
                                <h4 class="col-12 my-0 rent-sec-title rent-pay-title">
                                    <svg  xmlns="http://www.w3.org/2000/svg"  width="24"  height="24"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-cash-register"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M21 15h-2.5c-.398 0 -.779 .158 -1.061 .439c-.281 .281 -.439 .663 -.439 1.061c0 .398 .158 .779 .439 1.061c.281 .281 .663 .439 1.061 .439h1c.398 0 .779 .158 1.061 .439c.281 .281 .439 .663 .439 1.061c0 .398 -.158 .779 -.439 1.061c-.281 .281 -.663 .439 -1.061 .439h-2.5" /><path d="M19 21v1m0 -8v1" /><path d="M13 21h-7c-.53 0 -1.039 -.211 -1.414 -.586c-.375 -.375 -.586 -.884 -.586 -1.414v-10c0 -.53 .211 -1.039 .586 -1.414c.375 -.375 .884 -.586 1.414 -.586h2m12 3.12v-1.12c0 -.53 -.211 -1.039 -.586 -1.414c-.375 -.375 -.884 -.586 -1.414 -.586h-2" /><path d="M16 10v-6c0 -.53 -.211 -1.039 -.586 -1.414c-.375 -.375 -.884 -.586 -1.414 -.586h-4c-.53 0 -1.039 .211 -1.414 .586c-.375 .375 -.586 .884 -.586 1.414v6m8 0h-8m8 0h1m-9 0h-1" /><path d="M8 14v.01" /><path d="M8 17v.01" /><path d="M12 13.99v.01" /><path d="M12 17v.01" /></svg> Opciones de pago</h4>

                                <div
                                    class="col-6 form-group mb-2"
                                    :class="{ 'has-danger': errors.payment_status }"
                                >
                                    <label class="control-label mt-0">Estado de pago</label>
                                    <el-select
                                        v-model="form.payment_status"
                                        @change="onChangeStatusPayment"
                                    >
                                        <el-option value="PAID" label="Pagado"></el-option>
                                        <el-option value="ADVANCE" label="Adelanto de pago"></el-option>
                                        <el-option value="DEBT" label="Falta pagar"></el-option>
                                    </el-select>
                                    <small
                                        class="form-control-feedback"
                                        v-if="errors.payment_status"
                                        v-text="errors.payment_status[0]"
                                    ></small>
                                </div>

                                <!-- Monto del adelanto (sólo cuando es ADVANCE) -->
                                <div
                                    v-if="isAdvance"
                                    class="col-6 form-group mb-2"
                                >
                                    <label class="control-label mt-0">{{ form.is_checkin_from_reservation ? 'Monto por pagar' : 'Monto del adelanto' }}</label>
                                    <el-input
                                        v-model="form.rent_payment.payment"
                                        type="number"
                                        step="0.01"
                                        min="0.01"
                                        :max="saldoPendiente"
                                        placeholder="0.00"
                                    >
                                        <template slot="prepend">S/</template>
                                    </el-input>
                                    <small class="text-muted">
                                        Falta pagar: S/ {{ Math.max(0, saldoPendiente - (parseFloat(form.rent_payment.payment) || 0)).toFixed(2) }}
                                    </small>
                                </div>

                                <!-- mostrar campos adicionales para pago, si tiene estado pagado -->
                                <template v-if="isPaid">
                                    <div class="col-6 form-group mb-2">
                                        <div :class="{ 'has-danger': errors.series_id }"
                                            class="form-group">
                                            <label class="control-label mt-0">Serie</label>
                                            <el-select v-model="document.series_id">
                                                <el-option
                                                    v-for="option in series"
                                                    :key="option.id"
                                                    :label="option.number"
                                                    :value="option.id"
                                                ></el-option>
                                            </el-select>
                                            <small
                                                v-if="errors.series_id"
                                                class="form-control-feedback"
                                                v-text="errors.series_id[0]"
                                            ></small>
                                        </div>
                                    </div>

                                    <div class="col-6 form-group mb-2"
                                        :class="{ 'has-danger': errors['rent_payment.payment_method_type_id'] }"
                                    >
                                        <label class="control-label mt-0" for="rate">Método de pago</label>

                                        <el-select
                                            v-model="form.rent_payment.payment_method_type_id"
                                            filterable
                                        >
                                            <el-option
                                                v-for="option in payment_method_types"
                                                :key="option.id"
                                                :value="option.id"
                                                :label="option.description"
                                            >
                                                <span class="pm-badge">
                                                    <img v-if="option.logo_url" :src="option.logo_url" alt="" class="pm-badge__logo">
                                                    <span v-else class="pm-badge__monogram" :style="{ backgroundColor: option.monogram_color || '#64748b' }">{{ option.initials }}</span>
                                                    <span>{{ option.description }}</span>
                                                </span>
                                            </el-option>
                                        </el-select>

                                        <small
                                            class="form-control-feedback"
                                            v-if="errors['rent_payment.payment_method_type_id']"
                                            v-text="errors['rent_payment.payment_method_type_id'][0]"
                                        ></small>
                                    </div>

                                    <div class="col-6 form-group mb-2"
                                        :class="{ 'has-danger': errors['rent_payment.payment_destination_id'] }"
                                    >
                                        <label class="control-label mt-0" for="rate">Destino</label>

                                        <el-select
                                            v-model="form.rent_payment.payment_destination_id"
                                            filterable
                                        >
                                            <el-option
                                                v-for="option in payment_destinations"
                                                :key="option.id"
                                                :value="option.id"
                                                :label="option.description"
                                            ></el-option>
                                        </el-select>

                                        <small
                                            class="form-control-feedback"
                                            v-if="errors['rent_payment.payment_destination_id']"
                                            v-text="errors['rent_payment.payment_destination_id'][0]"
                                        ></small>
                                    </div>

                                    <div class="col-6 form-group mb-2">
                                        <label class="control-label mt-0" for="rate">Referencia</label>
                                        <el-input
                                            v-model="form.rent_payment.reference"
                                        ></el-input>
                                    </div>
                                </template>

                            </div>
                                </div>
                                <div class="col-12 rent-calc" v-if="!(Number(form.rental_price) > 0) && Number(form.rate_price) > 0">
                                    {{ form.duration }} {{ form.rental_period_type === 'hour' ? (form.duration == 1 ? 'hora' : 'horas') : form.rental_period_type === 'month' ? (form.duration == 1 ? 'mes' : 'meses') : (form.duration == 1 ? 'noche' : 'noches') }}
                                    × S/ {{ Number(form.rate_price).toFixed(2) }} = <b>S/ {{ liveTotal.toFixed(2) }}</b>
                                </div>
                                <div class="col-12 form-group">
                                    <div class="rent-total-box">
                                        <small>Total a pagar</small>
                                        <b>S/ {{ (liveTotal + checkinProductsTotal).toFixed(2) }}</b>
                                        <div v-if="checkinProductsTotal > 0" class="rent-total-extra">
                                            Habitación S/ {{ liveTotal.toFixed(2) }} · Productos S/ {{ checkinProductsTotal.toFixed(2) }}
                                        </div>
                                        <div v-if="advancePaidFromReservation > 0" class="rent-total-extra">
                                            Adelanto de la reserva: - S/ {{ advancePaidFromReservation.toFixed(2) }} · <b>Saldo a cobrar: S/ {{ saldoPendiente.toFixed(2) }}</b>
                                        </div>
                                        <div v-if="pointsDiscount > 0" class="rent-total-extra">
                                            Canje de {{ pointsRedeem }} puntos: - S/ {{ pointsDiscount.toFixed(2) }} · <b>A cobrar: S/ {{ saldoPendiente.toFixed(2) }}</b>
                                        </div>
                                    </div>
                                </div>
                                <div class="col-12 form-group mb-2" v-if="showPointsPanel">
                                    <div class="rent-points-card">
                                        <div class="rent-points-top">
                                            <span><i class="el-icon-star-on"></i> <b>{{ fmtPoints(customerPoints.balance) }} puntos</b></span>
                                            <span class="text-muted">valen S/ {{ (customerPoints.balance * customerPoints.point_value).toFixed(2) }}</span>
                                        </div>
                                        <template v-if="customerPoints.redemption && maxRedeemPoints >= Math.max(1, customerPoints.minimum)">
                                            <div class="rent-points-row">
                                                <span>Canjear</span>
                                                <el-input-number v-model="pointsRedeem" size="small" :min="0" :max="maxRedeemPoints" :step="1" :precision="0" controls-position="right" style="width: 110px"></el-input-number>
                                                <span class="ml-auto">Descuento <b>S/ {{ pointsDiscount.toFixed(2) }}</b></span>
                                            </div>
                                            <small class="text-muted d-block" title='Se descuenta del precio de la habitación y sale como "Descuento por puntos" en la boleta o factura.'>
                                                <template v-if="customerPoints.minimum > 1">Mínimo {{ customerPoints.minimum }} puntos. </template>
                                                <template v-if="customerPoints.max_percent > 0 && customerPoints.max_percent < 100">Tope {{ customerPoints.max_percent }}% de la estadía.</template>
                                            </small>
                                        </template>
                                        <small v-else-if="customerPoints.redemption" class="text-muted d-block">Necesita al menos {{ Math.max(1, customerPoints.minimum) }} puntos para canjear.</small>
                                    </div>
                                </div>
                                <div>
                                    <div :class="{'has-danger': errors.lot_code}"
                                            class="form-group">
                                        <small v-if="errors.lot_code"
                                                class="form-control-feedback"
                                                v-text="errors.lot_code[0]"></small>
                                    </div>
                                </div>
                                </div>
                                <p v-else class="text-muted my-3">Seleccione una tarifa para ver el total.</p>
                                <div class="rent-summary-actions">
                                    <el-button v-if="showEmitButton && Number(rate_unit_value) > 0 && !isEditMode && !form.is_reservation"
                                    type="success"
                                    :loading="loading"
                                    :disabled="loading"
                                    @click="onSubmitAndEmit"
                                    class="btn btn-success w-100 m-0"
                                    title="Registra el ingreso y abre la pantalla para emitir la boleta o factura (el huésped sigue alojado)"
                                >
                                    Guardar y emitir comprobante
                                </el-button>
                                    <el-button v-if="Number(rate_unit_value) > 0"
                                    type="primary"
                                    :loading="loading"
                                    :disabled="loading"
                                    @click="onSubmit"
                                    class="btn btn-primary w-100 m-0"
                                >
                                    <span v-if="isEditMode">Guardar cambios</span>
                                    <span v-else>Guardar y registrar Check-in</span>
                                </el-button>
                                    <el-button class="btn btn-default w-100 m-0" @click="onToBackPage">Cancelar</el-button>
                                </div>
                            </div>
                        </div>
                    </div>
                    </div>
                </template>
                <template v-else-if="submitted">
                    <div class="card text-center">
                        <div>
                            <svg  xmlns="http://www.w3.org/2000/svg"  width="96"  height="96"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="1.5"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-rosette-discount-check text-success"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M5 7.2a2.2 2.2 0 0 1 2.2 -2.2h1a2.2 2.2 0 0 0 1.55 -.64l.7 -.7a2.2 2.2 0 0 1 3.12 0l.7 .7c.412 .41 .97 .64 1.55 .64h1a2.2 2.2 0 0 1 2.2 2.2v1c0 .58 .23 1.138 .64 1.55l.7 .7a2.2 2.2 0 0 1 0 3.12l-.7 .7a2.2 2.2 0 0 0 -.64 1.55v1a2.2 2.2 0 0 1 -2.2 2.2h-1a2.2 2.2 0 0 0 -1.55 .64l-.7 .7a2.2 2.2 0 0 1 -3.12 0l-.7 -.7a2.2 2.2 0 0 0 -1.55 -.64h-1a2.2 2.2 0 0 1 -2.2 -2.2v-1a2.2 2.2 0 0 0 -.64 -1.55l-.7 -.7a2.2 2.2 0 0 1 0 -3.12l.7 -.7a2.2 2.2 0 0 0 .64 -1.55v-1" /><path d="M9 12l2 2l4 -4" /></svg>
                            <h2>Registro exitoso en {{ room.name }}</h2>
                            <p v-if="submittedMessage" class="text-muted">{{ submittedMessage }}</p>
                            <el-button
                                @click="onToBackPage"
                                type="primary"
                                class="btn btn-primary mt-4"
                            >
                                <span class="ms-2">Volver a recepción</span>
                            </el-button>
                        </div>
                    </div>
                </template>
                <template v-else>
                    <div class="card text-center">
                        <div class="p-4">
                            <svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="text-warning">
                                <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                                <path d="M12 9v4"/>
                                <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z"/>
                                <path d="M12 16h.01"/>
                            </svg>
                            <h2 class="mt-3">Habitación no disponible</h2>
                            <p class="text-muted mb-1"><strong>{{ room.name }}</strong> — Estado actual: <em>{{ room.status }}</em></p>
                            <p class="text-muted">{{ roomUnavailableMessage }}</p>
                            <el-button
                                @click="onToBackPage"
                                type="primary"
                                class="btn btn-primary mt-3"
                            >
                                <span class="ms-2">Volver</span>
                            </el-button>
                        </div>
                    </div>
                </template>
            </div>
        </div>
        <tenant-documents-items-list
            v-if="productsDialogReady"
            :configuration="configuration"
            :editNameProduct="configuration.edit_name_product"
            :exchange-rate-sale="0"
            :isEditItemNote="false"
            :recordItem="null"
            :showDialog.sync="showDialogAddProduct"
            typeUser="admin"
            :percentageIgv="percentage_igv"
            currency-type-id-active="PEN"
            operation-type-id="0101"
            @add="onAddCheckinProduct"
        ></tenant-documents-items-list>
        <person-form
            :showDialog.sync="showDialogNewPerson"
            type="customers"
            :external="true"
            :input_person="input_person"
            :document_type_id="form.document_type_id"
            :recordId="editPerson ? form.customer_id : null"
        ></person-form>

        <quantity-persons
            :persons="form.data_persons"
            :showDialog.sync="showDialogPersons"
            :quantity="form.quantity_persons"
            @addRowPerson="addRowPerson"
            @updatePersonCounts="updatePersonCounts">
        </quantity-persons>

        <sale-note-options :configuration="config"
                           :recordId="form.sale_note_id"
                           :showClose="true"
                           :showDialog.sync="showDialogSaleNoteOptions">
        </sale-note-options>

    </div>
</template>

<script>
import {destinationForMethod, findMethod} from '@helpers/paymentDestination'

import PersonForm from "@views/persons/form.vue";
import moment from "moment";
import "moment/locale/es";
import lang from "element-ui/lib/locale/lang/es";
import locale from "element-ui/lib/locale";
import {calculateRowItem} from "@helpers/functions";
import {functions} from "@mixins/functions";
import {mapState} from "vuex/dist/vuex.mjs";
import QuantityPersons from './partials/QuantityPersons.vue';
import SaleNoteOptions from "@views/sale_notes/partials/options.vue";
import { conformsTo } from "lodash";

// Forzar el idioma español en los componentes de Element UI (calendarios, etc.)
locale.use(lang);
moment.locale("es");

export default {
    components: {
        PersonForm,
        QuantityPersons,
        SaleNoteOptions,
    },
    mixins: [
        functions
    ],
    props: {
        room: {
            type: Object,
            required: true,
            default: {},
        },
        affectationIgvTypes: {
            type: Array,
            required: true,
        },
        allSeries: {
            type: Array,
            required: true,
        },
        reservation: {
            type: Object,
            default: null,
        },
        // Horas del ingreso "momentáneo" (Configuración → Hotel); 0 = sin la opción
        momentaryHours: {
            type: Number,
            default: 0,
        },
        showEmitButton: {
            type: Boolean,
            default: true,
        },
    },
    data() {
        return {
            emitAfterSave: false,
            customers: [],
            customer: {},
            customerId: null,
            customer_barcode: null,
            form: {
                customer: {},
                towels: 1,
                adults: 1,
                children: 0,
                quantity_persons: 1,
                // Debe declararse aquí para que sea reactivo: si se agrega
                // después con this.form.data_persons = [] Vue 2 no observa el
                // array y el push del modal de huéspedes no re-renderiza.
                data_persons: [],
                license_plate: null,
                travel_reason: null,
                reservation_origin: null,
                // Factura a empresa (Junior, 29/12): reemplaza el cuaderno de RUC/monto/celular
                company_invoice: {enabled: false, ruc: '', name: '', address: '', amount: null, phone: '', note: ''},
                notes: null,
                hotel_rate_id: null,
                rate_price: 10,
                duration: 1,
                total_to_pay: 0,
                payment_status: 'DEBT',
                input_date: moment().format('YYYY-MM-DD'),
                input_time: moment().format('HH:mm'),
                output_date: moment().add(1, 'days').format('YYYY-MM-DD'),
                output_time: '12:00',
                affectation_igv_type_id: '10',
                rental_period_type: 'day',
                date_of_issue: moment().format('YYYY-MM-DD'),
                rental_price: null,
                is_reservation: false, // Agregar campo para reservas
                sale_note_id: null,
                rent_payment: {
                    payment_method_type_id: null,
                    payment_destination_id: null,
                    reference: null,
                    payment: 0,
                },
            },
            rate: null,
            rate_unit_value: 0,
            // Guards de reentrancia: evitan que recalcular la salida dispare el
            // recálculo de la cantidad (y viceversa), lo que rompía el stepper.
            _skipDurationSync: false,
            _skipOutputSync: false,
            advancePaidFromReservation: 0, // Adelanto ya abonado en la reserva (check-in)
            // Puntos del cliente para canjear al registrar el ingreso (Junior, 22/12)
            customerPoints: {enabled: false},
            customerHistory: null,
            isMomentary: false,
            loadingCompanyRuc: false,
            pointsRedeem: 0,
            loading: false,
            submitted: false,
            submittedMessage: '',
            showDialogNewPerson: false,
            showDialogAddProduct: false,
            productsDialogReady: false,
            checkinProducts: [],
            editPerson: false,
            showDialogPersons: false,
            search_item_by_barcode: false,
            input_person: {},
            configuration: {},
            errors: {
                customer: {},
            },
            recordItem: null,
            payment_method_types: [],
            payment_destinations: [],
            // Ingreso de madrugada (Configuración → Hotel): {enabled, from, to, checkout}
            dawn_checkin: null,
            // Hora de salida normal y tarifas automáticas (Configuración → Hotel)
            checkout_time: '12:00',
            rate_rules: [],
            seasonNights: [],
            priceTouched: false,
            resource_documents: "sale-notes",
            document: {
                payments: [],
                items: [],
            },
            series: [],
            form_cash_document: {},
            showDialogSaleNoteOptions: false,
            customerSearchTerm: '',
        };
    },
    async mounted() {
        console.log('=== MOUNTED - INICIO ===');
        console.log('output_time inicial:', this.form.output_time);
        console.log('rental_period_type inicial:', this.form.rental_period_type);
        
        await this.onFetchTables();
        console.log('output_time después de onFetchTables:', this.form.output_time);
        
        this.onUpdateOutputDate();
        console.log('output_time después de onUpdateOutputDate:', this.form.output_time);
        
        await this.initDocument();
        console.log('output_time después de initDocument:', this.form.output_time);
        
        // Cargar datos de reserva para edición desde calendario PRIMERO
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('edit_mode') === 'true' && urlParams.get('reservation_id')) {
            console.log('Detectado modo edición desde calendario...');
            await this.loadReservationForEdit(urlParams.get('reservation_id'));
        }

        // Nueva reserva desde el calendario: la celda clickeada trae la fecha de
        // entrada. Se marca en el formulario y el watcher recalcula la salida.
        const inputDateParam = urlParams.get('input_date');
        if (inputDateParam && moment(inputDateParam, 'YYYY-MM-DD', true).isValid()) {
            this.form.input_date = inputDateParam;
            if (urlParams.get('is_reservation') === 'true') {
                this.form.is_reservation = true;
            }
            // Hora de entrada desde la vista por horas del calendario.
            const inputTimeParam = urlParams.get('input_time');
            if (inputTimeParam && /^\d{1,2}:\d{2}$/.test(inputTimeParam)) {
                this.form.input_time = inputTimeParam;
            }
            // Rango seleccionado arrastrando en el calendario: la fecha de salida
            // viene en la URL. Se ajusta la duración (noches) y el watcher de
            // input_date recalcula la salida a partir de esa duración.
            const outputDateParam = urlParams.get('output_date');
            if (outputDateParam && moment(outputDateParam, 'YYYY-MM-DD', true).isValid()) {
                const nights = moment(outputDateParam, 'YYYY-MM-DD')
                    .diff(moment(inputDateParam, 'YYYY-MM-DD'), 'days');
                if (nights >= 1) {
                    this.form.duration = nights;
                    this.form.output_date = outputDateParam;
                }
            }
        }
        
        // Cargar datos de la reserva si existe (después de cargar clientes)
        if (this.reservation) {
            console.log('Cargando datos de reserva...');
            await this.loadReservationData();
            console.log('output_time después de loadReservationData:', this.form.output_time);
        }
        
        console.log('=== MOUNTED - FIN ===');
        console.log('output_time final:', this.form.output_time);
    },
    async created() {
        this.$eventHub.$on("reloadDataPersons", (customerId) => {
            this.reloadDataCustomers(customerId);
            this.customerSearchTerm = ''
        });
        this.updateDuration(); // Calcular duración inicial
    },
    computed: {
        isPaid()
        {
            // PAID, ACCOUNT y ADVANCE muestran los campos de pago (serie, método, destino, etc.)
            return (this.form.payment_status === 'PAID'
                || this.form.payment_status === 'ACCOUNT'
                || this.form.payment_status === 'ADVANCE')
        },
        isAdvance()
        {
            return this.form.payment_status === 'ADVANCE';
        },
        // Total a pagar calculado EN VIVO a partir de la tarifa y la cantidad
        // (noches/horas/meses) o del precio personalizado. Es la única fuente de
        // verdad del monto: al ser un computed, "Total a pagar", el saldo y el
        // "Falta pagar" se actualizan solos al cambiar las noches, sin depender
        // de que algún handler recuerde recalcular form.total_to_pay (que era lo
        // que dejaba el monto pegado en, p. ej., 2 noches = 80 en el adelanto).
        checkinProductsTotal() {
            return _.round(this.checkinProducts.reduce((a, p) => a + (parseFloat(p.total) || 0), 0), 2);
        },
        liveTotal()
        {
            const rentalPrice = parseFloat(this.form.rental_price);
            if (this.form.rental_price !== null && this.form.rental_price !== '' && !isNaN(rentalPrice)) {
                return rentalPrice;
            }
            const rate = parseFloat(this.form.rate_price) || 0;
            // Por horas (y momentáneo) el precio elegido es por todo el bloque de horas, no por
            // hora: 3 horas a 40 = 40 (Junior, 22/12).
            if (this.form.rental_period_type === 'hour') return rate;
            const duration = parseFloat(this.form.duration) || 0;
            return rate * duration;
        },
        // Saldo pendiente considerando el adelanto ya abonado en la reserva.
        saldoPendiente()
        {
            const total = this.liveTotal;
            const advance = parseFloat(this.advancePaidFromReservation) || 0;
            return Math.max(0, _.round(total - advance - this.pointsDiscount, 2));
        },
        // Panel de puntos: solo en un ingreso nuevo (no reservas ni edición) con cliente identificado.
        showPointsPanel()
        {
            const p = this.customerPoints || {};
            return !!(p.enabled && p.identified && p.balance > 0 && this.form.customer_id
                && !this.isEditMode && !this.form.is_reservation && !this.form.is_checkin_from_reservation
                && Number(this.rate_unit_value) > 0);
        },
        // Máximo canjeable: saldo del cliente, tope % de la estadía y nunca el 100% del precio.
        maxRedeemPoints()
        {
            const p = this.customerPoints || {};
            const value = Number(p.point_value) || 0;
            if (!p.enabled || !p.redemption || value <= 0) return 0;
            let maxAmount = Math.max(0, this.liveTotal - 0.01);
            const pct = Number(p.max_percent) || 0;
            if (pct > 0 && pct < 100) maxAmount = Math.min(maxAmount, this.liveTotal * pct / 100);
            return Math.max(0, Math.min(Math.floor(Number(p.balance) || 0), Math.floor(_.round(maxAmount / value, 6))));
        },
        pointsDiscount()
        {
            if (!this.showPointsPanel) return 0;
            const points = Math.min(parseInt(this.pointsRedeem, 10) || 0, this.maxRedeemPoints);
            const min = Math.max(1, Number(this.customerPoints.minimum) || 0);
            if (points < min) return 0;
            return _.round(points * Number(this.customerPoints.point_value), 2);
        },
        ...mapState([
            'config',
        ]),
        getAllowedAffectationIgvTypes: function () {
            return this.affectationIgvTypes.filter((item) => {
                return ['10', '20'].includes(item.id)
            })
        },
        isReservationContext: function () {
            try {
                if (this.form.is_reservation) return true;
                if (this.form.is_checkin_from_reservation) return true;
                const href = window.location.href || '';
                const search = window.location.search || '';
                const ref = document.referrer || '';
                return href.includes('is_reservation=true')
                    || search.includes('is_reservation=true')
                    || search.includes('source=calendar')
                    // Editar / agregar familiares desde recepción (antes llegaba como
                    // source=calendar_edit y entraba por la línea de arriba).
                    || search.includes('source=reception_edit')
                    // Check-in de una reserva: se detecta por la URL para que el
                    // formulario esté disponible desde el primer render. Con solo
                    // form.is_checkin_from_reservation (que se marca al terminar
                    // de cargar la reserva) la pantalla "Habitación no disponible"
                    // aparecía mientras tanto si el cuarto no estaba DISPONIBLE.
                    || search.includes('checkin=true')
                    || ref.includes('reservations/calendar');
            } catch (e) {
                return false;
            }
        },
        isEditMode: function () {
            try {
                const href = window.location.href || '';
                const search = window.location.search || '';
                return search.includes('edit_mode=true') || this.form.is_edit_from_reservation;
            } catch (e) {
                return false;
            }
        },
        canMakePayment: function () {
            // Si ya se guardó, ya no se permite seguir editando.
            if (this.submitted) return false;
            // Una sale_note pre-existente bloquea el flujo.
            if (this.form.sale_note_id != null) return false;
            // Mantenimiento bloquea siempre — la habitación no está utilizable.
            if (this.room.status === 'MANTENIMIENTO') return false;
            // Para reservas futuras, el estado actual (OCUPADO/LIMPIEZA) no aplica:
            // el backend valida solapamiento contra el rango de fechas elegido.
            if (this.isReservationContext) return true;
            // Check-in inmediato: solo permitido en habitaciones disponibles.
            return this.room.status === 'DISPONIBLE';
        },
        roomUnavailableMessage: function () {
            if (this.form.sale_note_id != null) {
                return 'Esta habitación ya tiene un registro asociado a una nota de venta.';
            }
            if (this.room.status === 'MANTENIMIENTO') {
                return 'La habitación está en mantenimiento y no puede recibir reservas.';
            }
            if (this.room.status === 'LIMPIEZA') {
                return 'La habitación está en limpieza. Asigne un limpiador o espere a que se libere.';
            }
            if (this.room.status === 'OCUPADO') {
                return 'La habitación está ocupada por otra reserva. No es posible registrar un check-in en este momento.';
            }
            return 'La habitación no está disponible en este momento.';
        },
    },
    watch: {
        'form.rent_payment.payment_method_type_id'(id) {
            // Efectivo → caja; Yape/Plin/transferencia → su cuenta (reglas de pro9)
            const m = findMethod(this.payment_method_types, id)
            this.form.rent_payment.payment_destination_id = destinationForMethod(m, this.payment_destinations, this.form.rent_payment.payment_destination_id)
        },
        showDialogNewPerson(newVal) {
            if (!newVal) {
                this.editPerson = false;
            }
        },
        'form.adults': {
            handler: function(newVal) {
                this.updateTotalPersons();
            },
            immediate: true
        },
        'form.children': {
            handler: function(newVal) {
                this.updateTotalPersons();
            },
            immediate: true
        },
        'form.input_date': {
            handler: function(newVal, oldVal) {
                // Al cambiar la fecha de entrada se mantiene la cantidad de
                // noches/horas elegida y se recalcula la fecha/hora de salida.
                if (newVal !== oldVal) {
                    this.onUpdateOutputDate();
                    // La tarifa automática depende de la fecha de cada noche
                    if ((this.rate_rules || []).length) this.recomputeTotal();
                }
            }
        },
        'form.output_date': {
            handler: function(newVal, oldVal) {
                // Si el usuario edita la salida directamente, se ajusta la
                // cantidad de noches/horas en función de las fechas. Si la
                // salida la escribió onUpdateOutputDate, no se recalcula.
                if (newVal !== oldVal && !this._skipDurationSync) {
                    this.updateDuration();
                }
            }
        },
        'form.input_time': {
            handler: function(newVal, oldVal) {
                // Igual que la fecha: cambiar la hora de entrada recalcula la
                // hora/fecha de salida manteniendo la duración.
                if (newVal !== oldVal) {
                    this.onUpdateOutputDate();
                }
            }
        },
        'form.output_time': {
            handler: function(newVal, oldVal) {
                if (newVal !== oldVal && !this._skipDurationSync) {
                    this.updateDuration();
                }
            }
        },
        'form.duration': {
            handler: function(newVal, oldVal) {
                if (newVal === oldVal) return;
                // Cambiar la cantidad (noches/horas/meses) recalcula la salida
                // en cualquier tipo de renta, manteniendo la entrada. Si la
                // cantidad la escribió updateDuration, no se recalcula la salida.
                if (this.form.input_date && !this._skipOutputSync) {
                    this.onUpdateOutputDate();
                }
                // El @change del el-input-number solo se dispara con la
                // interacción del usuario, NO cuando la cantidad se fija por
                // código (p. ej. el rango de noches que llega desde el
                // calendario por URL). Sin esto el monto se quedaba calculado
                // como 1 noche aunque la cantidad de noches fuera correcta.
                //
                // Se recalcula SIEMPRE: recomputeTotal() ya parte de rate_price
                // (que siempre tiene valor) o de rental_price, así que no hace
                // falta condicionarlo a hotel_rate_id. Antes, al fijar un precio
                // manual o cambiar las noches por fechas sin un hotel_rate, el
                // total_to_pay se quedaba con la cantidad anterior (p. ej. 2
                // noches → 80) y el "Falta pagar" salía mal.
                this.recomputeTotal();
            }
        },
        // El total mostrado y el saldo se derivan de liveTotal (computed). Este
        // watcher mantiene en sync form.total_to_pay, que es lo que se envía al
        // backend al guardar, y refresca el monto a cobrar por defecto. Así nunca
        // se desincronizan el total visible y el total enviado.
        liveTotal: {
            handler: function(newVal) {
                this.form.total_to_pay = newVal;
                this.setTotalPayment();
            },
            immediate: true,
        },
        'form.customer_id': function (id) {
            this.pointsRedeem = 0;
            this.loadCustomerPoints(id);
            this.loadCustomerHistory(id);
        },
        pointsDiscount: function () {
            this.setTotalPayment();
        },
    },
    methods: {
        async loadCustomerHistory(id) {
            this.customerHistory = null;
            if (!id) return;
            try {
                const urlRent = new URLSearchParams(window.location.search).get('reservation_id');
                const exclude = this.form.reservation_id || (this.reservation && this.reservation.id) || urlRent || '';
                const {data} = await this.$http.get(`/hotels/reception/customer-history/${id}`, {params: {exclude}});
                if (this.form.customer_id === id && data && data.success) {
                    this.customerHistory = data;
                }
            } catch (e) {
                this.customerHistory = null;
            }
        },
        async loadCustomerPoints(id) {
            this.customerPoints = {enabled: false};
            if (!id) return;
            try {
                const {data} = await this.$http.get(`/hotels/reception/points/customer/${id}`);
                // si mientras tanto cambiaron de cliente, no pisar
                if (this.form.customer_id === id && data && data.success) {
                    this.customerPoints = data.points || {enabled: false};
                }
            } catch (e) {
                this.customerPoints = {enabled: false};
            }
        },
        fmtPoints(value) {
            const n = Number(value) || 0;
            return Number.isInteger(n) ? n : n.toFixed(2);
        },
        /**
         * El desplegable de clientes muestra `description`. El cliente guardado en
         * la reserva sólo trae name/number, así que sin esto se veía el id ("456")
         * en vez del nombre al hacer el check-in.
         */
        asCustomerOption(customer) {
            if (!customer || customer.description) return customer;
            const label = [customer.number, customer.name].filter(Boolean).join(' - ');
            return { ...customer, description: label || String(customer.id) };
        },
        openNewPersonDialog() {
            this.clickNewPerson();
        },
        clickNewPerson() {
            this.editPerson = false;
            // En recepción casi todos los huéspedes se registran con DNI: el
            // formulario de cliente arranca en DNI (antes salía RUC).
            this.input_person = {
                ...(this.input_person || {}),
                identity_document_type_id: (this.input_person && this.input_person.number && this.input_person.number.length === 11) ? '6' : '1',
            };
            this.showDialogNewPerson = true;
        },
        clickEditPerson() {
            if (!this.form.customer_id) return;
            this.editPerson = true;
            this.showDialogNewPerson = true;
        },
        updateTotalPersons() {
            const adults = parseInt(this.form.adults) || 0;
            const children = parseInt(this.form.children) || 0;
            this.form.quantity_persons = adults + children;
        },
        updateDuration() {
            if (!this.form.input_date || !this.form.output_date) return;

            // La duración (cantidad) se deriva de las fechas elegidas. Se respeta
            // la fecha de salida tal como la seleccionó el usuario (incluso si es
            // la misma que la de entrada) y se garantiza un mínimo de 1 unidad
            // según el tipo de renta: 1 día, 1 hora o 1 mes.
            let newDuration;

            if (this.form.rental_period_type === 'hour') {
                const checkIn = moment(`${this.form.input_date} ${this.form.input_time || '12:00'}`, 'YYYY-MM-DD HH:mm');
                const checkOut = moment(`${this.form.output_date} ${this.form.output_time || '12:00'}`, 'YYYY-MM-DD HH:mm');
                // Si alguna hora aún no es válida, no se recalcula la duración.
                if (!checkIn.isValid() || !checkOut.isValid()) return;
                const minutes = checkOut.diff(checkIn, 'minutes');
                // Cualquier diferencia menor a 1 hora cuenta como 1 hora.
                newDuration = Math.max(1, Math.ceil(minutes / 60));

            } else if (this.form.rental_period_type === 'month') {
                const checkIn = moment(this.form.input_date, 'YYYY-MM-DD');
                const checkOut = moment(this.form.output_date, 'YYYY-MM-DD');
                let months = checkOut.diff(checkIn, 'months');
                // Si sobra una fracción de mes, se redondea hacia arriba.
                if (checkOut.isAfter(checkIn.clone().add(months, 'months'))) {
                    months += 1;
                }
                newDuration = Math.max(1, months);

            } else {
                // Renta por día/noches: se cuenta por diferencia de calendario.
                // Misma fecha de entrada y salida => mínimo 1 día.
                const checkIn = moment(this.form.input_date, 'YYYY-MM-DD').startOf('day');
                const checkOut = moment(this.form.output_date, 'YYYY-MM-DD').startOf('day');
                let days = checkOut.diff(checkIn, 'days');
                // Ingreso de madrugada: salir el mismo día ya es 1 noche.
                if (this.isDawnCheckin()) days += 1;
                newDuration = Math.max(1, days);
            }

            // Actualizar solo si cambió, para no disparar bucles con los watchers.
            // Se marca el guard para que el watcher de la cantidad no vuelva a
            // recalcular la salida (lo que descoordinaba el stepper).
            if (this.form.duration !== newDuration) {
                this._skipOutputSync = true;
                this.form.duration = newDuration;
                this.$nextTick(() => { this._skipOutputSync = false; });
            }
        },
        async loadReservationData() {
            if (!this.reservation) return;
            
            console.log('Cargando datos de reserva:', this.reservation);
            
            // Cargar cliente
            console.log('=== DEBUG RESERVATION CUSTOMER ===');
            console.log('this.reservation:', this.reservation);
            console.log('this.reservation.customer:', this.reservation.customer);
            console.log('typeof this.reservation.customer:', typeof this.reservation.customer);
            
            if (this.reservation.customer) {
                // Si solo tenemos el ID, buscar en la lista de clientes ya cargados
                if (typeof this.reservation.customer === 'number' || (typeof this.reservation.customer === 'object' && !this.reservation.customer.name)) {
                    const customerId = typeof this.reservation.customer === 'number' ? 
                                     this.reservation.customer : 
                                     this.reservation.customer.id;
                    
                    console.log('=== DETECTADO SOLO ID - Buscando cliente en lista cargada ID:', customerId);
                    console.log('Clientes disponibles:', this.customers);
                    
                    // Buscar cliente en la lista ya cargada por onFetchTables
                    const existingCustomer = this.customers.find(c => c.id == customerId);
                    if (existingCustomer) {
                        console.log('Cliente encontrado en lista cargada:', existingCustomer);
                        this.form.customer = existingCustomer;
                        this.form.customer_id = existingCustomer.id;
                    } else {
                        console.log('Cliente no encontrado en lista, cargando desde API...');
                        try {
                            // Cargar datos completos del cliente si no está en la lista
                            const response = await this.$http.get(`/persons/search/${customerId}`);
                            console.log('Respuesta de API cliente:', response.data);
                            console.log('response.data.customers:', response.data.customers);
                            
                            if (response.data.customers && response.data.customers.length > 0) {
                                const customer = response.data.customers[0];
                                console.log('Cliente encontrado:', customer);
                                this.form.customer = customer;
                                this.form.customer_id = customer.id;
                                // Agregar a la lista de clientes
                                this.customers.push(this.asCustomerOption(customer));
                                console.log('=== FORM ACTUALIZADO ===');
                                console.log('this.form.customer:', this.form.customer);
                            } else {
                                console.log('No se encontró cliente con ID:', customerId);
                            }
                        } catch (error) {
                            console.error('Error al cargar cliente:', error);
                        }
                    }
                } else {
                    // Si ya tenemos los datos completos, usarlos directamente
                    console.log('=== USANDO DATOS EXISTENTES ===');
                    console.log('this.reservation.customer:', this.reservation.customer);
                    this.form.customer = this.reservation.customer;
                    this.form.customer_id = this.reservation.customer.id;
                    // Asegurar que el cliente esté en la lista
                    if (!this.customers.find(c => c.id === this.reservation.customer.id)) {
                        this.customers.push(this.asCustomerOption(this.reservation.customer));
                    }
                    console.log('=== FORM ACTUALIZADO CON DATOS EXISTENTES ===');
                    console.log('this.form.customer:', this.form.customer);
                }
            } else {
                console.log('=== NO HAY CUSTOMER EN RESERVATION ===');
            }
            
            // Cargar fechas
            this.form.input_date = this.reservation.input_date;
            this.form.input_time = this.reservation.input_time || '12:00';
            this.form.output_date = this.reservation.output_date;
            this.form.output_time = this.reservation.output_time || '12:00';

            // Derivar la duración a partir de las fechas cargadas ANTES de
            // seleccionar la tarifa, de lo contrario onSelectedRate recalcularía
            // la salida con la duración por defecto y perdería el rango real.
            this.updateDuration();

            // Adelanto ya abonado en la reserva (se descuenta del saldo a cobrar).
            // Debe quedar fijado ANTES de onSelectedRate() para que el monto a
            // cobrar por defecto parta del saldo, no del total.
            this.advancePaidFromReservation = parseFloat(this.reservation.advance_paid) || 0;

            // Cargar tarifa
            if (this.reservation.hotel_rate_id) {
                this.form.hotel_rate_id = this.reservation.hotel_rate_id;
                this.onSelectedRate();
            }

            // Cargar personas
            if (this.reservation.data_persons) {
                this.form.data_persons = this.normalizePersons(this.reservation.data_persons);
            }

            // Cargar otros datos guardados en la reserva (placa, motivo, etc.)
            this.form.adults = this.reservation.adults || this.form.adults;
            this.form.children = this.reservation.children || this.form.children;
            this.form.towels = this.reservation.towels || this.form.towels;
            this.form.license_plate = this.reservation.license_plate || '';
            this.form.travel_reason = this.reservation.travel_reason || '';
            this.form.notes = this.reservation.notes || '';

            // Establecer que es un check-in de reserva
            this.form.is_checkin_from_reservation = true;
            this.form.reservation_id = this.reservation.id;

            // Actualizar duración
            this.updateDuration();

            // Si el adelanto de la reserva ya cubre el total, el check-in no tiene
            // saldo por cobrar: marcar el estado de pago como PAGADO en lugar de
            // "Falta pagar" (DEBT), que es el valor por defecto del formulario.
            // Debe ir después de onSelectedRate()/updateDuration() para que
            // total_to_pay (y por tanto saldoPendiente) ya esté calculado.
            if (this.advancePaidFromReservation > 0 && this.saldoPendiente <= 0) {
                this.form.payment_status = 'PAID';
            }

            // La hora que se guarda debe ser la del check-in real, no la que
            // se anotó al reservar. Va al final, cuando la duración ya se
            // derivó del rango reservado.
            this.applyRealCheckinTime();

            console.log('Datos de reserva cargados en el formulario');
        },
        /**
         * Al hacer el check-in de una reserva, la entrada pasa a ser la del
         * momento real. La reserva guardaba una hora prevista (14:00, 12:00…)
         * y era esa la que terminaba grabada como hora de entrada real.
         *
         * Si el huésped llega un día posterior al reservado (lo normal: reserva
         * para la noche del 14 y llega el 15 a las 00:20), también se pone la
         * fecha real; antes quedaba "14/10 00:20" y recepción lo corregía a mano
         * en cada ingreso de madrugada.
         *
         * Lo pactado no cambia: la salida y las noches cobradas son las de la
         * reserva (esa noche se ocupó aunque se llegue pasada la medianoche).
         * Recepción puede corregir los campos a mano si hiciera falta.
         */
        applyRealCheckinTime() {
            // La salida y la cantidad son las que se pactaron en la reserva. Los
            // watchers de input_date/input_time recalculan la salida (y en renta
            // por día la fuerzan a las 12:00), así que se guardan para
            // restaurarlas donde no deben moverse.
            const reservedOutputDate = this.form.output_date;
            const reservedOutputTime = this.form.output_time;
            const reservedDuration   = this.form.duration;
            const isHourly           = this.form.rental_period_type === 'hour';

            const now = moment();
            if (this.form.input_date && now.isAfter(moment(this.form.input_date, 'YYYY-MM-DD'), 'day')) {
                this.form.input_date = now.format('YYYY-MM-DD');
            }
            this.form.input_time = now.format('HH:mm');

            // Por horas, la entrada define lo que se cobra: la salida SÍ se
            // corre para respetar las horas contratadas (lo hace el watcher).
            if (isHourly) return;

            // setTimeout y no $nextTick: onUpdateOutputDate apaga su propio guard
            // en un $nextTick, y si se restaurara antes, ese apagado llegaría en
            // medio y updateDuration recalcularía las noches a partir de la fecha
            // nueva (una reserva de 3 noches pasaba a cobrar 2). Con setTimeout
            // se restaura cuando ya terminó toda la cadena de watchers.
            setTimeout(() => {
                if (this.form.output_date === reservedOutputDate &&
                    this.form.output_time === reservedOutputTime &&
                    this.form.duration === reservedDuration) {
                    return;
                }

                // Los guards evitan que al restaurar la salida se recalcule la
                // cantidad de noches, y que al restaurar la cantidad se vuelva
                // a mover la salida.
                this._skipDurationSync = true;
                this._skipOutputSync = true;
                this.form.output_date = reservedOutputDate;
                this.form.output_time = reservedOutputTime;
                this.form.duration = reservedDuration;
                setTimeout(() => {
                    this._skipDurationSync = false;
                    this._skipOutputSync = false;
                });
            });
        },
        async loadReservationForEdit(reservationId) {
            try {
                console.log('Cargando reserva para edición ID:', reservationId);
                
                // Obtener datos detallados de la reserva
                const response = await this.$http.get(`/hotels/reservations/calendar/${reservationId}/details`);
                const reservationData = response.data?.data;
                
                if (!reservationData) {
                    this.$message.error('No se encontraron datos de la reserva');
                    return;
                }
                
                console.log('Datos de reserva obtenidos:', reservationData);
                
                // Cargar cliente
                if (reservationData.customer) {
                    // Si solo tenemos el ID, buscar en la lista de clientes ya cargados
                    if (typeof reservationData.customer === 'number' || (typeof reservationData.customer === 'object' && !reservationData.customer.name)) {
                        const customerId = typeof reservationData.customer === 'number' ? 
                                         reservationData.customer : 
                                         reservationData.customer.id;
                        
                        console.log('=== DETECTADO SOLO ID - Buscando cliente en lista cargada ID:', customerId);
                        console.log('Clientes disponibles:', this.customers);
                        
                        // Buscar cliente en la lista ya cargada por onFetchTables
                        const existingCustomer = this.customers.find(c => c.id == customerId);
                        if (existingCustomer) {
                            console.log('Cliente encontrado en lista cargada:', existingCustomer);
                            this.form.customer = existingCustomer;
                            this.form.customer_id = existingCustomer.id;
                        } else {
                            console.log('Cliente no encontrado en lista, cargando desde API...');
                            try {
                                // Cargar datos completos del cliente si no está en la lista
                                const response = await this.$http.get(`/persons/search/${customerId}`);
                                console.log('Respuesta de API cliente:', response.data);
                                
                                if (response.data.customers && response.data.customers.length > 0) {
                                    const customer = response.data.customers[0];
                                    console.log('Cliente encontrado:', customer);
                                    this.form.customer = customer;
                                    this.form.customer_id = customer.id;
                                    // Agregar a la lista de clientes
                                    this.customers.push(this.asCustomerOption(customer));
                                } else {
                                    console.log('No se encontró cliente con ID:', customerId);
                                }
                            } catch (error) {
                                console.error('Error al cargar cliente:', error);
                            }
                        }
                    } else {
                        // Si ya tenemos los datos completos, usarlos directamente
                        console.log('=== USANDO DATOS EXISTENTES ===');
                        console.log('reservationData.customer:', reservationData.customer);
                        this.form.customer = reservationData.customer;
                        this.form.customer_id = reservationData.customer.id;
                        // Asegurar que el cliente esté en la lista
                        if (!this.customers.find(c => c.id === reservationData.customer.id)) {
                            this.customers.push(this.asCustomerOption(reservationData.customer));
                        }
                    }
                }
                
                // Cargar habitación
                const roomId = reservationData.room?.id || reservationData.hotel_room_id;
                if (roomId) {
                    this.form.hotel_room_id = roomId;
                    console.log('Habitación asignada:', roomId);
                }
                
                // Cargar fechas
                this.form.input_date = reservationData.dates?.input_date || reservationData.input_date;
                this.form.input_time = (reservationData.dates?.input_time || reservationData.input_time || '12:00').slice(0,5);
                this.form.output_date = reservationData.dates?.output_date || reservationData.output_date;
                this.form.output_time = (reservationData.dates?.output_time || reservationData.output_time || '12:00').slice(0,5);

                // Derivar la duración desde las fechas cargadas antes de
                // seleccionar la tarifa (ver nota en loadReservationData).
                this.updateDuration();

                // Cargar tarifa
                if (reservationData.rate?.hotel_rate_id || reservationData.hotel_rate_id) {
                    console.log('Cargando tarifa:', reservationData.rate?.hotel_rate_id || reservationData.hotel_rate_id);
                    console.log('Tarifas disponibles en room.rates:', this.room.rates);

                    // Asignar la tarifa directamente
                    this.form.hotel_rate_id = reservationData.rate?.hotel_rate_id || reservationData.hotel_rate_id;
                    this.onSelectedRate();
                }

                // Precio real de la reserva. Las reservas creadas desde la web
                // pueden tener un precio propio (web_price) distinto de la tarifa;
                // ese precio viaja en rate.unit_price. Si difiere de la tarifa se
                // fija como precio personalizado para que el total al editar
                // refleje exactamente lo que el huésped vio en la web.
                var effUnit = parseFloat(reservationData.rate?.unit_price ?? reservationData.rate?.rental_price ?? 0);
                var ratePrice = parseFloat(this.form.rate_price) || 0;
                if (effUnit > 0 && Math.abs(effUnit - ratePrice) > 0.009) {
                    this.form.rate_price = effUnit;
                    this.form.rental_price = effUnit * (parseFloat(this.form.duration) || 1);
                    this.recomputeTotal();
                }
                
                // Cargar personas
                if (reservationData.data_persons) {
                    this.form.data_persons = this.normalizePersons(reservationData.data_persons);
                    this.form.quantity_persons = this.form.data_persons.length || reservationData.quantity_persons || 1;
                }
                
                // Cargar otros datos
                this.form.adults = reservationData.adults || 1;
                this.form.children = reservationData.children || 0;
                this.form.towels = reservationData.towels || 1;
                this.form.license_plate = reservationData.license_plate || '';
                this.form.travel_reason = reservationData.travel_reason || '';
                this.form.reservation_origin = reservationData.reservation_origin || null;
                this.setCompanyInvoice(reservationData.company_invoice);
                this.form.notes = reservationData.notes || '';
                
                // Estado de pago real de la reserva. Sin esto el selector abría
                // siempre en "Falta pagar" (valor por defecto del formulario),
                // aunque la reserva ya estuviera pagada.
                this.form.payment_status = reservationData.totals?.payment_state === 'paid'
                    ? 'PAID'
                    : 'DEBT';

                // Método y destino del último pago registrado (p. ej. Yape).
                // Sin esto el selector volvía al primero de la lista (Efectivo).
                this.applyLastPayment(reservationData.last_payment);

                // Establecer que es edición de reserva (no check-in)
                this.form.is_edit_from_reservation = true;
                this.form.reservation_id = reservationId;
                this.form.is_reservation = true; // Mantener como reserva
                
                // Actualizar duración
                this.updateDuration();
                
                console.log('Reserva cargada para edición exitosamente');
                this.$message.success('Reserva cargada para edición');
                
            } catch (error) {
                console.error('Error al cargar reserva para edición:', error);
                console.error('Error response:', error.response);
                console.error('Error status:', error.response?.status);
                console.error('Error data:', error.response?.data);
                this.$message.error('Error al cargar los datos de la reserva: ' + (error.response?.data?.message || error.message));
            }
        },
        async updateReservation() {
            try {
                if (!this.form.reservation_id) {
                    this.$message.error('No se encontró el ID de la reserva');
                    return;
                }

                // Validar datos básicos
                console.log('=== VALIDACIÓN UPDATE RESERVATION ===');
                console.log('form.customer_id:', this.form.customer_id);
                console.log('form.hotel_room_id:', this.form.hotel_room_id);
                console.log('form.hotel_rate_id:', this.form.hotel_rate_id);
                console.log('form.input_date:', this.form.input_date);
                console.log('form.output_date:', this.form.output_date);
                
                if (!this.form.customer_id) {
                    this.$message.error('Debe seleccionar un cliente');
                    return;
                }
                if (!this.form.hotel_room_id || !this.form.hotel_rate_id) {
                    console.log('Error - habitación o tarifa faltante');
                    console.log('hotel_room_id:', this.form.hotel_room_id);
                    console.log('hotel_rate_id:', this.form.hotel_rate_id);
                    this.$message.error('Seleccione habitación y tarifa');
                    return;
                }
                if (!this.form.input_date || !this.form.output_date) {
                    this.$message.error('Seleccione fechas de ingreso y salida');
                    return;
                }

                // Preparar payload para actualizar reserva
                const payload = {
                    customer_id: this.form.customer_id,
                    customer: { ...this.form.customer },
                    hotel_room_id: this.form.hotel_room_id,
                    hotel_rate_id: this.form.hotel_rate_id,
                    input_date: this.form.input_date,
                    input_time: this.form.input_time || '14:00',
                    output_date: this.form.output_date,
                    output_time: this.form.output_time || '12:00',
                    duration: parseInt(this.form.duration, 10) || 1,
                    adults: parseInt(this.form.adults, 10) || 0,
                    children: parseInt(this.form.children, 10) || 0,
                    quantity_persons: Math.max(1, (parseInt(this.form.adults, 10) || 0) + (parseInt(this.form.children, 10) || 0)),
                    towels: parseInt(this.form.towels, 10) || 0,
                    license_plate: this.form.license_plate || null,
                    travel_reason: this.form.travel_reason || null,
                    reservation_origin: this.form.reservation_origin || null,
                    company_invoice: this.form.company_invoice,
                    notes: this.form.notes || null,
                    // Precio unitario (por noche) real que se está mostrando. Se
                    // envía siempre para que el item de la reserva conserve el
                    // precio correcto (incluye el precio propio de la web) y no se
                    // sobreescriba con la tarifa base al guardar.
                    rental_price: parseFloat(this.form.rate_price) || 0,
                    // Estado de pago: sin esto, marcar la reserva como "Pagado"
                    // no registraba nada y la barra del calendario conservaba su
                    // color (el color se calcula con la deuda real).
                    payment_status: this.form.payment_status,
                    rent_payment: {
                        payment_method_type_id: this.form.rent_payment.payment_method_type_id,
                        payment_destination_id: this.form.rent_payment.payment_destination_id,
                        reference: this.form.rent_payment.reference,
                        payment: parseFloat(this.form.rent_payment.payment) || 0,
                    },
                };

                // Huéspedes: sin esto los acompañantes editados no se guardaban.
                // Si la lista viene vacía no se manda, para no borrar los guardados.
                const persons = this.normalizePersons(this.form.data_persons)
                    .filter(p => String(p.number || '').trim() || String(p.name || '').trim());
                if (persons.length) payload.data_persons = persons;

                console.log('Actualizando reserva con payload:', payload);

                // Llamar al endpoint de actualización de reserva
                const response = await this.$http.put(`/hotels/reservations/calendar/${this.form.reservation_id}/update`, payload);

                if (response.data?.success) {
                    // Volver a donde se abrió: recepción (Editar / agregar familiares)
                    // o el calendario. Antes siempre iba al calendario (Junior 30/12).
                    const fromReception = new URLSearchParams(window.location.search).get('source') === 'reception_edit';
                    this.$message.success(fromReception ? 'Datos guardados' : (response.data.message || 'Reserva actualizada exitosamente'));
                    setTimeout(() => {
                        window.location.href = fromReception ? '/hotels/reception' : '/hotels/reservations/calendar';
                    }, fromReception ? 400 : 1500);
                } else {
                    this.$message.error(response.data?.message || 'No se pudo actualizar la reserva');
                }
            } catch (error) {
                console.error('Error al actualizar reserva:', error);
                const msg = error?.response?.data?.message || 'Error al actualizar la reserva';
                this.$message.error(msg);
            } finally {
                this.loading = false;
            }
        },
        openCheckinProducts() {
            if (this.productsDialogReady) {
                this.showDialogAddProduct = true;
                return;
            }
            this.productsDialogReady = true;
            setTimeout(() => { this.showDialogAddProduct = true; }, 800);
        },
        // Mismo armado que AddProductToRoom.vue (onAddItem) para que el checkout los trate igual.
        onAddCheckinProduct(product) {
            const fields = ['affectation_igv_type_id', 'attributes', 'charges', 'discounts', 'item_id', 'name_product_pdf',
                'percentage_igv', 'percentage_isc', 'percentage_other_taxes', 'price_type_id', 'quantity', 'system_isc_type_id',
                'total', 'total_base_igv', 'total_base_isc', 'total_base_other_taxes', 'total_charge', 'total_discount',
                'total_igv', 'total_isc', 'total_other_taxes', 'total_plastic_bag_taxes', 'total_taxes', 'total_value',
                'unit_price', 'unit_value', 'warehouse_id', 'input_unit_price_value'];
            const row = {id: null, payment_status: 'DEBT', item: product.item, is_registered: false, document: '', is_various_item: product.various_item};
            fields.forEach(f => { row[f] = product[f]; });
            const i = this.checkinProducts.findIndex(p => !p.is_various_item && !product.various_item && p.item_id === row.item_id);
            if (i >= 0) this.checkinProducts.splice(i, 1, row); else this.checkinProducts.push(row);
        },
        // Se guardan con el endpoint de "Agregar productos" una vez creada la estadía.
        async saveCheckinProducts(rentId) {
            if (!this.checkinProducts.length || !rentId) return true;
            const paid = this.isPaid;
            const products = this.checkinProducts.map(p => ({
                ...p,
                payment_status: paid ? 'PAID' : 'DEBT',
                rent_payment: {
                    payment_method_type_id: paid ? this.form.rent_payment.payment_method_type_id : null,
                    payment_destination_id: paid ? this.form.rent_payment.payment_destination_id : null,
                    reference: paid ? (this.form.rent_payment.reference || null) : null,
                    payment: paid ? p.total : 0,
                },
            }));
            products.forEach(p => { if (p.item) p.item.payment_status = p.payment_status; });
            try {
                await this.$http.post(`/hotels/reception/${rentId}/rent/products/store`, {products});
                return true;
            } catch (e) {
                const msg = (e.response && e.response.data && e.response.data.message) || e.message;
                this.$message({type: 'error', duration: 10000, message: 'La habitación se registró, pero los productos no se guardaron (' + msg + '). Agréguelos desde Recepción → Productos.'});
                return false;
            }
        },
        onSubmitAndEmit() {
            this.emitAfterSave = true;
            return this.onSubmit().finally(() => {
                if (!this.submitted) this.emitAfterSave = false;
            });
        },
        async onSubmit() {
            if (this.isMomentary && !(this.liveTotal > 0)) {
                this.$message.warning('Momentáneo: elija el precio.');
                return;
            }
            try {
                this.loading = true;

                // Si estamos en modo edición, actualizar la reserva en lugar de hacer check-in
                if (this.isEditMode) {
                    console.log('Modo edición detectado, actualizando reserva...');
                    await this.updateReservation();
                    return;
                }

                // Detectar si es una reserva (viene del calendario)
                const isReservation = window.location.href.includes('is_reservation=true') || 
                                   window.location.search.includes('is_reservation=true') ||
                                   document.referrer.includes('reservations/calendar') ||
                                   this.form.is_checkin_from_reservation;
                                   
                console.log('Rent.vue - isReservation detected:', isReservation);

                // Si es un check-in de reserva, convertir en renta normal
                if (this.form.is_checkin_from_reservation) {
                    this.form.is_reservation = false; // Convertir a renta normal
                    console.log('Convirtiendo reserva en renta normal, reservation_id:', this.form.reservation_id);
                } else {
                    // Asignar is_reservation al formulario
                    this.form.is_reservation = isReservation;
                }

                const response = await this.$http.get(`/documents/search/item/${this.room.item_id}`);
                const payload = {};
                const item = response.data.items[0];

                payload.item = item;
                payload.discounts = [];
                payload.charges = [];
                payload.attributes = [];
                payload.item_unit_types = item.item_unit_types;
                // Por horas el total es el bloque completo: el precio por hora del item sale de
                // dividirlo (en el comprobante se consolida en 1 x total).
                payload.unit_price_value = this.form.rental_period_type === 'hour'
                    ? _.round(this.liveTotal / (parseFloat(this.form.duration) || 1), 6)
                    : this.form.rate_price;
                payload.has_igv = item.has_igv;
                payload.has_plastic_bag_taxes = item.has_plastic_bag_taxes;

                payload.affectation_igv_type_id = this.form.affectation_igv_type_id;
                payload.affectation_igv_type = _.find(this.affectationIgvTypes, {
                    id: payload.affectation_igv_type_id,
                });

                payload.quantity = this.form.duration;
                const unit_price = item.has_igv
                    ? payload.unit_price_value
                    : payload.unit_price_value * (1 + this.percentage_igv);

                payload.input_unit_price_value = payload.unit_price_value;
                payload.unit_price = unit_price;
                payload.item.unit_price = unit_price;

                const currencyTypeIdActive = "PEN";
                const exchangeRateSale = 0;
                const product = calculateRowItem(
                    payload,
                    currencyTypeIdActive,
                    exchangeRateSale,
                    this.percentage_igv
                );

                this.form.product = product;

                if (this.isPaid) {
                    this.document.items.push(product);
                    console.log("PAYMENTS")
                    
                    // Solo generar comprobante si NO es renta como pagado
                    if (!this.isPaid) {
                        await this.onGoToInvoice();
                    }
                }

                this.form.product.quantity = this.form.duration;
                this.form.points_redeem = this.pointsDiscount > 0 ? (parseInt(this.pointsRedeem, 10) || 0) : 0;
                const response_reception = await this.$http.post(`/hotels/reception/${this.room.id}/rent/store`, this.form);

                // El backend puede responder 200 con success=false (p. ej. solapamiento detectado).
                if (response_reception && response_reception.data && response_reception.data.success === false) {
                    this.$message({
                        message: response_reception.data.message || 'No se pudo registrar la reserva.',
                        type: 'error',
                        duration: 5000,
                    });
                    return; // No marcar submitted; permitir al usuario corregir.
                }

                const productsOk = this.form.is_reservation ? true : await this.saveCheckinProducts(response_reception.data.rent_id);

                this.$message({
                    message: response_reception.data.message || 'Registro guardado correctamente.',
                    type: 'success',
                });
                if (response_reception.data.points_warning) {
                    this.$message({message: response_reception.data.points_warning, type: 'warning', duration: 8000});
                }
                this.submitted = true;
                this.submittedMessage = response_reception.data.message || '';

                if (this.form.is_reservation) {
                    // La reserva se crea desde el calendario: volver al calendario.
                    setTimeout(() => {
                        if (!this.isPaid) window.location.href = '/hotels/reservations/calendar';
                    }, 500);
                } else if (!productsOk) {
                    this.submittedMessage = (this.submittedMessage ? this.submittedMessage + ' ' : '') + 'Los productos no se guardaron: agréguelos desde Recepción.';
                } else if (this.emitAfterSave && response_reception.data.rent_id) {
                    // "Guardar y emitir comprobante": al checkout, sin dar salida
                    window.location.href = `/hotels/reception/${response_reception.data.rent_id}/rent/checkout?emit=1`;
                } else {
                    this.onToBackPage();
                }

            } catch (error) {
                // El backend devuelve 422 para conflictos (overlap / mantenimiento).
                const status = error?.response?.status;
                const serverMessage = error?.response?.data?.message;
                if ((status === 422 || status === 400) && serverMessage) {
                    this.$message({
                        message: serverMessage,
                        type: 'error',
                        duration: 5000,
                    });
                } else {
                    this.axiosError(error);
                }
            } finally {
                this.loading = false;
            }
        },
        onToBackPage() {
            window.location.href = "/hotels/reception";
        },
        onChangeStatusPayment() {
            if (this.form.payment_status === "DEBT") {
                this.form.payment_type = "CASH";
            }
        },
        // Recalcula el monto a pagar a partir de la tarifa y la cantidad
        // (noches/horas/meses). Separado de onUpdateTotalToPay para poder
        // reusarlo desde el watcher de la cantidad sin volver a tocar la salida.
        recomputeTotal() {
            this.applyRateRules();
            // Si hay un precio de renta personalizado, usarlo en lugar del cálculo estándar
            if (this.form.rental_period_type === 'hour') {
                // Por horas: el total es el precio elegido (o el personalizado), sin dividirlo
                // entre las horas ni tocar el campo Precio. El precio unitario del item se arma
                // al guardar (hourUnitPrice).
                this.form.total_to_pay = this.liveTotal;
            } else if (this.form.rental_price) {
                this.form.total_to_pay = parseFloat(this.form.rental_price);
                // Actualizar rate_price para reflejar el precio unitario correcto
                // Esto evita que el sistema siga usando el precio estándar en otros cálculos
                this.form.rate_price = parseFloat(this.form.rental_price) / this.form.duration;
            } else {
                this.form.total_to_pay = this.form.rate_price * this.form.duration;
            }
            this.setTotalPayment()
        },
        onUpdateTotalToPay() {
            this.recomputeTotal();
            this.onUpdateOutputDate();
        },
        // Momentáneo: renta por horas con la cantidad fija de Configuración → Hotel y precio libre.
        setCompanyInvoice(ci) {
            if (typeof ci === 'string') {
                try { ci = JSON.parse(ci); } catch (e) { ci = null; }
            }
            this.form.company_invoice = ci && ci.ruc
                ? {enabled: true, ruc: ci.ruc || '', name: ci.name || '', address: '', amount: ci.amount, phone: ci.phone || '', note: ci.note || ''}
                : {enabled: false, ruc: '', name: '', address: '', amount: null, phone: '', note: ''};
        },
        async searchCompanyRuc() {
            const ruc = String(this.form.company_invoice.ruc || '').replace(/\D/g, '');
            if (ruc.length !== 11) {
                this.$message.warning('El RUC debe tener 11 dígitos.');
                return;
            }
            this.loadingCompanyRuc = true;
            try {
                const {data} = await this.$http.get(`/service/ruc/${ruc}`);
                if (data && data.success && data.data) {
                    this.form.company_invoice.name = data.data.name || this.form.company_invoice.name;
                    this.form.company_invoice.address = data.data.address || '';
                    if (!this.form.company_invoice.phone && data.data.phone) this.form.company_invoice.phone = data.data.phone;
                } else {
                    this.$message.error((data && data.message) || 'No se encontró el RUC; escriba la razón social.');
                }
            } catch (e) {
                this.$message.error('No se pudo consultar el RUC; escriba la razón social.');
            } finally {
                this.loadingCompanyRuc = false;
            }
        },
        onMomentaryChange(on) {
            if (on) {
                this.form.rental_period_type = 'hour';
                this.form.duration = this.momentaryHours;
                this.form.rental_price = null;
                this.$message({message: `Momentáneo: ${this.momentaryHours} h por el precio elegido.`, type: 'info'});
            } else {
                // al quitar momentáneo vuelve a "Por Día" (salida a la hora configurada, 11:00),
                // no a Estándar, que dejaba la salida a la misma hora del ingreso (Junior 27/12)
                this.form.rental_period_type = 'day';
                this.form.duration = 1;
                this.form.rental_price = null;
            }
            this.onUpdateTotalToPay();
        },
        onRentalPeriodChange(value) {
            // cambiar el tipo a mano quita el modo momentáneo
            if (this.isMomentary && value !== 'hour') {
                this.isMomentary = false;
            }
            // Limpiar el precio personalizado si vuelve a estándar
            if (!value) {
                this.form.rental_price = null;
            }

            // Mensajes informativos según el tipo seleccionado.
            const messages = {
                hour: 'Modo renta por hora activado. La cantidad se interpreta en horas.',
                month: 'Modo renta por mes activado. La cantidad se interpreta en meses.',
                day: 'Modo renta por día activado. La cantidad se interpreta en días.',
            };
            this.$message({
                message: messages[value] || 'Modo estándar por día activado.',
                type: 'info'
            });

            // Se conserva la cantidad que ya estaba (noches/horas/meses) y solo
            // se recalcula la fecha/hora de salida según el nuevo tipo. NO se
            // llama a updateDuration(), que derivaría la cantidad de las fechas
            // anteriores (ej. mostrar 18 horas al pasar de día a hora).
            this.onUpdateTotalToPay();
        },
        setTotalPayment()
        {
            // En PAGADO / DEUDA el monto cobrado es el saldo completo, así que
            // se sincroniza con cada recálculo del total.
            //
            // En ADELANTO el monto lo escribe el usuario (pago parcial): NO se
            // sobreescribe al recalcular el total (p. ej. al cambiar las noches),
            // sólo se acota para que nunca supere el nuevo saldo. Así el
            // "Falta pagar" (= saldo − adelanto) se actualiza solo al variar las
            // noches sin perder lo que el usuario ya escribió.
            if (this.form.payment_status === 'ADVANCE') {
                const current = parseFloat(this.form.rent_payment.payment) || 0;
                this.form.rent_payment.payment = Math.min(current, this.saldoPendiente);
                return;
            }
            // Si hay un adelanto abonado en la reserva, sólo se cobra el saldo.
            this.form.rent_payment.payment = this.saldoPendiente
        },
        /**
         * ¿El ingreso cae en el horario de madrugada? (Configuración → Hotel)
         * Por defecto de 00:00 a 04:59: la salida es ese mismo día a las 11:00.
         */
        isDawnCheckin() {
            const d = this.dawn_checkin;
            if (!d || !d.enabled || this.form.rental_period_type !== 'day') return false;
            const t = String(this.form.input_time || '').slice(0, 5);
            if (!/^\d{2}:\d{2}$/.test(t)) return false;
            return t >= d.from && t <= d.to;
        },
        onManualRatePrice() {
            // El precio escrito a mano manda sobre las tarifas automáticas.
            this.priceTouched = true;
            this.seasonNights = [];
            this.onUpdateTotalToPay();
        },
        /** Regla que aplica a una noche (la de mayor prioridad; temporada antes que días). */
        rateRuleFor(date) {
            const day = date.day();
            const ymd = date.format('YYYY-MM-DD');
            const categoryId = this.room ? (this.room.hotel_category_id || (this.room.category && this.room.category.id)) : null;
            const candidates = (this.rate_rules || []).filter(r => {
                if (!r.active) return false;
                if (r.hotel_category_id && Number(r.hotel_category_id) !== Number(categoryId)) return false;
                if (r.hotel_rate_id && Number(r.hotel_rate_id) !== Number(this.form.hotel_rate_id)) return false;
                if (r.type === 'season') return r.date_from && r.date_to && ymd >= r.date_from && ymd <= r.date_to;
                return (r.weekdays || []).includes(day);
            });
            candidates.sort((a, b) => (b.priority - a.priority) || ((b.type === 'season') - (a.type === 'season')));
            return candidates[0] || null;
        },
        /**
         * Tarifas automáticas por temporada / días de la semana: el precio por
         * noche sale de la tarifa base de la habitación noche por noche y se usa
         * el promedio como "Precio". No se aplica con precio personalizado, si el
         * precio se escribió a mano, al editar una reserva o en renta por hora/mes.
         */
        applyRateRules() {
            const base = parseFloat(this.rate_unit_value) || 0;
            const eligible = (this.rate_rules || []).length && base > 0 && !this.priceTouched
                && !this.reservation && !this.isEditMode
                && (!this.form.rental_period_type || this.form.rental_period_type === 'day')
                && !(this.form.rental_price !== null && this.form.rental_price !== '' && !isNaN(parseFloat(this.form.rental_price)));
            if (!eligible || !this.form.input_date) {
                if (this.seasonNights.length && !this.priceTouched && base > 0) {
                    this.form.rate_price = base;
                }
                this.seasonNights = [];
                return;
            }
            const nights = Math.max(1, parseInt(this.form.duration) || 1);
            const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
            const list = [];
            let any = false;
            for (let i = 0; i < nights; i++) {
                const date = moment(this.form.input_date, 'YYYY-MM-DD').add(i, 'days');
                const rule = this.rateRuleFor(date);
                let price = base;
                if (rule) {
                    any = true;
                    if (rule.mode === 'fixed') price = rule.value;
                    else if (rule.mode === 'amount') price = base + rule.value;
                    else price = base * (1 + rule.value / 100);
                }
                list.push({ label: `${days[date.day()]} ${date.format('DD/MM')}`, price: Math.max(0, _.round(price, 2)), rule: rule ? rule.name : null });
            }
            if (!any) {
                if (this.seasonNights.length) this.form.rate_price = base;
                this.seasonNights = [];
                return;
            }
            const total = _.sumBy(list, 'price');
            this.form.rate_price = _.round(total / nights, 2);
            this.seasonNights = nights <= 7 ? list : [{ label: `${nights} noches, total`, price: total, rule: null }];
        },
        onUpdateOutputDate() {
            if (!this.form.input_date) return;

            const checkIn = moment(`${this.form.input_date} ${this.form.input_time || '12:00'}`, 'YYYY-MM-DD HH:mm');
            // Si la hora aún se está escribiendo (formato inválido) no se recalcula.
            if (!checkIn.isValid()) return;
            const duration = Math.max(1, this.form.duration || 1);

            // La salida se calcula sumando la duración en la unidad que
            // corresponde al tipo de renta (horas, meses o días).
            let checkOut;
            if (this.form.rental_period_type === 'hour') {
                checkOut = checkIn.clone().add(duration, 'hours');
            } else if (this.form.rental_period_type === 'month') {
                checkOut = checkIn.clone().add(duration, 'months');
            } else if (this.isDawnCheckin()) {
                // Ingreso de madrugada: la primera noche termina ese mismo día.
                checkOut = checkIn.clone().add(duration - 1, 'days');
            } else {
                checkOut = checkIn.clone().add(duration, 'days');
            }

            // Se marca el guard para que los watchers de la salida no vuelvan a
            // recalcular la cantidad (manteniendo intacto el valor del stepper).
            this._skipDurationSync = true;
            this.form.output_date = checkOut.format('YYYY-MM-DD');
            // Para renta por día, usar siempre 12:00 como hora de salida (o la
            // hora configurada si el ingreso es de madrugada).
            this.form.output_time = this.form.rental_period_type === 'day'
                ? (this.isDawnCheckin() ? this.dawn_checkin.checkout : (this.checkout_time || '12:00'))
                : checkOut.format('HH:mm');
            this.$nextTick(() => { this._skipDurationSync = false; });
        },
        onSelectedRate() {
            const rate = this.room.rates
                .filter((r) => r.hotel_rate_id === this.form.hotel_rate_id)
                .reduce((r) => r);
            this.rate = rate.rate;
            this.rate.price = rate.price;
            this.rate_unit_value = rate.price;
            this.form.rate_price = rate.price;
            // Tarifa nueva: vuelven a aplicar las tarifas automáticas
            this.priceTouched = false;
            this.onUpdateTotalToPay();
        },
        /**
         * El desplegable de clientes muestra `description`. El cliente guardado en
         * la reserva sólo trae name/number, así que sin esto se veía el id ("456")
         * en vez del nombre al hacer el check-in.
         */
        asCustomerOption(customer) {
            if (!customer || customer.description) return customer;
            const label = [customer.number, customer.name].filter(Boolean).join(' - ');
            return { ...customer, description: label || String(customer.id) };
        },
        clickNewPerson() {
            this.editPerson = false;
            // En recepción casi todos los huéspedes se registran con DNI: el
            // formulario de cliente arranca en DNI (antes salía RUC).
            this.input_person = {
                ...(this.input_person || {}),
                identity_document_type_id: (this.input_person && this.input_person.number && this.input_person.number.length === 11) ? '6' : '1',
            };
            this.showDialogNewPerson = true;
        },
        clickEditPerson() {
            if (!this.form.customer_id) return;
            this.editPerson = true;
            this.showDialogNewPerson = true;
        },
        async reloadDataCustomers(customerId) {
            // Al editar el cliente ya seleccionado no se debe perder la lista de
            // huéspedes registrados, solo se actualizan sus datos.
            const keepPersons =
                this.editPerson &&
                this.form.customer_id === customerId &&
                this.form.data_persons &&
                this.form.data_persons.length > 0;
            const data_persons = keepPersons ? [...this.form.data_persons] : null;

            await this.$http
                .get(`/persons/search/${customerId}`)
                .then((response) => {
                    this.customers = response.data.customers;
                    this.form.customer_id = customerId;
                    this.changeCustomer();

                    if (data_persons) {
                        data_persons[0] = {
                            ...data_persons[0],
                            number: this.form.customer.number,
                            name: this.form.customer.name,
                        };
                        this.form.data_persons = data_persons;
                    }
                });

        },
        keyupCustomer() {
            if (this.input_person.number) {
                if (!isNaN(parseInt(this.input_person.number))) {
                    this.editPerson = false;
                    switch (this.input_person.number.length) {
                        case 8:
                            this.input_person.identity_document_type_id = "1";
                            this.showDialogNewPerson = true;
                            break;

                        case 11:
                            this.input_person.identity_document_type_id = "6";
                            this.showDialogNewPerson = true;
                            break;
                        default:
                            // DNI por defecto; sólo 11 dígitos es RUC
                            this.input_person.identity_document_type_id = "1";
                            this.showDialogNewPerson = true;
                            break;
                    }
                }
            }
        },
        async onFetchTables() {
            this.loading = true;
            await this.$http
                .get("/hotels/reception/tables")
                .then((response) => {
                    this.dawn_checkin = response.data.dawn_checkin || null;
                    this.checkout_time = response.data.checkout_time || '12:00';
                    this.rate_rules = response.data.rate_rules || [];
                    if (!this.reservation && !this.isEditMode) {
                        this.$nextTick(() => {
                            this.onUpdateOutputDate();
                            this.recomputeTotal();
                        });
                    }
                    this.customers = response.data.customers;
                    this.configuration = response.data.configuration
                    // El buscador de productos se monta con la página: si se montaba al primer clic,
                    // abría antes de cargar sus listas y salía vacío (Junior 30/12).
                    this.productsDialogReady = true

                    this.payment_method_types = response.data.payment_method_types
                    this.payment_destinations = response.data.payment_destinations
                    this.setDefaultDataPayments()

                    this.setAffectationIgvType()
                })
                .finally(() => {
                    this.loading = false;
                });
            this.form.establishment_id = this.room.establishment_id;
            this.series = _.filter(this.allSeries, {
                document_type_id: '80',
            });

            await this.getPercentageIgv();
        },
        applyLastPayment(last) {
            if (!last) return;
            const sameId = (a, b) => String(a) === String(b);
            const method = (this.payment_method_types || []).find(o => sameId(o.id, last.payment_method_type_id));
            if (method) {
                this.form.rent_payment.payment_method_type_id = method.id;
            }
            const destination = (this.payment_destinations || []).find(o => sameId(o.id, last.payment_destination_id));
            if (destination) {
                this.form.rent_payment.payment_destination_id = destination.id;
            }
        },
        setDefaultDataPayments()
        {
            this.form.rent_payment.payment_method_type_id = this.payment_method_types.length > 0 ? this.payment_method_types[0].id : null;
            this.form.rent_payment.payment_destination_id = this.payment_destinations.length > 0 ? this.payment_destinations[0].id : null;
        },
        setAffectationIgvType() {

            let affectation_igv_type = _.find(this.getAllowedAffectationIgvTypes, {id: this.configuration.affectation_igv_type_id})
            this.form.affectation_igv_type_id = (affectation_igv_type) ? affectation_igv_type.id : '10'

        },
        onCustomerDropdownOpen(visible) {
            // Al abrir el dropdown sin búsqueda previa, cargar lista inicial
            // de clientes para que el usuario los vea al hacer clic.
            if (visible && (!this.customers || this.customers.length === 0)) {
                this.searchRemoteCustomers('');
            }
        },
        searchRemoteCustomers(input) {
            this.customerSearchTerm = input;
            this.loading = true;

            const params = {
                'input': input || '',
                'search_by_barcode': this.search_item_by_barcode ? 1 : 0
            }
            this.$http
                .get(`/hotels/reception/tables/customers`, {params})
                .then((response) => {
                    this.customers = response.data.customers;
                    this.input_person.number = null;
                    if (this.customers.length == 0 && input && input.length > 0) {
                        this.input_person.number = input;
                    }
                })
                .finally(() => {
                    this.loading = false;
                });

            if (!input || input.length === 0) {
                this.input_person.number = null;
            }
        },
        changeCustomer() {
            this.customerSearchTerm = ''
            this.customer = this.customers
                .filter((c) => c.id === this.form.customer_id)
                .reduce((c) => c);

            this.form.customer = {...this.customer};
            this.form.data_persons = [];
            this.form.data_persons.push({
                identity_document_type_id: this.form.customer.identity_document_type_id
                    ? String(this.form.customer.identity_document_type_id) : undefined,
                number: this.form.customer.number,
                name: this.form.customer.name,
                type: 'adult'
            });
        },
        onGetStatus(status) {
            if (status === "DISPONIBLE") {
                return "text-success";
            }
            if (status === "OCUPADO") {
                return "text-danger";
            }
            if (status === "MANTENIMIENTO") {
                return "text-warning";
            }
            if (status === "LIMPIEZA") {
                return "text-info";
            }
        },
        clickAddPerson() {
            this.showDialogPersons = true
        },
        // data_persons puede llegar como objeto {0:…,1:…} (accessor del modelo).
        normalizePersons(persons) {
            if (!persons) return [];
            const list = Array.isArray(persons) ? persons : Object.values(persons);
            return list.filter(p => p && typeof p === 'object').map(p => ({ ...p }));
        },
        addRowPerson(persons) {
            // Reasignar como arreglo nuevo + forzar reactividad para que la
            // tabla y el badge se actualicen sin requerir recargar la página.
            this.form.data_persons = Array.isArray(persons) ? [...persons] : [];
            this.form.quantity_persons = this.form.data_persons.length;
            const adults = this.form.data_persons.filter(p => p.type === 'adult').length;
            const children = this.form.data_persons.filter(p => p.type === 'child').length;
            this.form.adults = adults;
            this.form.children = children;
            this.$forceUpdate();
        },
        updatePersonCounts(counts) {
            this.form.adults = counts.adults;
            this.form.children = counts.children;
            this.updateTotalPersons();
        },
        initDocument() {
            this.document = {
                customer_id: null,
                customer: null,
                document_type_id: '80',
                series_id: this.series.length > 0 ? this.series[0].id : null,
                prefix: 'NV',
                establishment_id: this.room.establishment_id,
                number: "#",
                date_of_issue: moment().format("YYYY-MM-DD"),
                time_of_issue: moment().format("HH:mm:ss"),
                currency_type_id: "PEN",
                purchase_order: null,
                exchange_rate_sale: 0,
                total_prepayment: 0,
                total_charge: 0,
                total_discount: 0,
                total_exportation: 0,
                total_free: 0,
                total_taxed: 0,
                total_unaffected: 0,
                total_exonerated: 0,
                total_igv: 0,
                total_base_isc: 0,
                total_isc: 0,
                total_base_other_taxes: 0,
                total_other_taxes: 0,
                total_taxes: 0,
                total_value: 0,
                total: 0,
                subtotal: 0,
                operation_type_id: "0101",
                date_of_due: moment().format("YYYY-MM-DD"),
                delivery_date: moment().format("YYYY-MM-DD"),
                items: [],
                charges: [],
                discounts: [],
                attributes: [],
                guides: [],
                additional_information: null,
                actions: {
                    format_pdf: "a4",
                },
                dispatch_id: null,
                dispatch: null,
                is_receivable: false,
                payments: [],
                hotel: {},
                hotel_data_persons: [],
                source_module: 'HOTEL',
                hotel_rent_id: null
            };
        },
        async onGoToInvoice() {
            try {
                await this.onUpdateItemsWithExtras();
                await this.onCalculateTotals();
                await this.setDataPayments();

                let validate_payment_destination = this.validatePaymentDestination();
                if (validate_payment_destination.error_by_item > 0) {
                    return this.$message.error("El destino del pago es obligatorio");
                }

                this.document.customer_id = this.form.customer_id
                this.document.customer = this.form.customer
                this.document.hotel_data_persons = this.form.data_persons
                this.loading = true;

                const response = await this.$http.post(`/${this.resource_documents}`, this.document);

                if (response.data.success) {
                    this.form.sale_note_id = response.data.data.id;
                    this.successGoToInvoice();
                    this.$emit("update:showDialog", false);
                    this.saveCashDocument();
                } else {
                    this.$message.error(response.data.message);
                }
            } catch (error) {
                console.error("Error en onGoToInvoice:", error);
                if (error.response) {
                    this.errors = error.response.data;
                } else {
                    this.$message.error(error.response.data.message || "Error inesperado");
                }
            } finally {
                this.loading = false;
            }
        },
        async onUpdateItemsWithExtras() {
            try {
                if (!this.document.items || !Array.isArray(this.document.items)) {
                    throw new Error("document.items no está definido o no es un array");
                }

                this.document.items = this.document.items.map((it) => {
                    if (!it.item) {
                        throw new Error("Elemento en items no tiene la propiedad 'item'");
                    }

                    let timeUnit = 'noche(s)';
                    if (this.form.rental_period_type === 'hour') {
                        timeUnit = 'hora(s)';
                    } else if (this.form.rental_period_type === 'month') {
                        timeUnit = 'mes(es)';
                    }
                    
                    const name = `${it.item.description} x ${this.form.duration} ${timeUnit}`;
                    it.item.description = name;
                    it.item.full_description = name;
                    it.name_product_pdf = name;
                    // También el nombre PDF anidado: el modal "Editar Producto"
                    // lo lee de it.item.name_product_pdf, no del externo.
                    it.item.name_product_pdf = name;
                    it.quantity = 1;

                    const newTotal = parseFloat(this.form.total_to_pay);

                    it.input_unit_price_value = newTotal;
                    it.item.unit_price = newTotal;
                    it.unit_value = newTotal;

                    const newItem = calculateRowItem(it, "PEN", 3, this.percentage_igv);
                    return newItem;
                });

            } catch (error) {
                this.axiosError(error);
                throw error;
            }
        },
        saveCashDocument() {
            this.$http
                .post(`/cash/cash_document`, this.form_cash_document)
                .then((response) => {
                    if (!response.data.success) {
                        this.$message.error(response.data.message);
                    }
                })
                .catch((error) => {
                    this.axiosError(error);
                });
        },
        onCalculateTotals() {
            let total_exportation = 0;
            let total_taxed = 0;
            let total_exonerated = 0;
            let total_unaffected = 0;
            let total_free = 0;
            let total_igv = 0;
            let total_value = 0;
            let total = 0;
            let total_plastic_bag_taxes = 0;
            let total_discount = 0;
            let total_charge = 0;
            this.document.items.forEach((row) => {
                total_discount += parseFloat(row.total_discount);
                total_charge += parseFloat(row.total_charge);

                if (row.affectation_igv_type_id === "10") {
                    total_taxed += parseFloat(row.total_value);
                }

                if (row.affectation_igv_type_id === '20') {
                    total_exonerated += parseFloat(row.total_value)
                }

                if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) < 0) {
                    total_free += parseFloat(row.total_value);
                }

                if (
                    ["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) > -1
                ) {
                    total_igv += parseFloat(row.total_igv);
                    total += parseFloat(row.total);
                }

                total_value += parseFloat(row.total_value);
                total_plastic_bag_taxes += parseFloat(row.total_plastic_bag_taxes);

                if (["13", "14", "15"].includes(row.affectation_igv_type_id)) {
                    let unit_value =
                        row.total_value / row.quantity / (1 + this.percentage_igv / 100);
                    let total_value_partial = unit_value * row.quantity;
                    row.total_taxes = row.total_value - total_value_partial;
                    row.total_igv = row.total_value - total_value_partial;
                    row.total_base_igv = total_value_partial;
                    total_value -= row.total_value;
                }
            });

            this.document.total_exportation = _.round(total_exportation, 2);
            this.document.total_taxed = _.round(total_taxed, 2);
            this.document.total_exonerated = _.round(total_exonerated, 2);
            this.document.total_unaffected = _.round(total_unaffected, 2);
            this.document.total_free = _.round(total_free, 2);
            this.document.total_igv = _.round(total_igv, 2);
            this.document.total_value = _.round(total_value, 2);
            this.document.total_taxes = _.round(total_igv, 2);
            this.document.total_plastic_bag_taxes = _.round(
                total_plastic_bag_taxes,
                2
            );
            this.document.total = _.round(
                total + this.document.total_plastic_bag_taxes,
                2
            );
            this.document.subtotal = _.round(
                this.document.total,
                2
            );
        },
        validatePaymentDestination() {
            let error_by_item = 0;
            this.document.payments.forEach((item) => {
                if (item.payment_destination_id == null) error_by_item++;
            });

            return {
                error_by_item: error_by_item,
            };
        },
        successGoToInvoice() {
            this.initFormCashDocument()
            this.form_cash_document.sale_note_id = this.form.sale_note_id
            this.showDialogSaleNoteOptions = true
        },
        initFormCashDocument() {
            this.form_cash_document = {
                document_id: null,
                sale_note_id: null,
            };
        },
        async setDataPayments(){
            this.document.payments.push({
                id: null,
                document_id: null,
                date_of_payment: this.form.date_of_issue,
                payment_method_type_id: this.form.rent_payment.payment_method_type_id,
                payment_destination_id: this.form.rent_payment.payment_destination_id,
                reference: this.form.rent_payment.reference,
                payment: this.document.total
            });
        }
    },
};
</script>

<style>
.rent-head-card { height: calc(100% - 20px); }
.rent-room-info small { display: block; font-size: 11px; color: #6b7280; }
.rent-room-info b { font-size: 16px; }
.rent-family-btn { position: relative; }
.rent-family-badge { display: inline-block; min-width: 20px; margin-left: 6px; padding: 1px 6px; border-radius: 10px; background: #16a34a; color: #fff; font-size: 11px; }
.rent-company-check { margin: 4px 0 0 !important; display: flex !important; align-items: center; }
.rent-points-card { border: 1px solid #f5d48a; background: #fffaeb; border-radius: 10px; padding: 10px 14px; font-size: 13px; }
.rent-points-card .el-icon-star-on { color: #e6a23c; }
.rent-points-top { display: flex; justify-content: space-between; align-items: center; }
.rent-points-row { display: flex; align-items: center; gap: 8px; margin: 8px 0 4px; }
.rent-products-table th { font-size: 12px; color: #6b7280; font-weight: 600; border-top: 0; }
.rent-products-table td { vertical-align: middle; }
.rent-summary-pay { margin-top: 4px; }
.rent-summary-pay .rent-pay-title { font-size: 15px; margin: 4px 0 8px !important; }
.rent-summary-pay .form-group .el-select, .rent-summary-pay .form-group .el-input { width: 100%; }
.rent-sec-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 10px; }
.rent-sec-head .rent-sec-title { margin-bottom: 0 !important; }
.rent-sec-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.rent-sec-tools .el-checkbox { margin: 0; }
.rent-summary { position: sticky; top: 70px; }
.rent-summary .rent-sec-title { margin-bottom: 14px !important; }
.rent-summary .el-input-number { width: 100%; }
.rent-calc { border-top: 1px dashed #e5e7eb; padding-top: 10px; margin-bottom: 10px; font-size: 13px; color: #6b7280; text-align: center; }
.rent-calc b { color: #111827; }
.rent-summary .rent-total-box { min-height: 76px; }
.rent-summary-actions { display: grid; gap: 8px; margin-top: 6px; }
.rent-summary-actions .el-button + .el-button { margin-left: 0; }
.rent-summary-actions .el-button { white-space: normal; }
.rent-sec-title { display: flex; align-items: center; gap: 6px; font-weight: 600; margin-bottom: 10px !important; }
.rent-sec-title + .form-group, .rent-sec-title ~ .form-group { margin-bottom: 14px; }
.rent-total-box { background: #111827; color: #fff; border-radius: 10px; padding: 8px 16px; min-height: 58px; height: 100%;
    display: flex; flex-direction: column; justify-content: center; align-items: flex-end; text-align: right; }
.rent-total-box > small { font-size: 11px; opacity: .8; }
.rent-total-box > b { font-size: 26px; line-height: 1.1; }
.rent-total-extra { font-size: 11.5px; color: #a7f3d0; }
.rent-total-extra b { color: #fff; }
.rent-points-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; padding: 8px 14px !important; }
.rent-momentary { margin-right: 0 !important; height: 40px; display: flex !important; align-items: center; }
.rent-company-box { background: #fdf6e3; border: 1px solid #f0dca8; border-radius: 8px; padding: 10px 6px 2px; margin: 0; }
.rent-company-box .el-input__inner, .rent-company-box .el-input-group__append { background: #fff !important; }
.rent-company-box .control-label { color: #8a6d1f; font-weight: 600; }
.rent-points-box {
    border: 1px dashed #e6a23c;
    background: #fdf6ec;
    border-radius: 6px;
    padding: 8px 12px;
    font-size: 13px;
}
.rent-points-box .el-icon-star-on { color: #e6a23c; }
/* Reservar siempre el espacio del label de tarifa para evitar salto visual
   (CHECKIN #1: al seleccionar tarifa "se baja y ocupa más espacio"). */
.rate-display {
    min-height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 8px !important;
}
.rent-frequent { margin-top: 6px; padding: 6px 10px; border-radius: 6px; font-size: 12.5px; line-height: 1.45; }
.rent-frequent.is-frequent { background: #fff7e6; border: 1px solid #f5c26b; color: #7a4b00; }
.rent-frequent.is-new { background: #f1f5f9; border: 1px solid #dbe2ea; color: #475569; }
/* Botones del pie: en el celular bajan uno debajo del otro (Junior 29/12: la fila
   ensanchaba toda la página y se veía cortada a la izquierda). */
.rent-actions { gap: 8px; }
.rent-actions .el-button + .el-button { margin-left: 0; }
@media (max-width: 767px) {
    .rent-actions .el-button { flex: 1 1 100%; white-space: normal; }
}
</style>