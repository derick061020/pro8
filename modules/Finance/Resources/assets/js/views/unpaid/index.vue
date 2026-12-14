<template>
    <div>
        <div class="page-header pe-0">
            <h2>
                <a href="/finances/unpaid">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        style="margin-top: -5px;"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        class="icon icon-tabler icons-tabler-outline icon-tabler-calculator"
                    >
                        <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                        <path
                            d="M4 3m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z"
                        />
                        <path
                            d="M8 7m0 1a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1v1a1 1 0 0 1 -1 1h-6a1 1 0 0 1 -1 -1z"
                        />
                        <path d="M8 14l0 .01" />
                        <path d="M12 14l0 .01" />
                        <path d="M16 14l0 .01" />
                        <path d="M8 17l0 .01" />
                        <path d="M12 17l0 .01" />
                        <path d="M16 17l0 .01" />
                    </svg>
                </a>
            </h2>
            <ol class="breadcrumbs">
                <li class="active"><span> Cuentas por cobrar </span></li>
            </ol>
        </div>
        <div class="card tab-content-default row-new mb-0 pt-2 pt-md-0">
            <div class="card-body">
            <div class="h-auto">
                <!-- <h3 class="my-0">Cuentas por cobrar</h3> -->
                <div class="d-flex justify-content-between pb-0">
                    <div class="btn-filter-content">
                        <el-button
                            type="secondary"
                            class="btn-show-filter"
                            :class="{ shift: isVisible }"
                            @click="toggleInformation"
                        >
                            {{
                                isVisible
                                    ? "Ocultar filtros"
                                    : "Mostrar filtros"
                            }}
                        </el-button>
                    </div>
                    <el-dropdown :hide-on-click="false">
                        <el-button type="secondary">
                            Mostrar columnas<i
                                class="el-icon-arrow-down el-icon--right"
                            ></i>
                        </el-button>
                        <el-dropdown-menu slot="dropdown">
                            <el-dropdown-item v-for="col in availableColumns" :key="col.key">
                                <el-checkbox v-model="columns[col.key].visible" @change="saveColumnVisibility">{{ col.title }}</el-checkbox>
                            </el-dropdown-item>
                        </el-dropdown-menu>
                    </el-dropdown>
                </div>
            </div>
            <div class="card mb-0">
                <div>
                    <div class="row">
                        <div class="col-xl-12">
                            <section>
                                <div>
                                    <div class="row" v-if="isVisible">
                                        <div class="col-md-3">
                                            <div class="form-group">
                                                <label class="control-label"
                                                    >Sucursal</label
                                                >
                                                <el-select
                                                    v-model="
                                                        form.establishment_id
                                                    "
                                                    @change="loadUnpaid"
                                                >
                                                    <el-option
                                                        v-for="option in establishments"
                                                        :key="option.id"
                                                        :value="option.id"
                                                        :label="option.name"
                                                    ></el-option>
                                                </el-select>
                                            </div>
                                        </div>

                                        <div class="col-md-3 form-modern">
                                            <label class="control-label"
                                                >Periodo</label
                                            >
                                            <el-select
                                                v-model="form.period"
                                                @change="changePeriod"
                                            >
                                                <el-option
                                                    key="month"
                                                    value="month"
                                                    label="Por mes"
                                                ></el-option>
                                                <el-option
                                                    key="between_months"
                                                    value="between_months"
                                                    label="Entre meses"
                                                ></el-option>
                                                <el-option
                                                    key="date"
                                                    value="date"
                                                    label="Por fecha"
                                                ></el-option>
                                                <el-option
                                                    key="between_dates"
                                                    value="between_dates"
                                                    label="Entre fechas"
                                                ></el-option>
                                            </el-select>
                                        </div>

                                        <div class="col-md-3 form-modern">
                                            <label class="control-label">Tipo de fecha</label>
                                            <el-select
                                                v-model="form.date_type"
                                                @change="loadUnpaid"
                                            >
                                                <el-option
                                                    key="emission"
                                                    value="emission"
                                                    label="Fecha de emisión"
                                                    ></el-option>
                                                    <el-option
                                                    key="due"
                                                    value="due"
                                                    label="Fecha de vencimiento"
                                                    ></el-option>
                                                </el-select>
                                        </div>

                                        <template
                                            v-if="
                                                form.period === 'month' ||
                                                    form.period ===
                                                        'between_months'
                                            "
                                        >
                                            <div class="col-md-3">
                                                <label class="control-label"
                                                    >Mes de</label
                                                >
                                                <el-date-picker
                                                    v-model="form.month_start"
                                                    type="month"
                                                    @change="
                                                        changeDisabledMonths
                                                    "
                                                    value-format="yyyy-MM"
                                                    format="MM/yyyy"
                                                    :clearable="false"
                                                ></el-date-picker>
                                            </div>
                                        </template>
                                        <template
                                            v-if="
                                                form.period === 'between_months'
                                            "
                                        >
                                            <div class="col-md-3">
                                                <label class="control-label"
                                                    >Mes al</label
                                                >
                                                <el-date-picker
                                                    v-model="form.month_end"
                                                    type="month"
                                                    @change="loadUnpaid"
                                                    :picker-options="
                                                        pickerOptionsMonths
                                                    "
                                                    value-format="yyyy-MM"
                                                    format="MM/yyyy"
                                                    :clearable="false"
                                                ></el-date-picker>
                                            </div>
                                        </template>
                                        <template
                                            v-if="
                                                form.period === 'date' ||
                                                    form.period ===
                                                        'between_dates'
                                            "
                                        >
                                            <div class="col-md-3 form-modern">
                                                <label class="control-label"
                                                    >Fecha del</label
                                                >
                                                <el-date-picker
                                                    v-model="form.date_start"
                                                    type="date"
                                                    @change="
                                                        changeDisabledDates
                                                    "
                                                    value-format="yyyy-MM-dd"
                                                    format="dd/MM/yyyy"
                                                    :clearable="false"
                                                ></el-date-picker>
                                            </div>
                                        </template>
                                        <template
                                            v-if="
                                                form.period === 'between_dates'
                                            "
                                        >
                                            <div class="col-md-3 form-modern">
                                                <label class="control-label"
                                                    >Fecha al</label
                                                >
                                                <el-date-picker
                                                    v-model="form.date_end"
                                                    type="date"
                                                    :picker-options="
                                                        pickerOptionsDates
                                                    "
                                                    @change="loadUnpaid"
                                                    value-format="yyyy-MM-dd"
                                                    format="dd/MM/yyyy"
                                                    :clearable="false"
                                                ></el-date-picker>
                                            </div>
                                        </template>

                                        <div class="col-md-6 form-modern">
                                            <label class="control-label"
                                                >Cliente</label
                                            >
                                            <el-select
                                                @change="changeCustomerUnpaid"
                                                filterable
                                                clearable
                                                v-model="form.customer_id"
                                                placeholder="Seleccionar cliente"
                                            >
                                                <el-option
                                                    v-for="item in customers"
                                                    :key="item.id"
                                                    :label="item.name"
                                                    :value="item.id"
                                                ></el-option>
                                            </el-select>
                                        </div>

                                        <div class="col-md-3 form-modern" v-if="columns.estado.visible">
                                            <label class="control-label">Estado</label>
                                            <el-select
                                                v-model="form.estado"
                                                clearable
                                                placeholder="Seleccionar estado"
                                                @change="loadUnpaid"
                                            >
                                                <el-option label="Vigente" value="vigente"></el-option>
                                                <el-option label="Vencido" value="vencido"></el-option>
                                            </el-select>
                                        </div>

                                        <div
                                            v-if="typeUser == 'admin'"
                                            class="col-md-4 form-modern"
                                        >
                                            <label class="control-label"
                                                >Usuario</label
                                            >
                                            <el-select
                                                @change="changeUser"
                                                filterable
                                                clearable
                                                v-model="form.user_id"
                                                placeholder="Seleccionar usuario"
                                            >
                                                <el-option
                                                    v-for="item in users"
                                                    :key="item.id"
                                                    :label="item.name"
                                                    :value="item.id"
                                                ></el-option>
                                            </el-select>
                                        </div>

                                        <div class="col-lg-3 col-md-3">
                                            <div class="form-group">
                                                <label class="control-label"
                                                    >Plataforma</label
                                                >
                                                <el-select
                                                    v-model="
                                                        form.web_platform_id
                                                    "
                                                    clearable
                                                    @change="changeWebPlatform"
                                                >
                                                    <el-option
                                                        v-for="option in web_platforms"
                                                        :key="option.id"
                                                        :value="option.id"
                                                        :label="option.name"
                                                    ></el-option>
                                                </el-select>
                                            </div>
                                        </div>

                                        <div class="col-lg-3 col-md-3">
                                            <div class="form-group form-modern">
                                                <label class="control-label"
                                                    >Orden de compra</label
                                                >
                                                <el-input
                                                    @change="
                                                        changePurchaseOrder
                                                    "
                                                    v-model="
                                                        form.purchase_order
                                                    "
                                                    clearable
                                                ></el-input>
                                            </div>
                                        </div>

                                        <div class="col-md-2 form-modern">
                                            <label class="control-label"
                                                >Métodos de cobro
                                                <el-tooltip
                                                    class="item"
                                                    effect="dark"
                                                    content="Aplica a CPE"
                                                    placement="top-start"
                                                >
                                                    <i
                                                        class="fa fa-info-circle"
                                                    ></i>
                                                </el-tooltip>
                                            </label>
                                            <el-select
                                                @change="
                                                    changePaymentMethodType
                                                "
                                                filterable
                                                clearable
                                                v-model="
                                                    form.payment_method_type_id
                                                "
                                                placeholder="Seleccionar"
                                            >
                                                <el-option
                                                    v-for="item in payment_method_types"
                                                    :key="item.id"
                                                    :label="item.description"
                                                    :value="item.id"
                                                ></el-option>
                                            </el-select>
                                        </div>
                                    </div>

                                    <div class="row" v-loading="loading">
                                        <!-- Botones de exportación en una fila (se ajustan si no caben) -->
                                        <div class="col-12 mt-4">
                                            <div class="unpaid-actions">
                                                <el-button
                                                    type="success"
                                                    :disabled="!canExportResults"
                                                    @click.prevent="clickOpen()"
                                                >
                                                    <i class="fa fa-file-excel"></i>
                                                    Exportar Todo
                                                </el-button>
                                                <el-button
                                                    type="success"
                                                    :disabled="!canExportResults"
                                                    @click.prevent="clickDownload('excel')"
                                                >
                                                    <i class="fa fa-file-excel"></i>
                                                    Exportar Excel
                                                </el-button>
                                                <el-tooltip
                                                    class="item"
                                                    effect="dark"
                                                    content="Reporte por formas de pago (Días)"
                                                    placement="top-start"
                                                >
                                                    <el-button
                                                        type="primary"
                                                        :disabled="!canExportResults"
                                                        @click.prevent="clickDownloadPaymentMethod()"
                                                    >
                                                        <i class="fa fa-file-excel"></i>
                                                        Formas de pago (Días)
                                                    </el-button>
                                                </el-tooltip>
                                                <el-button
                                                    type="danger"
                                                    :disabled="!canExportResults"
                                                    @click.prevent="clickDownload('pdf')"
                                                >
                                                    <i class="fa fa-file-pdf"></i>
                                                    Exportar PDF
                                                </el-button>
                                            </div>
                                        </div>

                                        <!-- Totales como tarjetas (antes eran badges que se montaban sobre el texto) -->
                                        <div class="col-12 mt-3 mb-3">
                                            <div class="unpaid-totals">
                                                <div class="unpaid-total">
                                                    <span class="unpaid-total-label">Total comprobantes</span>
                                                    <span class="unpaid-total-value">{{ getTotalRowsUnpaid }}</span>
                                                </div>
                                                <div class="unpaid-total">
                                                    <span class="unpaid-total-label">Total facturado (PEN)</span>
                                                    <span class="unpaid-total-value">{{ getTotalAmountUnpaid }}</span>
                                                </div>
                                                <div class="unpaid-total">
                                                    <span class="unpaid-total-label">Saldo corriente (PEN)</span>
                                                    <span class="unpaid-total-value unpaid-total-highlight">{{ getCurrentBalance }}</span>
                                                </div>
                                                <div class="unpaid-total">
                                                    <span class="unpaid-total-label">Total facturado (USD)</span>
                                                    <span class="unpaid-total-value">{{ getTotalAmountUnpaidUsd }}</span>
                                                </div>
                                                <div class="unpaid-total">
                                                    <span class="unpaid-total-label">Saldo corriente (USD)</span>
                                                    <span class="unpaid-total-value unpaid-total-highlight">{{ getCurrentBalanceUsd }}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div class="col-md-12 position-relative">
                                        <div class="scroll-shadow shadow-left" v-show="showLeftShadow"></div>
                                        <div class="scroll-shadow shadow-right" v-show="showRightShadow"></div>

                                        <div class="table-responsive" ref="scrollContainer">
                                            <table class="table">
                                                <thead>
                                                    <tr>
                                                        <template v-for="col in visibleColumns">
                                                            <th v-if="col.key === 'date_of_issue'" :key="col.key">F.Emisión</th>
                                                            <th v-if="col.key === 'date_of_due'" :key="col.key">F.Vencimiento</th>
                                                            <th v-if="col.key === 'date_limit_payment'" :key="col.key">
                                                                F.Límite de Pago
                                                            </th>
                                                            <th v-if="col.key === 'number'" :key="col.key">Número</th>
                                                            <th v-if="col.key === 'customer'" :key="col.key">Cliente</th>
                                                            <th v-if="col.key === 'user'" :key="col.key">Usuario</th>
                                                            <th v-if="col.key === 'delay_payment'" :key="col.key">Días de retraso</th>
                                                            <th v-if="col.key === 'estado'" :key="col.key">Estado</th>
                                                            <th v-if="col.key === 'penalty'" :key="col.key">Penalidad</th>
                                                            <th v-if="col.key === 'guides'" :key="col.key">Guías</th>
                                                            <th v-if="col.key === 'web_platforms'" :key="col.key"
                                                                class="text-center"
                                                            >
                                                                Plataforma
                                                            </th>
                                                            <th v-if="col.key === 'purchase_order'" :key="col.key"
                                                            >
                                                                Orden de compra
                                                            </th>
                                                            <th v-if="col.key === 'portfolio'" :key="col.key">Ver Cartera</th>
                                                            <th v-if="col.key === 'currency_type'" :key="col.key">Moneda</th>
                                                            <th v-if="col.key === 'total_to_pay'" :key="col.key" class="text-end">
                                                                Por cobrar
                                                            </th>
                                                            <th v-if="col.key === 'total_credit_notes'" :key="col.key" class="text-end">
                                                                T. Nota Crédito
                                                            </th>
                                                            <th v-if="col.key === 'retention_amount'" :key="col.key"
                                                                class="text-center"
                                                            >
                                                                Monto retención
                                                            </th>
                                                            <th v-if="col.key === 'total'" :key="col.key" class="text-end">
                                                                Total
                                                            </th>
                                                            <th v-if="col.key === 'actions'" :key="col.key"></th>
                                                        </template>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    <template
                                                        v-for="(row,
                                                        index) in records"
                                                    >
                                                        <tr
                                                            v-if="
                                                                row.total_to_pay >
                                                                    0
                                                            "
                                                            :key="index"
                                                        >
                                                            <template v-for="col in visibleColumns">
                                                                <td v-if="col.key === 'date_of_issue'" :key="col.key">
                                                                    {{
                                                                        formatDate(
                                                                            row.date_of_issue
                                                                        )
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'date_of_due'" :key="col.key">
                                                                    {{
                                                                        row.date_of_due
                                                                            ? formatDate(
                                                                                  row.date_of_due
                                                                              )
                                                                            : "No tiene fecha de vencimiento."
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'date_limit_payment'" :key="col.key">
                                                                    {{
                                                                        row.date_limit_payment
                                                                            ? formatDate(
                                                                                  row.date_limit_payment
                                                                              )
                                                                            : "No tiene fecha límite."
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'number'" :key="col.key">
                                                                    {{
                                                                        row.number_full
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'customer'" :key="col.key">
                                                                    {{
                                                                        row.customer_name
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'user'" :key="col.key">
                                                                    {{
                                                                        row.username
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'delay_payment'" :key="col.key">
                                                                    {{
                                                                        row.delay_payment
                                                                            ? row.delay_payment
                                                                            : "No tiene días atrasados."
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'estado'" :key="col.key">
                                                                    {{ getEstado(row.date_limit_payment || row.date_of_due) }}
                                                                </td>
                                                                <td v-if="col.key === 'penalty'" :key="col.key">
                                                                    <el-popover
                                                                        placement="right"
                                                                        width="200"
                                                                        trigger="click"
                                                                    >
                                                                        <strong v-if="arrears_enabled"
                                                                            >Penalidad:
                                                                            {{
                                                                                row.arrears
                                                                            }}</strong
                                                                        >
                                                                        <span v-else class="text-muted"
                                                                            >Penalidad no activada
                                                                            (Configuración → Finanzas)</span
                                                                        >
                                                                        <el-button
                                                                            slot="reference"
                                                                        >
                                                                            <i
                                                                                class="fa fa-eye"
                                                                            ></i>
                                                                        </el-button>
                                                                    </el-popover>
                                                                </td>
                                                                <td v-if="col.key === 'guides'" :key="col.key">
                                                                    <template>
                                                                        <el-popover
                                                                            placement="right"
                                                                            width="400"
                                                                            trigger="click"
                                                                        >
                                                                            <el-table
                                                                                :data="
                                                                                    row.guides
                                                                                "
                                                                            >
                                                                                <el-table-column
                                                                                    width="120"
                                                                                    property="date_of_issue"
                                                                                    label="Fecha Emisión"
                                                                                ></el-table-column>
                                                                                <el-table-column
                                                                                    width="100"
                                                                                    property="number"
                                                                                    label="Número"
                                                                                ></el-table-column>
                                                                                <el-table-column
                                                                                    width="100"
                                                                                    property="date_of_shipping"
                                                                                    label="Fecha Envío"
                                                                                ></el-table-column>
                                                                                <el-table-column
                                                                                    fixed="right"
                                                                                    label="Descargas"
                                                                                    width="120"
                                                                                >
                                                                                    <template
                                                                                        slot-scope="scope"
                                                                                    >
                                                                                        <button
                                                                                            type="button"
                                                                                            class="btn btn-xs btn-info btn-shad btn-shad-text me-1"
                                                                                            @click.prevent="
                                                                                                clickDownloadDispatch(
                                                                                                    scope
                                                                                                        .row
                                                                                                        .download_external_xml
                                                                                                )
                                                                                            "
                                                                                        >
                                                                                            XML
                                                                                        </button>
                                                                                        <button
                                                                                            type="button"
                                                                                            class="btn btn-xs btn-info btn-shad btn-shad-text me-1"
                                                                                            @click.prevent="
                                                                                                clickDownloadDispatch(
                                                                                                    scope
                                                                                                        .row
                                                                                                        .download_external_pdf
                                                                                                )
                                                                                            "
                                                                                        >
                                                                                            PDF
                                                                                        </button>
                                                                                        <button
                                                                                            type="button"
                                                                                            class="btn btn-xs btn-info btn-shad btn-shad-text"
                                                                                            @click.prevent="
                                                                                                clickDownloadDispatch(
                                                                                                    scope
                                                                                                        .row
                                                                                                        .download_external_cdr
                                                                                                )
                                                                                            "
                                                                                        >
                                                                                            CDR
                                                                                        </button>
                                                                                    </template>
                                                                                </el-table-column>
                                                                            </el-table>
                                                                            <el-button
                                                                                slot="reference"
                                                                                icon="el-icon-view"
                                                                            ></el-button>
                                                                        </el-popover>
                                                                    </template>
                                                                </td>
                                                                <td v-if="col.key === 'web_platforms'" :key="col.key"
                                                                >
                                                                    <template
                                                                        v-for="(platform,
                                                                        i) in row.web_platforms"
                                                                        v-if="
                                                                            row.web_platforms !==
                                                                                undefined
                                                                        "
                                                                    >
                                                                        <label
                                                                            class="d-block"
                                                                            :key="i"
                                                                            >{{
                                                                                platform.name
                                                                            }}</label
                                                                        >
                                                                    </template>
                                                                </td>
                                                                <td v-if="col.key === 'purchase_order'" :key="col.key"
                                                                >
                                                                    {{
                                                                        row.purchase_order
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'portfolio'" :key="col.key">
                                                                    <el-popover
                                                                        placement="right"
                                                                        width="300"
                                                                        trigger="click"
                                                                    >
                                                                        <p>
                                                                            Saldo
                                                                            actual:
                                                                            <span
                                                                                class="custom-badge"
                                                                                >{{
                                                                                    formatDecimal(row.total_to_pay)
                                                                                }}</span
                                                                            >
                                                                        </p>
                                                                        <p>
                                                                            Fecha
                                                                            ultimo
                                                                            pago:
                                                                            <span
                                                                                class="custom-badge"
                                                                                >{{
                                                                                    row.date_payment_last
                                                                                        ? row.date_payment_last
                                                                                        : "No registra pagos."
                                                                                }}</span
                                                                            >
                                                                        </p>

                                                                        <el-button
                                                                            icon="el-icon-view"
                                                                            slot="reference"
                                                                        ></el-button>
                                                                    </el-popover>
                                                                </td>
                                                                <td v-if="col.key === 'currency_type'" :key="col.key">
                                                                    {{
                                                                        row.currency_type_id
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'total_to_pay'" :key="col.key"
                                                                    class="text-end text-danger"
                                                                >
                                                                    {{
                                                                        formatDecimal(row.total_to_pay)
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'total_credit_notes'" :key="col.key"
                                                                    class="text-center"
                                                                >
                                                                    <template
                                                                        v-if="
                                                                            row.type ==
                                                                                'document'
                                                                        "
                                                                    >
                                                                        {{
                                                                            formatDecimal(row.total_credit_notes)
                                                                        }}
                                                                    </template>
                                                                    <template
                                                                        v-else
                                                                    >
                                                                        -
                                                                    </template>
                                                                </td>
                                                                <td v-if="col.key === 'retention_amount'" :key="col.key"
                                                                    class="text-center"
                                                                >
                                                                    {{
                                                                        row.type ==
                                                                        "document"
                                                                            ? formatDecimal(row.retention_amount)
                                                                            : "-"
                                                                    }}
                                                                </td>
                                                                <td v-if="col.key === 'total'" :key="col.key"
                                                                    class="text-end"
                                                                >
                                                                    {{ formatDecimal(row.total) }}
                                                                </td>
                                                                <td v-if="col.key === 'actions'" :key="col.key"
                                                                    class="text-end"
                                                                >
                                                                    <template
                                                                        v-if="
                                                                            row.type ===
                                                                                'document'
                                                                        "
                                                                    >
                                                                        <button
                                                                            type="button"
                                                                            style="min-width: 41px"
                                                                            class="btn btn-xs btn-info btn-shad btn-shad-text m-1__2"
                                                                            @click.prevent="
                                                                                clickDocumentPayment(
                                                                                    row.id
                                                                                )
                                                                            "
                                                                        >
                                                                            Pagos
                                                                        </button>
                                                                    </template>
                                                                    <template
                                                                        v-else
                                                                    >
                                                                        <button
                                                                            type="button"
                                                                            style="min-width: 41px"
                                                                            class="btn btn-xs btn-info btn-shad btn-shad-text m-1__2"
                                                                            @click.prevent="
                                                                                clickSaleNotePayment(
                                                                                    row.id
                                                                                )
                                                                            "
                                                                        >
                                                                            Pagos
                                                                        </button>
                                                                    </template>
                                                                </td>
                                                            </template>
                                                        </tr>
                                                    </template>
                                                </tbody>
                                            </table>
                                            <div>
                                                <el-pagination
                                                    @current-change="
                                                        loadUnpaid()
                                                    "
                                                    layout="total, prev, pager, next"
                                                    :total="pagination.total"
                                                    :current-page.sync="
                                                        pagination.current_page
                                                    "
                                                    :page-size="
                                                        pagination.per_page
                                                    "
                                                >
                                                </el-pagination>
                                            </div>
                                        </div>
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
            </div>            
            <document-payments
                :showDialog.sync="showDialogDocumentPayments"
                :documentId="recordId"
                :external="true"
                :configuration="this.configuration"
            ></document-payments>

            <sale-note-payments
                :showDialog.sync="showDialogSaleNotePayments"
                :documentId="recordId"
                :external="true"
                :configuration="this.configuration"
            ></sale-note-payments>
        </div>
    </div>
</template>

<script>
import DocumentPayments from "@views/documents/partials/payments.vue";
import SaleNotePayments from "@views/sale_notes/partials/payments.vue";
// import DataTable from '../../components/DataTableWithoutPaging.vue'
import queryString from "query-string";
import { decimalQuantity } from "@mixins/decimal-quantity";
import { columnVisibility } from '@mixins/column-visibility'

export default {
    mixins: [decimalQuantity, columnVisibility('unpaid_index', { legacyKey: 'columnVisibilityUnpaid' })],
    props: ["typeUser", "configuration"],
    components: { DocumentPayments, SaleNotePayments },
    data() {
        return {
            isVisible: false,
            // Configuración → Finanzas → "Aplicar penalidad a los pagos vencidos".
            arrears_enabled: false,
            // Totales de todo el filtro calculados en el servidor
            totals: null,
            resource: "finances/unpaid",
            form: {
            },
            customers: [],
            recordId: null,
            records: [],
            establishments: [],
            web_platforms: [],
            pickerOptionsDates: {
                disabledDate: time => {
                    time = moment(time).format("YYYY-MM-DD");
                    return this.form.date_start > time;
                }
            },
            pickerOptionsMonths: {
                disabledDate: time => {
                    time = moment(time).format("YYYY-MM");
                    return this.form.month_start > time;
                }
            },
            showDialogDocumentPayments: false,
            showDialogSaleNotePayments: false,
            users: [],
            payment_method_types: [],
            pagination: {},
            loading: false,
            columns: {
                date_of_issue:      { title: "F.Emisión", visible: true, order: 0 },
                date_of_due:        { title: "F.Vencimiento", visible: true, order: 1 },
                date_limit_payment: { title: "F.Límite de Pago", visible: true, order: 2 },
                number:             { title: "Número", visible: true, order: 3 },
                customer:           { title: "Cliente", visible: true, order: 4 },
                user:               { title: "Usuario", visible: true, order: 5 },
                delay_payment:      { title: "Días de retraso", visible: true, order: 6 },
                estado:             { title: "Estado", visible: false, order: 7 },
                penalty:            { title: "Penalidad", visible: true, order: 8 },
                guides:             { title: "Guías", visible: true, order: 9 },
                web_platforms:      { title: "Plataformas web", visible: false, order: 10 },
                purchase_order:     { title: "Orden de compra", visible: false, order: 11 },
                portfolio:          { title: "Ver Cartera", visible: true, order: 12 },
                currency_type:      { title: "Moneda", visible: true, order: 13 },
                total_to_pay:       { title: "Por cobrar", visible: true, order: 14 },
                total_credit_notes: { title: "T. Nota Crédito", visible: true, order: 15 },
                retention_amount:   { title: "Monto Retención", visible: true, order: 16 },
                total:              { title: "Total", visible: true, order: 17 },
                actions:            { title: "Acciones", visible: true, order: 18 },
            },
            showLeftShadow: false,
            showRightShadow: false,
        };
    },
    async created() {
        this.loadColumnVisibility();

        this.$eventHub.$on("reloadDataUnpaid", () => {
            this.loadUnpaid();
        });

        await this.initForm();
        await this.filter();
        await this.changePeriod();
    },
    computed: {
        availableColumns() {
            return this.orderedColumns;
        },
        visibleColumns() {
            return this.availableColumns.filter(col => col.visible);
        },
        getCurrentBalance() {
            if (this.totals) return Number(this.totals.total_to_pay_pen).toFixed(2);
            const self = this;
            let source = [];
            if (self.form.customer_id) {
                source = _.filter(self.records, function(item) {
                    return (
                        item.total_to_pay > 0 &&
                        item.customer_id == self.form.customer_id &&
                        item.currency_type_id == "PEN"
                    );
                });
            } else {
                source = _.filter(this.records, function(item) {
                    return (
                        item.total_to_pay > 0 && item.currency_type_id == "PEN"
                    );
                });
            }

            return _.sumBy(source, function(item) {
                return parseFloat(item.total_to_pay);
            }).toFixed(2);
        },
        getCurrentBalanceUsd() {
            if (this.totals) return Number(this.totals.total_to_pay_usd).toFixed(2);
            const self = this;
            let source = [];
            if (self.form.customer_id) {
                source = _.filter(self.records, function(item) {
                    return (
                        item.total_to_pay > 0 &&
                        item.customer_id == self.form.customer_id &&
                        item.currency_type_id == "USD"
                    );
                });
            } else {
                source = _.filter(this.records, function(item) {
                    return (
                        item.total_to_pay > 0 && item.currency_type_id == "USD"
                    );
                });
            }

            return _.sumBy(source, function(item) {
                return parseFloat(item.total_to_pay);
            }).toFixed(2);
        },
        getTotalRowsUnpaid() {
            if (this.totals) return this.totals.count;
            const self = this;

            if (self.form.customer_id) {
                return _.filter(self.records, function(item) {
                    return (
                        item.total_to_pay > 0 &&
                        item.customer_id == self.form.customer_id
                    );
                }).length;
            } else {
                return _.filter(this.records, function(item) {
                    return item.total_to_pay > 0;
                }).length;
            }
        },
        getTotalAmountUnpaid() {
            if (this.totals) return Number(this.totals.total_pen).toFixed(2);
            const self = this;
            let source = [];
            if (self.form.customer_id) {
                source = _.filter(self.records, function(item) {
                    return (
                        item.total_to_pay > 0 &&
                        item.customer_id == self.form.customer_id &&
                        item.currency_type_id == "PEN"
                    );
                });
            } else {
                source = _.filter(this.records, function(item) {
                    return (
                        item.total_to_pay > 0 && item.currency_type_id == "PEN"
                    );
                });
            }

            return _.sumBy(source, function(item) {
                return parseFloat(item.total);
            }).toFixed(2);
        },
        getTotalAmountUnpaidUsd() {
            if (this.totals) return Number(this.totals.total_usd).toFixed(2);
            const self = this;
            let source = [];
            if (self.form.customer_id) {
                source = _.filter(self.records, function(item) {
                    return (
                        item.total_to_pay > 0 &&
                        item.customer_id == self.form.customer_id &&
                        item.currency_type_id == "USD"
                    );
                });
            } else {
                source = _.filter(this.records, function(item) {
                    return (
                        item.total_to_pay > 0 && item.currency_type_id == "USD"
                    );
                });
            }

            return _.sumBy(source, function(item) {
                return parseFloat(item.total);
            }).toFixed(2);
        },
        canExportResults() {
            return this.getTotalRowsUnpaid > 0;
        }
    },
    async mounted() {
        this.$nextTick(() => {
            const el = this.$refs.scrollContainer;
            if (el) {
                el.addEventListener('scroll', this.checkScrollShadows);
                this.checkScrollShadows();
            }
        });
    },
    methods: {
        checkScrollShadows() {
            const el = this.$refs.scrollContainer;
            if (!el) return;
            
            const scrollLeft = el.scrollLeft;
            const scrollRight = el.scrollWidth - el.clientWidth - scrollLeft;
            
            this.showLeftShadow = scrollLeft > 1;
            this.showRightShadow = scrollRight > 1;
        },
        getEstado(date_of_due) {
            if (!date_of_due) return "Vigente";
            const hoy = moment().startOf('day');
            const vencimiento = moment(date_of_due, ['YYYY-MM-DD', 'DD/MM/YYYY', 'YYYY/MM/DD', 'DD-MM-YYYY']).startOf('day');
            return vencimiento.isBefore(hoy) ? "Vencido" : "Vigente";
        },
        formatDate(date) {
            if (!date) return null;
            const parsedDate = moment(date, ['YYYY/MM/DD', 'YYYY-MM-DD', 'DD/MM/YYYY', 'DD-MM-YYYY']);
            return parsedDate.isValid()
                ? parsedDate.format("DD-MM-YYYY")
                : null;
        },
        toggleInformation() {
            this.isVisible = !this.isVisible;
        },
        changePaymentMethodType() {
            this.loadUnpaid();
        },
        initForm() {
            this.form = {
                establishment_id: null,
                period: "between_dates",
                date_start: moment().format("YYYY-MM-DD"),
                date_end: moment().format("YYYY-MM-DD"),
                month_start: moment().format("YYYY-MM"),
                month_end: moment().format("YYYY-MM"),
                customer_id: null,
                user_id: null,
                payment_method_type_id: null,
                date_type: "emission",
            };
        },
        async filter() {
            await this.$http
                .get(`/${this.resource}/filter`, this.form)
                .then(response => {
                    this.establishments = response.data.establishments;
                    this.customers = response.data.customers;
                    const offices = this.establishments.filter(
                        option => Number(option.id) !== 0
                    );
                    this.form.establishment_id =
                        offices.length > 0 ? offices[0].id : null;
                    this.users = response.data.users;
                    this.payment_method_types =
                        response.data.payment_method_types;
                    this.web_platforms = response.data.web_platforms;
                });
        },
        customIndex(index) {
            return (
                this.pagination.per_page * (this.pagination.current_page - 1) +
                index +
                1
            );
        },
        async loadUnpaid() {
            this.loading = true;

            await this.$http
                .get(`/${this.resource}/records?${this.getQueryParameters()}`)
                .then(response => {
                    this.records = response.data.data;
                    this.pagination = response.data.meta;
                    this.pagination.per_page = parseInt(
                        response.data.meta.per_page
                    );
                    this.totals = response.data.totals || null;
                    const setting = response.data.configuration || {};
                    this.arrears_enabled = !!setting.apply_arrears;
                    this.records.sort(function(a, b) {
                        return (
                            parseFloat(a.delay_payment) -
                            parseFloat(b.delay_payment)
                        );
                    });
                    this.records = this.records.map(r => {
                        if (setting.apply_arrears) {
                            r.arrears = parseFloat(
                                r.delay_payment * setting.arrears_amount
                            ).toFixed(2);
                        } else {
                            r.arrears = 0;
                        }
                        return r;
                    });
                })
                .catch(error => {})
                .then(() => {
                    this.loading = false;
                });
        },
        getQueryParameters() {
            return queryString.stringify({
                page: this.pagination.current_page,
                limit: this.limit,
                ...this.form
            });
        },
        clickDocumentPayment(recordId) {
            this.recordId = recordId;
            this.showDialogDocumentPayments = true;
        },
        clickSaleNotePayment(recordId) {
            this.recordId = recordId;
            this.showDialogSaleNotePayments = true;
        },
        clickDownloadDispatch(download) {
            window.open(download, "_blank");
        },
        clickDownload(type) {
            if (!this.canExportResults) {
                return;
            }

            let query = queryString.stringify({
                ...this.form
            });

            if (type == "pdf") {
                return window.open(
                    `/${this.resource}/${type}/?${query}`,
                    "_blank"
                );
            }

            window.open(`/reports/no_paid/${type}/?${query}`, "_blank");
        },
        clickDownloadPaymentMethod() {
            if (!this.canExportResults) {
                return;
            }

            let query = queryString.stringify({
                ...this.form
            });
            window.open(
                `/${this.resource}/report-payment-method-days?${query}`,
                "_blank"
            );
        },
        clickOpen() {
            if (!this.canExportResults) {
                return;
            }
            window.open(`/${this.resource}/unpaidall`, "_blank");
        },
        changeCustomerUnpaid() {
            // if (this.form.customer_id) {

            this.loadUnpaid();
            /*this.records = _.filter(this.records_base, {
                    customer_id: this.selected_customer
                    });*/
            // } else {
            //     this.records = []
            // }
        },
        changeUser() {
            this.loadUnpaid();
        },
        changePurchaseOrder() {
            if (
                this.form.purchase_order !== undefined &&
                this.form.purchase_order.length > 3
            ) {
                this.loadUnpaid();
            }
        },
        changeWebPlatform() {
            this.loadUnpaid();
        },
        changeDisabledDates() {
            if (this.form.date_end < this.form.date_start) {
                this.form.date_end = this.form.date_start;
            }
            this.loadUnpaid();
        },
        changeDisabledMonths() {
            if (this.form.month_end < this.form.month_start) {
                this.form.month_end = this.form.month_start;
            }
            this.loadUnpaid();
        },
        changePeriod() {
            if (this.form.period === "month") {
                this.form.month_start = moment().format("YYYY-MM");
                this.form.month_end = moment().format("YYYY-MM");
            }
            if (this.form.period === "between_months") {
                this.form.month_start = moment()
                    .startOf("year")
                    .format("YYYY-MM"); //'2019-01';
                this.form.month_end = moment()
                    .endOf("year")
                    .format("YYYY-MM");
            }
            if (this.form.period === "date") {
                this.form.date_start = moment().format("YYYY-MM-DD");
                this.form.date_end = moment().format("YYYY-MM-DD");
            }
            if (this.form.period === "between_dates") {
                this.form.date_start = moment()
                    .startOf("month")
                    .format("YYYY-MM-DD");
                this.form.date_end = moment()
                    .endOf("month")
                    .format("YYYY-MM-DD");
            }
            this.loadUnpaid();
        }
    }
};
</script>

<style scoped>
.unpaid-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
}
.unpaid-actions .el-button {
    margin: 0 !important;
}
.unpaid-totals {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    gap: 10px;
}
.unpaid-total {
    display: flex;
    flex-direction: column;
    padding: 10px 14px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    background: #fff;
}
.unpaid-total-label {
    font-size: 12px;
    color: #6b7280;
}
.unpaid-total-value {
    font-size: 18px;
    font-weight: 600;
    color: #111827;
}
.unpaid-total-highlight {
    color: #dc2626;
}
</style>
