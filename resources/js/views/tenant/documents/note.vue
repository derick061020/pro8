<template>
    <div>
        <div class="page-header pr-0">
            <h2><a href="/documents">
                <svg xmlns="http://www.w3.org/2000/svg" style="margin-top: -5px;"  width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-file-text">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                    <polyline points="14 2 14 8 20 8"></polyline>
                    <line x1="16" y1="13" x2="8" y2="13"></line>
                    <line x1="16" y1="17" x2="8" y2="17"></line>
                    <polyline points="10 9 9 9 8 9"></polyline>
                </svg>
            </a></h2>
            <ol class="breadcrumbs">
                <li class="active" v-if="isExternal"><span> Nueva Nota - Comprobante externo </span></li>
                <li class="active" v-else><span> Nueva Nota ({{ document.series }}-{{ document.number }}) </span></li>
            </ol>
        </div>
        <div class="card tab-content-default row-new mb-0 pt-2 pt-md-0 mt-4" v-loading="loading">
        <!-- <div class="card-header bg-info">
            Nueva Nota ({{ document.series }}-{{ document.number }})
        </div> -->
        <div class="tab-content tab-content-default card-body">
            <div class="invoice">
            <form autocomplete="off" @submit.prevent="submit">
                <div class="form-body">
                    <div class="row" v-if="!isExternal">
                        <div class="col-md-12 text-right">
                            <el-checkbox v-model="is_contingency" @change="changeDocumentType">¿Es comprobante de
                                contigencia?
                            </el-checkbox>
                        </div>
                    </div>
                    <!-- nota de un comprobante emitido en otro sistema -->
                    <template v-if="isExternal">
                        <!-- un OSE valida el comprobante de referencia contra sus propios registros -->
                        <!-- dentro de la grilla para quedar alineados con los campos -->
                        <div class="row">
                            <div class="col-12">
                                <el-alert class="mt-3 mb-3" type="warning" show-icon :closable="false"
                                          title="El comprobante a modificar debe haber sido validado por el mismo canal que esta empresa usa hoy (SUNAT u OSE)"
                                          description="Si fue validado por SUNAT y ahora la empresa envía por OSE, o por un OSE distinto, la nota podría ser rechazada: cada OSE solo reconoce los comprobantes que él mismo validó."></el-alert>
                                <h5 class="mb-3"><b>Comprobante a modificar</b> <small class="text-muted">(emitido en otro sistema)</small></h5>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-lg-3 col-md-6">
                                <div class="form-group">
                                    <label class="control-label">Tipo de comprobante</label>
                                    <el-select v-model="affected.document_type_id" @change="changeAffectedDocumentType">
                                        <el-option value="01" label="FACTURA ELECTRÓNICA"></el-option>
                                        <el-option value="03" label="BOLETA DE VENTA ELECTRÓNICA"></el-option>
                                    </el-select>
                                </div>
                            </div>
                            <div class="col-lg-3 col-md-6">
                                <div class="form-group">
                                    <label class="control-label">Serie y correlativo</label>
                                    <div class="d-flex align-items-center">
                                        <el-input v-model="affected.series" maxlength="4" style="width: 45%"
                                                  :placeholder="affected.document_type_id === '01' ? 'F001' : 'B001'"
                                                  @input="affected.series = (affected.series || '').toUpperCase()"></el-input>
                                        <span class="mx-2">-</span>
                                        <el-input v-model="affected.number" maxlength="8" style="width: 55%"
                                                  placeholder="Correlativo"
                                                  @input="affected.number = (affected.number || '').replace(/\D/g, '')"></el-input>
                                    </div>
                                </div>
                            </div>
                            <div class="col-lg-2 col-md-4">
                                <div class="form-group">
                                    <label class="control-label">Fecha de emisión</label>
                                    <el-date-picker v-model="affected.date_of_issue" type="date" value-format="yyyy-MM-dd"
                                                    :clearable="false" @change="changeAffectedDateOfIssue"></el-date-picker>
                                </div>
                            </div>
                            <div class="col-lg-2 col-md-4">
                                <div class="form-group" :class="{'has-danger': errors.currency_type_id}">
                                    <label class="control-label">Moneda</label>
                                    <el-select v-model="form.currency_type_id" @change="changeCurrencyType"
                                               :disabled="form.items.length > 0">
                                        <el-option v-for="option in currency_types" :key="option.id" :value="option.id"
                                                   :label="option.description"></el-option>
                                    </el-select>
                                </div>
                            </div>
                            <div class="col-lg-2 col-md-4">
                                <div class="form-group" :class="{'has-danger': errors.exchange_rate_sale}">
                                    <label class="control-label">Tipo de cambio
                                        <el-tooltip class="item" effect="dark" placement="top-end"
                                                    content="Tipo de cambio SUNAT de la fecha de emisión del comprobante">
                                            <i class="fa fa-info-circle"></i>
                                        </el-tooltip>
                                    </label>
                                    <el-input v-model="form.exchange_rate_sale"></el-input>
                                    <small class="form-control-feedback" v-if="errors.exchange_rate_sale"
                                           v-text="errors.exchange_rate_sale[0]"></small>
                                </div>
                            </div>
                            <div class="col-lg-6 col-md-12">
                                <div class="form-group" :class="{'has-danger': errors.customer_id}">
                                    <label class="control-label">Cliente
                                        <a href="#" class="ms-2" @click.prevent="showDialogNewPerson = true">[+ Nuevo cliente]</a>
                                    </label>
                                    <el-select v-model="form.customer_id" filterable remote
                                               placeholder="Escriba el nombre o número de documento del cliente"
                                               :remote-method="searchRemoteCustomers"
                                               :loading="loading_search_customers">
                                        <el-option v-for="option in customers" :key="option.id" :value="option.id"
                                                   :label="option.description"></el-option>
                                    </el-select>
                                    <small class="form-control-feedback" v-if="errors.customer_id"
                                           v-text="errors.customer_id[0]"></small>
                                </div>
                            </div>
                        </div>

                        <hr class="my-3">

                        <div class="row">
                            <div class="col-12 d-flex justify-content-between align-items-center flex-wrap mb-3">
                                <h5 class="mb-0"><b>{{ isDebitNote ? 'Nota de débito' : 'Nota de crédito' }} a emitir</b></h5>
                                <el-checkbox v-model="is_contingency" @change="changeDocumentType">¿Es comprobante de contigencia?</el-checkbox>
                            </div>
                        </div>
                        <div class="row">
                            <div class="col-lg-2 col-md-4">
                                <div class="form-group" :class="{'has-danger': errors.document_type_id}">
                                    <label class="control-label">Tipo de nota</label>
                                    <el-select v-model="form.document_type_id" @change="changeDocumentType">
                                        <el-option v-for="option in document_types" :key="option.id" :value="option.id"
                                                   :label="option.description"></el-option>
                                    </el-select>
                                </div>
                            </div>
                            <div class="col-lg-2 col-md-4">
                                <div class="form-group" :class="{'has-danger': errors.series_id}">
                                    <label class="control-label">Serie de la nota</label>
                                    <el-select v-model="form.series_id">
                                        <el-option v-for="option in series" :key="option.id" :value="option.id"
                                                   :label="option.number"></el-option>
                                    </el-select>
                                    <small class="form-control-feedback" v-if="errors.series_id"
                                           v-text="errors.series_id[0]"></small>
                                </div>
                            </div>
                            <div class="col-lg-3 col-md-4">
                                <div class="form-group" v-if="isDebitNote" :class="{'has-danger': errors['note.note_debit_type_id']}">
                                    <label class="control-label">Motivo (tipo de nota de débito)</label>
                                    <el-select v-model="form.note_credit_or_debit_type_id" @change="changeNoteDebitType">
                                        <el-option v-for="option in note_debit_types" :key="option.id"
                                                   :value="option.id" :label="option.description"></el-option>
                                    </el-select>
                                    <small class="form-control-feedback" v-if="errors['note.note_debit_type_id']"
                                           v-text="errors['note.note_debit_type_id'][0]"></small>
                                </div>
                                <div class="form-group" v-else :class="{'has-danger': errors['note.note_credit_type_id']}">
                                    <label class="control-label">Motivo (tipo de nota de crédito)</label>
                                    <el-select v-model="form.note_credit_or_debit_type_id" filterable
                                               placeholder="Buscar tipo" @change="changeNoteCreditType">
                                        <el-option v-for="option in noteCreditTypes" :key="option.id"
                                                   :value="option.id" :label="option.description"></el-option>
                                    </el-select>
                                    <small class="form-control-feedback" v-if="errors['note.note_credit_type_id']"
                                           v-text="errors['note.note_credit_type_id'][0]"></small>
                                </div>
                            </div>
                            <div class="col-lg-2 col-md-6">
                                <div class="form-group" :class="{'has-danger': errors.date_of_issue}">
                                    <label class="control-label">Fecha de la nota</label>
                                    <el-date-picker v-model="form.date_of_issue" type="date" value-format="yyyy-MM-dd"
                                                    :clearable="false"></el-date-picker>
                                    <small class="form-control-feedback" v-if="errors.date_of_issue"
                                           v-text="errors.date_of_issue[0]"></small>
                                </div>
                            </div>
                            <div class="col-lg-3 col-md-6">
                                <div class="form-group">
                                    <label class="control-label">Formato de PDF</label>
                                    <el-select v-model="form.actions.format_pdf">
                                        <el-option key="a4" value="a4" label="Tamaño A4"></el-option>
                                        <el-option key="ticket" value="ticket" label="Tamaño Ticket"></el-option>
                                    </el-select>
                                </div>
                            </div>
                            <div class="col-lg-8 col-md-12">
                                <div class="form-group" :class="{'has-danger': errors['note.note_description']}">
                                    <label class="control-label">Descripción / sustento</label>
                                    <el-input v-model="form.note_description"
                                              :placeholder="isDebitNote ? 'Ej. Intereses por mora' : 'Ej. Anulación de la operación'"></el-input>
                                    <small class="form-control-feedback" v-if="errors['note.note_description']"
                                           v-text="errors['note.note_description'][0]"></small>
                                </div>
                            </div>
                            <div class="col-lg-4 col-md-12">
                                <div class="form-group" :class="{'has-danger': errors.purchase_order}">
                                    <label class="control-label">Orden Compra</label>
                                    <el-input v-model="form.purchase_order"></el-input>
                                </div>
                            </div>
                        </div>
                    </template>
                    <div class="row" v-if="!isExternal">
                        <div class="col-md-2">
                            <div class="form-group" :class="{'has-danger': errors.document_type_id}">
                                <label class="control-label">Tipo comprobante</label>
                                <el-select v-model="form.document_type_id" @change="changeDocumentType">
                                    <el-option v-for="option in document_types" :key="option.id" :value="option.id"
                                               :label="option.description"></el-option>
                                </el-select>
                                <small class="form-control-feedback" v-if="errors.document_type_id"
                                       v-text="errors.document_type_id[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="form-group" :class="{'has-danger': errors.series_id}">
                                <label class="control-label">Serie</label>
                                <el-select v-model="form.series_id">
                                    <el-option v-for="option in series" :key="option.id" :value="option.id"
                                               :label="option.number"></el-option>
                                </el-select>
                                <small class="form-control-feedback" v-if="errors.series_id"
                                       v-text="errors.series_id[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <template v-if="form.document_type_id === '08'">
                                <div class="form-group" :class="{'has-danger': errors['note.note_debit_type_id']}">
                                    <label class="control-label">Tipo nota de débito</label>
                                    <el-select v-model="form.note_credit_or_debit_type_id"
                                               @change="changeNoteDebitType">
                                        <el-option v-for="option in note_debit_types" :key="option.id"
                                                   :value="option.id" :label="option.description"></el-option>
                                    </el-select>
                                    <small class="form-control-feedback" v-if="errors['note.note_debit_type_id']"
                                           v-text="errors['note.note_debit_type_id'][0]"></small>
                                </div>
                            </template>
                            <template v-else>
                                <div class="form-group" :class="{'has-danger': errors['note.note_credit_type_id']}">
                                    <label class="control-label">Tipo nota de crédito</label>
                                    <el-select v-model="form.note_credit_or_debit_type_id"
                                               filterable
                                               placeholder="Buscar tipo"
                                               @change="changeNoteCreditType">
                                        <el-option v-for="option in noteCreditTypes" :key="option.id"
                                                   :value="option.id"
                                                   :label="option.description"></el-option>
                                    </el-select>
                                    <small class="form-control-feedback" v-if="errors['note.note_credit_type_id']"
                                           v-text="errors['note.note_credit_type_id'][0]"></small>
                                </div>
                            </template>
                        </div>
                        <div class="col-lg-4 col-md-6">
                            <div class="form-group" :class="{'has-danger': errors['note.note_description']}">
                                <label class="control-label">Descripción</label>
                                <el-input v-model="form.note_description"></el-input>
                                <small class="form-control-feedback" v-if="errors['note.note_description']"
                                       v-text="errors['note.note_description'][0]"></small>
                            </div>
                        </div>
                        <div class="col-lg-2 col-md-6">
                            <div class="form-group">
                                <label class="control-label">Formato de PDF</label>
                                <el-select v-model="form.actions.format_pdf">
                                    <el-option key="a4" value="a4" label="Tamaño A4"></el-option>
                                    <el-option key="ticket" value="ticket" label="Tamaño Ticket"></el-option>
                                </el-select>
                            </div>
                        </div>
                    </div>
                    <div class="row" v-if="!isExternal">
                        <div class="col-md-6">
                            <div class="form-group" :class="{'has-danger': errors.customer_id}">
                                <label class="control-label">Cliente</label>
                                <el-select v-model="form.customer_id" filterable :disabled="true">
                                    <el-option v-for="option in customers" :key="option.id" :value="option.id"
                                               :label="option.description"></el-option>
                                </el-select>
                                <small class="form-control-feedback" v-if="errors.customer_id"
                                       v-text="errors.customer_id[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="form-group" :class="{'has-danger': errors.currency_type_id}">
                                <label class="control-label">Moneda</label>
                                <el-select v-model="form.currency_type_id" :disabled="true">
                                    <el-option v-for="option in currency_types" :key="option.id" :value="option.id"
                                               :label="option.description"></el-option>
                                </el-select>
                                <small class="form-control-feedback" v-if="errors.currency_type_id"
                                       v-text="errors.currency_type_id[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="form-group" :class="{'has-danger': errors.date_of_issue}">
                                <label class="control-label">Fec. Emisión</label>
                                <el-date-picker v-model="form.date_of_issue" type="date" value-format="yyyy-MM-dd"
                                                :clearable="false" @change="changeDateOfIssue"></el-date-picker>
                                <small class="form-control-feedback" v-if="errors.date_of_issue"
                                       v-text="errors.date_of_issue[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="form-group" :class="{'has-danger': errors.purchase_order}">
                                <label class="control-label">Orden Compra</label>
                                <el-input v-model="form.purchase_order"></el-input>
                                <small class="form-control-feedback" v-if="errors.purchase_order"
                                       v-text="errors.purchase_order[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-2">
                            <div class="form-group" :class="{'has-danger': errors.exchange_rate_sale}">
                                <label class="control-label">Tipo de cambio
                                    <el-tooltip class="item" effect="dark"
                                                content="Tipo de cambio del día, extraído de SUNAT" placement="top-end">
                                        <i class="fa fa-info-circle"></i>
                                    </el-tooltip>
                                </label>
                                <el-input v-model="form.exchange_rate_sale"></el-input>
                                <small class="form-control-feedback" v-if="errors.exchange_rate_sale"
                                       v-text="errors.exchange_rate_sale[0]"></small>
                            </div>
                        </div>
                        <div class="col-md-4 custom-mt-button" v-if="isCreditNote && hasDiscounts">
                            <div class="form-group">
                                <el-popover
                                    placement="right"
                                    width="700"
                                    trigger="click">

                                    <div class="table-responsive"
                                         style="max-height: 450px;overflow: scroll;max-width: 700px">
                                        <table class="table">
                                            <thead>
                                            <tr>
                                                <th>#</th>
                                                <th>Descripción</th>
                                                <th>Cantidad</th>
                                                <th>P. Unitario</th>
                                                <th>Descuento</th>
                                                <th>Total</th>
                                            </tr>
                                            </thead>
                                            <tbody>
                                            <tr v-for="(row, index) in document_affected.items" :key="index">
                                                <td>{{ index + 1 }}</td>
                                                <td>{{ row.item.description }}</td>
                                                <td>{{ row.quantity }}</td>
                                                <td>{{ formatDecimal(getRowUnitPrice(row)) }}</td>
                                                <td>{{ formatDecimal(getRowDiscount(row)) }}</td>
                                                <td>{{ formatDecimal(row.total) }}</td>
                                            </tr>
                                            <tr>
                                                <td colspan="6"><b>Descuento: </b> {{
                                                        formatDecimal(document_affected.total_discount)
                                                    }}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colspan="6"><b>Total cpe: </b> {{ formatDecimal(document_affected.total) }}</td>
                                            </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                    <el-button slot="reference" type="success"><i class="fa fa-eye"></i> Documento
                                        relacionado
                                    </el-button>
                                </el-popover>
                            </div>
                        </div>
                    </div>
                    <div class="row" v-if="isDebitNoteAndType13">
                        <div class="col-md-12">
                            <el-alert type="info" :closable="false" show-icon
                                      title="Las penalidades son operaciones inafectas del IGV"
                                      description="Solo se puede agregar el servicio Penalidad. Ingrese el monto de la penalidad como precio unitario."></el-alert>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-lg-2 col-md-6 d-flex align-items-end pt-2">
                            <div class="form-group">
                                <button type="button" class="btn btn-primary"
                                        @click.prevent="clickAddItemNote()">
                                    + Agregar {{ isDebitNoteAndType13 ? 'Penalidad' : 'Producto' }}
                                </button>
                            </div>
                        </div>
                    </div>
                    <div class="row mt-2" v-if="form.items.length > 0">
                        <div class="col-md-12">
                            <div class="table-responsive">
                                <table class="table">
                                    <thead>
                                    <tr>
                                        <!-- <th>#</th> -->
                                        <th>Descripción</th>
                                        <th class="text-center">Unidad</th>
                                        <th class="text-right">Cantidad</th>
                                        <th class="text-right">Valor Unitario</th>
                                        <th class="text-right">Precio Unitario</th>
                                        <th class="text-right">Descuento</th>
                                        <th class="text-right">Cargo</th>
                                        <th class="text-right">Valor Venta</th>
                                        <th class="text-right">IGV</th>
                                        <th class="text-right">Total</th>
                                        <th></th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr v-for="(row, index) in form.items" :key="index">
                                        <!-- <td>{{ index + 1 }}</td> -->
                                        <td>{{
                                                row.item.description
                                            }}<br/><small>{{ row.affectation_igv_type ? row.affectation_igv_type.description : '' }}</small></td>
                                        <td class="text-center">{{ row.item.unit_type_label || row.item.unit_type_id }}</td>
                                        <td class="text-right">{{ row.quantity }}</td>
                                        <td class="text-right">{{ currency_type.symbol }} {{ formatDecimal(getRowUnitValue(row)) }}</td>
                                        <td class="text-right">{{ currency_type.symbol }} {{ formatDecimal(getRowUnitPrice(row)) }}</td>
                                        <td class="text-right">{{ currency_type.symbol }} {{ formatDecimal(getRowDiscount(row)) }}</td>
                                        <td class="text-right">{{ currency_type.symbol }} {{ formatDecimal(row.total_charge) }}</td>
                                        <td class="text-right">{{ currency_type.symbol }} {{ formatDecimal(row.total_value) }}</td>
                                        <td class="text-right">{{ currency_type.symbol }} {{ formatDecimal(row.total_igv) }}</td>
                                        <td class="text-right">{{ currency_type.symbol }} {{ formatDecimal(row.total) }}</td>
                                        <td class="text-end">
                                            <button type="button" class="btn btn-xs btn-danger btn-shad me-1"
                                                    @click.prevent="clickRemoveItem(index)"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                            </button>
                                            <button type="button" class="btn btn-xs btn-info btn-shad"
                                                    @click.prevent="ediItem(row, index)"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" /><path d="M16 5l3 3" /></svg>
                                            </button>
                                        </td>
                                    </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="col-md-12">
                            <p class="text-right" v-if="form.total_exportation > 0">OP.EXPORTACIÓN:
                                {{ currency_type.symbol }} {{ formatDecimal(form.total_exportation) }}</p>
                            <p class="text-right" v-if="form.total_free > 0">OP.GRATUITAS: {{ currency_type.symbol }}
                                {{ formatDecimal(form.total_free) }}</p>
                            <p class="text-right" v-if="form.total_unaffected > 0">OP.INAFECTAS: {{
                                    currency_type.symbol
                                }} {{ formatDecimal(form.total_unaffected) }}</p>
                            <p class="text-right" v-if="form.total_exonerated > 0">OP.EXONERADAS:
                                {{ currency_type.symbol }} {{ formatDecimal(form.total_exonerated) }}</p>
                            <p class="text-right" v-if="form.total_taxed > 0">OP.GRAVADA: {{ currency_type.symbol }}
                                {{ formatDecimal(form.total_taxed) }}</p>
                            <p class="text-right" v-if="form.total_igv > 0">IGV: {{ currency_type.symbol }}
                                {{ formatDecimal(form.total_igv) }}</p>
                            <p class="text-right" v-if="form.total_isc > 0">ISC: {{ currency_type.symbol }}
                                {{ formatDecimal(form.total_isc) }}</p>
                            <p class="text-right" v-if="form.total_plastic_bag_taxes > 0">ICBPER: {{ currency_type.symbol }}
                                {{ formatDecimal(form.total_plastic_bag_taxes) }}</p>
                            <p class="text-right" v-if="form.total_charge > 0">OTROS CARGOS: {{ currency_type.symbol }}
                                {{ formatDecimal(form.total_charge) }}</p>
                            <template v-if="totalDiscountWithIgv > 0">
                                <p class="text-right">SUBTOTAL: {{ currency_type.symbol }}
                                    {{ formatDecimal(subtotalBeforeDiscount) }}</p>
                                <p class="text-right">DESCUENTOS TOTALES: {{ currency_type.symbol }}
                                    {{ formatDecimal(totalDiscountWithIgv) }}</p>
                            </template>

                            <template v-if="isCreditNoteAndType13 || isCreditNoteAndType03">
                                <h3 class="text-right"><b>TOTAL A PAGAR: </b>{{ currency_type.symbol }} {{ formatDecimal(form.total) }}
                                </h3>
                            </template>
                            <template v-else>
                                <h3 class="text-right" v-if="form.total > 0"><b>TOTAL A
                                    PAGAR: </b>{{ currency_type.symbol }} {{ formatDecimal(form.total) }}</h3>
                            </template>
                        </div>
                        <div class="col-md-8"></div>

                        <div class="col-md-4">
                            <!-- Crédito -->
                            <template v-if="form.payment_condition_id === '02' && isCreditNoteAndType13">
                                <table v-if="form.fee.length>0"
                                       class="text-left"
                                       width="100%">
                                    <thead>
                                    <tr>
                                        <th class="text-left"
                                            style="width: 100px">Fecha
                                        </th>
                                        <th class="text-left"
                                            style="width: 100px">Monto
                                        </th>
                                        <th style="width: 30px"></th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    <tr v-for="(row, index) in form.fee"
                                        :key="index">
                                        <td>
                                            <el-date-picker v-model="row.date"
                                                            :clearable="false"
                                                            format="dd/MM/yyyy"
                                                            type="date"
                                                            value-format="yyyy-MM-dd"></el-date-picker>
                                        </td>
                                        <td>
                                            <el-input v-model="row.amount"></el-input>
                                        </td>
                                        <td class="text-center">
                                            <button v-if="index > 0"
                                                    class="btn btn-xs btn-danger btn-shad"
                                                    type="button"
                                                    @click.prevent="clickRemoveFee(index)">
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                            </button>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td colspan="5">
                                            <label class="control-label">
                                                <a class=""
                                                   href="#"
                                                   @click.prevent="clickAddFee"><i
                                                    class="fa fa-plus font-weight-bold text-info"></i>
                                                    <span style="color: #777777">Agregar cuota</span></a>

                                            </label>
                                        </td>
                                    </tr>
                                    </tbody>
                                </table>
                            </template>
                        </div>
                    </div>
                </div>
                <div class="form-actions text-end mt-4">
                    <el-button class="second-buton me-2" @click.prevent="close()">Cancelar</el-button>
                    <template v-if="isCreditNoteAndType13 || isCreditNoteAndType03">
                        <el-button type="primary" native-type="submit" :loading="loading_submit"
                                   v-if="form.items.length > 0">Generar
                        </el-button>
                    </template>
                    <template v-else>
                        <el-button type="primary" native-type="submit" :loading="loading_submit"
                                   v-if="form.items.length > 0 && form.total > 0">Generar
                        </el-button>
                    </template>
                </div>
            </form>
            </div>            
        </div>

        <document-form-item :showDialog.sync="showDialogAddItem"
                            :recordItem="recordItem"
                            :isEditItemNote="isEditItemNote"
                            :documentTypeId="form.document_type_id"
                            :noteCreditOrDebitTypeId="form.note_credit_or_debit_type_id"
                            :operation-type-id="form.operation_type_id"
                            :currency-type-id-active="form.currency_type_id"
                            :typeUser="user"
                            :exchange-rate-sale="form.exchange_rate_sale"
                            :configuration="configuration"
                            :editNameProduct="configuration.edit_name_product"
                            :percentage-igv="percentage_igv"
                            :isCreditNoteAndType03="isCreditNoteAndType03"
                            :isCreditNote="isCreditNote"
                            :presetItemId="presetItemId"
                            :documentId="(isCreditNote) ? document.id: null"
                            :onlyVariousItem="isExternal"
                            @add="addRow"></document-form-item>

        <person-form v-if="isExternal"
                     :showDialog.sync="showDialogNewPerson"
                     type="customers"
                     :external="true"
                     :input_person="personFormInput"
                     :document_type_id="affected.document_type_id"></person-form>

        <document-options :showDialog.sync="showDialogOptions"
                          :recordId="documentNewId"
                          :showClose="false"></document-options>
        </div>
    </div>    
</template>

<script>

import DocumentFormItem from './partials/item.vue'
import DocumentOptions from '../documents/partials/options.vue'
import PersonForm from '../persons/form.vue'
import {functions, exchangeRate} from '../../../mixins/functions'
import { decimalQuantity } from '@mixins/decimal-quantity'
import {calculateRowItem} from '../../../helpers/functions'
import {buildNoteItems, getNoteItemsBlocker, hasDocumentDiscounts, absorbsPrepayment, originalUnitPrice, originalUnitValue, lineDiscountWithIgv} from '../../../helpers/credit_note_discounts'

export default {
    components: {DocumentFormItem, DocumentOptions, PersonForm},
    mixins: [functions, exchangeRate, decimalQuantity],
    props: {
        document_affected: {type: Object, default: null},
        configuration: {type: Object, default: () => ({})},
        authUser: {type: Object, default: () => ({})},
        // nota de un comprobante emitido en otro sistema (sin document_affected)
        isExternal: {type: Boolean, default: false},
    },
    data() {
        return {
            recordItem: null,
            isEditItemNote: false,
            showDialogAddItem: false,
            showDialogOptions: false,
            loading_submit: false,
            loading: false,
            resource: 'documents',
            errors: {},
            form: {},
            document_types: [],
            currency_types: [],
            customers: [],
            all_series: [],
            series: [],
            currency_type: {},
            documentNewId: null,
            note_credit_types: [],
            note_debit_types: [],
            user: {},
            document: {},
            operation_types: [],
            is_contingency: false,
            affected_documents: [],
            temp_total: 0,
            selected_credit_note_type_13: false,
            apply_change_has_discounts: false,
            selected_credit_note_type_03: false,
            selected_debit_note_type_13: false,
            penalty_item_id: null,
            // copia de las lineas del comprobante tal como se cargaron (form.items comparte el
            // arreglo con document.items, que se modifica al editar o quitar lineas)
            document_lines: [],
            // comprobante afectado externo: tipo, serie y numero ingresados a mano
            affected: {
                document_type_id: '01',
                series: '',
                number: '',
                date_of_issue: moment().format('YYYY-MM-DD'),
            },
            loading_search_customers: false,
            showDialogNewPerson: false,
            customer_search_term: '',
        }
    },
    async created() {
        this.document = this.isExternal ? this.externalDocument() : this.document_affected
        await this.initForm()
        this.loading = true
        await this.$http.get(`/${this.resource}/tables`)
            .then(response => {
                this.document_types = response.data.document_types_note
                this.currency_types = response.data.currency_types
                this.all_series = response.data.series
                // this.customers = response.data.customers
                this.note_credit_types = response.data.note_credit_types
                this.note_debit_types = response.data.note_debit_types
                this.operation_types = response.data.operation_types
                this.user = response.data.user

                this.currency_type = _.find(this.currency_types, {'id': this.form.currency_type_id})
                this.form.document_type_id = (this.document_types.length > 0) ? this.document_types[0].id : null
                // this.form.operation_type_id = (this.operation_types.length > 0)?this.operation_types[0].id:null

                this.changeDocumentType()
                this.changeDateOfIssue()
            })
            .catch(() => {
                this.$message.error('No se pudieron cargar los datos del formulario, recargue la página')
            })
            .finally(() => {
                this.loading = false
            })
        await this.getPercentageIgv();
        if (!this.isExternal) {
            this.getCustomer()
            this.getHasDocuments()
        }
        this.setDefaultSerieByDocument()
    },
    mounted() {
        if (this.isExternal) {
            // cliente recien registrado desde el boton "+ Nuevo cliente"
            this.$eventHub.$on('reloadDataPersons', this.selectNewCustomer)
        }
    },
    beforeDestroy() {
        this.$eventHub.$off('reloadDataPersons', this.selectNewCustomer)
    },
    computed: {
        isCreditNoteAndType13: function () {
            return (this.form.document_type_id === '07' && this.form.note_credit_or_debit_type_id === '13')
        },
        isCreditNoteAndType03: function () {
            return (this.form.document_type_id === '07' && this.form.note_credit_or_debit_type_id === '03')
        },
        hasDiscounts: function () {
            return hasDocumentDiscounts(this.document)
        },
        defaultIgvRate() {
            return parseFloat(this.percentage_igv) || 0.18
        },
        // descuentos de las lineas con IGV, para mostrar el subtotal antes del descuento
        totalDiscountWithIgv() {
            return _.round(_.sumBy(this.form.items, row => this.getRowDiscount(row)), 2)
        },
        subtotalBeforeDiscount() {
            // total de las lineas antes de descuentos (los cargos globales se muestran aparte)
            return _.round(parseFloat(this.form.total) - (parseFloat(this.form.total_charge) || 0) + this.totalDiscountWithIgv, 2)
        },
        /**
         * Tope del total de la nota de credito: el total cobrado del comprobante. Los descuentos
         * que no afectan la base (01, 03) se reparten en las lineas de la nota (SUNAT calcula su
         * total como valor de venta + tributos, 3280), y el PSE/OSE rechaza la nota que supera
         * al comprobante (4028).
         */
        maxCreditNoteTotal() {
            return _.round(parseFloat(this.document.total) || 0, 2)
        },
        isCreditNote: function () {
            return (this.form.document_type_id === '07')
        },
        /**
         * El tipo 13 (ajuste de montos y/o fechas de pago) exige conocer la condicion de
         * pago y el total del comprobante afectado: no aplica a un comprobante externo.
         */
        // lo buscado en el cliente precarga el formulario de cliente nuevo (DNI/RUC o nombre)
        personFormInput() {
            const term = (this.customer_search_term || '').trim()

            if (!term) return ''

            if (/^\d+$/.test(term)) {
                let identity_document_type_id = null
                if (term.length === 8) identity_document_type_id = '1'
                if (term.length === 11) identity_document_type_id = '6'

                return {
                    number: term,
                    ...(identity_document_type_id ? {identity_document_type_id} : {})
                }
            }

            return term
        },
        noteCreditTypes() {
            return this.isExternal
                ? this.note_credit_types.filter(row => row.id !== '13')
                : this.note_credit_types
        },
        isDebitNote()
        {
            return (this.form.document_type_id === '08')
        },
        isDebitNoteAndType13()
        {
            return (this.isDebitNote && this.form.note_credit_or_debit_type_id === '13')
        },
        //ítem que se preselecciona en el modal, solo aplica a la nota de débito por penalidad
        presetItemId()
        {
            return (this.isDebitNoteAndType13) ? this.penalty_item_id : null
        },
    },
    methods: {
        /**
         * Precio unitario original de la linea, antes de descuentos y cargos. Las lineas
         * cargadas del comprobante lo traen en unit_price_before_discount; las del comprobante
         * afectado (tabla de referencia) se calculan desde su valor unitario.
         */
        getRowUnitPrice(row) {
            return originalUnitPrice(row, this.defaultIgvRate)
        },
        // valor unitario original (sin IGV), antes de descuentos y cargos
        getRowUnitValue(row) {
            return originalUnitValue(row, this.defaultIgvRate)
        },
        // descuento de la linea con IGV: precio unitario x cantidad - descuento = total
        getRowDiscount(row) {
            return lineDiscountWithIgv(row, this.defaultIgvRate)
        },
        onPrepareIndividualItem(data) {

            let new_item = data.item
            new_item.currency_type_id = this.form.currency_type_id
            new_item.sale_affectation_igv_type_id = data.affectation_igv_type_id
            new_item.sale_unit_price = 0
            new_item.unit_price = 0

            return new_item
        },
        /**
         * Fallback: toda línea de la nota debe llevar item_id. Se resuelve desde item.id o,
         * si la fila proviene del comprobante afectado (row.id), desde ese ítem.
         */
        ensureItemIds(items) {
            const affected = (this.document && Array.isArray(this.document.items)) ? this.document.items : []

            return (items || []).map(row => {
                if (!row.item_id) {
                    const from_item = row.item ? row.item.id : null
                    const from_affected = row.id ? (affected.find(it => it.id === row.id) || {}).item_id : null
                    row.item_id = from_item || from_affected || null
                }
                if (row.item && !row.item.id && row.item_id) {
                    row.item.id = row.item_id
                }
                return row
            })
        },
        onPrepareItems(items) {
            return items.map(i => {

                i.unit_price_value = 0;
                i.input_unit_price_value = 0;
                i.discounts = [] //no existe tags en xml para descuentos
                // i.discounts = (i.discounts) ? Object.values(i.discounts) : []
                i.charges = i.charges || [];
                i.attributes = i.attributes || [];
                i.item.id = i.item_id;
                i.additional_information = this.onPrepareAdditionalInformation(i.additional_information);
                i.item = this.onPrepareIndividualItem(i);
                return i;
            });
        },
        onPrepareAdditionalInformation(data) {

            let obs = null

            if (Array.isArray(data)) {
                if (data.length > 0) {
                    if (data[0] == '') {
                        return obs;
                    }
                }
                obs = data.join('|')
            }

            return obs;
        },
        async recalculateItems() {

            let items = []

            //si el cpe relacionado tiene descuentos, se asigna los items para que pueda recalcular a monto 0
            if (this.hasDiscounts && this.form.items.length == 0) {
                this.form.items = this.document.items
            }

            await this.onPrepareItems(this.form.items).forEach((row) => {
                items.push(calculateRowItem(row, this.form.currency_type_id, this.form.exchange_rate_sale, this.percentage_igv))
            })

            this.form.items = items
            this.calculateTotal()
        },
        clickRemoveFee(index) {
            this.form.fee.splice(index, 1);
            this.calculateFee();
        },
        clickAddFee() {
            this.form.date_of_due = moment().format('YYYY-MM-DD');
            this.form.fee.push({
                id: null,
                date: moment().format('YYYY-MM-DD'),
                currency_type_id: this.form.currency_type_id,
                amount: 0,
            });
            this.calculateFee();
        },
        calculateFee() {
            let fee_count = this.form.fee.length;
            let total = this.temp_total;
            // let total = this.form.total;

            let accumulated = 0;
            let amount = _.round(total / fee_count, 2);
            _.forEach(this.form.fee, row => {
                accumulated += amount;
                if (total - accumulated < 0) {
                    amount = _.round(total - accumulated + amount, 2);
                }
                row.amount = amount;
            })
        },
        async changeNoteDebitType() {

            if (this.isDebitNoteAndType13) {
                //Penalidades: la nota solo debe llevar el servicio de penalidad, inafecto al IGV

                const found = await this.getPenaltyItem()

                if (!found) {
                    this.form.note_credit_or_debit_type_id = null
                    return
                }

                this.selected_debit_note_type_13 = true

                //se descartan los items del cpe relacionado, no forman parte de la penalidad
                this.form.items = []
                this.calculateTotal()

                //se abre el modal con el servicio ya seleccionado, solo resta ingresar el monto
                this.clickAddItemNote()

                return
            }

            this.resetDebitNoteType13()

        },
        async getPenaltyItem() {

            let found = false

            await this.$http.get(`/${this.resource}/note/penalty-item`)
                .then(response => {

                    if (response.data.success) {
                        this.penalty_item_id = response.data.data.id
                        found = true
                    } else {
                        this.$message.error(response.data.message)
                    }

                })
                .catch(() => {
                    this.$message.error('No se pudo obtener el servicio de penalidad')
                })

            return found
        },
        //al dejar el motivo 13 se recuperan los items del comprobante relacionado
        resetDebitNoteType13() {

            if (!this.selected_debit_note_type_13) return

            this.selected_debit_note_type_13 = false
            this.penalty_item_id = null

            if (this.hasDiscounts) {
                return this.loadItemsWithDiscountsIncluded()
            }

            this.form.items = this.document.items

            this.form.items.forEach((item) => {
                item.input_unit_price_value = item.unit_price
                item.additional_information = null
                item.IdLoteSelected = item.item.IdLoteSelected
            })

            this.calculateTotal()

        },
        changeNoteCreditType() {

            if (this.isCreditNoteAndType13) {
                // Ajustes – montos y/o fechas de pago

                //si la condicion de pago del cpe relacionado es diferente de credito, no es posible usar el tipo de nota = 13
                if (this.document.payment_condition_id !== '02') {
                    this.form.note_credit_or_debit_type_id = null
                    return this.$message.error('Para el tipo de nota de crédito seleccionada, el comprobante relacionado debe ser al crédito');
                }

                this.form.payment_condition_id = '02'

                //cuando es tipo de nota credito = 13, se deben enviar los valores en 0, por ello se recalculan todos los montos
                this.clickAddFee()
                this.recalculateItems()

                // variable usada para determinar si al menos usaron una vez el tipo de nota 13
                this.selected_credit_note_type_13 = true

            } else if (this.isCreditNoteAndType03) {
                //Corrección por error en la descripción

                //cuando es tipo de nota credito = 03 se recalculan los montos a 0
                this.recalculateItems()
                // variable usada para determinar si al menos usaron una vez el tipo de nota 03
                this.selected_credit_note_type_03 = true
            } else {
                // Otros
                this.initData()
            }

        },
        /**
         * @return {Promise<boolean>} true si reinicio los items (venia de los tipos 13 o 03)
         */
        async initData() {

            // si se seleccionó el tipo de nota 13, se deberá reiniciar la data
            if (this.selected_credit_note_type_13 || this.selected_credit_note_type_03) {

                this.form.payment_condition_id = null
                this.form.fee = []

                // sin comprobante en el sistema no hay de donde recargar los importes
                // que el tipo 03 dejo en 0: se vuelven a agregar los productos
                if (this.isExternal) {
                    this.selected_credit_note_type_13 = false
                    this.selected_credit_note_type_03 = false
                    this.form.items = []
                    this.calculateTotal()
                    return true
                }

                // esos tipos dejan los montos en 0 sobre los items del comprobante: se recargan
                await this.getNote()
                await this.initFormCreditNoteAndType13()
                // this.form.operation_type_id = (this.operation_types.length > 0)?this.operation_types[0].id:null
                // this.form.document_type_id = (this.document_types.length > 0)?this.document_types[0].id:null
                // this.form.series_id = (this.series.length > 0)?this.series[0].id:null

                if (this.hasDiscounts) {
                    this.loadItemsWithDiscountsIncluded()
                }

                return true
            }

            return false
        },
        async initFormCreditNoteAndType13() {

            this.errors = {}

            this.form.establishment_id = this.document.establishment_id
            // this.form.document_type_id= null
            // this.form.series_id= null
            this.form.number = '#'
            // this.form.date_of_issue= moment().format('YYYY-MM-DD')
            // this.form.time_of_issue= moment().format('HH:mm:ss')
            this.form.customer_id = this.document.customer_id
            this.form.currency_type_id = this.document.currency_type_id
            this.form.purchase_order = null
            this.form.exchange_rate_sale = this.document.exchange_rate_sale
            this.form.total_prepayment = this.document.total_prepayment
            this.form.total_charge = this.document.total_charge
            this.form.total_discount = this.document.total_discount
            this.form.total_exportation = this.document.total_exportation
            this.form.total_free = this.document.total_free
            this.form.total_taxed = this.document.total_taxed
            this.form.total_unaffected = this.document.total_unaffected
            this.form.total_exonerated = this.document.total_exonerated
            this.form.total_igv = this.document.total_igv
            this.form.total_base_isc = this.document.total_base_isc
            this.form.total_isc = this.document.total_isc
            this.form.total_base_other_taxes = this.document.total_base_other_taxes
            this.form.total_other_taxes = this.document.total_other_taxes
            this.form.total_plastic_bag_taxes = this.document.total_plastic_bag_taxes
            this.form.total_taxes = this.document.total_taxes
            this.form.total_value = this.document.total_value
            this.form.total = this.document.total
            this.form.items = this.document.items
            this.form.affected_document_id = this.document.id
            this.form.note_description = null
            this.form.actions = {
                format_pdf: 'a4'
            }
            // this.form.operation_type_id= null
            this.form.hotel = {}
            this.form.charges = this.document.charges ? Object.values(this.document.charges) : null
            this.form.payment_condition_id = null
            this.form.fee = []

            await this.form.items.forEach((item) => {
                item.input_unit_price_value = item.unit_price
                item.additional_information = null
                item.IdLoteSelected = item.item.IdLoteSelected
            })

            this.temp_total = this.form.total
            this.snapshotDocumentLines()

        },
        async initForm() {

            // console.log(this.hasDiscounts)

            this.errors = {}
            this.form = {
                establishment_id: this.document.establishment_id,
                document_type_id: null,
                series_id: null,
                number: '#',
                date_of_issue: moment().format('YYYY-MM-DD'),
                time_of_issue: moment().format('HH:mm:ss'),
                customer_id: this.document.customer_id,
                currency_type_id: this.document.currency_type_id,
                purchase_order: null,
                exchange_rate_sale: 0,
                total_prepayment: this.document.total_prepayment,
                total_charge: this.document.total_charge,
                total_discount: this.document.total_discount,
                total_exportation: this.document.total_exportation,
                total_free: this.document.total_free,
                total_taxed: this.document.total_taxed,
                total_unaffected: this.document.total_unaffected,
                total_exonerated: this.document.total_exonerated,
                total_igv: this.document.total_igv,
                total_base_isc: this.document.total_base_isc,
                total_isc: this.document.total_isc,
                total_base_other_taxes: this.document.total_base_other_taxes,
                total_other_taxes: this.document.total_other_taxes,
                total_plastic_bag_taxes: this.document.total_plastic_bag_taxes,
                total_taxes: this.document.total_taxes,
                total_value: this.document.total_value,
                total: this.document.total,
                items: this.document.items,
                affected_document_id: this.document.id,
                note_credit_or_debit_type_id: null,
                note_description: null,
                actions: {
                    format_pdf: 'a4'
                },
                // operation_type_id: null,
                operation_type_id: this.document.invoice.operation_type_id, //se asigna el t. operacion del documento relacionado para filtrar en form item el tipo de afectacion
                hotel: {},
                charges: this.document.charges ? Object.values(this.document.charges) : null,
                payment_condition_id: null,
                fee: [],
            }


            await this.form.items.forEach((item) => {
                item.input_unit_price_value = item.unit_price
                item.additional_information = null
                item.IdLoteSelected = item.item.IdLoteSelected
            })

            this.temp_total = this.form.total
            this.snapshotDocumentLines()
            this.selected_credit_note_type_13 = false
            this.selected_credit_note_type_03 = false
            this.apply_change_has_discounts = false
            this.selected_debit_note_type_13 = false
            this.penalty_item_id = null

        },
        validateHasDiscounts() {

            // aplica a notas de credito y debito: ninguna admite descuentos en el XML
            if (this.hasDiscounts) {

                this.loadItemsWithDiscountsIncluded()

            } else {
                //inicializar data cuando se haya aplicado modificacion a los items por descuento
                if (this.apply_change_has_discounts) {
                    this.initFormCreditNoteAndType13()
                    // console.log("app")
                }
            }

        },
        /**
         * Las notas no admiten descuentos en el XML (SUNAT no define AllowanceCharge en
         * CreditNote/DebitNote): las lineas del comprobante se cargan con sus mismos importes
         * (valor de venta, base, IGV, importe): el IGV de la nota es el mismo de la factura.
         * Los descuentos que afectan la base ya vienen deducidos en la linea; los que no la
         * afectan (01, 03) se reparten en las lineas para que la nota sume lo cobrado.
         * El precio original y el detalle del descuento se conservan solo para mostrarlos.
         * Ver helpers/credit_note_discounts.js.
         * Solo si hay que repartir un descuento global de documento y no es confiable (ISC,
         * cargos por producto, productos en cero), los productos se agregan manualmente.
         */
        loadItemsWithDiscountsIncluded() {

            // al volver a los items del comprobante (ej. nota de debito) se deben reiniciar
            this.apply_change_has_discounts = true

            const blocker = getNoteItemsBlocker(this.document)

            if (blocker) {
                this.form.items = []
                this.calculateTotal()
                return this.$message.error(`El comprobante relacionado tiene descuentos y ${blocker}, debe agregar los productos`)
            }

            this.form.items = this.ensureItemIds(buildNoteItems(this.document, this.defaultIgvRate))

            // el anticipo ya quedo deducido en las lineas: la nota no lo lleva aparte
            if (absorbsPrepayment(this.document)) {
                this.form.total_prepayment = 0
            }

            this.calculateTotal()
            this.alignTotalsWithDocument()
        },
        clickAddItemNote() {
            this.recordItem = null
            this.isEditItemNote = false
            this.showDialogAddItem = true
        },
        ediItem(row, index) {

            if (this.form.document_type_id == '07' && !this.form.note_credit_or_debit_type_id) {
                return this.$message.error('Elija una opción del campo Tipo nota de crédito');
            }

            row.indexi = index
            this.recordItem = row
            this.isEditItemNote = true
            this.showDialogAddItem = true

        },
        async resetForm() {
            if (this.isExternal) {
                this.affected.series = ''
                this.affected.number = ''
                this.affected.date_of_issue = moment().format('YYYY-MM-DD')
                this.customers = []
                this.document = this.externalDocument()
            } else {
                await this.getNote()
                await this.getHasDocuments()
            }
            await this.initForm()
            // this.form.operation_type_id = (this.operation_types.length > 0)?this.operation_types[0].id:null
            this.form.document_type_id = (this.document_types.length > 0) ? this.document_types[0].id : null
            this.changeCurrencyType()
            this.changeDocumentType()
            this.changeDateOfIssue()
        },
        async getNote() {
            this.loading = true
            await this.$http.get(`/${this.resource}/note/record/${this.form.affected_document_id}`)
                .then(response => {
                    // console.log(response)
                    this.document = response.data
                    // this.getHasDocuments()
                })
                .then(() => {
                    this.loading = false
                })
        },
        getHasDocuments() {

            this.$http.get(`/${this.resource}/note/has-documents/${this.form.affected_document_id}`)
                .then(response => {

                    if (response.data.success) {

                        this.affected_documents = response.data.data

                        let message = `<strong>El CPE ${this.document.series}-${this.document.number} ya tiene notas generadas</strong><br/>`

                        this.affected_documents.forEach(document => {
                            message += `${document.document_type_description}: ${document.description}<br/>`
                        });

                        this.$notify({
                            title: "",
                            dangerouslyUseHTMLString: true,
                            message: message,
                            type: "warning",
                            duration: 6000
                        })
                    }

                })

        },
        changeDocumentType() {
            this.resetDebitNoteType13()
            this.form.note_credit_or_debit_type_id = null
            this.filterSeries()

            // si initData ya reinicio los items (venia de los tipos 13 o 03), no se repite la carga
            this.initData().then((reset) => {
                if (!reset) this.validateHasDiscounts()
            })

        },
        // series de la nota segun el comprobante afectado: F para facturas, B para boletas
        filterSeries() {
            this.form.series_id = null
            if (this.is_contingency) {
                this.series = _.filter(this.all_series, {
                    'document_type_id': this.form.document_type_id,
                    'contingency': this.is_contingency
                });
            } else {
                let document_type = _.find(this.document_types, {id: this.form.document_type_id})
                let firstChar = (this.document.group_id === '01') ? 'F' : 'B'
                this.series = _.filter(this.all_series, (s) => {
                    return (document_type && s.document_type_id === document_type.id && s.number.substr(0, 1) === firstChar)
                });
            }

            this.form.series_id = (this.series.length > 0) ? this.series[0].id : null
        },
        /**
         * Comprobante afectado emitido en otro sistema: no existe en la base, se arma
         * uno vacio para que el formulario de notas funcione igual. Los productos se
         * agregan a mano y los totales salen de ellos.
         */
        externalDocument() {
            const document_type_id = this.affected.document_type_id

            return {
                id: null,
                establishment_id: this.authUser.establishment_id,
                document_type_id: document_type_id,
                group_id: (document_type_id === '01') ? '01' : '02',
                series: '',
                number: '',
                customer_id: null,
                currency_type_id: 'PEN',
                exchange_rate_sale: 0,
                payment_condition_id: null,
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
                total_plastic_bag_taxes: 0,
                total_taxes: 0,
                total_value: 0,
                total: 0,
                items: [],
                charges: null,
                invoice: {
                    operation_type_id: '0101',
                },
            }
        },
        changeAffectedDocumentType() {
            this.document.document_type_id = this.affected.document_type_id
            this.document.group_id = (this.affected.document_type_id === '01') ? '01' : '02'

            // la factura exige cliente con RUC: se vuelve a buscar con el nuevo tipo
            this.form.customer_id = null
            this.customers = []

            this.filterSeries()
            this.setDefaultSerieByDocument()
        },
        selectNewCustomer(customer_id) {
            this.$http.get(`/${this.resource}/search/customer/${customer_id}`).then(response => {
                this.customers = response.data.customers
                this.form.customer_id = customer_id
                this.customer_search_term = ''
            })
        },
        searchRemoteCustomers(input) {
            this.customer_search_term = input || ''

            if (!input || input.length < 2) return

            this.loading_search_customers = true

            const params = {
                input: input,
                document_type_id: this.affected.document_type_id,
                operation_type_id: this.form.operation_type_id,
            }

            this.$http.get(`/${this.resource}/search/customers`, {params})
                .then(response => {
                    this.customers = response.data.customers
                })
                .finally(() => {
                    this.loading_search_customers = false
                })
        },
        changeCurrencyType() {
            this.currency_type = _.find(this.currency_types, {'id': this.form.currency_type_id})
        },
        validateExternalAffectedDocument() {
            const prefix = (this.affected.document_type_id === '01') ? 'F' : 'B'
            const series = (this.affected.series || '').trim().toUpperCase()
            const number = (this.affected.number || '').trim()

            if (!new RegExp(`^(${prefix}[A-Z0-9]{3}|\\d{4})$`).test(series)) {
                return `Ingrese la serie del comprobante afectado: 4 caracteres que empiecen con ${prefix} (ej. ${prefix}001)`
            }

            if (!/^\d{1,8}$/.test(number) || parseInt(number, 10) <= 0) {
                return 'Ingrese el número del comprobante afectado'
            }

            if (this.affected.date_of_issue && this.affected.date_of_issue > this.form.date_of_issue) {
                return 'La fecha de emisión del comprobante afectado no puede ser posterior a la de la nota'
            }

            if (!this.form.customer_id) {
                return 'Seleccione el cliente del comprobante afectado'
            }

            return null
        },
        // la nota de un comprobante externo lleva el tipo de cambio de la fecha de ese comprobante
        changeAffectedDateOfIssue() {
            this.changeDateOfIssue()
        },
        changeDateOfIssue() {
            const date = this.isExternal ? this.affected.date_of_issue : this.form.date_of_issue
            this.searchExchangeRateByDate(date).then(response => {
                this.form.exchange_rate_sale = response
            })
        },
        addRow(row) {

            if (this.recordItem) {

                this.form.items[this.recordItem.indexi] = row
                this.recordItem = null

            } else {

                this.form.items.push(JSON.parse(JSON.stringify(row)));

            }

            // this.form.items.push(row)
            this.calculateTotal()
        },
        clickRemoveItem(index) {
            this.form.items.splice(index, 1)
            this.calculateTotal()
        },
        calculateTotal() {
            let total_discount = 0
            let total_charge = 0
            let total_exportation = 0
            let total_taxed = 0
            let total_exonerated = 0
            let total_unaffected = 0
            let total_free = 0
            let total_igv = 0
            let total_value = 0
            let total = 0
            let total_plastic_bag_taxes = 0
            let total_base_isc = 0
            let total_isc = 0

            this.form.items.forEach((row) => {
                total_discount += parseFloat(row.total_discount)
                total_charge += parseFloat(row.total_charge)

                // igual que la factura: las lineas agregadas o editadas (calculateRowItem) traen
                // sus importes sin redondear; sumar los redondeados movia el total en 0.01.
                // En las gratuitas el total sin redondeo no es el de la linea (que va en 0)
                const onerous = ['10', '20', '30', '40'].indexOf(row.affectation_igv_type_id) > -1
                const exact = (key) => (onerous && row[`${key}_without_rounding`])
                    ? parseFloat(row[`${key}_without_rounding`])
                    : parseFloat(row[key])
                const row_value = exact('total_value')

                if (row.affectation_igv_type_id === '10') {
                    total_taxed += row_value
                }
                if (row.affectation_igv_type_id === '20') {
                    total_exonerated += row_value
                }
                if (row.affectation_igv_type_id === '30') {
                    total_unaffected += row_value
                }
                if (row.affectation_igv_type_id === '40') {
                    total_exportation += row_value
                }
                if (!onerous) {
                    total_free += row_value
                }
                total_value += row_value
                total_igv += exact('total_igv')
                total += exact('total')
                total_plastic_bag_taxes += parseFloat(row.total_plastic_bag_taxes)

                // isc
                total_isc += parseFloat(row.total_isc)
                total_base_isc += parseFloat(row.total_base_isc)

            });

            // isc
            this.form.total_base_isc = _.round(total_base_isc, 2)
            this.form.total_isc = _.round(total_isc, 2)

            this.form.total_exportation = _.round(total_exportation, 2)
            this.form.total_taxed = _.round(total_taxed, 2)
            this.form.total_exonerated = _.round(total_exonerated, 2)
            this.form.total_unaffected = _.round(total_unaffected, 2)
            this.form.total_free = _.round(total_free, 2)
            this.form.total_igv = _.round(total_igv, 2)
            this.form.total_value = _.round(total_value, 2)
            this.form.total_discount = _.round(total_discount, 2)
            // this.form.total_taxes = _.round(total_igv, 2)

            //impuestos (isc + igv)
            this.form.total_taxes = _.round(total_igv + total_isc, 2);

            this.form.total_plastic_bag_taxes = _.round(total_plastic_bag_taxes, 2)
            // el total de cada linea ya incluye su ICBPER (calculateRowItem y las lineas del
            // comprobante): sumarlo otra vez duplicaba el impuesto a las bolsas en el total
            // los descuentos que no afectan la base (01, 03) ya vienen repartidos en las lineas
            this.form.total = _.round(total, 2)
            this.form.subtotal = this.form.total

            this.applyGlobalCharges()

            // las lineas guardadas del comprobante estan redondeadas a 2 decimales y la factura
            // calculo sus totales sin redondear: con las mismas lineas se usan los del comprobante
            if (this.linesMatchDocument()) {
                this.alignTotalsWithDocument()
            }

        },
        snapshotDocumentLines() {
            const source = (this.document && Array.isArray(this.document.items)) ? this.document.items : []

            this.document_lines = source.map(row => ({
                affectation_igv_type_id: row.affectation_igv_type_id,
                quantity: parseFloat(row.quantity) || 0,
                total: parseFloat(row.total) || 0,
            }))
        },
        // true si la nota lleva todas las lineas del comprobante sin cambios
        linesMatchDocument() {
            const items = this.form.items || []

            if (this.document_lines.length === 0 || items.length !== this.document_lines.length) return false

            return items.every((row, index) => {
                const line = this.document_lines[index]

                return row.affectation_igv_type_id === line.affectation_igv_type_id
                    && Math.abs((parseFloat(row.quantity) || 0) - line.quantity) < 0.000001
                    && Math.abs((parseFloat(row.total) || 0) - line.total) < 0.005
            })
        },
        /**
         * Con todas las lineas del comprobante recien cargadas, los totales de la nota deben ser
         * los que declaro el comprobante. La suma de lineas ya redondeadas puede diferir en
         * centimos de esos totales (el comprobante los calcula antes de redondear cada linea):
         * dentro de esa tolerancia se toman los del comprobante, que SUNAT ya acepto.
         * Si luego se quita o edita una linea, calculateTotal vuelve a sumar las lineas.
         */
        alignTotalsWithDocument() {
            const keys = [
                'total_taxed', 'total_exonerated', 'total_unaffected', 'total_exportation',
                'total_igv', 'total_isc', 'total_base_isc', 'total_value', 'total',
            ]

            keys.forEach(key => {
                // con descuentos que no afectan la base (01, 03), las lineas de la nota ya los traen
                // repartidos: su valor e IGV no son los del comprobante y quedan fuera de tolerancia
                const declared = parseFloat(this.document[key])

                if (isNaN(declared)) return

                const diff = Math.abs((parseFloat(this.form[key]) || 0) - declared)

                if (diff > 0 && diff <= 0.05) {
                    this.form[key] = declared
                }
            })

            // impuestos (isc + igv), con los importes ya alineados
            this.form.total_taxes = _.round((parseFloat(this.form.total_igv) || 0) + (parseFloat(this.form.total_isc) || 0), 2)
        },
        /**
         * Cargos globales del comprobante (recargo al consumo, otros cargos): no afectan la
         * base, se suman al total igual que en la factura y van en ChargeTotalAmount del XML.
         * Con el mismo total de lineas que el comprobante se mantiene el mismo cargo; si se
         * quitaron o editaron lineas, el cargo se lleva en proporcion.
         */
        applyGlobalCharges() {
            const source = (this.document && this.document.charges) ? Object.values(this.document.charges) : []
            const base = _.round(parseFloat(this.form.total) || 0, 2)

            // la penalidad (ND 13) lleva solo su servicio; con montos en 0 (NC 13 y 03) no hay cargo
            if (source.length === 0 || base <= 0 || this.isDebitNoteAndType13) {
                if (source.length > 0) this.form.charges = null
                this.form.total_charge = 0
                return
            }

            let total_charge = 0

            this.form.charges = source.map(charge => {
                const source_amount = parseFloat(charge.amount) || 0
                const source_base = parseFloat(charge.base) || 0
                const same_base = source_base <= 0 || Math.abs(base - source_base) <= 0.01
                const amount = same_base ? source_amount : _.round(base * source_amount / source_base, 2)

                total_charge += amount

                return Object.assign({}, charge, {amount, base, factor: _.round(amount / base, 5)})
            })

            this.form.total_charge = _.round(total_charge, 2)
            this.form.total = _.round(base + this.form.total_charge, 2)
        },
        checkPercentageIgvDebitNote()
        {
            this.form.items.forEach(row => {

                if(this.applyPercentageChange(row.affectation_igv_type_id))
                {
                    if(row.aux_percentage_igv == undefined) row.aux_percentage_igv = row.percentage_igv
                    row.percentage_igv = 0
                    row.changed_percentage_debit_note = true
                }
                else
                {
                    if(row.changed_percentage_debit_note != undefined && row.changed_percentage_debit_note)
                    {
                        row.changed_percentage_debit_note = false
                        row.percentage_igv = row.aux_percentage_igv
                    }
                }
            })
        },
        applyPercentageChange(affectation_igv_type_id)
        {
            const affectations = ['20', '30', '40']
            const debit_note_types = ['02', '01', '03', '13']

            return (affectations.includes(affectation_igv_type_id) && this.isDebitNote && debit_note_types.includes(this.form.note_credit_or_debit_type_id))
        },
        async submit() {

            if (this.isExternal) {
                const error = this.validateExternalAffectedDocument()
                if (error) return this.$message.error(error)

                this.form.affected_document_id = null
                this.form.data_affected_document = {
                    document_type_id: this.affected.document_type_id,
                    series: this.affected.series.trim().toUpperCase(),
                    number: parseInt(this.affected.number, 10),
                    date_of_issue: this.affected.date_of_issue,
                }
            }

            await this.checkPercentageIgvDebitNote()

            if (this.isDebitNoteAndType13 && parseFloat(this.form.total_igv) > 0) {
                return this.$message.error('Las penalidades son operaciones inafectas del IGV')
            }

            // tolerancia de un centimo: el comprobante puede redondear sus totales por separado
            if (this.isCreditNote && this.hasDiscounts && _.round(this.form.total - this.maxCreditNoteTotal, 2) > 0.01) {
                return this.$message.error(`El monto total de la nota de credito debe ser menor o igual al monto del documento relacionado (${this.maxCreditNoteTotal})`)
            }

            // ningún ítem puede salir sin item_id (el backend lo necesita para armar la línea)
            this.form.items = this.ensureItemIds(this.form.items)
            const without_item = this.form.items.find(row => !row.item_id)
            if (without_item) {
                const description = (without_item.item && without_item.item.description) || without_item.description || `línea ${this.form.items.indexOf(without_item) + 1}`
                return this.$message.error(`No se pudo determinar el producto de "${description}". Vuelva a agregar el ítem.`)
            }

            this.loading_submit = true
            await this.$http.post(`/${this.resource}`, this.form)
                .then( async (response) => {
                    if (response.data.success) {
                        this.documentNewId = response.data.data.id

                        if(this.configuration.send_auto && this.document.document_type_id === '01') {
                             await this.sendDocument(this.documentNewId);
                        } else if (this.configuration.ticket_single_shipment && this.document.document_type_id === '03') {
                             await this.sendDocument(this.documentNewId); 
                        }
                        
                        this.resetForm()
                        this.showDialogOptions = true
                    } else {
                        this.$message.error(response.data.message)
                    }
                })
                .catch(error => {
                    if (error.response.status === 422) {
                        this.errors = error.response.data
                    } else {
                        this.$message.error(error.response.data.message)
                    }
                })
                .then(() => {
                    this.loading_submit = false
                })
        },
        // El comprobante ya está registrado: si el envío falla (504, red, etc.) no se debe
        // interrumpir el flujo de éxito, o el usuario cree que no se emitió y lo vuelve a generar.
        async sendDocument(id)
        {
            try {
                return await this.$http.get(`/${this.resource}/send/${id}`)
            } catch (error) {
                console.error(error)
                const message = 'Ya se generó el comprobante, pero no se obtuvo respuesta del envío a SUNAT. Revise su estado en el listado y, de ser necesario, reenvíelo.'
                this.$message.warning(message)
                return {
                    data: {
                        success: false,
                        message: message,
                        response: { sent: false },
                    },
                }
            }
        },
        getCustomer() {
            this.$http.get(`/${this.resource}/search/customer/${this.document.customer_id}`).then((response) => {
                this.customers = response.data.customers
                this.form.customer_id = this.document.customer_id
            })
        },
        close() {
            location.href = '/documents'
        },
        setDefaultSerieByDocument() {
            if (this.authUser.multiple_default_document_types) {
                const default_document_type_serie = _.find(
                    this.authUser.default_document_types,
                    { document_type_id: this.form.document_type_id }
                );
                
                if (default_document_type_serie) {
                    const exist_serie = _.find(this.series, {
                        id: default_document_type_serie.series_id
                    });
                    
                    if (exist_serie)
                        this.form.series_id =
                            default_document_type_serie.series_id;
                }
            }
        },
    }
}
</script>
