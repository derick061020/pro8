<template>
    <div>
        <header class="page-header">
            <h2><a href="/dashboard">
                <svg  xmlns="http://www.w3.org/2000/svg"  width="20"  height="20" viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-shopping-cart" style="margin-top: -5px;"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M17 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" /><path d="M17 17h-11v-14h-2" /><path d="M6 5l14 1l-1 7h-13" /></svg>
            </a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span>Planes</span></li>
            </ol>
            <div class="right-wrapper pull-right">
                <button type="button" class="btn btn-custom btn-sm  mt-2 me-2" @click.prevent="clickCreate()"><i class="fa fa-plus-circle"></i> Nuevo</button>
            </div>
        </header>
        
                <div class="pricing-table row no-gutters mt-3 mb-3 d-flex justify-content-center mx-0">
					
                    <template v-for="(row, index) in records">

                        <div  class="col-lg-3 col-sm-6 text-center pb-4" style="padding:10px;" :key="row.id">
							<div class="plan most-popular h-100 d-flex flex-column plan-card">
                                <div class="d-flex align-items-center">
                                    <h3 class="text-start fw-semibold">{{row.name}}</h3>
                                    <span v-if="row.is_popular" class="tag-popular d-flex align-items-center ms-2">
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="16"  height="16"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-bolt"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" /></svg>
                                        Popular
                                    </span>
                                    <button
                                        v-else
                                        type="button"
                                        class="tag-popular tag-popular-ghost d-flex align-items-center ms-2"
                                        :disabled="loadingPopularPlanId === row.id"
                                        @click.stop.prevent="markAsPopular(row)"
                                    >
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="16"  height="16"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-bolt"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11" /></svg>
                                        Marcar popular
                                    </button>
                                </div>
                                <div>
                                    <span class="d-flex justify-content-start fw-bold mt-3">
                                        S/
                                        <h1 class="m-0" style="font-size: 3rem !important;">{{row.pricing}}</h1>
                                    </span>
                                    <p class="text-start mb-4 mt-0 text-muted">Servicio facturado mensualmente</p>
                                </div> 
                                <div class="price-content pt-3">
                                    <p class="text-start mb-2"><strong>Características:</strong></p>

                                    <p class="key-features" v-if="row.limit_users === 0">
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        Usuarios ilimitados
                                    </p>
                                    <p class="key-features" v-else>
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        {{row.limit_users}} usuarios
                                    </p>

                                    <p class="key-features" v-if="row.limit_documents === 0">
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        Comprobantes ilimitados
                                    </p>
                                    <p class="key-features" v-else>
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        {{row.limit_documents}} comprobantes
                                    </p>

                                    <p class="key-features" v-if="row.establishments_unlimited">
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        Sucursales ilimitados
                                    </p>
                                    <p class="key-features" v-else>
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        {{row.establishments_limit}} sucursales
                                    </p>

                                    <p class="key-features" v-if="row.sales_unlimited">
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        Ventas ilimitadas
                                    </p>
                                    <p class="key-features" v-else>
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        Total ventas mensuales S/{{row.sales_limit}}
                                    </p>

                                    <p class="key-features" v-if="row.whatsapp_messages_unlimited">
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        Mensajes de WhatsApp ilimitados
                                    </p>
                                    <p class="key-features" v-else>
                                        <svg  xmlns="http://www.w3.org/2000/svg"  width="18"  height="18"  viewBox="0 0 24 24"  fill="none"  stroke="currentColor"  stroke-width="2"  stroke-linecap="round"  stroke-linejoin="round"  class="icon icon-tabler icons-tabler-outline icon-tabler-circle-check text-success me-1"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M9 12l2 2l4 -4" /></svg>
                                        {{row.whatsapp_messages_limit}} mensajes de WhatsApp
                                    </p>

                                </div>
								<!-- <ul>
 
                                    <li v-if="row.limit_users === 0"><strong>Usuarios</strong> ilimitados</li>
                                    <li v-else><strong>{{row.limit_users}}</strong> usuarios</li>

                                    <li v-if="row.limit_documents === 0"><strong>Comprobantes</strong> ilimitados</li>                                
                                    <li v-else><strong>{{row.limit_documents}}</strong> comprobantes</li>
                                
                                    <li v-if="row.establishments_unlimited"><strong>Sucursales</strong> ilimitados</li>                                
                                    <li v-else><strong>{{row.establishments_limit}}</strong> sucursales</li>

                                    <li v-if="row.sales_unlimited"><strong>Ventas </strong> ilimitadas</li>                                
                                    <li v-else>Total ventas mensuales <strong> S/{{row.sales_limit}}</strong></li>

                                    <template v-for="(plan_document, i) in getDescriptions(row.plan_documents)">
                                        <li :key="i" v-if="plan_document">{{plan_document.description}}</li>
                                    </template>                                   
								</ul>                                 -->
                                <div class="plan-footer mt-auto">
                                    <div class="plan-visibility" :aria-busy="loadingStatusPlanId === row.id">
                                        <div class="plan-visibility-copy">
                                            <div class="d-flex align-items-center">
                                                <span class="plan-visibility-title">Visible en listados</span>
                                                <el-tooltip content="Solo oculta el plan de los listados. No afecta a los clientes que ya tienen este plan." placement="top" effect="dark">
                                                    <button type="button" class="plan-visibility-info text-muted" aria-label="Información sobre la visibilidad del plan">
                                                        <i class="fa fa-info-circle" aria-hidden="true"></i>
                                                    </button>
                                                </el-tooltip>
                                            </div>
                                        </div>
                                        <div class="plan-visibility-control">
                                            <i v-if="loadingStatusPlanId === row.id" class="fa fa-spinner fa-spin text-muted" aria-hidden="true"></i>
                                            <el-switch
                                                :value="row.is_active"
                                                :disabled="loadingStatusPlanId !== null"
                                                :aria-label="(row.is_active ? 'Ocultar ' : 'Mostrar ') + row.name + ' en los listados'"
                                                @change="setPlanStatus(row, $event)">
                                            </el-switch>
                                        </div>
                                    </div>
                                    <div v-if="!row.locked" class="plan-actions d-flex">
                                        <button type="button" class="btn waves-effect waves-light btn-xs btn-danger" @click.prevent="clickDelete(row.id)">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-trash" style="margin-top: -2px;"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M4 7l16 0" /><path d="M10 11l0 6" /><path d="M14 11l0 6" /><path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" /><path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" /></svg>
                                            Eliminar plan
                                        </button>
                                        <button type="button" class="btn waves-effect waves-light btn-xs btn-primary"  @click.prevent="clickCreate(row.id)">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon icon-tabler icons-tabler-outline icon-tabler-edit" style="margin-top: -2px;"><path stroke="none" d="M0 0h24v24H0z" fill="none"/><path d="M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" /><path d="M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" /><path d="M16 5l3 3" /></svg>
                                            Editar plan
                                        </button>
                                    </div>
                                </div>
							</div>
						</div>
                        
                    </template>
						
						  
                </div>
            
        <system-plans-form :showDialog.sync="showDialog"
                            :plan_documents="plan_documents"
                             :recordId="recordId"></system-plans-form>
    </div>
</template>

<script>

    import PlansForm from './form.vue'
    import {deletable} from "../../../mixins/deletable" 

    export default {
        mixins: [deletable],
        components: {PlansForm},
        data() {
            return {
                showDialog: false,
                resource: 'plans',
                recordId: null,
                records: [],                
                plan_documents: [] ,
                aux:[],
                loadingStatusPlanId: null,
                loadingPopularPlanId: null
            }
        },
        created() {            
                
            this.$eventHub.$on('reloadData', () => {
                this.getData()
            })
            this.getData()
            this.getPlanDocuments()
        },
        methods: {

            getPlanDocuments(){
                this.$http.get(`/${this.resource}/tables`).then(response => {
                            this.plan_documents = response.data.plan_documents 
                        })
            },
            getData() {
                this.$http.get(`/${this.resource}/records`)
                    .then(response => {
                        this.records = response.data.data                         
                    })
            },
            getDescriptions(plan_documents){

                let descriptions = []; 
                Object.values(plan_documents).forEach((itm, i) => {                    
                    descriptions.push(this.plan_documents[itm-1]) 
                });
                return descriptions
            },
            clickCreate(recordId = null) {
                this.recordId = recordId
                this.showDialog = true
            }, 
            clickDelete(id) {
                this.destroy(`/${this.resource}/${id}`).then(() =>
                    this.$eventHub.$emit('reloadData')
                )
            },
            setPlanStatus(row, isActive) {
                if (this.loadingStatusPlanId !== null) return
                this.loadingStatusPlanId = row.id
                this.$http.patch('/' + this.resource + '/status/' + row.id, {is_active: isActive})
                    .then(response => {
                        if (response.data.success) {
                            row.is_active = response.data.is_active
                            this.$message.success(response.data.message)
                        } else {
                            this.$message.error(response.data.message)
                        }
                    })
                    .catch(error => {
                        this.$message.error((error.response && error.response.data.message) || 'No se pudo cambiar el estado del plan')
                    })
                    .then(() => { this.loadingStatusPlanId = null })
            },
            markAsPopular(row) {
                if (row.is_popular || this.loadingPopularPlanId) return

                this.loadingPopularPlanId = row.id
                this.$http.post(`/${this.resource}/popular/${row.id}`)
                    .then(response => {
                        if (response.data.success) {
                            this.$message.success(response.data.message)
                            this.records = this.records.map(plan => ({
                                ...plan,
                                is_popular: plan.id === row.id
                            }))
                        } else {
                            this.$message.error(response.data.message)
                        }
                    })
                    .catch(error => {
                        console.log(error.response)
                    })
                    .then(() => {
                        this.loadingPopularPlanId = null
                    })
            }
        }
    }
</script>

<style>
.plan-card .plan-footer {
    padding-top: 24px;
}

.plan-card .plan-visibility {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 0 6px 0;
    border-top: 1px solid color-mix(in srgb, var(--primary-color) 18%, transparent);
    text-align: left;
}

.plan-card .plan-visibility-title {
    font-size: 13px;
    font-weight: 600;
}

.plan-card .plan-visibility-state {
    font-size: 12px;
}

.plan-card .plan-visibility-info {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 0;
    padding: 4px;
    background: transparent;
    font-size: 14px;
    cursor: help;
}

.plan-card .plan-visibility-info:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
    border-radius: 50%;
}

.plan-card .plan-visibility-control {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-shrink: 0;
}

.plan-card .plan-actions {
    gap: 8px;
}

.plan-card .plan-actions > .btn {
    flex: 1;
    min-width: 0;
}

.plan-card .tag-popular-ghost {
    border: 1px dashed color-mix(in srgb, var(--accent-color) 80%, #000);
    background: transparent;
    cursor: pointer;
    font: inherit;
    opacity: 0;
    outline: none;
    transition: opacity .15s ease;
    color: color-mix(in srgb, var(--accent-color) 80%, #000);
}

.plan-card:hover .tag-popular-ghost {
    opacity: 1;
}

.plan-card .tag-popular-ghost:hover {
    border-color: var(--primary-color);
    color: var(--primary-color);
}

.plan-card .tag-popular-ghost:disabled {
    cursor: wait;
}
</style>
