const word = "[a-fA-F\\d:]";
const boundry = (options2) => options2 && options2.includeBoundaries ? `(?:(?<=\\s|^)(?=${word})|(?<=${word})(?=\\s|$))` : "";
const v4 = "(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)(?:\\.(?:25[0-5]|2[0-4]\\d|1\\d\\d|[1-9]\\d|\\d)){3}";
const v6segment = "[a-fA-F\\d]{1,4}";
const v6 = `
(?:
(?:${v6segment}:){7}(?:${v6segment}|:)|                                    // 1:2:3:4:5:6:7::  1:2:3:4:5:6:7:8
(?:${v6segment}:){6}(?:${v4}|:${v6segment}|:)|                             // 1:2:3:4:5:6::    1:2:3:4:5:6::8   1:2:3:4:5:6::8  1:2:3:4:5:6::1.2.3.4
(?:${v6segment}:){5}(?::${v4}|(?::${v6segment}){1,2}|:)|                   // 1:2:3:4:5::      1:2:3:4:5::7:8   1:2:3:4:5::8    1:2:3:4:5::7:1.2.3.4
(?:${v6segment}:){4}(?:(?::${v6segment}){0,1}:${v4}|(?::${v6segment}){1,3}|:)| // 1:2:3:4::        1:2:3:4::6:7:8   1:2:3:4::8      1:2:3:4::6:7:1.2.3.4
(?:${v6segment}:){3}(?:(?::${v6segment}){0,2}:${v4}|(?::${v6segment}){1,4}|:)| // 1:2:3::          1:2:3::5:6:7:8   1:2:3::8        1:2:3::5:6:7:1.2.3.4
(?:${v6segment}:){2}(?:(?::${v6segment}){0,3}:${v4}|(?::${v6segment}){1,5}|:)| // 1:2::            1:2::4:5:6:7:8   1:2::8          1:2::4:5:6:7:1.2.3.4
(?:${v6segment}:){1}(?:(?::${v6segment}){0,4}:${v4}|(?::${v6segment}){1,6}|:)| // 1::              1::3:4:5:6:7:8   1::8            1::3:4:5:6:7:1.2.3.4
(?::(?:(?::${v6segment}){0,5}:${v4}|(?::${v6segment}){1,7}|:))             // ::2:3:4:5:6:7:8  ::2:3:4:5:6:7:8  ::8             ::1.2.3.4
)(?:%[0-9a-zA-Z]{1,})?                                             // %eth0            %1
`.replace(/\s*\/\/.*$/gm, "").replace(/\n/g, "").trim();
const v46Exact = new RegExp(`(?:^${v4}$)|(?:^${v6}$)`);
const v4exact = new RegExp(`^${v4}$`);
const v6exact = new RegExp(`^${v6}$`);
const ipRegex = (options2) => options2 && options2.exact ? v46Exact : new RegExp(`(?:${boundry(options2)}${v4}${boundry(options2)})|(?:${boundry(options2)}${v6}${boundry(options2)})`, "g");
ipRegex.v4 = (options2) => options2 && options2.exact ? v4exact : new RegExp(`${boundry(options2)}${v4}${boundry(options2)}`, "g");
ipRegex.v6 = (options2) => options2 && options2.exact ? v6exact : new RegExp(`${boundry(options2)}${v6}${boundry(options2)}`, "g");
function functionTimeout(function_) {
  const wrappedFunction = (...arguments_) => function_(...arguments_);
  Object.defineProperty(wrappedFunction, "name", {
    value: `functionTimeout(${function_.name || "<anonymous>"})`,
    configurable: true
  });
  return wrappedFunction;
}
const { toString } = Object.prototype;
function isRegexp(value) {
  return toString.call(value) === "[object RegExp]";
}
const flagMap = {
  global: "g",
  ignoreCase: "i",
  multiline: "m",
  dotAll: "s",
  sticky: "y",
  unicode: "u"
};
function clonedRegexp(regexp, options2 = {}) {
  if (!isRegexp(regexp)) {
    throw new TypeError("Expected a RegExp instance");
  }
  const flags = Object.keys(flagMap).map((flag) => (typeof options2[flag] === "boolean" ? options2[flag] : regexp[flag]) ? flagMap[flag] : "").join("");
  const clonedRegexp2 = new RegExp(options2.source || regexp.source, flags);
  clonedRegexp2.lastIndex = typeof options2.lastIndex === "number" ? options2.lastIndex : regexp.lastIndex;
  return clonedRegexp2;
}
function isMatch(regex, string, { timeout } = {}) {
  try {
    return functionTimeout(() => clonedRegexp(regex).test(string), { timeout })();
  } catch (error) {
    throw error;
  }
}
const maxIPv4Length = 15;
const maxIPv6Length = 45;
const options = {
  timeout: 400
};
function isIPv6(string) {
  if (string.length > maxIPv6Length) {
    return false;
  }
  return isMatch(ipRegex.v6({ exact: true }), string, options);
}
function isIPv4(string) {
  if (string.length > maxIPv4Length) {
    return false;
  }
  return isMatch(ipRegex.v4({ exact: true }), string, options);
}
class IpNotFoundError extends Error {
  constructor(options2) {
    super("Could not get the public IP address", options2);
    this.name = "IpNotFoundError";
  }
}
class CancelError extends Error {
  constructor() {
    super("Request was cancelled");
    this.name = "CancelError";
  }
  get isCanceled() {
    return true;
  }
}
const defaults = {
  timeout: 5e3
};
const urls = {
  v4: [
    "https://ipv4.icanhazip.com/",
    "https://api.ipify.org/"
  ],
  v6: [
    "https://ipv6.icanhazip.com/",
    "https://api6.ipify.org/"
  ]
};
const sendXhr = (url, options2, version) => {
  const xhr = new XMLHttpRequest();
  let _reject;
  const promise = new Promise((resolve, reject) => {
    _reject = reject;
    xhr.addEventListener("error", reject, { once: true });
    xhr.addEventListener("timeout", reject, { once: true });
    xhr.addEventListener("load", () => {
      const ip = xhr.responseText.trim();
      const method = version === "v6" ? isIPv6 : isIPv4;
      if (!ip || !method(ip)) {
        reject();
        return;
      }
      resolve(ip);
    }, { once: true });
    xhr.open("GET", url);
    xhr.timeout = options2.timeout;
    xhr.send();
  });
  promise.cancel = () => {
    xhr.abort();
    _reject(new CancelError());
  };
  return promise;
};
const queryHttps = (version, options2) => {
  let request;
  const promise = async function() {
    const urls_ = [
      ...urls[version],
      ...options2.fallbackUrls ?? []
    ];
    let lastError;
    for (const url of urls_) {
      try {
        request = sendXhr(url, options2, version);
        const ip = await request;
        return ip;
      } catch (error) {
        lastError = error;
        if (error instanceof CancelError) {
          throw error;
        }
      }
    }
    throw new IpNotFoundError({ cause: lastError });
  }();
  promise.cancel = () => {
    request.cancel();
  };
  return promise;
};
function publicIpv4(options2) {
  return queryHttps("v4", { ...defaults, ...options2 });
}
const BUHO_PORTS = [8181, 8282, 8383, 8484];
let _buhoPort = null;
let _buhoActive = false;
let _printerName = null;
let _clientPublicIp = null;
let _connectingPromise = null;
function _baseUrl() {
  return `https://localhost:${_buhoPort}`;
}
async function _pingPort(port) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1500);
  try {
    const res = await fetch(`https://localhost:${port}/status`, {
      signal: controller.signal
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
async function fetchClientPublicIp() {
  if (_clientPublicIp)
    return _clientPublicIp;
  try {
    _clientPublicIp = await publicIpv4();
  } catch (err) {
    console.warn("[BuhoPrinter] No se pudo obtener la IP pública del cliente:", err);
    _clientPublicIp = null;
  }
  return _clientPublicIp;
}
function getClientPublicIp() {
  return _clientPublicIp;
}
function startConnection() {
  if (_connectingPromise)
    return _connectingPromise;
  _connectingPromise = _scanPorts().finally(() => {
    _connectingPromise = null;
  });
  return _connectingPromise;
}
async function _scanPorts() {
  _buhoActive = false;
  _buhoPort = null;
  for (const port of BUHO_PORTS) {
    const alive = await _pingPort(port);
    if (alive) {
      _buhoPort = port;
      _buhoActive = true;
      await setDefaultPrinter();
      return;
    }
  }
  console.warn("[BuhoPrinter] No se encontró agente en ningún puerto:", BUHO_PORTS);
}
function isBuhoConnected() {
  return _buhoActive;
}
function getBuhoBaseUrl() {
  return _buhoActive ? _baseUrl() : null;
}
async function setDefaultPrinter() {
  if (!_buhoActive)
    return;
  try {
    const res = await fetch(`${_baseUrl()}/printers`);
    const data = await res.json();
    const def = data.find((p) => p.is_default);
    if (def)
      _printerName = def.name;
  } catch (err) {
    console.warn("[BuhoPrinter] No se pudo obtener la impresora por defecto:", err);
  }
}
function getUpdatedConfig() {
  return { printer: _printerName };
}
async function getBuhoPrinters() {
  if (!_buhoActive)
    return [];
  try {
    const res = await fetch(`${_baseUrl()}/printers`);
    const data = await res.json();
    return data.map((p) => typeof p === "object" ? p.name : p);
  } catch (err) {
    displayError(err);
    return [];
  }
}
async function getBuhoPrintersWithDefaults() {
  if (!_buhoActive)
    return [];
  try {
    const res = await fetch(`${_baseUrl()}/printers`);
    const data = await res.json();
    return data.map((p) => typeof p === "object" ? p : { name: p, is_default: false });
  } catch (err) {
    displayError(err);
    return [];
  }
}
async function buhoPrint(config, printData) {
  const jobIds = [];
  if (!_buhoActive) {
    console.warn("[BuhoPrinter] No hay conexión activa. Impresión cancelada.");
    return jobIds;
  }
  for (const item of printData) {
    if (item.format !== "base64" && item.format !== "pdf") {
      console.warn("[BuhoPrinter] Formato no soportado, se omite:", item.format);
      continue;
    }
    const payload = {
      printer: (config == null ? void 0 : config.printer) ?? _printerName,
      data: item.data,
      format: "pdf"
    };
    const res = await fetch(`${_baseUrl()}/print`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`[BuhoPrinter] Error en /print: ${res.status} — ${text}`);
    }
    const accepted = await res.json().catch(() => null);
    if (accepted == null ? void 0 : accepted.job_id)
      jobIds.push(accepted.job_id);
  }
  return jobIds;
}
async function waitBuhoJob(jobId) {
  const base = _baseUrl();
  for (let i = 0; i < 4; i++) {
    try {
      const res = await fetch(`${base}/jobs/${encodeURIComponent(jobId)}?wait=25`);
      if (!res.ok)
        return { status: "unknown" };
      const job = await res.json();
      if (job.status !== "queued")
        return job;
    } catch {
      return { status: "unknown" };
    }
  }
  return { status: "queued" };
}
async function buhoFetchAndPrint(url, config = null) {
  if (!url) {
    console.warn("[BuhoPrinter] buhoFetchAndPrint: URL vacía, se omite.");
    return [];
  }
  if (!_buhoActive) {
    console.warn("[BuhoPrinter] No hay conexión activa. Impresión cancelada.");
    return [];
  }
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) {
    throw new Error(`[BuhoPrinter] Error al descargar PDF: ${res.status} ${res.statusText}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  let binary = "";
  const chunkSize = 32768;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  const base64Data = btoa(binary);
  const cfg = config ?? getUpdatedConfig();
  return buhoPrint(cfg, [{ type: "pdf", format: "base64", data: base64Data }]);
}
function displayError(err) {
  console.error("[BuhoPrinter]", err);
}
const buhoprinter = {
  data() {
    return {
      // Estado reactivo de conexión — equivalente a qz.websocket.isActive()
      buhoActive: false
    };
  },
  computed: {
    isBuhoActive() {
      return this.buhoActive;
    }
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
      if (!this.isBuhoActive) {
        await this.startConnectionBuho();
      }
      if (!this.isBuhoActive) {
        this.$message({ message: "No se detectó BuhoPrinter en este equipo. No se pudo imprimir el comprobante.", type: "warning" });
        return false;
      }
      try {
        const localPrinter = localStorage.getItem("buho_direct_printer_name");
        const config = localPrinter ? { printer: localPrinter } : printerName ? { printer: printerName } : this.getUpdatedConfig();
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
      const failed = results.find((job) => job.status === "error");
      if (failed) {
        this.$message({
          message: `No se pudo imprimir: ${failed.error || "error en la impresora"}`,
          type: "error",
          duration: 1e4,
          showClose: true
        });
        return;
      }
      this.$notify({ title: "", message: "Impresión en proceso...", type: "success" });
    },
    /**
     * Manejo de errores centralizado.
     * Reemplaza: displayError() global de qztray.
     */
    displayError
  }
};
export {
  buhoprinter as b
};
