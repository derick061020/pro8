<template>
    <el-dialog :close-on-click-modal="false"
               :visible="showDialog"
               append-to-body
               title="Editar variación"
               width="480px"
               @open="open"
               @close="close">
        <form :id="'dialog-form-' + _uid" autocomplete="off" @submit.prevent="submit">
            <div v-if="variation" class="form-body">
                <div class="mb-3">
                    <strong class="d-block">{{ variation.variation_label || variation.description }}</strong>
                    <small class="text-soft">
                        {{ variation.internal_id }}<template v-if="variation.barcode"> · {{ variation.barcode }}</template>
                    </small>
                </div>
                <div class="row">
                    <div class="col-12 col-sm-6">
                        <div class="form-group">
                            <label class="control-label">Imagen</label>
                            <el-upload :action="`/${resource}/upload`"
                                       :data="{'type': 'items'}"
                                       :headers="headers"
                                       :before-upload="beforeUploadImage"
                                       :on-success="onImageSuccess"
                                       :show-file-list="false"
                                       class="avatar-uploader">
                                <img v-if="form.image_url" :src="form.image_url" class="avatar" alt="">
                                <i v-else class="el-icon-plus avatar-uploader-icon"></i>
                            </el-upload>
                            <small class="text-soft">{{ imageHint }}</small>
                        </div>
                    </div>
                    <div class="col-12 col-sm-6">
                        <div :class="{'has-danger': errors.sale_unit_price}" class="form-group">
                            <label class="control-label">Precio unitario <span class="text-danger">*</span></label>
                            <el-input v-model="form.sale_unit_price" class="input-select-all"></el-input>
                            <small v-if="errors.sale_unit_price"
                                   class="form-control-feedback"
                                   v-text="errors.sale_unit_price[0]"></small>
                        </div>
                    </div>
                </div>
                <small class="text-soft">Los demás datos se toman del producto principal.</small>
            </div>
        </form>
        <span slot="footer" class="dialog-footer">
            <el-button class="second-buton" @click.prevent="close">Cancelar</el-button>
            <el-button :loading="loading_submit"
                       native-type="submit"
                       :form="'dialog-form-' + _uid"
                       type="primary">Guardar</el-button>
        </span>
    </el-dialog>
</template>

<script>
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
const MAX_IMAGE_SIZE_KB = 2048

export default {
    props: {
        showDialog: {default: false},
        parentId: {default: null},
        variation: {default: null},
    },
    data() {
        return {
            resource: 'items',
            headers: headers_token,
            loading_submit: false,
            errors: {},
            form: {},
            imageHint: `Formatos: JPG, PNG, GIF, WEBP o SVG. Peso máximo: ${MAX_IMAGE_SIZE_KB / 1024}MB`,
        }
    },
    methods: {
        open() {
            this.errors = {}
            this.form = {
                sale_unit_price: this.variation ? this.variation.sale_unit_price : null,
                image_url: this.variation ? this.variation.image_url : null,
                image: null,
                temp_path: null,
            }
        },
        beforeUploadImage(file) {
            if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
                this.$message.error('Formato de imagen no válido. Use JPG, PNG, GIF, WEBP o SVG.')
                return false
            }

            if ((file.size / 1024) > MAX_IMAGE_SIZE_KB) {
                this.$message.error(`La imagen excede los ${MAX_IMAGE_SIZE_KB / 1024}MB. Reduzca el tamaño e intente nuevamente.`)
                return false
            }

            return true
        },
        onImageSuccess(response) {
            if (!response.success) {
                return this.$message.error(response.message)
            }

            this.form.image = response.data.filename
            this.form.image_url = response.data.temp_image
            this.form.temp_path = response.data.temp_path
        },
        submit() {
            this.loading_submit = true
            this.errors = {}

            this.$http.post(`/${this.resource}/${this.parentId}/variations/${this.variation.id}`, {
                sale_unit_price: this.form.sale_unit_price,
                image: this.form.image,
                temp_path: this.form.temp_path,
            })
                .then(response => {
                    if (!response.data.success) {
                        return this.$message.error(response.data.message)
                    }

                    this.$message.success(response.data.message)
                    this.$emit('saved', response.data.data)
                    this.close()
                })
                .catch(error => {
                    if (error.response && error.response.status === 422 && !error.response.data.message) {
                        this.errors = error.response.data
                        return
                    }

                    this.$message.error((error.response && error.response.data.message) || 'Error inesperado al actualizar la variación')
                })
                .finally(() => {
                    this.loading_submit = false
                })
        },
        close() {
            this.$emit('update:showDialog', false)
        },
    },
}
</script>
