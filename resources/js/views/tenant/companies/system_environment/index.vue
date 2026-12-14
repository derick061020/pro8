<template>
	<div class="card card-config">
		<div class="card-header bg-info">
			<h3 class="my-0">Entorno del sistema</h3>
		</div>
		<div class="card-body" v-loading="loading_record">
			<form autocomplete="off" @submit.prevent="submit">
				<div class="form-body">
					<div class="row">
						<div class="col-md-6">
							<div :class="{'has-danger': errors.soap_type_id}"
								 class="form-group">
								<label class="control-label">SOAP Tipo</label>
								<el-select v-model="form.soap_type_id"
										   :disabled="!form.config_system_env"
										   @change="verifyDocumentsInDemo">
									<el-option v-for="option in soap_types"
											   :key="option.id"
											   :label="option.description"
											   :value="option.id"></el-option>
								</el-select>
								<small v-if="errors.soap_type_id"
									   class="form-control-feedback"
									   v-text="errors.soap_type_id[0]"></small>
							</div>
						</div>
						<div v-if="showSendSelect"
							 class="col-md-6">
							<div :class="{'has-danger': errors.soap_send_id}"
								 class="form-group">
								<label class="control-label">SOAP Envio</label>
								<el-select v-model="form.soap_send_id"
										   :disabled="!form.config_system_env">
									<el-option v-for="(option, index) in soap_sends"
											   :key="index"
											   :label="option"
											   :value="index"></el-option>
								</el-select>
								<small v-if="errors.soap_send_id"
									   class="form-control-feedback"
									   v-text="errors.soap_send_id[0]"></small>
							</div>
						</div>
					</div>

					<div v-if="savedUsesPse" class="env-note">
						<i class="fa fa-info-circle"></i>
						<span>
							Los comprobantes se envían mediante el <strong>Servicio PSE</strong>: no se usan
							certificado ni credenciales de envío.
						</span>
					</div>

					<!-- Credenciales del proveedor OSE -->
					<template v-if="showOseCredentials">
						<div class="row mt-4">
							<h4 class="col-12 m-0 fw-medium">Credenciales del OSE</h4>
							<p class="col-12 env-hint">Usuario y clave entregados por el proveedor OSE.</p>
							<div class="col-md-6">
								<div :class="{'has-danger': errors.ose_username}"
									 class="form-group">
									<label class="control-label">Usuario OSE <span class="text-danger">*</span></label>
									<el-input v-model="form.ose_username"
											  :disabled="!form.config_system_env"></el-input>
									<small v-if="errors.ose_username"
										   class="form-control-feedback"
										   v-text="errors.ose_username[0]"></small>
								</div>
							</div>
							<div class="col-md-6">
								<div :class="{'has-danger': errors.ose_password}"
									 class="form-group">
									<label class="control-label">Clave OSE <span class="text-danger">*</span></label>
									<el-input v-model="form.ose_password"
											  :disabled="!form.config_system_env"
											  :placeholder="form.has_ose_password ? savedPlaceholder : ''"
											  show-password></el-input>
									<small v-if="errors.ose_password"
										   class="form-control-feedback"
										   v-text="errors.ose_password[0]"></small>
								</div>
							</div>
						</div>
						<div v-if="form.soap_send_id == '02'" class="row">
							<div class="col-md-12">
								<div :class="{'has-danger': errors.soap_url}"
									 class="form-group">
									<label class="control-label">SOAP Url</label>
									<el-input v-model="form.soap_url"></el-input>
									<small v-if="errors.soap_url"
										   class="form-control-feedback"
										   v-text="errors.soap_url[0]"></small>
								</div>
							</div>
						</div>
					</template>

					<!-- Credenciales SUNAT unificadas -->
					<div class="row mt-4">
						<h4 class="col-12 m-0 fw-medium">Credenciales SUNAT (usuario secundario)</h4>
						<p class="col-12 env-hint">{{ sunatUsageText }}</p>
						<p class="col-12 env-hint">Usa el ícono del ojo para mostrar u ocultar cada dato.</p>
						<div class="col-md-6">
							<div :class="{'has-danger': errors.sunat_sol_username}"
								 class="form-group">
								<label class="control-label">Usuario secundario SOL
									<span v-if="solRequired" class="text-danger">*</span></label>
								<el-input v-model="form.sunat_sol_username"
										  :type="inputType('sunat_sol_username')"
										  autocomplete="off"
										  :disabled="!form.config_system_env">
									<i slot="suffix" :class="eyeIcon('sunat_sol_username')"
									   @click="toggleHidden('sunat_sol_username')"></i>
								</el-input>
								<div class="sub-title text-muted"><small>RUC + Usuario. Ejemplo:
									{{ form.number || '01234567890' }}ELUSUARIO</small></div>
								<small v-if="errors.sunat_sol_username"
									   class="form-control-feedback"
									   v-text="errors.sunat_sol_username[0]"></small>
							</div>
						</div>
						<div class="col-md-6">
							<div :class="{'has-danger': errors.sunat_sol_password}"
								 class="form-group">
								<label class="control-label">Clave del usuario secundario SOL
									<span v-if="solRequired" class="text-danger">*</span></label>
								<el-input v-model="form.sunat_sol_password"
										  :type="inputType('sunat_sol_password')"
										  autocomplete="new-password"
										  :disabled="!form.config_system_env">
									<i slot="suffix" :class="eyeIcon('sunat_sol_password')"
									   @click="toggleHidden('sunat_sol_password')"></i>
								</el-input>
								<small v-if="errors.sunat_sol_password"
									   class="form-control-feedback"
									   v-text="errors.sunat_sol_password[0]"></small>
							</div>
						</div>
						<div class="col-md-6">
							<div :class="{'has-danger': errors.sunat_client_id}"
								 class="form-group">
								<label class="control-label">Client ID</label>
								<el-input v-model="form.sunat_client_id"
										  :type="inputType('sunat_client_id')"
										  autocomplete="off">
									<i slot="suffix" :class="eyeIcon('sunat_client_id')"
									   @click="toggleHidden('sunat_client_id')"></i>
								</el-input>
								<small v-if="errors.sunat_client_id"
									   class="form-control-feedback"
									   v-text="errors.sunat_client_id[0]"></small>
							</div>
						</div>
						<div class="col-md-6">
							<div :class="{'has-danger': errors.sunat_client_secret}"
								 class="form-group">
								<label class="control-label">Client Secret (Clave)</label>
								<el-input v-model="form.sunat_client_secret"
										  :type="inputType('sunat_client_secret')"
										  autocomplete="new-password">
									<i slot="suffix" :class="eyeIcon('sunat_client_secret')"
									   @click="toggleHidden('sunat_client_secret')"></i>
								</el-input>
								<small v-if="errors.sunat_client_secret"
									   class="form-control-feedback"
									   v-text="errors.sunat_client_secret[0]"></small>
							</div>
						</div>
					</div>
				</div>

				<div class="form-actions text-end pt-2">
					<el-button type="primary" native-type="submit" :loading="loading_submit">Guardar</el-button>
				</div>
			</form>
		</div>

		<el-dialog :visible.sync="showDialogDemo"
				   :close-on-click-modal="!loading_delete"
				   :close-on-press-escape="!loading_delete"
				   :show-close="!loading_delete"
				   append-to-body
				   custom-class="demo-documents-dialog"
				   width="460px">
			<div class="demo-documents">
				<div class="demo-documents__icon">
					<i class="el-icon-warning-outline"></i>
				</div>
				<h4 class="demo-documents__title">Hay documentos creados en demo</h4>
				<p class="demo-documents__text">
					Antes de pasar a producción, elimina los documentos de prueba para evitar conflictos.
				</p>

				<ul v-if="demoTypes.length" class="demo-documents__list">
					<li v-for="(type, index) in demoTypes" :key="index">
						<i class="el-icon-document"></i>
						<span>{{ type.description }}</span>
						<span v-if="type.count" class="demo-documents__count">{{ type.count }}</span>
					</li>
				</ul>
				<p v-else-if="verifyDemo" class="demo-documents__text" v-text="verifyDemo.message"></p>

				<div class="demo-documents__alert">
					<i class="el-icon-info"></i>
					<span>Se eliminarán todos los registros de prueba (ventas, compras, cotizaciones, gastos, etc.). Esta acción no se puede deshacer.</span>
				</div>
			</div>
			<div slot="footer" class="demo-documents__footer">
				<el-button class="second-buton" :disabled="loading_delete" @click="showDialogDemo = false">Cancelar</el-button>
				<el-button type="danger" icon="el-icon-delete" :loading="loading_delete" @click="deleteDemoDocuments">
					Eliminar documentos de prueba
				</el-button>
			</div>
		</el-dialog>
	</div>
</template>

<script>
import {companyEnvironment, setCompanyEnvironment, usesOse} from '../environment_state'

export default {
	name: 'SystemEnvironment',
	data() {
		return {
			resource: 'companies',
			loading_submit: false,
			loading_record: false,
			errors: {},
			form: {},
			// Credenciales SUNAT ocultas por defecto; el ojo las muestra
			hiddenCredentials: {
				sunat_sol_username: true,
				sunat_sol_password: true,
				sunat_client_id: true,
				sunat_client_secret: true,
			},
			soap_sends: [],
			soap_types: [],
			verifyDemo: null,
			showDialogDemo: false,
			loading_delete: false,
			pending_soap_type_id: null,
			environment: companyEnvironment,
			savedPlaceholder: 'Guardada · déjela vacía para conservarla',
		}
	},
	computed: {
		demoTypes() {
			return (this.verifyDemo && this.verifyDemo.types) || []
		},
		/** PSE según lo guardado en la ficha Servicio PSE */
		savedUsesPse() {
			return this.environment.send_document_to_pse
		},
		showSendSelect() {
			return this.form.soap_type_id != '03' && !this.savedUsesPse
		},
		isOse() {
			return usesOse(this.form.soap_send_id)
		},
		showOseCredentials() {
			return !this.savedUsesPse && this.form.soap_type_id != '03' && this.isOse
		},
		/** El envío directo a SUNAT en producción necesita usuario y clave SOL */
		solRequired() {
			return !this.savedUsesPse && this.form.soap_type_id == '02' && this.form.soap_send_id == '01'
		},
		sunatUsageText() {
			if (this.savedUsesPse) {
				return 'Con Servicio PSE estas credenciales solo se usan para SIRE.'
			}
			if (this.form.soap_type_id == '01') {
				return 'En demo los envíos usan credenciales de prueba de SUNAT. Estas se usan para SIRE y al pasar a producción.'
			}
			if (this.isOse) {
				return 'Se usan para guías electrónicas y SIRE. Los comprobantes van con las credenciales del OSE.'
			}
			return 'Se usan para enviar comprobantes a SUNAT, guías electrónicas y SIRE.'
		},
	},
	async created() {
		this.initForm()
		await this.getTables()
		await this.getRecord()
	},
	methods: {
		inputType(field) {
			return this.hiddenCredentials[field] ? 'password' : 'text'
		},
		eyeIcon(field) {
			return ['el-input__icon', 'el-icon-view', 'credential-eye', {'is-hidden': this.hiddenCredentials[field]}]
		},
		toggleHidden(field) {
			this.hiddenCredentials[field] = !this.hiddenCredentials[field]
		},
		async getTables() {
			return this.$http.get(`/${this.resource}/tables`)
				.then(response => {
					this.soap_sends = response.data.soap_sends
					this.soap_types = response.data.soap_types
					this.verifyDemo = response.data.verifyDocumentsInDemo
				})
		},
		async getRecord() {
			this.loading_record = true
			return this.$http.get(`/${this.resource}/record`)
				.then(response => {
					if (response.data === '') return

					const record = response.data.data
					this.form = {
						...this.form,
						id: record.id,
						number: record.number,
						soap_type_id: record.soap_type_id,
						soap_send_id: record.soap_send_id,
						soap_url: record.soap_url,
						config_system_env: record.config_system_env,
						ose_username: record.ose_username,
						ose_password: null,
						has_ose_password: record.has_ose_password,
						sunat_sol_username: record.sunat_sol_username,
						sunat_sol_password: record.sunat_sol_password,
						has_sunat_sol_password: record.has_sunat_sol_password,
						sunat_client_id: record.sunat_client_id,
						sunat_client_secret: record.sunat_client_secret,
						has_sunat_client_secret: record.has_sunat_client_secret,
					}
					setCompanyEnvironment(record)
				})
				.finally(() => {
					this.loading_record = false
				})
		},
		verifyDocumentsInDemo(value) {
			if (value !== '01' && this.verifyDemo && this.verifyDemo.success) {
				this.pending_soap_type_id = value
				this.form.soap_type_id = '01'
				this.showDialogDemo = true
			}
		},
		async deleteDemoDocuments() {
			this.loading_delete = true
			try {
				const response = await this.$http.post('/options/delete_documents')
				if (!response.data.success) {
					this.$message.error(response.data.message)
					return
				}
				this.$message.success(response.data.message)
				await this.getTables()
				if (this.verifyDemo && this.verifyDemo.success) {
					this.$message.warning(this.verifyDemo.message)
					return
				}
				this.form.soap_type_id = this.pending_soap_type_id
				this.showDialogDemo = false
			} catch (error) {
				this.$message.error('No se pudieron eliminar los documentos de prueba')
				console.log(error)
			} finally {
				this.loading_delete = false
			}
		},
		initForm() {
			this.errors = {}
			this.form = {
				id: null,
				number: null,
				soap_send_id: '01',
				soap_type_id: '01',
				soap_url: null,
				config_system_env: false,
				ose_username: null,
				ose_password: null,
				has_ose_password: false,
				sunat_sol_username: null,
				sunat_sol_password: null,
				has_sunat_sol_password: false,
				sunat_client_id: null,
				sunat_client_secret: null,
				has_sunat_client_secret: false,
			}
		},
		submit() {
			this.loading_submit = true
			this.errors = {}

			const payload = {
				soap_type_id: this.form.soap_type_id,
				soap_send_id: this.form.soap_send_id,
				soap_url: this.form.soap_url,
				ose_username: this.form.ose_username,
				ose_password: this.form.ose_password,
				sunat_sol_username: this.form.sunat_sol_username,
				sunat_sol_password: this.form.sunat_sol_password,
				sunat_client_id: this.form.sunat_client_id,
				sunat_client_secret: this.form.sunat_client_secret,
			}

			this.$http.post(`/${this.resource}/environment`, payload)
				.then(response => {
					if (!response.data.success) {
						this.$message.error(response.data.message)
						return
					}

					this.$message.success(response.data.message)
					// Recién ahora cambian las demás fichas (certificado, datos de la empresa)
					setCompanyEnvironment(response.data.data)
					this.$eventHub.$emit('reloadDataCompany')
					return this.getRecord()
				})
				.catch(error => {
					if (error.response && error.response.status === 422) {
						this.errors = error.response.data
					} else {
						console.log(error)
					}
				})
				.then(() => {
					this.loading_submit = false
				})
		}
	}
}
</script>

<style>
.credential-eye {
	cursor: pointer;
	color: #409eff;
}
.credential-eye.is-hidden {
	color: #c0c4cc;
}
.env-note {
	display: flex;
	align-items: flex-start;
	gap: 8px;
	margin-top: 12px;
	padding: 10px 12px;
	border-radius: 8px;
	background: #ecf5ff;
	color: #1d4ed8;
	font-size: 13px;
	line-height: 1.5;
}
.env-note i {
	margin-top: 3px;
}
.env-hint {
	margin: 2px 0 10px;
	font-size: 12px;
	color: #909399;
}

.demo-documents-dialog {
	border-radius: 12px;
	max-width: calc(100% - 32px);
}
.demo-documents-dialog .el-dialog__header {
	padding: 12px 12px 0;
}
.demo-documents-dialog .el-dialog__body {
	padding: 0 28px 8px;
}
.demo-documents-dialog .el-dialog__footer {
	padding: 16px 28px 24px;
}
.demo-documents {
	text-align: center;
	word-break: normal;
	overflow-wrap: break-word;
}
.demo-documents__icon {
	width: 56px;
	height: 56px;
	margin: 0 auto 14px;
	border-radius: 50%;
	background: #fdf6ec;
	color: #e6a23c;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 30px;
}
.demo-documents__title {
	margin: 0 0 6px;
	font-size: 18px;
	font-weight: 600;
	color: #303133;
}
.demo-documents__text {
	margin: 0 0 16px;
	font-size: 14px;
	line-height: 1.5;
	color: #606266;
}
.demo-documents__list {
	list-style: none;
	margin: 0 0 16px;
	padding: 0;
	text-align: left;
}
.demo-documents__list li {
	display: flex;
	align-items: center;
	gap: 10px;
	padding: 10px 12px;
	border: 1px solid #ebeef5;
	border-radius: 8px;
	font-size: 14px;
	color: #303133;
}
.demo-documents__list li + li {
	margin-top: 8px;
}
.demo-documents__list li > i {
	color: #909399;
	font-size: 16px;
}
.demo-documents__list li > span:first-of-type {
	flex: 1;
}
.demo-documents__count {
	min-width: 26px;
	padding: 2px 8px;
	border-radius: 10px;
	background: #fef0f0;
	color: #f56c6c;
	font-size: 12px;
	font-weight: 600;
	text-align: center;
}
.demo-documents__alert {
	display: flex;
	align-items: flex-start;
	gap: 8px;
	padding: 10px 12px;
	border-radius: 8px;
	background: #f4f4f5;
	font-size: 12px;
	line-height: 1.5;
	color: #909399;
	text-align: left;
}
.demo-documents__alert i {
	margin-top: 2px;
}
.demo-documents__footer {
	display: flex;
	justify-content: flex-end;
	flex-wrap: wrap;
	gap: 10px;
}
.demo-documents__footer .el-button + .el-button {
	margin-left: 0;
}
</style>
