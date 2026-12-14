<template>
    <el-dialog
        :title="titleDialog"
        :visible="showDialog"
        :width="step === 'review' ? '95%' : '520px'"
        :close-on-click-modal="false"
        class="dialog-import purchase-xml-import"
        top="4vh"
        @close="close"
        @open="create"
    >
        <!-- Paso 1: subir el XML -->
        <div v-if="step === 'upload'" v-loading="loading_preview" class="text-center py-3">
            <el-upload
                ref="upload"
                :auto-upload="false"
                :limit="1"
                :multiple="false"
                :on-change="handleChange"
                :show-file-list="false"
                accept=".xml,text/xml,application/xml"
                action="''"
                drag
            >
                <i class="el-icon-upload"></i>
                <div class="el-upload__text">Arrastra aquí el XML de la factura o <em>haz clic para elegirlo</em></div>
                <div slot="tip" class="el-upload__tip">
                    Factura o boleta electrónica del proveedor. Antes de guardar verás una vista previa.
                </div>
            </el-upload>
        </div>

        <!-- Paso 2: vista previa -->
        <div v-if="step === 'review' && preview" class="xml-review">
            <el-alert v-if="preview.duplicate" :closable="false" class="mb-2" show-icon type="error"
                      :title="`Esta factura ya fue registrada (compra ${preview.duplicate.number_full} del ${preview.duplicate.date_of_issue}). No se puede importar otra vez.`"/>
            <el-alert v-for="(warning, i) in preview.warnings" :key="'w' + i" :closable="false" :title="warning"
                      class="mb-2" show-icon type="warning"/>

            <div class="xml-review__header">
                <div>
                    <div class="text-muted small">Proveedor</div>
                    <strong>{{ preview.supplier.number }} · {{ preview.supplier.registered_name || preview.supplier.name }}</strong>
                    <el-tag v-if="!preview.supplier.exists" class="ml-1" size="mini" type="warning">🆕 Se creará</el-tag>
                </div>
                <div>
                    <div class="text-muted small">Comprobante</div>
                    <strong>{{ documentLabel }} {{ preview.document.series }}-{{ preview.document.number }}</strong>
                </div>
                <div>
                    <div class="text-muted small">Emisión</div>
                    <strong>{{ preview.document.date_of_issue }}</strong>
                </div>
                <div>
                    <div class="text-muted small">Moneda</div>
                    <strong>{{ preview.document.currency_type_id }}</strong>
                </div>
            </div>

            <div class="row mt-2">
                <div class="col-md-3">
                    <label class="control-label">Almacén</label>
                    <el-select v-model="form.warehouse_id" class="w-100">
                        <el-option v-for="row in warehouses" :key="row.id" :label="row.description" :value="row.id"/>
                    </el-select>
                </div>
                <div class="col-md-2">
                    <label class="control-label">Condición de pago</label>
                    <el-select v-model="form.payment_condition_id" class="w-100">
                        <el-option label="Contado" value="01"/>
                        <el-option label="Crédito" value="02"/>
                    </el-select>
                </div>
                <template v-if="form.payment_condition_id === '01'">
                    <div class="col-md-2">
                        <label class="control-label">Método de pago</label>
                        <el-select v-model="paymentRow.payment_method_type_id" class="w-100" filterable
                                   @change="onPaymentMethodChange(paymentRow)">
                            <el-option v-for="row in payable_payment_methods" :key="row.id" :label="row.description"
                                       :value="row.id"/>
                        </el-select>
                    </div>
                    <div class="col-md-3">
                        <label class="control-label">Sale de</label>
                        <el-select v-model="paymentRow.payment_destination_id" :disabled="originLockedForRow(paymentRow)"
                                   class="w-100" filterable @change="onPaymentDestinationChange(paymentRow)">
                            <el-option v-for="row in originsForRow(paymentRow)" :key="row.id" :label="row.description"
                                       :value="row.id"/>
                        </el-select>
                    </div>
                </template>
                <div v-else class="col-md-5">
                    <label class="control-label">Cuotas</label>
                    <div class="pt-2 small">
                        <span v-if="preview.document.fees.length">
                            <span v-for="(fee, i) in preview.document.fees" :key="'f' + i" class="mr-2">
                                {{ fee.date }}: {{ money(fee.amount) }}
                            </span>
                        </span>
                        <span v-else>Una cuota de {{ money(preview.totals.xml.total) }} al {{ preview.document.date_of_due }}</span>
                    </div>
                </div>
                <div v-if="preview.document.currency_type_id !== 'PEN'" class="col-md-2">
                    <label class="control-label">Tipo de cambio</label>
                    <el-input-number v-model="form.exchange_rate_sale" :controls="false" :min="0" :precision="3"
                                     class="w-100"/>
                </div>
            </div>

            <div class="xml-review__toolbar mt-3">
                <span class="mr-3">✅ {{ counts.found }} encontrados</span>
                <span class="mr-3">🟡 {{ counts.pending }} por confirmar</span>
                <span class="mr-3">🆕 {{ counts.create }} nuevos</span>
                <el-button v-if="counts.pending" size="mini" type="primary" plain @click="confirmAllSuggestions">
                    Confirmar todas las sugerencias
                </el-button>
            </div>

            <div class="table-responsive mt-2">
                <table class="table table-sm xml-review__table">
                    <thead>
                    <tr>
                        <th style="width: 40px"></th>
                        <th>Producto en la factura</th>
                        <th style="min-width: 320px">Tu producto</th>
                        <th class="text-right">Cant.</th>
                        <th class="text-right">P. unit.</th>
                        <th class="text-right">Total</th>
                    </tr>
                    </thead>
                    <tbody>
                    <tr v-for="line in lines" :key="line.index" :class="'xml-line--' + line.action">
                        <td class="text-center">{{ statusIcon(line) }}</td>
                        <td>
                            <div>{{ line.description }}</div>
                            <small class="text-muted">
                                <span v-if="line.supplier_code">Cód. proveedor: {{ line.supplier_code }}</span>
                                <span v-if="line.barcode"> · Barras: {{ line.barcode }}</span>
                                · {{ line.unit_type_id }}
                            </small>
                        </td>
                        <td>
                            <div class="d-flex align-items-center">
                                <el-select
                                    v-model="line.item_id"
                                    :loading="line.searching"
                                    :remote-method="query => searchItems(line, query)"
                                    class="flex-grow-1"
                                    clearable
                                    filterable
                                    placeholder="Buscar producto..."
                                    remote
                                    size="small"
                                    @change="value => changeItem(line, value)"
                                >
                                    <el-option v-for="option in line.options" :key="option.id"
                                               :label="option.full_description" :value="option.id"/>
                                </el-select>
                                <el-button v-if="line.action === 'pending'" class="ml-1" size="small" type="success"
                                           @click="confirmSuggestion(line)">Confirmar
                                </el-button>
                                <el-button v-if="line.action !== 'create'" class="ml-1" size="small"
                                           @click="markCreate(line)">Crear nuevo
                                </el-button>
                            </div>
                            <div v-if="line.action === 'pending'" class="small text-warning mt-1">
                                Parecido{{ line.source === 'internal_id' ? ' (mismo código interno)' : '' }}: confírmalo o elige otro.
                            </div>
                            <div v-if="line.action === 'create'" class="d-flex align-items-center mt-1 small">
                                <span class="mr-2">🆕 Se creará con precio de venta</span>
                                <el-input-number v-model="line.sale_unit_price" :controls="false" :min="0"
                                                 :precision="2" size="mini" style="width: 110px"/>
                            </div>
                            <div v-if="line.action === 'link' && line.unit_types.length" class="d-flex align-items-center mt-1 small">
                                <span class="mr-2">Presentación</span>
                                <el-select v-model="line.item_unit_type_id" clearable placeholder="Unidad" size="mini">
                                    <el-option v-for="unit in line.unit_types" :key="unit.id"
                                               :label="`${unit.description} (x${Number(unit.quantity_unit)})`" :value="unit.id"/>
                                </el-select>
                            </div>
                            <div v-if="line.blocked_reason" class="small text-danger mt-1">
                                Este producto {{ line.blocked_reason }}.
                            </div>
                        </td>
                        <td class="text-right">{{ Number(line.quantity) }}</td>
                        <td class="text-right">{{ money(line.unit_price) }}</td>
                        <td class="text-right">{{ money(line.total) }}</td>
                    </tr>
                    </tbody>
                </table>
            </div>

            <div class="row">
                <div class="col-md-6 offset-md-6">
                    <table class="table table-sm xml-review__totals">
                        <thead>
                        <tr>
                            <th></th>
                            <th class="text-right">Calculado</th>
                            <th class="text-right">XML</th>
                        </tr>
                        </thead>
                        <tbody>
                        <tr>
                            <td>Valor de venta</td>
                            <td class="text-right">{{ money(preview.totals.lines.total_value) }}</td>
                            <td class="text-right">{{ money(preview.totals.xml.total_value) }}</td>
                        </tr>
                        <tr>
                            <td>Impuestos</td>
                            <td class="text-right">{{ money(preview.totals.lines.total_taxes) }}</td>
                            <td class="text-right">{{ money(preview.totals.xml.total_taxes) }}</td>
                        </tr>
                        <tr v-if="preview.totals.xml.total_discount > 0">
                            <td>Descuento global</td>
                            <td></td>
                            <td class="text-right">-{{ money(preview.totals.xml.total_discount) }}</td>
                        </tr>
                        <tr>
                            <td><strong>Total a pagar</strong></td>
                            <td></td>
                            <td class="text-right"><strong>{{ money(preview.totals.xml.total) }}</strong></td>
                        </tr>
                        <tr>
                            <td colspan="3" class="text-right">
                                <span v-if="preview.totals.matches" class="text-success">✅ La suma de las líneas cuadra con el XML</span>
                                <span v-else class="text-danger">
                                    ⚠️ Diferencia de {{ money(preview.totals.difference) }} entre las líneas y el total del XML. Revisa la factura.
                                </span>
                            </td>
                        </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Paso 3: resultado -->
        <div v-if="step === 'done' && result" class="py-2">
            <el-alert :closable="false" :title="result.message" show-icon type="success"/>
            <ul class="mt-3 mb-0">
                <li>{{ result.data.items_count }} productos con stock ingresado.</li>
                <li v-if="result.data.supplier_created">Se registró el proveedor.</li>
                <li v-if="result.data.created_items.length">
                    Se crearon {{ result.data.created_items.length }} productos nuevos. Revisa su precio de venta:
                    <ul>
                        <li v-for="item in result.data.created_items" :key="item.id">
                            {{ item.internal_id ? item.internal_id + ' - ' : '' }}{{ item.description }}
                            ({{ money(item.sale_unit_price) }})
                        </li>
                    </ul>
                </li>
            </ul>
        </div>

        <span slot="footer" class="dialog-footer">
            <template v-if="step === 'review'">
                <span v-if="saveBlockedReason" class="text-danger small mr-3">{{ saveBlockedReason }}</span>
                <el-button class="second-buton" @click.prevent="reset">Subir otro XML</el-button>
                <el-button :disabled="!!saveBlockedReason" :loading="loading_submit" type="primary" @click="submit">
                    Guardar compra
                </el-button>
            </template>
            <el-button v-else class="second-buton" @click.prevent="close()">
                {{ step === 'done' ? 'Cerrar' : 'Cancelar' }}
            </el-button>
        </span>
    </el-dialog>
</template>

<script>
import {paymentOrigins} from '@mixins/payment-destinations'

export default {
    props: ["showDialog"],
    mixins: [paymentOrigins],
    data() {
        return {
            titleDialog: 'Importar factura de compra (XML)',
            resource: 'purchases',
            step: 'upload',
            loading_preview: false,
            loading_submit: false,
            tables_loaded: false,
            warehouses: [],
            payment_method_types: [],
            payment_destinations: [],
            xml: null,
            preview: null,
            lines: [],
            result: null,
            form: this.initForm(),
        };
    },
    computed: {
        paymentRow() {
            return this.form.payments[0];
        },
        documentLabel() {
            return this.preview && this.preview.document.document_type_id === '03' ? 'Boleta' : 'Factura';
        },
        counts() {
            return {
                found: this.lines.filter(line => line.action === 'link').length,
                pending: this.lines.filter(line => line.action === 'pending').length,
                create: this.lines.filter(line => line.action === 'create').length,
            };
        },
        saveBlockedReason() {
            if (!this.preview) return null;
            if (this.preview.duplicate) return 'La factura ya fue registrada.';
            if (!this.form.warehouse_id) return 'Selecciona el almacén.';
            if (this.counts.pending) return `Confirma o cambia ${this.counts.pending} producto(s) parecido(s).`;
            if (this.lines.some(line => line.action === 'link' && line.blocked_reason)) {
                return 'Hay productos que no se pueden importar (series, lotes o variaciones).';
            }
            if (this.preview.document.currency_type_id !== 'PEN' && !(this.form.exchange_rate_sale > 0)) {
                return 'Ingresa el tipo de cambio.';
            }
            if (this.form.payment_condition_id === '01' && !this.paymentRow.payment_method_type_id) {
                return 'Selecciona el método de pago.';
            }
            return null;
        },
    },
    methods: {
        initForm() {
            return {
                warehouse_id: null,
                payment_condition_id: '01',
                currency_type_id: 'PEN',
                exchange_rate_sale: 1,
                payments: [{payment_method_type_id: null, payment_destination_id: null}],
            };
        },
        create() {
            if (this.tables_loaded) return;
            this.$http.get(`/${this.resource}/tables`).then(response => {
                this.warehouses = response.data.warehouses || [];
                this.payment_method_types = response.data.payment_method_types || [];
                this.payment_destinations = response.data.payment_destinations || [];
                this.tables_loaded = true;
            });
        },
        handleChange(file) {
            if (!file || !file.raw) return;
            const data = new FormData();
            data.append('file', file.raw);

            this.loading_preview = true;
            this.$http.post(`/${this.resource}/import/preview`, data)
                .then(response => {
                    if (!response.data.success) {
                        this.$message.error(response.data.message);
                        return;
                    }
                    this.xml = response.data.xml;
                    this.loadPreview(response.data.data);
                })
                .catch(error => {
                    const errors = error.response && error.response.data && error.response.data.errors;
                    this.$message.error(errors ? Object.values(errors)[0][0] : 'No se pudo leer el XML.');
                })
                .then(() => {
                    this.loading_preview = false;
                    if (this.$refs.upload) this.$refs.upload.clearFiles();
                });
        },
        loadPreview(preview) {
            this.preview = preview;
            this.form = this.initForm();
            this.form.warehouse_id = preview.defaults.warehouse_id;
            this.form.payment_condition_id = preview.document.payment_condition_id;
            this.form.currency_type_id = preview.document.currency_type_id;

            const cash = this.payable_payment_methods.find(method => method.goes_to_cash_drawer);
            this.paymentRow.payment_method_type_id = cash ? cash.id : (this.payable_payment_methods[0] || {}).id || null;
            this.initPaymentOrigin(this.paymentRow);

            this.lines = preview.lines.map(line => {
                const item = line.item;
                return {
                    ...line,
                    action: line.status === 'found' ? 'link' : (line.status === 'suggested' ? 'pending' : 'create'),
                    item_id: item ? item.id : null,
                    options: item ? [item] : [],
                    unit_types: item ? item.item_unit_types : [],
                    blocked_reason: item ? item.blocked_reason : null,
                    sale_unit_price: Number(Number(line.unit_price).toFixed(2)),
                    searching: false,
                };
            });

            if (this.form.currency_type_id !== 'PEN') {
                this.$http.get(`/services/exchange/${preview.document.date_of_issue}`)
                    .then(response => {
                        const rate = parseFloat(response.data.sale);
                        if (rate > 0) this.form.exchange_rate_sale = rate;
                    })
                    .catch(() => {});
                this.form.exchange_rate_sale = null;
            }

            this.step = 'review';
        },
        statusIcon(line) {
            return {link: '✅', pending: '🟡', create: '🆕'}[line.action];
        },
        searchItems(line, query) {
            if (!query || query.length < 2) return;
            line.searching = true;
            this.$http.get(`/${this.resource}/search-items?input=${encodeURIComponent(query)}&search_by_barcode=0`)
                .then(response => {
                    line.options = (response.data.items || []).map(item => ({
                        id: item.id,
                        full_description: item.full_description || item.description,
                        item_unit_types: item.item_unit_types || [],
                        blocked_reason: item.series_enabled ? 'maneja series: regístralo desde "Nueva compra"'
                            : (item.lots_enabled ? 'maneja lotes: regístralo desde "Nueva compra"' : null),
                    }));
                })
                .then(() => {
                    line.searching = false;
                });
        },
        changeItem(line, value) {
            if (!value) {
                this.markCreate(line);
                return;
            }
            const option = line.options.find(row => row.id === value) || {};
            line.action = 'link';
            line.item_unit_type_id = null;
            line.unit_types = option.item_unit_types || [];
            line.blocked_reason = option.blocked_reason || null;
        },
        confirmSuggestion(line) {
            line.action = 'link';
        },
        confirmAllSuggestions() {
            this.lines.filter(line => line.action === 'pending').forEach(line => this.confirmSuggestion(line));
        },
        markCreate(line) {
            line.action = 'create';
            line.item_id = null;
            line.item_unit_type_id = null;
            line.unit_types = [];
            line.blocked_reason = null;
        },
        submit() {
            if (this.saveBlockedReason) return;

            const payload = {
                xml: this.xml,
                warehouse_id: this.form.warehouse_id,
                payment_condition_id: this.form.payment_condition_id,
                payment_method_type_id: this.form.payment_condition_id === '01' ? this.paymentRow.payment_method_type_id : null,
                payment_destination_id: this.form.payment_condition_id === '01' ? this.paymentRow.payment_destination_id : null,
                exchange_rate_sale: this.form.exchange_rate_sale,
                lines: this.lines.map(line => ({
                    index: line.index,
                    item_id: line.action === 'link' ? line.item_id : null,
                    item_unit_type_id: line.action === 'link' ? (line.item_unit_type_id || null) : null,
                    create: line.action === 'create',
                    sale_unit_price: line.action === 'create' ? line.sale_unit_price : null,
                })),
            };

            this.loading_submit = true;
            this.$http.post(`/${this.resource}/import`, payload)
                .then(response => {
                    if (response.data.success) {
                        this.result = response.data;
                        this.step = 'done';
                        this.$eventHub.$emit('reloadData');
                    } else {
                        this.$message({message: response.data.message, type: 'error', duration: 8000});
                    }
                })
                .catch(error => {
                    const data = error.response && error.response.data;
                    const message = data && data.errors ? Object.values(data.errors)[0][0] : (data && data.message);
                    this.$message.error(message || 'No se pudo guardar la compra.');
                })
                .then(() => {
                    this.loading_submit = false;
                });
        },
        money(value) {
            const symbol = this.preview && this.preview.document.currency_type_id === 'USD' ? '$' : 'S/';
            return `${symbol} ${Number(value || 0).toFixed(2)}`;
        },
        reset() {
            this.step = 'upload';
            this.preview = null;
            this.lines = [];
            this.xml = null;
            this.result = null;
            this.form = this.initForm();
        },
        close() {
            this.$emit("update:showDialog", false);
            this.reset();
        },
    },
};
</script>

<style scoped>
.xml-review__header {
    display: grid;
    grid-template-columns: 2fr 1fr 1fr 1fr;
    gap: 12px;
    padding: 10px 12px;
    background: #f7f8fa;
    border-radius: 6px;
}

.xml-review__table td {
    vertical-align: top;
}

.xml-review__table tr.xml-line--pending {
    background: #fffbe6;
}

.xml-review__table tr.xml-line--create {
    background: #f0f7ff;
}

.xml-review__totals td, .xml-review__totals th {
    padding: 4px 8px;
}
</style>
