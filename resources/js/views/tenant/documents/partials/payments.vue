<template>
    <el-dialog :title="title || 'Cargando pagos...'" :visible="showDialog" @close="close" @open="getData" width="80%">
        <div class="form-body">
            <div class="row">
                <div class="col-md-12" v-if="records && records.length >= 0">
                    <!--<div class="right-wrapper pull-right">
                        <button type="button" @click.prevent="clickDownloadReport()" class="btn btn-custom btn-sm  mt-2 mr-2"><i class="fas fa-money-bill-wave-alt"></i> Reporte</button>
                    </div>-->

                    <!-- Cuotas del crédito: cuánto cubren los pagos y cuánto falta de cada una -->
                    <div v-if="fees.length" class="table-responsive mb-3 fees-block">
                        <h5 class="separator-title mt-0">Cuotas</h5>
                        <table class="table mb-0">
                            <thead>
                            <tr>
                                <th>Cuota</th>
                                <th>Fecha</th>
                                <th class="text-end">Monto</th>
                                <th class="text-end">Pagado</th>
                                <th class="text-end">Falta</th>
                                <th class="text-center">Estado</th>
                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr v-for="fee in fees" :key="'fee-' + fee.number"
                                :class="{'fee-next': nextFee && nextFee.number === fee.number, 'fee-paid': fee.status === 'paid'}">
                                <td>{{ fee.number }}</td>
                                <td>{{ fee.date | formatFeeDate }}</td>
                                <td class="text-end">{{ fee.amount.toFixed(2) }}</td>
                                <td class="text-end">{{ fee.paid.toFixed(2) }}</td>
                                <td class="text-end font-weight-bold">{{ fee.missing.toFixed(2) }}</td>
                                <td class="text-center">
                                    <span v-if="fee.status === 'paid'" class="fee-badge fee-badge-paid">Pagada ✓</span>
                                    <span v-else-if="fee.status === 'overdue'" class="fee-badge fee-badge-overdue">Vencida</span>
                                    <span v-else-if="fee.status === 'partial'" class="fee-badge fee-badge-partial">Parcial</span>
                                    <span v-else-if="fee.status === 'next'" class="fee-badge fee-badge-next">Próxima</span>
                                    <span v-else class="fee-badge">Pendiente</span>
                                </td>
                                <td class="text-end">
                                    <el-button v-if="fee.missing > 0 && permissions.create_payment && !document.is_voided"
                                               size="mini"
                                               :type="nextFee && nextFee.number === fee.number ? 'primary' : 'default'"
                                               @click.prevent="clickPayFee(fee)">
                                        {{ fee.paid > 0 ? 'Pagar ' + fee.missing.toFixed(2) : 'Pagar cuota' }}
                                    </el-button>
                                </td>
                            </tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="table-responsive">
                        <table class="table">
                            <thead>
                            <tr>
                                <th>#</th>
                                <th>Fecha de pago</th>
                                <th>Método de pago <span class="text-danger">*</span></th>
                                <th>Destino <span class="text-danger">*</span></th>
                                <th class="text-center">Monto <span class="text-danger">*</span></th>
                                <!-- <th>Referencia</th> -->
                                <th>¿Pago recibido?</th>
                                <template v-if="external">
                                    <th>Imprimir</th>
                                </template>

                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                            <tr v-for="(row, index) in records" :key="index">
                                <template v-if="row.id">
                                    <td>PAGO-{{ row.id }}</td>
                                    <td>{{ row.date_of_payment }}</td>
                                    <td>{{ row.payment_method_type_description }}</td>
                                    <td>{{ row.destination_description }}</td>
                                    <!-- <td>{{ row.reference }}</td> -->
                                    <td class="text-center">{{ row.payment }}</td>

                                    <td class="text-left">

                                        <!-- pagos que no cuenten con la opcion pago recibido -->
                                        <template v-if="row.payment_received === null">

                                            <span class="d-block" v-if="row.reference"><b>Referencia:</b> {{ row.reference }}</span>
                                            <button  type="button" v-if="row.filename" class="btn btn-xs btn-primary btn-shad btn-shad-text mb-2 mt-2" @click.prevent="clickDownloadFile(row.filename)">
                                                <i class="fas fa-fw fa-file-download"></i>
                                                Descargar voucher
                                            </button>
                                            <!-- <el-button type="primary" @click="showDialogLinkPayment(row)">Link de pago</el-button> -->

                                        </template>
                                        <!-- nuevo flujo -->
                                        <template v-else>

                                            <span class="d-block mb-2 font-bold">{{ row.payment_received_description }}</span>

                                            <template v-if="row.payment_received">

                                                <span class="d-block" v-if="row.reference"><b>Referencia:</b> {{ row.reference }}</span>
                                                <button  type="button" v-if="row.filename" class="btn btn-sm btn-primary mb-2  mt-2" @click.prevent="clickDownloadFile(row.filename)">
                                                    <i class="fas fa-fw fa-file-download"></i>
                                                    Descargar voucher
                                                </button>

                                            </template>
                                            <template v-else>
                                                <button  type="button" class="btn btn-sm btn-primary" @click="showDialogLinkPayment(row)">
                                                    <i class="fas fa-fw fa-link"></i>
                                                    Link de pago
                                                </button>
                                            </template>

                                        </template>

                                    </td>
                                <template  v-if="external">
                                    <td class="series-table-actions text-center">
                                        <button type="button" class="btn btn-xs btn-primary btn-shad" @click.prevent="clickOptionsPrint()"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-file-upload"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M14 3v4a1 1 0 0 0 1 1h4" /><path d="M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2" /><path d="M12 11v6" /><path d="M9.5 13.5l2.5 -2.5l2.5 2.5" /></svg></button>
                                    </td>
                                </template>


                                    <td class="series-table-actions text-end">

                                        <template v-if="permissions.delete_payment">
                                            <button title="Eliminar" type="button" class="btn btn-xs btn-danger btn-shad" @click.prevent="clickDelete(row.id)"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg></button>
                                        </template>

                                        <!--<el-button type="danger" icon="el-icon-delete" plain @click.prevent="clickDelete(row.id)"></el-button>-->
                                    </td>
                                </template>
                                <template v-else>
                                    <td></td>
                                    <td>
                                        <div class="form-group mb-0" :class="{'has-danger': row.errors.date_of_payment}">
                                            <el-date-picker v-model="row.date_of_payment"
                                                            type="date"
                                                            :clearable="false"
                                                            format="dd/MM/yyyy"
                                                            value-format="yyyy-MM-dd"></el-date-picker>
                                            <small class="form-control-feedback" v-if="row.errors.date_of_payment" v-text="row.errors.date_of_payment[0]"></small>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="form-group mb-0" :class="{'has-danger': row.errors.payment_method_type_id}">
                                            <el-select v-model="row.payment_method_type_id" @change="onMethodChange(row)">
                                                <el-option v-for="option in collectable_methods" :key="option.id" :value="option.id" :label="option.description">
                                                    <span class="pm-badge">
                                                        <img v-if="option.logo_url" :src="option.logo_url" alt="" class="pm-badge__logo">
                                                        <span v-else class="pm-badge__monogram" :style="{ backgroundColor: option.monogram_color }">{{ option.initials }}</span>
                                                        <span>{{ option.description }}</span>
                                                    </span>
                                                </el-option>
                                            </el-select>
                                            <small class="form-control-feedback" v-if="row.errors.payment_method_type_id" v-text="row.errors.payment_method_type_id[0]"></small>
                                        </div>
                                    </td>
                                    <td>
                                        <div class="form-group mb-0" :class="{'has-danger': row.errors.payment_destination_id}">
                                            <el-select v-model="row.payment_destination_id" filterable
                                                       :disabled="row.payment_destination_disabled || destinationLockedForRow(row)"
                                                       @change="markDestinationChosen(row)">
                                                <el-option v-for="option in destinationsForRow(row)" :key="option.id" :value="option.id" :label="option.description"></el-option>
                                            </el-select>
                                            <small class="form-control-feedback" v-if="row.errors.payment_destination_id" v-text="row.errors.payment_destination_id[0]"></small>
                                        </div>
                                    </td>

                                    <td>
                                        <div class="form-group mb-0" :class="{'has-danger': row.errors.payment}">
                                            <el-input v-model="row.payment" @focus="$event.target.select()"></el-input>
                                            <small v-if="row.fee_number" class="text-muted d-block">Cuota {{ row.fee_number }} · puedes cambiar el monto</small>
                                            <small class="form-control-feedback" v-if="row.errors.payment" v-text="row.errors.payment[0]"></small>
                                        </div>
                                    </td>

                                    <!-- <td>
                                        <div class="form-group mb-0" :class="{'has-danger': row.errors.reference}">
                                            <el-input v-model="row.reference"></el-input>
                                            <small class="form-control-feedback" v-if="row.errors.reference" v-text="row.errors.reference[0]"></small>
                                        </div>
                                    </td> -->
                                    <td class="row no-gutters px-0">

                                        <div class="col-md-7">
                                            <div class="row no-gutters">
                                                <!-- Botones SI | NO: el tema oculta el círculo de los el-radio y pinta de
                                                     blanco el texto marcado, así que "SI" no se veía -->
                                                <div class="col-12 mb-2 payment-received-options">
                                                    <el-radio-group v-model="row.payment_received" size="mini">
                                                        <el-radio-button label="1">SI</el-radio-button>
                                                        <el-radio-button label="0">NO</el-radio-button>
                                                    </el-radio-group>
                                                </div>
                                                <div class="col-12">
                                                    <el-upload
                                                        :data="{'index': index}"
                                                        :headers="headers"
                                                        :multiple="false"
                                                        :on-remove="handleRemove"
                                                        :action="`/finances/payment-file/upload`"
                                                        :show-file-list="true"
                                                        :file-list="fileList"
                                                        :on-success="onSuccess"
                                                        :on-error="onUploadError"
                                                        :limit="1"
                                                        :disabled="row.payment_received == '0'"
                                                        class="pb-1"
                                                        >

                                                        <template v-if="row.payment_received == '0'">
                                                            <el-button type="info" class="btn btn-sm">
                                                                <i class="fas fa-fw fa-upload"></i>
                                                                Cargar voucher
                                                            </el-button>
                                                        </template>
                                                        <template v-else>
                                                            <button  type="button" class="btn btn-sm btn-primary"  slot="trigger">
                                                                <i class="fas fa-fw fa-upload"></i>
                                                                Cargar voucher
                                                            </button>
                                                        </template>
                                                    </el-upload>
                                                    <template v-if="row.payment_received == '1'">
                                                        <el-button type="info" class="btn btn-sm">
                                                            <i class="fas fa-fw fa-link"></i>
                                                            Link de pago
                                                        </el-button>
                                                    </template>
                                                    <template v-else>
                                                        <button  type="button" class="btn btn-sm btn-primary" @click="showDialogLinkPayment(row)">
                                                            <i class="fas fa-fw fa-link"></i>
                                                            Link de pago
                                                        </button>
                                                    </template>
                                                </div>
                                            </div>

                                        </div>
                                        <div class="col-md-5">
                                            <div class="form-group mb-0" :class="{'has-danger': row.errors.reference}">
                                                <el-input v-model="row.reference" placeholder="Referencia y/o N° Operación" :disabled="row.payment_received == '0'" @focus="$event.target.select()"></el-input>
                                                <small class="form-control-feedback" v-if="row.errors.reference" v-text="row.errors.reference[0]"></small>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="series-table-actions text-end px-0">
                                        <button type="button" class="btn btn-sm btn-info me-1" @click.prevent="clickSubmit(index)">
                                            <i class="fa fa-check d-block"></i>
                                        </button>

                                        <button type="button" class="btn btn-xs btn-danger btn-shad" @click.prevent="clickCancel(index)">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                        </button>
                                    </td>
                                </template>
                            </tr>
                            </tbody>
                            <tfoot>
                            <tr>
                                <td colspan="6" class="text-right">TOTAL PAGADO</td>
                                <td class="text-right">{{ document.total_paid }}</td>
                            </tr>
                            <tr v-if="document.credit_notes_total">
                                <td colspan="6" class="text-right">TOTAL NOTA CRÉDITO</td>
                                <td class="text-right">{{ document.credit_notes_total }}</td>
                            </tr>
                            <tr>
                                <td colspan="6" class="text-right">TOTAL A PAGAR</td>
                                <td class="text-right">{{ document.total }}</td>
                            </tr>
                            <tr>
                                <td colspan="6" class="text-right">PENDIENTE DE PAGO</td>
                                <td class="text-right">{{ document.total_difference }}</td>
                            </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
                <div class="col-md-12 text-center pt-2" v-if="showAddButton && (document.total_difference > 0)">
                    <template v-if="permissions.create_payment">
                        <el-button :loading="loadingFetch" type="primary" icon="el-icon-plus" @click="clickAddRow">Nuevo</el-button>
                    </template>
                </div>
            </div>
        </div>

        <dialog-link-payment
            :documentPaymentId="documentPayment.id"
            :currencyTypeId="document.currency_type_id"
            :exchangeRateSale="document.exchange_rate_sale"
            :payment="documentPayment.payment"
            :showDialog.sync="showDialogLink"
            :documentPayment="documentPayment"
            >
        </dialog-link-payment>

        <document-options
            :recordId="this.documentId"
            :showDialogOptions.sync="showDialogOptions"
            :showClose="showDialogClose"
            :type="this.type"
            :configuration="this.configuration"
        ></document-options>

        <dialog-delete-payment
            :visible="deleteVisible"
            :preview="deleting && deleting.preview"
            :loading="deletingLoading"
            @close="deleteVisible = false"
            @submit="deleteWithAction"
        ></dialog-delete-payment>
    </el-dialog>

</template>

<script>

    import {deletable} from '../../../../mixins/deletable'
    import {collectableMethods, destinationsFor, defaultDestinationFor, destinationAfterMethodChange, destinationIsLocked} from '../../../../helpers/payment-destinations'
    import DialogLinkPayment from './dialog_link_payment.vue'
    import DialogDeletePayment from './dialog_delete_payment.vue'
    import DocumentOptions from '../../../../../../modules/Finance/Resources/assets/js/views/unpaid/partials/options.vue'
    export default {
        props: ['showDialog', 'documentId', 'external','configuration'],
        filters: {
            formatFeeDate(value) {
                return value ? moment(value, 'YYYY-MM-DD').format('DD/MM/YYYY') : ''
            },
        },
        mixins: [deletable],
        components: {
            DialogLinkPayment,
            DialogDeletePayment,
            DocumentOptions
        },
        computed: {
            // Registrar un cobro no admite condiciones de credito: el cliente
            // esta pagando, no pidiendo plazo.
            // Sobre una nota de credito se registra dinero devuelto. Vuelve por
            // donde entro el cobro (la pasarela reversa la tarjeta, el Yape
            // vuelve al Yape): los metodos y cuentas son los de cobro.
            collectable_methods() {
                return collectableMethods(this.payment_method_types, this.payment_destinations, this.document.currency_type_id)
            },
            // Cuotas con lo pagado y lo que falta de cada una. Los cobros no se asocian a una
            // cuota: lo ya cubierto (cuotas - pendiente) se reparte desde la primera, igual que
            // calcula la fecha límite de Cuentas por cobrar.
            fees() {
                const raw = Array.isArray(this.document.fees) ? this.document.fees : [];
                if (!raw.length || this.document.document_type_id === '07') return [];

                const round = n => Math.round(n * 100) / 100;
                const amounts = raw.map(f => parseFloat(f.amount) || 0);
                // Las cuotas se guardan redondeadas (3 x 13.33 = 39.99 de 40.00):
                // la última absorbe la diferencia de redondeo
                const diff = round(parseFloat(this.document.total) - amounts.reduce((a, b) => a + b, 0));
                if (Math.abs(diff) > 0 && Math.abs(diff) < 1) {
                    amounts[amounts.length - 1] = round(amounts[amounts.length - 1] + diff);
                }

                const pending = Math.max(0, parseFloat(this.document.total_difference) || 0);
                let covered = Math.max(0, round(amounts.reduce((a, b) => a + b, 0) - pending));
                const today = moment().format('YYYY-MM-DD');
                let nextFound = false;

                return raw.map((fee, i) => {
                    const amount = amounts[i];
                    const paid = round(Math.min(amount, covered));
                    covered = round(covered - paid);
                    const missing = round(amount - paid);

                    let status = 'paid';
                    if (missing > 0) {
                        if (fee.date && fee.date < today) status = 'overdue';
                        else if (paid > 0) status = 'partial';
                        else status = nextFound ? 'pending' : 'next';
                        nextFound = true;
                    }

                    return {number: fee.number, date: fee.date, amount, paid, missing, status};
                });
            },
            nextFee() {
                return this.fees.find(f => f.missing > 0) || null;
            },
        },
        data() {
            return {
                title: null,
                resource: 'document_payments',
                records: [],
                payment_destinations:  [],
                headers: headers_token,
                fileList: [],
                payment_method_types: [],
                showAddButton: true,
                loadingFetch: false, 
                document: {},
                loadedDocumentId: null,
                permissions: {},
                index_file: null,
                documentPayment: {},
                showDialogLink: false,
                showDialogOptions: false,
                showDialogClose:false,
                type:'document',
                deleting: null,
                deleteVisible: false,
                deletingLoading: false,
            }
        },
        async created() {
            await this.$http.get(`/${this.resource}/tables`)
                .then(response => {
                    this.payment_method_types = response.data.payment_method_types;
                    this.payment_destinations = response.data.payment_destinations
                    this.permissions = response.data.permissions
                    //this.initDocumentTypes()
                })
            await this.events();

        },
        // watch: 
        // {
        //     showDialog(val) {
        //         if (val) {
        //             this.initForm()
        //             this.getData()
        //         }
        //     }
        // },
        methods: {
            destinationLockedForRow(row) {
                return destinationIsLocked(this.methodOf(row))
            },
            destinationsForRow(row) {
                return destinationsFor(this.payment_destinations, this.methodOf(row), this.document.currency_type_id)
            },
            methodOf(row) {
                return this.payment_method_types.find(method => method.id === row.payment_method_type_id)
            },
            // El destino sigue al metodo: si el metodo nuevo tiene uno fijo,
            // manda ese. Solo se conserva lo que el usuario eligio a mano.
            onMethodChange(row) {
                row.payment_destination_id = destinationAfterMethodChange(
                    row.payment_destination_id,
                    this.payment_destinations,
                    this.methodOf(row),
                    row.payment_destination_chosen === true,
                    this.document.currency_type_id
                )
                this.$set(row, 'payment_destination_chosen', false)
            },
            markDestinationChosen(row) {
                this.$set(row, 'payment_destination_chosen', true)
            },
            events(){
                this.$eventHub.$on('reloadDataPayments', ()=>{
                    this.getData()
                })
            },
            getObjectResponse(success, message = null){
                return {
                    success: success,
                    message: message,
                }
            },
            validateDataPayment(row){

                if(!row.payment_destination_id) return this.getObjectResponse(false, 'El campo destino es obligatorio.')

                if(!row.payment_method_type_id) return this.getObjectResponse(false, 'El campo método de pago es obligatorio.')

                if(!row.payment || row.payment <= 0 || isNaN(row.payment)) return this.getObjectResponse(false, 'El campo monto es obligatorio y debe ser mayor que 0.')

                return this.getObjectResponse(true)

            },
            showDialogLinkPayment(row){

                if(!row.id)
                {
                    const validate_data_payment = this.validateDataPayment(row)
                    if(!validate_data_payment.success) return this.$message.error(validate_data_payment.message)
                }

                this.showDialogLink = true
                this.documentPayment = row
                this.documentPayment.document_id = this.documentId

            },
            clickDownloadFile(filename) {
                window.open(
                    `/finances/payment-file/download-file/${filename}/documents`,
                    "_blank"
                );
            },
            onSuccess(response, file, fileList) {

                // console.log(response, file, fileList)
                this.fileList = fileList

                if (response.success) {

                    this.index_file = response.data.index
                    this.records[this.index_file].filename = response.data.filename
                    this.records[this.index_file].temp_path = response.data.temp_path

                } else {

                    this.cleanFileList()
                    this.$message.error(response.message || 'No se pudo cargar el archivo.')
                }

                // console.log(this.records)

            },
            onUploadError(error, file, fileList) {
                this.cleanFileList()
                this.$message.error(this.getRequestErrorMessage(error))
            },
            getRequestErrorMessage(error) {
                const data = error && error.response ? error.response.data : null

                if (typeof data === 'string' && data.trim()) {
                    return data
                }

                if (data && data.message) {
                    return data.message
                }

                if (error && error.message) {
                    return error.message
                }

                return 'Ocurrió un error al procesar la solicitud.'
            },
            cleanFileList(){
                this.fileList = []
            },
            handleRemove(file, fileList) {

                this.records[this.index_file].filename = null
                this.records[this.index_file].temp_path = null
                this.fileList = []
                this.index_file = null

            },
            initForm() {
                this.records = [];
                this.fileList = [];
                this.showAddButton = true;
                this.document = {};
                this.title = null
            },
            async getData() {
                const documentId = this.documentId;
                const draftingSameDocument = this.loadedDocumentId === documentId
                    && this.records.some(r => !r.id);
                if (draftingSameDocument) return;

                this.loadingFetch = true;
                this.loadedDocumentId = documentId;
                this.initForm();
                await this.$http.get(`/${this.resource}/document/${documentId}`)
                    .then(response => {
                        if (this.documentId !== documentId) return;
                        this.document = response.data;
                        this.title = (this.document.document_type_id === '07' ? 'Devoluciones · ' : '') + ('Pagos del comprobante: '+this.document.number_full)
                    });
                await this.$http.get(`/${this.resource}/records/${documentId}`)
                    .then(response => {
                        if (this.documentId !== documentId) return;
                        this.records = response.data.data
                    });

                // await this.$eventHub.$emit('reloadDataUnpaid')
                this.loadingFetch = false;

            },
            clickAddRow() {
                // Con cuotas, el monto propuesto es lo que falta de la próxima cuota (editable)
                const next = this.nextFee;
                const payment = next ? next.missing : parseFloat(this.document.total_difference);

                this.records.push({
                    id: null,
                    date_of_payment: moment().format('YYYY-MM-DD'),
                    payment_method_type_id: null,
                    payment_destination_id:null,
                    reference: null,
                    filename: null,
                    temp_path: null,
                    payment: payment,
                    fee_number: next ? next.number : null,
                    // payment: 0,
                    errors: {},
                    loading: false,
                    payment_received: '1',
                });
                this.showAddButton = false;
            },
            clickPayFee(fee) {
                // Reusa la fila nueva si ya hay una; si no, la crea. El monto queda editable.
                let row = this.records.find(r => !r.id);
                if (!row) {
                    this.clickAddRow();
                    row = this.records[this.records.length - 1];
                }
                row.payment = fee.missing;
                this.$set(row, 'fee_number', fee.number);
            },
            clickCancel(index) {
                this.records.splice(index, 1);
                this.fileList = []
                this.showAddButton = true;
            },
            clickSubmit(index) {

                if(this.records[index].payment > parseFloat(this.document.total_difference)) {
                    this.$message.error('El monto ingresado supera al monto pendiente de pago, verifique.');
                    return;
                }

                let form = {
                    id: this.records[index].id,
                    document_id: this.documentId,
                    date_of_payment: this.records[index].date_of_payment,
                    payment_method_type_id: this.records[index].payment_method_type_id,
                    payment_destination_id: this.records[index].payment_destination_id,
                    reference: this.records[index].reference,
                    filename: this.records[index].filename,
                    temp_path: this.records[index].temp_path,
                    payment: this.records[index].payment,
                    payment_received: this.records[index].payment_received,
                };

                this.$http.post(`/${this.resource}`, form)
                    .then(response => {
                        if (response.data.success) {
                            this.$message.success(response.data.message);
                            this.initForm();
                            this.getData();
                            // this.initDocumentTypes()
                            this.showAddButton = true;
                            this.$eventHub.$emit('reloadData')
                        } else {
                            this.$message.error(response.data.message);
                        }
                    })
                    .catch(error => {
                        // Ya lo mostro el interceptor global.
                        if (error.cashRuleShown) return
                        if (error.response && error.response.status === 422 && error.response.data && !error.response.data.message) {
                            this.records[index].errors = error.response.data;
                        } else {
                            this.$message.error(this.getRequestErrorMessage(error))
                        }
                    })
            },
            // filterDocumentType(row){
            //
            //     if(row.contingency){
            //         this.document_types = _.filter(this.all_document_types, item => (item.id == '01' || item.id =='03'))
            //         row.document_type_id = (this.document_types.length > 0)?this.document_types[0].id:null
            //     }else{
            //         row.document_type_id = null
            //         this.document_types = this.all_document_types
            //     }
            // },
            // initDocumentTypes(){
            //     this.document_types = (this.all_document_types.length > 0) ? this.all_document_types : []
            // },
            close() {
                this.$emit('update:showDialog', false);
                this.initForm();
                this.loadedDocumentId = null;
            },
            async clickDelete(id) {
                let preview = null
                try {
                    preview = (await this.$http.get(`/${this.resource}/delete-preview/${id}`)).data
                } catch (e) {
                    preview = null
                }

                if (preview && preview.blocked) {
                    this.$message.error(preview.blocked)
                    return
                }

                // Solo si con este pago el comprobante se queda sin pagos.
                if (preview && preview.leaves_empty && preview.credit && preview.credit.methods.length) {
                    this.deleting = {id, preview}
                    this.deleteVisible = true
                    return
                }

                this.destroy(`/${this.resource}/${id}`).then(() => this.afterPaymentChange())
            },
            async afterPaymentChange() {
                this.loadedDocumentId = null
                await this.getData()
                this.$eventHub.$emit('reloadData')
            },
            async deleteWithAction({action, method_id}) {
                const id = this.deleting.id
                this.deletingLoading = true
                try {
                    const deleted = await this.$http.delete(`/${this.resource}/${id}`)
                    if (!deleted.data.success) {
                        this.$message.error(deleted.data.message)
                        return
                    }

                    if (action === 'delete') {
                        this.$message.success(deleted.data.message)
                        return
                    }

                    const response = await this.$http.post(`/${this.resource}/convert-to-credit/${this.documentId}`, {
                        payment_method_type_id: method_id,
                    })
                    if (response.data.success) {
                        this.$message.success(`Pago eliminado. ${response.data.message}`)
                    } else {
                        this.$message.error(`Pago eliminado, pero no pasó a crédito: ${response.data.message}`)
                    }
                } catch (error) {
                    if (!error.cashRuleShown) this.$message.error(this.getRequestErrorMessage(error))
                } finally {
                    this.deletingLoading = false
                    this.deleteVisible = false
                    await this.afterPaymentChange()
                }
            },
            clickDownloadReport(id)
            {
                window.open(`/${this.resource}/report/${this.documentId}`, '_blank');
            },
            clickPrint(external_id) {
                 window.open(`/finances/unpaid/print/${external_id}/document`, '_blank');
            },
            clickOptionsPrint() {
                this.showDialogOptions = true
                this.showDialogClose=true
            },
        }
    }
</script>

<style scoped>
.fees-block .fee-next td { background: #eff6ff; }
.fees-block .fee-paid td { color: #9ca3af; }
.fee-badge { display: inline-block; padding: 2px 10px; border-radius: 12px; font-size: 12px; background: #f3f4f6; color: #4b5563; }
.fee-badge-paid { background: #dcfce7; color: #15803d; }
.fee-badge-next { background: #dbeafe; color: #1d4ed8; font-weight: 600; }
.fee-badge-partial { background: #fef3c7; color: #b45309; font-weight: 600; }
.fee-badge-overdue { background: #fee2e2; color: #b91c1c; font-weight: 600; }
</style>
