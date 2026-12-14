<template>
    <div class="checkout-pay">
        <button
            type="button"
            class="checkout-pay__btn checkout-pay__btn--culqi"
            :disabled="disabled || !isReady"
            @click.prevent="submit"
        >
            <span class="checkout-pay__label">
                <span v-if="showSpinner" class="checkout-pay__spinner"></span>
                {{ buttonLabel }}
            </span>
            <span class="checkout-pay__amount">{{ formattedAmount }}</span>
        </button>
        <p v-if="statusMessage" class="checkout-pay__notice">{{ statusMessage }}</p>
    </div>
</template>
<script>

/**
 * Culqi Checkout Integration Example
 * cfg -> { 
 *  publicKey: Clave pública de Culqi
 *  rsa: Clave RSA para encriptar datos sensibles (opcional)
 *  idrsa: Identificador de la clave RSA (opcional)
 * }
 * Form -> [
 *  amount: Monto a cobrar (en centavos)
 *  currency: Moneda (PEN o USD) 
 *  email: Correo del cliente
 *  description: Descripción del cargo
 * ]
 */

export default {
    props: {
        form: {
            type: Object,
            required: true
        },
        isTenant: {
            type: Boolean,
            default: false
        },
        disabled: {
            type: Boolean,
            default: false
        },
        endpointPrefix: {
            type: String,
            default: '/payment-gateway/culqi'
        },
    },
    created() {
        this.openedInWhatsApp = /WhatsApp/i.test(navigator.userAgent || '');
        this.loadScript();
        this.loadConfiguration();
    },
    beforeDestroy() {
        this.clearLoadTimer();
    },
    data() {
        return {
            settings: {
                title: "Configuración de Culqi"
            },
            payment_methods: {
                tarjeta: true,
                yape: true,
                // billetera: true,
                bancaMovil: true,
                agente: true,
                // cuotealo: true,
            },
            publicKey: null,
            scriptLoaded: false,
            configLoaded: false,
            scriptFailed: false,
            loadTimedOut: false,
            openedInWhatsApp: false,
            loadTimer: null,
        }
    },
    computed: {
        resource() {
            return this.endpointPrefix;
        },
        isReady() {
            return this.scriptLoaded && !!this.publicKey;
        },
        blockReason() {
            if (this.isReady) return null;
            if (this.configLoaded && !this.publicKey) return 'missing-key';
            if (this.openedInWhatsApp) return 'whatsapp';
            if (this.scriptFailed || this.loadTimedOut) return 'script';
            return null;
        },
        showSpinner() {
            return !this.isReady && !this.blockReason;
        },
        buttonLabel() {
            if (this.isReady) return 'Pagar con Culqi';
            if (this.blockReason === 'missing-key') return 'Culqi no está configurado';
            if (this.blockReason === 'whatsapp' || this.blockReason === 'script') return 'Abre el link en el navegador';
            return 'Cargando...';
        },
        statusMessage() {
            if (this.blockReason === 'whatsapp') {
                return 'Abre este link en Chrome o Safari. El navegador de WhatsApp no carga el pago.';
            }
            if (this.blockReason === 'script') {
                return 'No se pudo cargar el pago. Ábrelo en Chrome o Safari.';
            }
            return null;
        },
        formattedAmount() {
            const amount = Number(this.form.amount || 0) / 100;
            const symbol = this.form.currency === 'USD' ? '$' : 'S/';
            return `${symbol} ${amount.toLocaleString('es-PE', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            })}`;
        }
    },
    methods:  {
        clearLoadTimer() {
            if (this.loadTimer) {
                clearTimeout(this.loadTimer);
                this.loadTimer = null;
            }
        },
        startLoadTimer() {
            this.clearLoadTimer();
            this.loadTimer = setTimeout(() => {
                if (!this.scriptLoaded) this.loadTimedOut = true;
            }, 10000);
        },
        markScriptReady() {
            this.scriptLoaded = true;
            this.clearLoadTimer();
        },
        markScriptFailed() {
            this.scriptFailed = true;
            this.clearLoadTimer();
        },
        loadScript() {
            if (window.CulqiCheckout) {
                this.markScriptReady();
                return;
            }

            const existing = document.querySelector('script[src="https://js.culqi.com/checkout-js"]');
            if (existing) {
                existing.addEventListener('load', () => { this.markScriptReady(); });
                existing.addEventListener('error', () => { this.markScriptFailed(); });
                if (window.CulqiCheckout) this.markScriptReady();
                else if (!this.openedInWhatsApp) this.startLoadTimer();
                return;
            }

            const script = document.createElement('script');
            script.src = "https://js.culqi.com/checkout-js";
            script.async = true;
            script.addEventListener('load', () => { this.markScriptReady(); });
            script.addEventListener('error', () => { this.markScriptFailed(); });
            document.head.appendChild(script);
            if (!this.openedInWhatsApp) this.startLoadTimer();
        },
        submit() {
            if (!this.isReady || typeof CulqiCheckout === 'undefined') {
                this.$message.warning('El procesador de pagos aún se está cargando, espere un momento.');
                return;
            }

            let config  = {
                settings: {
                    title : this.form.description,
                    currency: this.form.currency,
                    amount: this.form.amount,
                },
                client: {
                    email: this.form.email,
                },
                options : {
                    modal: true,
                    // installments: true,
                    paymentMethods: {
                        tarjeta: true,
                        yape: true,
                        // billetera: true,
                        bancaMovil: true,
                        agente: true,
                        // cuotealo: true,	
                    },
                paymentMethodsSort: Object.keys({
                tarjeta: true,
                yape: true,
                // billetera: true,
                bancaMovil: true,
                agente: true,
                // cuotealo: true,	
            })
                }, 
                appearance : {
                    menuType: "sidebar",
                }
            }

            const Culqi = new CulqiCheckout(this.publicKey, config);

            Culqi.culqi = () =>  {
                
                if (Culqi.token) {
                    this.form.email = Culqi.token.email ? Culqi.token.email : this.form.email;

                    const token = Culqi.token.id;
                    this.$http.post(`${this.resource}/charge?isTenant=${this.isTenant}`, {
                        source_id: token,
                        installments: this.form.installments,
                        description : this.form.description,
                        amount: this.form.amount,
                        email: this.form.email,
                        currency_code: this.form.currency,
                    }).then(response => {
                        const data = response.data

                        // outcome solo viene cuando el cargo se concretó, el backend ya resuelve paid
                        this.$emit('submit', {
                            status : data.result?.outcome?.type || (data.paid ? 'venta_exitosa' : null),
                            customer: this.form._customer,
                            data: data
                        });
                        Culqi.close();
                    }).catch(error => {
                        console.log(error);

                        const data = error.response?.data;

                        const msg = data?.user_message
                            || data?.merchant_message
                            || 'Error al procesar el pago. Intente nuevamente.';

                        this.$emit('submit', {
                            status : data?.result?.type || null,
                            customer: this.form._customer,
                            data: data || null
                        });
                        Culqi.close();

                        this.$message.error(msg);
                    });
                } else if (Culqi.order) {
                    // orden pendiente, sin acción por ahora
                } else {
                    const culqiErr = Culqi.error;
                    const msg = culqiErr?.user_message
                        || culqiErr?.merchant_message
                        || 'Ocurrió un error en el proceso de pago.';
                    this.$message.error(msg);
                }
            }
            Culqi.open();

        },
        showCulqiError(msg) {
            document.querySelector('.culqi-inline-error')?.remove();

            const el = document.createElement('div');
            el.className = 'culqi-inline-error';
            el.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
                    style="flex-shrink:0;">
                    <path stroke="none" d="M0 0h24v24H0z" fill="none"/>
                    <path d="M12 9v4m0 4h.01"/>
                    <path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.871l-8.106 -13.534a1.914 1.914 0 0 0 -3.274 0z"/>
                </svg>
                <span>${msg}</span>
            `;
            el.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, calc(-50% - 140px));
                background: #fff1f0;
                border: 1px solid #ffa39e;
                color: #a8071a;
                padding: 12px 18px;
                border-radius: 8px;
                z-index: 2147483647;
                font-size: 13px;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                box-shadow: 0 4px 16px rgba(0,0,0,0.18);
                max-width: 340px;
                width: max-content;
                display: flex;
                align-items: center;
                gap: 8px;
                line-height: 1.4;
            `;
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 6000);
        },
        loadConfiguration() {
            this.$http.get(`${this.resource}/record?isTenant=${this.isTenant}`)
                .then(response => {
                    const key = response.data && response.data.publickey_culqi;
                    const text = typeof key === 'string' ? key.trim() : '';
                    this.publicKey = text || null;
                })
                .catch(() => {
                    this.publicKey = null;
                })
                .then(() => {
                    this.configLoaded = true;
                });
        }
    }


}

</script>

<style scoped>
.checkout-pay {
    width: 100%;
}
.checkout-pay__btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    padding: 14px 20px;
    border: none;
    border-radius: 10px;
    color: #fff;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
.checkout-pay__btn:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.18);
}
.checkout-pay__btn:active:not(:disabled) {
    transform: translateY(0);
}
.checkout-pay__btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}
.checkout-pay__btn--culqi {
    background: linear-gradient(135deg, #00d1b2 0%, #009e94 100%);
    box-shadow: 0 4px 12px rgba(0, 158, 148, 0.25);
}
.checkout-pay__label {
    display: flex;
    align-items: center;
    gap: 8px;
}
.checkout-pay__spinner {
    width: 16px;
    height: 16px;
    border: 2px solid rgba(255, 255, 255, 0.4);
    border-top-color: #fff;
    border-radius: 50%;
    animation: checkout-pay-spin 0.7s linear infinite;
}
@keyframes checkout-pay-spin {
    to { transform: rotate(360deg); }
}
.checkout-pay__amount {
    font-size: 16px;
    font-weight: 700;
    background: rgba(255, 255, 255, 0.2);
    padding: 4px 12px;
    border-radius: 6px;
    white-space: nowrap;
}
.checkout-pay__notice {
    margin: 10px 0 0;
    font-size: 13px;
    line-height: 1.45;
    text-align: left;
    color: #a8071a;
}
</style>