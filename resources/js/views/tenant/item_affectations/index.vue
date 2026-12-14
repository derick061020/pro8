<template>
    <div>
        <div class="page-header pe-0">
            <h2><a href="/dashboard"><i class="fas fa-tachometer-alt"></i></a></h2>
            <ol class="breadcrumbs">
                <li class="active"><span> Listado de afectación para productos </span></li>
            </ol>
        </div>
        <div class="card tab-content-default row-new">
            <!-- <div class="card-header bg-info">
                <h3 class="my-0">Listado de Atributos</h3>
            </div> -->
            <div class="card-body">
                <div class="btn-filter-content px-1">
                    <el-button
                        type="secondary"
                        class="btn-show-filter mb-2"
                        :class="{ shift: isVisible }"
                        @click="toggleInformation"
                    >
                        {{ isVisible ? "Ocultar filtros" : "Mostrar filtros" }}
                    </el-button>
                </div>
                <div class="row mt-2 mt-md-0 mb-3 mx-0" v-if="isVisible">
                    <div class="col-12 col-md-6 col-lg-4">
                        <el-input v-model="search.description" placeholder="Buscar por descripción" prefix-icon="el-icon-search" clearable></el-input>
                    </div>
                    <div class="col-12 col-md-4 col-lg-3 mt-2 mt-md-0">
                        <el-select v-model="search.type" placeholder="Todos los tipos" clearable>
                            <el-option v-for="option in affectation_types" :key="option.id" :value="option.id" :label="option.description"></el-option>
                        </el-select>
                    </div>
                </div>
                <div class="col-md-12">
                <div class="scroll-shadow shadow-left" v-show="showLeftShadow"></div>
                <div class="scroll-shadow shadow-right" v-show="showRightShadow"></div>
                <div class="table-responsive" ref="scrollContainer">
                    <table class="table">
                        <thead>
                        <tr>
                            <th>Código</th>
                            <th class="text-start">Activo</th>
                            <th>Descripción</th>

                        </tr>
                        </thead>
                        <tbody>
                        <tr v-if="records.length > 0 && groups.length === 0">
                            <td colspan="3" class="text-center">No se encontraron afectaciones</td>
                        </tr>
                        <template v-for="group in groups">
                            <tr :key="`group-${group.id}`" class="table-titles-default">
                                <th colspan="3" class="text-uppercase bg-light">{{ group.description }}</th>
                            </tr>
                            <tr v-for="item in group.items" :key="item.index">
                                <td>{{ item.row.id }}</td>
                                <td class="text-start">
                                    <el-switch
                                        @change="changeActive(item.index)"
                                        v-model="item.row.active"
                                        >
                                    </el-switch>

                                </td>
                                <td>{{ item.row.description }}</td>
                                <!-- <td class="text-end">
                                    <button type="button" class="btn waves-effect waves-light btn-xs btn-info me-1" @click.prevent="clickCreate(row.id)">Editar</button>
                                      <template v-if="typeUser === 'admin'">
                                        <button type="button" class="btn waves-effect waves-light btn-xs btn-danger"  @click.prevent="clickDelete(row.id)">Eliminar</button>
                                      </template>
                                </td> -->
                            </tr>
                        </template>
                        </tbody>
                    </table>
                </div>
                </div>                
                <!-- <div class="row">
                    <div class="col">
                        <button type="button" class="btn btn-custom btn-sm  mt-2 mr-2" @click.prevent="clickCreate()"><i class="fa fa-plus-circle"></i> Nuevo</button>
                    </div>
                </div> -->
            </div>
    

        </div>
    </div>
</template>

<script>
export default {
    data() {
        return {
            resource: 'item-affectations-igv',
            records: [],
            affectation_types: [
                {id: '1', description: 'Gravado (afecto a IGV)'},
                {id: '2', description: 'Exonerado'},
                {id: '3', description: 'Inafecto'},
                {id: '4', description: 'Exportación'},
            ],
            isVisible: false,
            search: {
                description: '',
                type: null,
            },
        }
    },
    computed: {
        groups() {
            const groups = this.affectation_types.map(type => ({...type, items: []}))
            const others = {id: 'others', description: 'Otros', items: []}
            const description = this.normalizeText(this.search.description)

            this.records.forEach((row, index) => {
                const type = String(row.id).charAt(0)

                if (this.search.type && type !== this.search.type) return
                if (!this.normalizeText(row.description).includes(description)) return

                const group = groups.find(group => group.id === type) || others
                group.items.push({row, index})
            })

            return groups.concat(others).filter(group => group.items.length > 0)
        },
    },
    created(){
        this.getRecords();

    },
    methods:{
        toggleInformation() {
            this.isVisible = !this.isVisible
        },
        normalizeText(text) {
            return (text || '').toString().normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
        },
        getRecords(){
            this.$http.get(`${this.resource}/records`).then(response => {
                this.records = response.data;
            }).catch(error => {
                console.error(error);
            });
        },
        changeActive(index){
            const record = this.records[index];
            const active = Number(record.active);
            
            this.$http.get(`${this.resource}/active/${record.id}/${active}`).then(response => {
                if (response.data.success) {
                    this.$message.success(response.data.message);
                } else {
                    this.$message.error(response.data.message);
                    record.active = !record.active; 
                }
            }).catch(error => {
            });

        }
    }
}
</script>