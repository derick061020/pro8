<template>
    <div :class="colClass || 'col-12'">
        <el-input v-model="phone" placeholder="Celular del cliente">
            <template slot="prepend">+51</template>
            <el-button slot="append" :loading="loading" @click="send">
                Enviar PDF <i class="fab fa-whatsapp"></i>
            </el-button>
        </el-input>
        <small class="text-muted d-block mt-1">Se envía el PDF adjunto desde el WhatsApp de la empresa.</small>
    </div>
</template>

<script>
/**
 * Envío por WhatsApp con Evolution API: descarga el PDF A4 del comprobante y
 * lo manda como archivo adjunto (sin enlace). Configuración → WhatsApp.
 */
export default {
    name: 'WhatsappEvolutionSend',
    props: ['colClass', 'wsPhone', 'wsFile', 'wsDocument', 'wsMessage', 'wsData'],
    data() {
        return {
            phone: this.wsPhone || '',
            loading: false,
        }
    },
    watch: {
        wsPhone(value) {
            this.phone = value || ''
        },
    },
    computed: {
        caption() {
            // Los mensajes del sistema traen "puede revisarlo en el siguiente enlace: …";
            // aquí el PDF va adjunto, así que se quita el enlace.
            let text = String(this.wsMessage || '')
            text = text.replace(/,?\s*puede\s+revisarl[oa]\s+en\s+el\s+siguiente\s+enlace:?\s*\S*/i, '').trim()
            text = text.replace(/\s*https?:\/\/\S+/g, '').trim()
            if (!text && this.wsDocument) text = `Su comprobante ${this.wsDocument}`
            return text ? `${text.replace(/[.,]$/, '')}. Le adjuntamos el PDF.` : ''
        },
        filename() {
            // El cliente ve "B002-3731.pdf" y no el nombre interno con el RUC
            if (this.wsDocument) {
                return `${String(this.wsDocument).replace(/[^\w-]+/g, '_')}.pdf`
            }
            if (this.wsData && this.wsData.filename_only) {
                return `${this.wsData.filename_only}.${this.wsData.extension_only || 'pdf'}`
            }
            return 'comprobante.pdf'
        },
    },
    methods: {
        async send() {
            const phone = String(this.phone || '').replace(/\D/g, '')
            if (!phone) {
                return this.$message.error('El número es obligatorio')
            }
            this.loading = true
            try {
                let file = null
                if (this.wsFile) {
                    file = await this.toBase64(this.wsFile)
                }
                const {data} = await this.$http.post('/whatsapp-evolution/send', {
                    number: phone,
                    message: this.caption,
                    file,
                    filename: this.filename,
                    // El texto lo arma el servidor con el mensaje de Configuración → WhatsApp
                    document_number: this.wsDocument || null,
                })
                data.success ? this.$message.success(data.message) : this.$message.error(data.message)
            } catch (e) {
                this.$message.error('No se pudo enviar por WhatsApp.')
            } finally {
                this.loading = false
            }
        },
        async toBase64(url) {
            const response = await fetch(url, {credentials: 'same-origin'})
            if (!response.ok) throw new Error('pdf')
            const blob = await response.blob()
            return await new Promise((resolve, reject) => {
                const reader = new FileReader()
                reader.onloadend = () => resolve(String(reader.result).split(',')[1])
                reader.onerror = reject
                reader.readAsDataURL(blob)
            })
        },
    },
}
</script>
