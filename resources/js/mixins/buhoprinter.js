/**
 * buhoprinter.js
 * Mixin Vue 2 que expone la integración con BuhoPrinter a los componentes.
 * Delega toda la lógica al utils puro (buhoFunctions.js) y añade
 * reactividad de instancia mediante data.buhoActive.
 */
import {
    startConnection,
    isBuhoConnected,
    getUpdatedConfig,
    buhoPrint,
    buhoFetchAndPrint,
    waitBuhoJob,
    getBuhoPrinters,
    getBuhoPrintersWithDefaults,
    getBuhoBaseUrl,
    fetchClientPublicIp,
    getClientPublicIp,
    displayError,
} from '../utils/buhoFunctions';

export const buhoprinter = {
    data() {
        return {
            // Estado reactivo de conexión — equivalente a qz.websocket.isActive()
            buhoActive: false,
        };
    },

    computed: {
        isBuhoActive() {
            return this.buhoActive;
        },
    },

    methods: {
        /**
         * Inicia la conexión con el agente BuhoPrinter y actualiza el estado reactivo.
         * Reemplaza: startConnection() + qz.websocket.connect()
         */
        async startConnectionBuho() {
            await startConnection();
            this.buhoActive = isBuhoConnected();
        },

        /**
         * Retorna la configuración de impresión activa (printer name).
         * Mantiene el mismo contrato que getUpdatedConfig() global de qztray.
         */
        getUpdatedConfig,

        /**
         * Envía un trabajo de impresión PDF base64 a BuhoPrinter.
         * Reemplaza: qz.print(config, printData)
         *
         * @param {object} config     - { printer: string }
         * @param {Array}  printData  - array de items con { type, format, data }
         */
        async buhoPrint(config, printData) {
            try {
                this._notifyBuhoResult(await buhoPrint(config, printData));
            } catch (err) {
                displayError(err);
            }
        },

        /**
         * Descarga un PDF desde una URL y lo imprime directamente.
         * Reemplaza: el patrón printPdfFromUrl + window.qz.print() de los componentes.
         *
         * @param {string} url - URL completa del PDF (usa credentials: 'include')
         */
        async printPdfFromUrl(url) {
            try {
                this._notifyBuhoResult(await buhoFetchAndPrint(url, this.getUpdatedConfig()));
            } catch (err) {
                displayError(err);
            }
        },

        /**
         * Retorna el listado de impresoras disponibles del sistema.
         * Reemplaza: qz.printers.find()
         *
         * @returns {Promise<string[]>}
         */
        async getBuhoPrinters() {
            return getBuhoPrinters();
        },

        /**
         * Retorna el listado de impresoras con nombre e is_default.
         * Usado para sincronizar con el backend preservando la impresora predeterminada.
         *
         * @returns {Promise<Array<{name: string, is_default: boolean}>>}
         */
        async getBuhoPrintersWithDefaults() {
            return getBuhoPrintersWithDefaults();
        },

        /**
         * Retorna la URL base del agente BuhoPrinter activo (ej: https://localhost:8181).
         * Disponible tras llamar a startConnectionBuho().
         *
         * @returns {string|null}
         */
        getBuhoBaseUrl() {
            return getBuhoBaseUrl();
        },

        /**
         * Consulta la IP pública del cliente mediante el paquete public-ip.
         * El resultado se cachea en módulo; llamadas subsiguientes retornan el valor almacenado.
         *
         * @returns {Promise<string|null>}
         */
        async fetchClientPublicIp() {
            return fetchClientPublicIp();
        },

        /**
         * Retorna la IP pública del cliente previamente obtenida.
         * Retorna null si fetchClientPublicIp() aún no fue llamada o falló.
         *
         * @returns {string|null}
         */
        getClientPublicIp() {
            return getClientPublicIp();
        },

        /**
         * Imprime un documento PDF por el BuhoPrinter de este equipo. Sin BuhoPrinter
         * no se imprime: se avisa en pantalla (ya no hay vía por el servidor).
         *
         * @param {string}      url         - URL completa del PDF
         * @param {string|null} printerName - Nombre de la impresora destino (null = predeterminada)
         * @returns {Promise<boolean>} true si el trabajo se envió a imprimir
         */
        async printDocument(url, printerName = null) {
            // Conectar al agente local si aún no está activo
            if (!this.isBuhoActive) {
                await this.startConnectionBuho();
            }
            if (!this.isBuhoActive) {
                this.$message({ message: 'No se detectó BuhoPrinter en este equipo. No se pudo imprimir el comprobante.', type: 'warning' });
                return false;
            }
            try {
                // Impresora: localStorage del equipo → parámetro → predeterminada del agente
                const localPrinter = localStorage.getItem('buho_direct_printer_name');
                const config = localPrinter
                    ? { printer: localPrinter }
                    : (printerName ? { printer: printerName } : this.getUpdatedConfig());
                this._notifyBuhoResult(await buhoFetchAndPrint(url, config));
                return true;
            } catch (err) {
                displayError(err);
                return false;
            }
        },

        /**
         * Avisa cómo terminó la impresión, sin detener a quien la mandó: se llama sin
         * await y el aviso aparece cuando el agente informa el resultado.
         * - Se imprimió (o el agente no informa resultados): 'Impresión en proceso...'
         * - Falló: el motivo que da BuhoPrinter (sin papel, impresora apagada, etc.)
         *
         * @param {string[]} jobIds - job_id devueltos por buhoPrint / buhoFetchAndPrint
         */
        async _notifyBuhoResult(jobIds) {
            const results = await Promise.all((jobIds || []).map(waitBuhoJob));
            const failed = results.find(job => job.status === 'error');
            if (failed) {
                this.$message({
                    message: `No se pudo imprimir: ${failed.error || 'error en la impresora'}`,
                    type: 'error',
                    duration: 10000,
                    showClose: true,
                });
                return;
            }
            this.$notify({ title: '', message: 'Impresión en proceso...', type: 'success' });
        },

        /**
         * Manejo de errores centralizado.
         * Reemplaza: displayError() global de qztray.
         */
        displayError,

    },
};
