import { d as deletable } from "./deletable-6ac5d5f2.js";
import { b as buhoprinter } from "./buhoprinter-2113fb80.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const PACKET_TYPES = /* @__PURE__ */ Object.create(null);
PACKET_TYPES["open"] = "0";
PACKET_TYPES["close"] = "1";
PACKET_TYPES["ping"] = "2";
PACKET_TYPES["pong"] = "3";
PACKET_TYPES["message"] = "4";
PACKET_TYPES["upgrade"] = "5";
PACKET_TYPES["noop"] = "6";
const PACKET_TYPES_REVERSE = /* @__PURE__ */ Object.create(null);
Object.keys(PACKET_TYPES).forEach((key) => {
  PACKET_TYPES_REVERSE[PACKET_TYPES[key]] = key;
});
const ERROR_PACKET = { type: "error", data: "parser error" };
const withNativeBlob$1 = typeof Blob === "function" || typeof Blob !== "undefined" && Object.prototype.toString.call(Blob) === "[object BlobConstructor]";
const withNativeArrayBuffer$2 = typeof ArrayBuffer === "function";
const isView$1 = (obj) => {
  return typeof ArrayBuffer.isView === "function" ? ArrayBuffer.isView(obj) : obj && obj.buffer instanceof ArrayBuffer;
};
const encodePacket = ({ type, data }, supportsBinary, callback) => {
  if (withNativeBlob$1 && data instanceof Blob) {
    if (supportsBinary) {
      return callback(data);
    } else {
      return encodeBlobAsBase64(data, callback);
    }
  } else if (withNativeArrayBuffer$2 && (data instanceof ArrayBuffer || isView$1(data))) {
    if (supportsBinary) {
      return callback(data);
    } else {
      return encodeBlobAsBase64(new Blob([data]), callback);
    }
  }
  return callback(PACKET_TYPES[type] + (data || ""));
};
const encodeBlobAsBase64 = (data, callback) => {
  const fileReader = new FileReader();
  fileReader.onload = function() {
    const content = fileReader.result.split(",")[1];
    callback("b" + (content || ""));
  };
  return fileReader.readAsDataURL(data);
};
function toArray(data) {
  if (data instanceof Uint8Array) {
    return data;
  } else if (data instanceof ArrayBuffer) {
    return new Uint8Array(data);
  } else {
    return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  }
}
let TEXT_ENCODER;
function encodePacketToBinary(packet, callback) {
  if (withNativeBlob$1 && packet.data instanceof Blob) {
    return packet.data.arrayBuffer().then(toArray).then(callback);
  } else if (withNativeArrayBuffer$2 && (packet.data instanceof ArrayBuffer || isView$1(packet.data))) {
    return callback(toArray(packet.data));
  }
  encodePacket(packet, false, (encoded) => {
    if (!TEXT_ENCODER) {
      TEXT_ENCODER = new TextEncoder();
    }
    callback(TEXT_ENCODER.encode(encoded));
  });
}
const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const lookup$1 = typeof Uint8Array === "undefined" ? [] : new Uint8Array(256);
for (let i = 0; i < chars.length; i++) {
  lookup$1[chars.charCodeAt(i)] = i;
}
const decode$1 = (base64) => {
  let bufferLength = base64.length * 0.75, len = base64.length, i, p = 0, encoded1, encoded2, encoded3, encoded4;
  if (base64[base64.length - 1] === "=") {
    bufferLength--;
    if (base64[base64.length - 2] === "=") {
      bufferLength--;
    }
  }
  const arraybuffer = new ArrayBuffer(bufferLength), bytes = new Uint8Array(arraybuffer);
  for (i = 0; i < len; i += 4) {
    encoded1 = lookup$1[base64.charCodeAt(i)];
    encoded2 = lookup$1[base64.charCodeAt(i + 1)];
    encoded3 = lookup$1[base64.charCodeAt(i + 2)];
    encoded4 = lookup$1[base64.charCodeAt(i + 3)];
    bytes[p++] = encoded1 << 2 | encoded2 >> 4;
    bytes[p++] = (encoded2 & 15) << 4 | encoded3 >> 2;
    bytes[p++] = (encoded3 & 3) << 6 | encoded4 & 63;
  }
  return arraybuffer;
};
const withNativeArrayBuffer$1 = typeof ArrayBuffer === "function";
const decodePacket = (encodedPacket, binaryType) => {
  if (typeof encodedPacket !== "string") {
    return {
      type: "message",
      data: mapBinary(encodedPacket, binaryType)
    };
  }
  const type = encodedPacket.charAt(0);
  if (type === "b") {
    return {
      type: "message",
      data: decodeBase64Packet(encodedPacket.substring(1), binaryType)
    };
  }
  const packetType = PACKET_TYPES_REVERSE[type];
  if (!packetType) {
    return ERROR_PACKET;
  }
  return encodedPacket.length > 1 ? {
    type: PACKET_TYPES_REVERSE[type],
    data: encodedPacket.substring(1)
  } : {
    type: PACKET_TYPES_REVERSE[type]
  };
};
const decodeBase64Packet = (data, binaryType) => {
  if (withNativeArrayBuffer$1) {
    const decoded = decode$1(data);
    return mapBinary(decoded, binaryType);
  } else {
    return { base64: true, data };
  }
};
const mapBinary = (data, binaryType) => {
  switch (binaryType) {
    case "blob":
      if (data instanceof Blob) {
        return data;
      } else {
        return new Blob([data]);
      }
    case "arraybuffer":
    default:
      if (data instanceof ArrayBuffer) {
        return data;
      } else {
        return data.buffer;
      }
  }
};
const SEPARATOR = String.fromCharCode(30);
const encodePayload = (packets, callback) => {
  const length = packets.length;
  const encodedPackets = new Array(length);
  let count = 0;
  packets.forEach((packet, i) => {
    encodePacket(packet, false, (encodedPacket) => {
      encodedPackets[i] = encodedPacket;
      if (++count === length) {
        callback(encodedPackets.join(SEPARATOR));
      }
    });
  });
};
const decodePayload = (encodedPayload, binaryType) => {
  const encodedPackets = encodedPayload.split(SEPARATOR);
  const packets = [];
  for (let i = 0; i < encodedPackets.length; i++) {
    const decodedPacket = decodePacket(encodedPackets[i], binaryType);
    packets.push(decodedPacket);
    if (decodedPacket.type === "error") {
      break;
    }
  }
  return packets;
};
function createPacketEncoderStream() {
  return new TransformStream({
    transform(packet, controller) {
      encodePacketToBinary(packet, (encodedPacket) => {
        const payloadLength = encodedPacket.length;
        let header;
        if (payloadLength < 126) {
          header = new Uint8Array(1);
          new DataView(header.buffer).setUint8(0, payloadLength);
        } else if (payloadLength < 65536) {
          header = new Uint8Array(3);
          const view = new DataView(header.buffer);
          view.setUint8(0, 126);
          view.setUint16(1, payloadLength);
        } else {
          header = new Uint8Array(9);
          const view = new DataView(header.buffer);
          view.setUint8(0, 127);
          view.setBigUint64(1, BigInt(payloadLength));
        }
        if (packet.data && typeof packet.data !== "string") {
          header[0] |= 128;
        }
        controller.enqueue(header);
        controller.enqueue(encodedPacket);
      });
    }
  });
}
let TEXT_DECODER;
function totalLength(chunks) {
  return chunks.reduce((acc, chunk) => acc + chunk.length, 0);
}
function concatChunks(chunks, size) {
  if (chunks[0].length === size) {
    return chunks.shift();
  }
  const buffer = new Uint8Array(size);
  let j = 0;
  for (let i = 0; i < size; i++) {
    buffer[i] = chunks[0][j++];
    if (j === chunks[0].length) {
      chunks.shift();
      j = 0;
    }
  }
  if (chunks.length && j < chunks[0].length) {
    chunks[0] = chunks[0].slice(j);
  }
  return buffer;
}
function createPacketDecoderStream(maxPayload, binaryType) {
  if (!TEXT_DECODER) {
    TEXT_DECODER = new TextDecoder();
  }
  const chunks = [];
  let state = 0;
  let expectedLength = -1;
  let isBinary2 = false;
  return new TransformStream({
    transform(chunk, controller) {
      chunks.push(chunk);
      while (true) {
        if (state === 0) {
          if (totalLength(chunks) < 1) {
            break;
          }
          const header = concatChunks(chunks, 1);
          isBinary2 = (header[0] & 128) === 128;
          expectedLength = header[0] & 127;
          if (expectedLength < 126) {
            state = 3;
          } else if (expectedLength === 126) {
            state = 1;
          } else {
            state = 2;
          }
        } else if (state === 1) {
          if (totalLength(chunks) < 2) {
            break;
          }
          const headerArray = concatChunks(chunks, 2);
          expectedLength = new DataView(headerArray.buffer, headerArray.byteOffset, headerArray.length).getUint16(0);
          state = 3;
        } else if (state === 2) {
          if (totalLength(chunks) < 8) {
            break;
          }
          const headerArray = concatChunks(chunks, 8);
          const view = new DataView(headerArray.buffer, headerArray.byteOffset, headerArray.length);
          const n = view.getUint32(0);
          if (n > Math.pow(2, 53 - 32) - 1) {
            controller.enqueue(ERROR_PACKET);
            break;
          }
          expectedLength = n * Math.pow(2, 32) + view.getUint32(4);
          state = 3;
        } else {
          if (totalLength(chunks) < expectedLength) {
            break;
          }
          const data = concatChunks(chunks, expectedLength);
          controller.enqueue(decodePacket(isBinary2 ? data : TEXT_DECODER.decode(data), binaryType));
          state = 0;
        }
        if (expectedLength === 0 || expectedLength > maxPayload) {
          controller.enqueue(ERROR_PACKET);
          break;
        }
      }
    }
  });
}
const protocol$1 = 4;
function Emitter(obj) {
  if (obj)
    return mixin(obj);
}
function mixin(obj) {
  for (var key in Emitter.prototype) {
    obj[key] = Emitter.prototype[key];
  }
  return obj;
}
Emitter.prototype.on = Emitter.prototype.addEventListener = function(event, fn) {
  this._callbacks = this._callbacks || {};
  (this._callbacks["$" + event] = this._callbacks["$" + event] || []).push(fn);
  return this;
};
Emitter.prototype.once = function(event, fn) {
  function on2() {
    this.off(event, on2);
    fn.apply(this, arguments);
  }
  on2.fn = fn;
  this.on(event, on2);
  return this;
};
Emitter.prototype.off = Emitter.prototype.removeListener = Emitter.prototype.removeAllListeners = Emitter.prototype.removeEventListener = function(event, fn) {
  this._callbacks = this._callbacks || {};
  if (0 == arguments.length) {
    this._callbacks = {};
    return this;
  }
  var callbacks = this._callbacks["$" + event];
  if (!callbacks)
    return this;
  if (1 == arguments.length) {
    delete this._callbacks["$" + event];
    return this;
  }
  var cb;
  for (var i = 0; i < callbacks.length; i++) {
    cb = callbacks[i];
    if (cb === fn || cb.fn === fn) {
      callbacks.splice(i, 1);
      break;
    }
  }
  if (callbacks.length === 0) {
    delete this._callbacks["$" + event];
  }
  return this;
};
Emitter.prototype.emit = function(event) {
  this._callbacks = this._callbacks || {};
  var args = new Array(arguments.length - 1), callbacks = this._callbacks["$" + event];
  for (var i = 1; i < arguments.length; i++) {
    args[i - 1] = arguments[i];
  }
  if (callbacks) {
    callbacks = callbacks.slice(0);
    for (var i = 0, len = callbacks.length; i < len; ++i) {
      callbacks[i].apply(this, args);
    }
  }
  return this;
};
Emitter.prototype.emitReserved = Emitter.prototype.emit;
Emitter.prototype.listeners = function(event) {
  this._callbacks = this._callbacks || {};
  return this._callbacks["$" + event] || [];
};
Emitter.prototype.hasListeners = function(event) {
  return !!this.listeners(event).length;
};
const nextTick = (() => {
  const isPromiseAvailable = typeof Promise === "function" && typeof Promise.resolve === "function";
  if (isPromiseAvailable) {
    return (cb) => Promise.resolve().then(cb);
  } else {
    return (cb, setTimeoutFn) => setTimeoutFn(cb, 0);
  }
})();
const globalThisShim = (() => {
  if (typeof self !== "undefined") {
    return self;
  } else if (typeof window !== "undefined") {
    return window;
  } else {
    return Function("return this")();
  }
})();
const defaultBinaryType = "arraybuffer";
function createCookieJar() {
}
function pick(obj, ...attr) {
  return attr.reduce((acc, k) => {
    if (obj.hasOwnProperty(k)) {
      acc[k] = obj[k];
    }
    return acc;
  }, {});
}
const NATIVE_SET_TIMEOUT = globalThisShim.setTimeout;
const NATIVE_CLEAR_TIMEOUT = globalThisShim.clearTimeout;
function installTimerFunctions(obj, opts) {
  if (opts.useNativeTimers) {
    obj.setTimeoutFn = NATIVE_SET_TIMEOUT.bind(globalThisShim);
    obj.clearTimeoutFn = NATIVE_CLEAR_TIMEOUT.bind(globalThisShim);
  } else {
    obj.setTimeoutFn = globalThisShim.setTimeout.bind(globalThisShim);
    obj.clearTimeoutFn = globalThisShim.clearTimeout.bind(globalThisShim);
  }
}
const BASE64_OVERHEAD = 1.33;
function byteLength(obj) {
  if (typeof obj === "string") {
    return utf8Length(obj);
  }
  return Math.ceil((obj.byteLength || obj.size) * BASE64_OVERHEAD);
}
function utf8Length(str) {
  let c = 0, length = 0;
  for (let i = 0, l = str.length; i < l; i++) {
    c = str.charCodeAt(i);
    if (c < 128) {
      length += 1;
    } else if (c < 2048) {
      length += 2;
    } else if (c < 55296 || c >= 57344) {
      length += 3;
    } else {
      i++;
      length += 4;
    }
  }
  return length;
}
function randomString() {
  return Date.now().toString(36).substring(3) + Math.random().toString(36).substring(2, 5);
}
function encode(obj) {
  let str = "";
  for (let i in obj) {
    if (obj.hasOwnProperty(i)) {
      if (str.length)
        str += "&";
      str += encodeURIComponent(i) + "=" + encodeURIComponent(obj[i]);
    }
  }
  return str;
}
function decode(qs) {
  let qry = {};
  let pairs = qs.split("&");
  for (let i = 0, l = pairs.length; i < l; i++) {
    let pair = pairs[i].split("=");
    qry[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1]);
  }
  return qry;
}
class TransportError extends Error {
  constructor(reason, description, context) {
    super(reason);
    this.description = description;
    this.context = context;
    this.type = "TransportError";
  }
}
class Transport extends Emitter {
  /**
   * Transport abstract constructor.
   *
   * @param {Object} opts - options
   * @protected
   */
  constructor(opts) {
    super();
    this.writable = false;
    installTimerFunctions(this, opts);
    this.opts = opts;
    this.query = opts.query;
    this.socket = opts.socket;
    this.supportsBinary = !opts.forceBase64;
  }
  /**
   * Emits an error.
   *
   * @param {String} reason
   * @param description
   * @param context - the error context
   * @return {Transport} for chaining
   * @protected
   */
  onError(reason, description, context) {
    super.emitReserved("error", new TransportError(reason, description, context));
    return this;
  }
  /**
   * Opens the transport.
   */
  open() {
    this.readyState = "opening";
    this.doOpen();
    return this;
  }
  /**
   * Closes the transport.
   */
  close() {
    if (this.readyState === "opening" || this.readyState === "open") {
      this.doClose();
      this.onClose();
    }
    return this;
  }
  /**
   * Sends multiple packets.
   *
   * @param {Array} packets
   */
  send(packets) {
    if (this.readyState === "open") {
      this.write(packets);
    }
  }
  /**
   * Called upon open
   *
   * @protected
   */
  onOpen() {
    this.readyState = "open";
    this.writable = true;
    super.emitReserved("open");
  }
  /**
   * Called with data.
   *
   * @param {String} data
   * @protected
   */
  onData(data) {
    const packet = decodePacket(data, this.socket.binaryType);
    this.onPacket(packet);
  }
  /**
   * Called with a decoded packet.
   *
   * @protected
   */
  onPacket(packet) {
    super.emitReserved("packet", packet);
  }
  /**
   * Called upon close.
   *
   * @protected
   */
  onClose(details) {
    this.readyState = "closed";
    super.emitReserved("close", details);
  }
  /**
   * Pauses the transport, in order not to lose packets during an upgrade.
   *
   * @param onPause
   */
  pause(onPause) {
  }
  createUri(schema, query = {}) {
    return schema + "://" + this._hostname() + this._port() + this.opts.path + this._query(query);
  }
  _hostname() {
    const hostname = this.opts.hostname;
    return hostname.indexOf(":") === -1 ? hostname : "[" + hostname + "]";
  }
  _port() {
    if (this.opts.port && (this.opts.secure && Number(this.opts.port !== 443) || !this.opts.secure && Number(this.opts.port) !== 80)) {
      return ":" + this.opts.port;
    } else {
      return "";
    }
  }
  _query(query) {
    const encodedQuery = encode(query);
    return encodedQuery.length ? "?" + encodedQuery : "";
  }
}
class Polling extends Transport {
  constructor() {
    super(...arguments);
    this._polling = false;
  }
  get name() {
    return "polling";
  }
  /**
   * Opens the socket (triggers polling). We write a PING message to determine
   * when the transport is open.
   *
   * @protected
   */
  doOpen() {
    this._poll();
  }
  /**
   * Pauses polling.
   *
   * @param {Function} onPause - callback upon buffers are flushed and transport is paused
   * @package
   */
  pause(onPause) {
    this.readyState = "pausing";
    const pause = () => {
      this.readyState = "paused";
      onPause();
    };
    if (this._polling || !this.writable) {
      let total = 0;
      if (this._polling) {
        total++;
        this.once("pollComplete", function() {
          --total || pause();
        });
      }
      if (!this.writable) {
        total++;
        this.once("drain", function() {
          --total || pause();
        });
      }
    } else {
      pause();
    }
  }
  /**
   * Starts polling cycle.
   *
   * @private
   */
  _poll() {
    this._polling = true;
    this.doPoll();
    this.emitReserved("poll");
  }
  /**
   * Overloads onData to detect payloads.
   *
   * @protected
   */
  onData(data) {
    const callback = (packet) => {
      if ("opening" === this.readyState && packet.type === "open") {
        this.onOpen();
      }
      if ("close" === packet.type) {
        this.onClose({ description: "transport closed by the server" });
        return false;
      }
      this.onPacket(packet);
    };
    decodePayload(data, this.socket.binaryType).forEach(callback);
    if ("closed" !== this.readyState) {
      this._polling = false;
      this.emitReserved("pollComplete");
      if ("open" === this.readyState) {
        this._poll();
      }
    }
  }
  /**
   * For polling, send a close packet.
   *
   * @protected
   */
  doClose() {
    const close = () => {
      this.write([{ type: "close" }]);
    };
    if ("open" === this.readyState) {
      close();
    } else {
      this.once("open", close);
    }
  }
  /**
   * Writes a packets payload.
   *
   * @param {Array} packets - data packets
   * @protected
   */
  write(packets) {
    this.writable = false;
    encodePayload(packets, (data) => {
      this.doWrite(data, () => {
        this.writable = true;
        this.emitReserved("drain");
      });
    });
  }
  /**
   * Generates uri for connection.
   *
   * @private
   */
  uri() {
    const schema = this.opts.secure ? "https" : "http";
    const query = this.query || {};
    if (false !== this.opts.timestampRequests) {
      query[this.opts.timestampParam] = randomString();
    }
    if (!this.supportsBinary && !query.sid) {
      query.b64 = 1;
    }
    return this.createUri(schema, query);
  }
}
let value = false;
try {
  value = typeof XMLHttpRequest !== "undefined" && "withCredentials" in new XMLHttpRequest();
} catch (err) {
}
const hasCORS = value;
function empty() {
}
class BaseXHR extends Polling {
  /**
   * XHR Polling constructor.
   *
   * @param {Object} opts
   * @package
   */
  constructor(opts) {
    super(opts);
    if (typeof location !== "undefined") {
      const isSSL = "https:" === location.protocol;
      let port = location.port;
      if (!port) {
        port = isSSL ? "443" : "80";
      }
      this.xd = typeof location !== "undefined" && opts.hostname !== location.hostname || port !== opts.port;
    }
  }
  /**
   * Sends data.
   *
   * @param {String} data to send.
   * @param {Function} called upon flush.
   * @private
   */
  doWrite(data, fn) {
    const req = this.request({
      method: "POST",
      data
    });
    req.on("success", fn);
    req.on("error", (xhrStatus, context) => {
      this.onError("xhr post error", xhrStatus, context);
    });
  }
  /**
   * Starts a poll cycle.
   *
   * @private
   */
  doPoll() {
    const req = this.request();
    req.on("data", this.onData.bind(this));
    req.on("error", (xhrStatus, context) => {
      this.onError("xhr poll error", xhrStatus, context);
    });
    this.pollXhr = req;
  }
}
class Request extends Emitter {
  /**
   * Request constructor
   *
   * @param {Object} options
   * @package
   */
  constructor(createRequest, uri, opts) {
    super();
    this.createRequest = createRequest;
    installTimerFunctions(this, opts);
    this._opts = opts;
    this._method = opts.method || "GET";
    this._uri = uri;
    this._data = void 0 !== opts.data ? opts.data : null;
    this._create();
  }
  /**
   * Creates the XHR object and sends the request.
   *
   * @private
   */
  _create() {
    var _a;
    const opts = pick(this._opts, "agent", "pfx", "key", "passphrase", "cert", "ca", "ciphers", "rejectUnauthorized", "autoUnref");
    opts.xdomain = !!this._opts.xd;
    const xhr = this._xhr = this.createRequest(opts);
    try {
      xhr.open(this._method, this._uri, true);
      try {
        if (this._opts.extraHeaders) {
          xhr.setDisableHeaderCheck && xhr.setDisableHeaderCheck(true);
          for (let i in this._opts.extraHeaders) {
            if (this._opts.extraHeaders.hasOwnProperty(i)) {
              xhr.setRequestHeader(i, this._opts.extraHeaders[i]);
            }
          }
        }
      } catch (e) {
      }
      if ("POST" === this._method) {
        try {
          xhr.setRequestHeader("Content-type", "text/plain;charset=UTF-8");
        } catch (e) {
        }
      }
      try {
        xhr.setRequestHeader("Accept", "*/*");
      } catch (e) {
      }
      (_a = this._opts.cookieJar) === null || _a === void 0 ? void 0 : _a.addCookies(xhr);
      if ("withCredentials" in xhr) {
        xhr.withCredentials = this._opts.withCredentials;
      }
      if (this._opts.requestTimeout) {
        xhr.timeout = this._opts.requestTimeout;
      }
      xhr.onreadystatechange = () => {
        var _a2;
        if (xhr.readyState === 3) {
          (_a2 = this._opts.cookieJar) === null || _a2 === void 0 ? void 0 : _a2.parseCookies(
            // @ts-ignore
            xhr.getResponseHeader("set-cookie")
          );
        }
        if (4 !== xhr.readyState)
          return;
        if (200 === xhr.status || 1223 === xhr.status) {
          this._onLoad();
        } else {
          this.setTimeoutFn(() => {
            this._onError(typeof xhr.status === "number" ? xhr.status : 0);
          }, 0);
        }
      };
      xhr.send(this._data);
    } catch (e) {
      this.setTimeoutFn(() => {
        this._onError(e);
      }, 0);
      return;
    }
    if (typeof document !== "undefined") {
      this._index = Request.requestsCount++;
      Request.requests[this._index] = this;
    }
  }
  /**
   * Called upon error.
   *
   * @private
   */
  _onError(err) {
    this.emitReserved("error", err, this._xhr);
    this._cleanup(true);
  }
  /**
   * Cleans up house.
   *
   * @private
   */
  _cleanup(fromError) {
    if ("undefined" === typeof this._xhr || null === this._xhr) {
      return;
    }
    this._xhr.onreadystatechange = empty;
    if (fromError) {
      try {
        this._xhr.abort();
      } catch (e) {
      }
    }
    if (typeof document !== "undefined") {
      delete Request.requests[this._index];
    }
    this._xhr = null;
  }
  /**
   * Called upon load.
   *
   * @private
   */
  _onLoad() {
    const data = this._xhr.responseText;
    if (data !== null) {
      this.emitReserved("data", data);
      this.emitReserved("success");
      this._cleanup();
    }
  }
  /**
   * Aborts the request.
   *
   * @package
   */
  abort() {
    this._cleanup();
  }
}
Request.requestsCount = 0;
Request.requests = {};
if (typeof document !== "undefined") {
  if (typeof attachEvent === "function") {
    attachEvent("onunload", unloadHandler);
  } else if (typeof addEventListener === "function") {
    const terminationEvent = "onpagehide" in globalThisShim ? "pagehide" : "unload";
    addEventListener(terminationEvent, unloadHandler, false);
  }
}
function unloadHandler() {
  for (let i in Request.requests) {
    if (Request.requests.hasOwnProperty(i)) {
      Request.requests[i].abort();
    }
  }
}
const hasXHR2 = function() {
  const xhr = newRequest({
    xdomain: false
  });
  return xhr && xhr.responseType !== null;
}();
class XHR extends BaseXHR {
  constructor(opts) {
    super(opts);
    const forceBase64 = opts && opts.forceBase64;
    this.supportsBinary = hasXHR2 && !forceBase64;
  }
  request(opts = {}) {
    Object.assign(opts, { xd: this.xd }, this.opts);
    return new Request(newRequest, this.uri(), opts);
  }
}
function newRequest(opts) {
  const xdomain = opts.xdomain;
  try {
    if ("undefined" !== typeof XMLHttpRequest && (!xdomain || hasCORS)) {
      return new XMLHttpRequest();
    }
  } catch (e) {
  }
  if (!xdomain) {
    try {
      return new globalThisShim[["Active"].concat("Object").join("X")]("Microsoft.XMLHTTP");
    } catch (e) {
    }
  }
}
const isReactNative = typeof navigator !== "undefined" && typeof navigator.product === "string" && navigator.product.toLowerCase() === "reactnative";
class BaseWS extends Transport {
  get name() {
    return "websocket";
  }
  doOpen() {
    const uri = this.uri();
    const protocols = this.opts.protocols;
    const opts = isReactNative ? {} : pick(this.opts, "agent", "perMessageDeflate", "pfx", "key", "passphrase", "cert", "ca", "ciphers", "rejectUnauthorized", "localAddress", "protocolVersion", "origin", "maxPayload", "family", "checkServerIdentity");
    if (this.opts.extraHeaders) {
      opts.headers = this.opts.extraHeaders;
    }
    try {
      this.ws = this.createSocket(uri, protocols, opts);
    } catch (err) {
      return this.emitReserved("error", err);
    }
    this.ws.binaryType = this.socket.binaryType;
    this.addEventListeners();
  }
  /**
   * Adds event listeners to the socket
   *
   * @private
   */
  addEventListeners() {
    this.ws.onopen = () => {
      if (this.opts.autoUnref) {
        this.ws._socket.unref();
      }
      this.onOpen();
    };
    this.ws.onclose = (closeEvent) => this.onClose({
      description: "websocket connection closed",
      context: closeEvent
    });
    this.ws.onmessage = (ev) => this.onData(ev.data);
    this.ws.onerror = (e) => this.onError("websocket error", e);
  }
  write(packets) {
    this.writable = false;
    for (let i = 0; i < packets.length; i++) {
      const packet = packets[i];
      const lastPacket = i === packets.length - 1;
      encodePacket(packet, this.supportsBinary, (data) => {
        try {
          this.doWrite(packet, data);
        } catch (e) {
        }
        if (lastPacket) {
          nextTick(() => {
            this.writable = true;
            this.emitReserved("drain");
          }, this.setTimeoutFn);
        }
      });
    }
  }
  doClose() {
    if (typeof this.ws !== "undefined") {
      this.ws.onerror = () => {
      };
      this.ws.close();
      this.ws = null;
    }
  }
  /**
   * Generates uri for connection.
   *
   * @private
   */
  uri() {
    const schema = this.opts.secure ? "wss" : "ws";
    const query = this.query || {};
    if (this.opts.timestampRequests) {
      query[this.opts.timestampParam] = randomString();
    }
    if (!this.supportsBinary) {
      query.b64 = 1;
    }
    return this.createUri(schema, query);
  }
}
const WebSocketCtor = globalThisShim.WebSocket || globalThisShim.MozWebSocket;
class WS extends BaseWS {
  createSocket(uri, protocols, opts) {
    return !isReactNative ? protocols ? new WebSocketCtor(uri, protocols) : new WebSocketCtor(uri) : new WebSocketCtor(uri, protocols, opts);
  }
  doWrite(_packet, data) {
    this.ws.send(data);
  }
}
class WT extends Transport {
  get name() {
    return "webtransport";
  }
  doOpen() {
    try {
      this._transport = new WebTransport(this.createUri("https"), this.opts.transportOptions[this.name]);
    } catch (err) {
      return this.emitReserved("error", err);
    }
    this._transport.closed.then(() => {
      this.onClose();
    }).catch((err) => {
      this.onError("webtransport error", err);
    });
    this._transport.ready.then(() => {
      this._transport.createBidirectionalStream().then((stream) => {
        const decoderStream = createPacketDecoderStream(Number.MAX_SAFE_INTEGER, this.socket.binaryType);
        const reader = stream.readable.pipeThrough(decoderStream).getReader();
        const encoderStream = createPacketEncoderStream();
        encoderStream.readable.pipeTo(stream.writable);
        this._writer = encoderStream.writable.getWriter();
        const read = () => {
          reader.read().then(({ done, value: value2 }) => {
            if (done) {
              return;
            }
            this.onPacket(value2);
            read();
          }).catch((err) => {
          });
        };
        read();
        const packet = { type: "open" };
        if (this.query.sid) {
          packet.data = `{"sid":"${this.query.sid}"}`;
        }
        this._writer.write(packet).then(() => this.onOpen());
      });
    });
  }
  write(packets) {
    this.writable = false;
    for (let i = 0; i < packets.length; i++) {
      const packet = packets[i];
      const lastPacket = i === packets.length - 1;
      this._writer.write(packet).then(() => {
        if (lastPacket) {
          nextTick(() => {
            this.writable = true;
            this.emitReserved("drain");
          }, this.setTimeoutFn);
        }
      });
    }
  }
  doClose() {
    var _a;
    (_a = this._transport) === null || _a === void 0 ? void 0 : _a.close();
  }
}
const transports = {
  websocket: WS,
  webtransport: WT,
  polling: XHR
};
const re = /^(?:(?![^:@\/?#]+:[^:@\/]*@)(http|https|ws|wss):\/\/)?((?:(([^:@\/?#]*)(?::([^:@\/?#]*))?)?@)?((?:[a-f0-9]{0,4}:){2,7}[a-f0-9]{0,4}|[^:\/?#]*)(?::(\d*))?)(((\/(?:[^?#](?![^?#\/]*\.[^?#\/.]+(?:[?#]|$)))*\/?)?([^?#\/]*))(?:\?([^#]*))?(?:#(.*))?)/;
const parts = [
  "source",
  "protocol",
  "authority",
  "userInfo",
  "user",
  "password",
  "host",
  "port",
  "relative",
  "path",
  "directory",
  "file",
  "query",
  "anchor"
];
function parse(str) {
  if (str.length > 8e3) {
    throw "URI too long";
  }
  const src = str, b = str.indexOf("["), e = str.indexOf("]");
  if (b != -1 && e != -1) {
    str = str.substring(0, b) + str.substring(b, e).replace(/:/g, ";") + str.substring(e, str.length);
  }
  let m = re.exec(str || ""), uri = {}, i = 14;
  while (i--) {
    uri[parts[i]] = m[i] || "";
  }
  if (b != -1 && e != -1) {
    uri.source = src;
    uri.host = uri.host.substring(1, uri.host.length - 1).replace(/;/g, ":");
    uri.authority = uri.authority.replace("[", "").replace("]", "").replace(/;/g, ":");
    uri.ipv6uri = true;
  }
  uri.pathNames = pathNames(uri, uri["path"]);
  uri.queryKey = queryKey(uri, uri["query"]);
  return uri;
}
function pathNames(obj, path) {
  const regx = /\/{2,9}/g, names = path.replace(regx, "/").split("/");
  if (path.slice(0, 1) == "/" || path.length === 0) {
    names.splice(0, 1);
  }
  if (path.slice(-1) == "/") {
    names.splice(names.length - 1, 1);
  }
  return names;
}
function queryKey(uri, query) {
  const data = {};
  query.replace(/(?:^|&)([^&=]*)=?([^&]*)/g, function($0, $1, $2) {
    if ($1) {
      data[$1] = $2;
    }
  });
  return data;
}
const withEventListeners = typeof addEventListener === "function" && typeof removeEventListener === "function";
const OFFLINE_EVENT_LISTENERS = [];
if (withEventListeners) {
  addEventListener("offline", () => {
    OFFLINE_EVENT_LISTENERS.forEach((listener) => listener());
  }, false);
}
class SocketWithoutUpgrade extends Emitter {
  /**
   * Socket constructor.
   *
   * @param {String|Object} uri - uri or options
   * @param {Object} opts - options
   */
  constructor(uri, opts) {
    super();
    this.binaryType = defaultBinaryType;
    this.writeBuffer = [];
    this._prevBufferLen = 0;
    this._pingInterval = -1;
    this._pingTimeout = -1;
    this._maxPayload = -1;
    this._pingTimeoutTime = Infinity;
    if (uri && "object" === typeof uri) {
      opts = uri;
      uri = null;
    }
    if (uri) {
      const parsedUri = parse(uri);
      opts.hostname = parsedUri.host;
      opts.secure = parsedUri.protocol === "https" || parsedUri.protocol === "wss";
      opts.port = parsedUri.port;
      if (parsedUri.query)
        opts.query = parsedUri.query;
    } else if (opts.host) {
      opts.hostname = parse(opts.host).host;
    }
    installTimerFunctions(this, opts);
    this.secure = null != opts.secure ? opts.secure : typeof location !== "undefined" && "https:" === location.protocol;
    if (opts.hostname && !opts.port) {
      opts.port = this.secure ? "443" : "80";
    }
    this.hostname = opts.hostname || (typeof location !== "undefined" ? location.hostname : "localhost");
    this.port = opts.port || (typeof location !== "undefined" && location.port ? location.port : this.secure ? "443" : "80");
    this.transports = [];
    this._transportsByName = {};
    opts.transports.forEach((t) => {
      const transportName = t.prototype.name;
      this.transports.push(transportName);
      this._transportsByName[transportName] = t;
    });
    this.opts = Object.assign({
      path: "/engine.io",
      agent: false,
      withCredentials: false,
      upgrade: true,
      timestampParam: "t",
      rememberUpgrade: false,
      addTrailingSlash: true,
      rejectUnauthorized: true,
      perMessageDeflate: {
        threshold: 1024
      },
      transportOptions: {},
      closeOnBeforeunload: false
    }, opts);
    this.opts.path = this.opts.path.replace(/\/$/, "") + (this.opts.addTrailingSlash ? "/" : "");
    if (typeof this.opts.query === "string") {
      this.opts.query = decode(this.opts.query);
    }
    if (withEventListeners) {
      if (this.opts.closeOnBeforeunload) {
        this._beforeunloadEventListener = () => {
          if (this.transport) {
            this.transport.removeAllListeners();
            this.transport.close();
          }
        };
        addEventListener("beforeunload", this._beforeunloadEventListener, false);
      }
      if (this.hostname !== "localhost") {
        this._offlineEventListener = () => {
          this._onClose("transport close", {
            description: "network connection lost"
          });
        };
        OFFLINE_EVENT_LISTENERS.push(this._offlineEventListener);
      }
    }
    if (this.opts.withCredentials) {
      this._cookieJar = createCookieJar();
    }
    this._open();
  }
  /**
   * Creates transport of the given type.
   *
   * @param {String} name - transport name
   * @return {Transport}
   * @private
   */
  createTransport(name) {
    const query = Object.assign({}, this.opts.query);
    query.EIO = protocol$1;
    query.transport = name;
    if (this.id)
      query.sid = this.id;
    const opts = Object.assign({}, this.opts, {
      query,
      socket: this,
      hostname: this.hostname,
      secure: this.secure,
      port: this.port
    }, this.opts.transportOptions[name]);
    return new this._transportsByName[name](opts);
  }
  /**
   * Initializes transport to use and starts probe.
   *
   * @private
   */
  _open() {
    if (this.transports.length === 0) {
      this.setTimeoutFn(() => {
        this.emitReserved("error", "No transports available");
      }, 0);
      return;
    }
    const transportName = this.opts.rememberUpgrade && SocketWithoutUpgrade.priorWebsocketSuccess && this.transports.indexOf("websocket") !== -1 ? "websocket" : this.transports[0];
    this.readyState = "opening";
    const transport = this.createTransport(transportName);
    transport.open();
    this.setTransport(transport);
  }
  /**
   * Sets the current transport. Disables the existing one (if any).
   *
   * @private
   */
  setTransport(transport) {
    if (this.transport) {
      this.transport.removeAllListeners();
    }
    this.transport = transport;
    transport.on("drain", this._onDrain.bind(this)).on("packet", this._onPacket.bind(this)).on("error", this._onError.bind(this)).on("close", (reason) => this._onClose("transport close", reason));
  }
  /**
   * Called when connection is deemed open.
   *
   * @private
   */
  onOpen() {
    this.readyState = "open";
    SocketWithoutUpgrade.priorWebsocketSuccess = "websocket" === this.transport.name;
    this.emitReserved("open");
    this.flush();
  }
  /**
   * Handles a packet.
   *
   * @private
   */
  _onPacket(packet) {
    if ("opening" === this.readyState || "open" === this.readyState || "closing" === this.readyState) {
      this.emitReserved("packet", packet);
      this.emitReserved("heartbeat");
      switch (packet.type) {
        case "open":
          this.onHandshake(JSON.parse(packet.data));
          break;
        case "ping":
          this._sendPacket("pong");
          this.emitReserved("ping");
          this.emitReserved("pong");
          this._resetPingTimeout();
          break;
        case "error":
          const err = new Error("server error");
          err.code = packet.data;
          this._onError(err);
          break;
        case "message":
          this.emitReserved("data", packet.data);
          this.emitReserved("message", packet.data);
          break;
      }
    }
  }
  /**
   * Called upon handshake completion.
   *
   * @param {Object} data - handshake obj
   * @private
   */
  onHandshake(data) {
    this.emitReserved("handshake", data);
    this.id = data.sid;
    this.transport.query.sid = data.sid;
    this._pingInterval = data.pingInterval;
    this._pingTimeout = data.pingTimeout;
    this._maxPayload = data.maxPayload;
    this.onOpen();
    if ("closed" === this.readyState)
      return;
    this._resetPingTimeout();
  }
  /**
   * Sets and resets ping timeout timer based on server pings.
   *
   * @private
   */
  _resetPingTimeout() {
    this.clearTimeoutFn(this._pingTimeoutTimer);
    const delay = this._pingInterval + this._pingTimeout;
    this._pingTimeoutTime = Date.now() + delay;
    this._pingTimeoutTimer = this.setTimeoutFn(() => {
      this._onClose("ping timeout");
    }, delay);
    if (this.opts.autoUnref) {
      this._pingTimeoutTimer.unref();
    }
  }
  /**
   * Called on `drain` event
   *
   * @private
   */
  _onDrain() {
    this.writeBuffer.splice(0, this._prevBufferLen);
    this._prevBufferLen = 0;
    if (0 === this.writeBuffer.length) {
      this.emitReserved("drain");
    } else {
      this.flush();
    }
  }
  /**
   * Flush write buffers.
   *
   * @private
   */
  flush() {
    if ("closed" !== this.readyState && this.transport.writable && !this.upgrading && this.writeBuffer.length) {
      const packets = this._getWritablePackets();
      this.transport.send(packets);
      this._prevBufferLen = packets.length;
      this.emitReserved("flush");
    }
  }
  /**
   * Ensure the encoded size of the writeBuffer is below the maxPayload value sent by the server (only for HTTP
   * long-polling)
   *
   * @private
   */
  _getWritablePackets() {
    const shouldCheckPayloadSize = this._maxPayload && this.transport.name === "polling" && this.writeBuffer.length > 1;
    if (!shouldCheckPayloadSize) {
      return this.writeBuffer;
    }
    let payloadSize = 1;
    for (let i = 0; i < this.writeBuffer.length; i++) {
      const data = this.writeBuffer[i].data;
      if (data) {
        payloadSize += byteLength(data);
      }
      if (i > 0 && payloadSize > this._maxPayload) {
        return this.writeBuffer.slice(0, i);
      }
      payloadSize += 2;
    }
    return this.writeBuffer;
  }
  /**
   * Checks whether the heartbeat timer has expired but the socket has not yet been notified.
   *
   * Note: this method is private for now because it does not really fit the WebSocket API, but if we put it in the
   * `write()` method then the message would not be buffered by the Socket.IO client.
   *
   * @return {boolean}
   * @private
   */
  /* private */
  _hasPingExpired() {
    if (!this._pingTimeoutTime)
      return true;
    const hasExpired = Date.now() > this._pingTimeoutTime;
    if (hasExpired) {
      this._pingTimeoutTime = 0;
      nextTick(() => {
        this._onClose("ping timeout");
      }, this.setTimeoutFn);
    }
    return hasExpired;
  }
  /**
   * Sends a message.
   *
   * @param {String} msg - message.
   * @param {Object} options.
   * @param {Function} fn - callback function.
   * @return {Socket} for chaining.
   */
  write(msg, options, fn) {
    this._sendPacket("message", msg, options, fn);
    return this;
  }
  /**
   * Sends a message. Alias of {@link Socket#write}.
   *
   * @param {String} msg - message.
   * @param {Object} options.
   * @param {Function} fn - callback function.
   * @return {Socket} for chaining.
   */
  send(msg, options, fn) {
    this._sendPacket("message", msg, options, fn);
    return this;
  }
  /**
   * Sends a packet.
   *
   * @param {String} type: packet type.
   * @param {String} data.
   * @param {Object} options.
   * @param {Function} fn - callback function.
   * @private
   */
  _sendPacket(type, data, options, fn) {
    if ("function" === typeof data) {
      fn = data;
      data = void 0;
    }
    if ("function" === typeof options) {
      fn = options;
      options = null;
    }
    if ("closing" === this.readyState || "closed" === this.readyState) {
      return;
    }
    options = options || {};
    options.compress = false !== options.compress;
    const packet = {
      type,
      data,
      options
    };
    this.emitReserved("packetCreate", packet);
    this.writeBuffer.push(packet);
    if (fn)
      this.once("flush", fn);
    this.flush();
  }
  /**
   * Closes the connection.
   */
  close() {
    const close = () => {
      this._onClose("forced close");
      this.transport.close();
    };
    const cleanupAndClose = () => {
      this.off("upgrade", cleanupAndClose);
      this.off("upgradeError", cleanupAndClose);
      close();
    };
    const waitForUpgrade = () => {
      this.once("upgrade", cleanupAndClose);
      this.once("upgradeError", cleanupAndClose);
    };
    if ("opening" === this.readyState || "open" === this.readyState) {
      this.readyState = "closing";
      if (this.writeBuffer.length) {
        this.once("drain", () => {
          if (this.upgrading) {
            waitForUpgrade();
          } else {
            close();
          }
        });
      } else if (this.upgrading) {
        waitForUpgrade();
      } else {
        close();
      }
    }
    return this;
  }
  /**
   * Called upon transport error
   *
   * @private
   */
  _onError(err) {
    SocketWithoutUpgrade.priorWebsocketSuccess = false;
    if (this.opts.tryAllTransports && this.transports.length > 1 && this.readyState === "opening") {
      this.transports.shift();
      return this._open();
    }
    this.emitReserved("error", err);
    this._onClose("transport error", err);
  }
  /**
   * Called upon transport close.
   *
   * @private
   */
  _onClose(reason, description) {
    if ("opening" === this.readyState || "open" === this.readyState || "closing" === this.readyState) {
      this.clearTimeoutFn(this._pingTimeoutTimer);
      this.transport.removeAllListeners("close");
      this.transport.close();
      this.transport.removeAllListeners();
      if (withEventListeners) {
        if (this._beforeunloadEventListener) {
          removeEventListener("beforeunload", this._beforeunloadEventListener, false);
        }
        if (this._offlineEventListener) {
          const i = OFFLINE_EVENT_LISTENERS.indexOf(this._offlineEventListener);
          if (i !== -1) {
            OFFLINE_EVENT_LISTENERS.splice(i, 1);
          }
        }
      }
      this.readyState = "closed";
      this.id = null;
      this.emitReserved("close", reason, description);
      this.writeBuffer = [];
      this._prevBufferLen = 0;
    }
  }
}
SocketWithoutUpgrade.protocol = protocol$1;
class SocketWithUpgrade extends SocketWithoutUpgrade {
  constructor() {
    super(...arguments);
    this._upgrades = [];
  }
  onOpen() {
    super.onOpen();
    if ("open" === this.readyState && this.opts.upgrade) {
      for (let i = 0; i < this._upgrades.length; i++) {
        this._probe(this._upgrades[i]);
      }
    }
  }
  /**
   * Probes a transport.
   *
   * @param {String} name - transport name
   * @private
   */
  _probe(name) {
    let transport = this.createTransport(name);
    let failed = false;
    SocketWithoutUpgrade.priorWebsocketSuccess = false;
    const onTransportOpen = () => {
      if (failed)
        return;
      transport.send([{ type: "ping", data: "probe" }]);
      transport.once("packet", (msg) => {
        if (failed)
          return;
        if ("pong" === msg.type && "probe" === msg.data) {
          this.upgrading = true;
          this.emitReserved("upgrading", transport);
          if (!transport)
            return;
          SocketWithoutUpgrade.priorWebsocketSuccess = "websocket" === transport.name;
          this.transport.pause(() => {
            if (failed)
              return;
            if ("closed" === this.readyState)
              return;
            cleanup();
            this.setTransport(transport);
            transport.send([{ type: "upgrade" }]);
            this.emitReserved("upgrade", transport);
            transport = null;
            this.upgrading = false;
            this.flush();
          });
        } else {
          const err = new Error("probe error");
          err.transport = transport.name;
          this.emitReserved("upgradeError", err);
        }
      });
    };
    function freezeTransport() {
      if (failed)
        return;
      failed = true;
      cleanup();
      transport.close();
      transport = null;
    }
    const onerror = (err) => {
      const error = new Error("probe error: " + err);
      error.transport = transport.name;
      freezeTransport();
      this.emitReserved("upgradeError", error);
    };
    function onTransportClose() {
      onerror("transport closed");
    }
    function onclose() {
      onerror("socket closed");
    }
    function onupgrade(to) {
      if (transport && to.name !== transport.name) {
        freezeTransport();
      }
    }
    const cleanup = () => {
      transport.removeListener("open", onTransportOpen);
      transport.removeListener("error", onerror);
      transport.removeListener("close", onTransportClose);
      this.off("close", onclose);
      this.off("upgrading", onupgrade);
    };
    transport.once("open", onTransportOpen);
    transport.once("error", onerror);
    transport.once("close", onTransportClose);
    this.once("close", onclose);
    this.once("upgrading", onupgrade);
    if (this._upgrades.indexOf("webtransport") !== -1 && name !== "webtransport") {
      this.setTimeoutFn(() => {
        if (!failed) {
          transport.open();
        }
      }, 200);
    } else {
      transport.open();
    }
  }
  onHandshake(data) {
    this._upgrades = this._filterUpgrades(data.upgrades);
    super.onHandshake(data);
  }
  /**
   * Filters upgrades, returning only those matching client transports.
   *
   * @param {Array} upgrades - server upgrades
   * @private
   */
  _filterUpgrades(upgrades) {
    const filteredUpgrades = [];
    for (let i = 0; i < upgrades.length; i++) {
      if (~this.transports.indexOf(upgrades[i]))
        filteredUpgrades.push(upgrades[i]);
    }
    return filteredUpgrades;
  }
}
let Socket$1 = class Socket extends SocketWithUpgrade {
  constructor(uri, opts = {}) {
    const o = typeof uri === "object" ? uri : opts;
    if (!o.transports || o.transports && typeof o.transports[0] === "string") {
      o.transports = (o.transports || ["polling", "websocket", "webtransport"]).map((transportName) => transports[transportName]).filter((t) => !!t);
    }
    super(uri, o);
  }
};
function url$1(uri, path = "", loc) {
  let obj = uri;
  loc = loc || typeof location !== "undefined" && location;
  if (null == uri)
    uri = loc.protocol + "//" + loc.host;
  if (typeof uri === "string") {
    if ("/" === uri.charAt(0)) {
      if ("/" === uri.charAt(1)) {
        uri = loc.protocol + uri;
      } else {
        uri = loc.host + uri;
      }
    }
    if (!/^(https?|wss?):\/\//.test(uri)) {
      if ("undefined" !== typeof loc) {
        uri = loc.protocol + "//" + uri;
      } else {
        uri = "https://" + uri;
      }
    }
    obj = parse(uri);
  }
  if (!obj.port) {
    if (/^(http|ws)$/.test(obj.protocol)) {
      obj.port = "80";
    } else if (/^(http|ws)s$/.test(obj.protocol)) {
      obj.port = "443";
    }
  }
  obj.path = obj.path || "/";
  const ipv6 = obj.host.indexOf(":") !== -1;
  const host = ipv6 ? "[" + obj.host + "]" : obj.host;
  obj.id = obj.protocol + "://" + host + ":" + obj.port + path;
  obj.href = obj.protocol + "://" + host + (loc && loc.port === obj.port ? "" : ":" + obj.port);
  return obj;
}
const withNativeArrayBuffer = typeof ArrayBuffer === "function";
const isView = (obj) => {
  return typeof ArrayBuffer.isView === "function" ? ArrayBuffer.isView(obj) : obj.buffer instanceof ArrayBuffer;
};
const toString = Object.prototype.toString;
const withNativeBlob = typeof Blob === "function" || typeof Blob !== "undefined" && toString.call(Blob) === "[object BlobConstructor]";
const withNativeFile = typeof File === "function" || typeof File !== "undefined" && toString.call(File) === "[object FileConstructor]";
function isBinary(obj) {
  return withNativeArrayBuffer && (obj instanceof ArrayBuffer || isView(obj)) || withNativeBlob && obj instanceof Blob || withNativeFile && obj instanceof File;
}
function hasBinary(obj, toJSON) {
  if (!obj || typeof obj !== "object") {
    return false;
  }
  if (Array.isArray(obj)) {
    for (let i = 0, l = obj.length; i < l; i++) {
      if (hasBinary(obj[i])) {
        return true;
      }
    }
    return false;
  }
  if (isBinary(obj)) {
    return true;
  }
  if (obj.toJSON && typeof obj.toJSON === "function" && arguments.length === 1) {
    return hasBinary(obj.toJSON(), true);
  }
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key) && hasBinary(obj[key])) {
      return true;
    }
  }
  return false;
}
function deconstructPacket(packet) {
  const buffers = [];
  const packetData = packet.data;
  const pack = packet;
  pack.data = _deconstructPacket(packetData, buffers);
  pack.attachments = buffers.length;
  return { packet: pack, buffers };
}
function _deconstructPacket(data, buffers) {
  if (!data)
    return data;
  if (isBinary(data)) {
    const placeholder = { _placeholder: true, num: buffers.length };
    buffers.push(data);
    return placeholder;
  } else if (Array.isArray(data)) {
    const newData = new Array(data.length);
    for (let i = 0; i < data.length; i++) {
      newData[i] = _deconstructPacket(data[i], buffers);
    }
    return newData;
  } else if (typeof data === "object" && !(data instanceof Date)) {
    const newData = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        newData[key] = _deconstructPacket(data[key], buffers);
      }
    }
    return newData;
  }
  return data;
}
function reconstructPacket(packet, buffers) {
  packet.data = _reconstructPacket(packet.data, buffers);
  delete packet.attachments;
  return packet;
}
function _reconstructPacket(data, buffers) {
  if (!data)
    return data;
  if (data && data._placeholder === true) {
    const isIndexValid = typeof data.num === "number" && data.num >= 0 && data.num < buffers.length;
    if (isIndexValid) {
      return buffers[data.num];
    } else {
      throw new Error("illegal attachments");
    }
  } else if (Array.isArray(data)) {
    for (let i = 0; i < data.length; i++) {
      data[i] = _reconstructPacket(data[i], buffers);
    }
  } else if (typeof data === "object") {
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        data[key] = _reconstructPacket(data[key], buffers);
      }
    }
  }
  return data;
}
const RESERVED_EVENTS$1 = [
  "connect",
  "connect_error",
  "disconnect",
  "disconnecting",
  "newListener",
  "removeListener"
  // used by the Node.js EventEmitter
];
const protocol = 5;
var PacketType;
(function(PacketType2) {
  PacketType2[PacketType2["CONNECT"] = 0] = "CONNECT";
  PacketType2[PacketType2["DISCONNECT"] = 1] = "DISCONNECT";
  PacketType2[PacketType2["EVENT"] = 2] = "EVENT";
  PacketType2[PacketType2["ACK"] = 3] = "ACK";
  PacketType2[PacketType2["CONNECT_ERROR"] = 4] = "CONNECT_ERROR";
  PacketType2[PacketType2["BINARY_EVENT"] = 5] = "BINARY_EVENT";
  PacketType2[PacketType2["BINARY_ACK"] = 6] = "BINARY_ACK";
})(PacketType || (PacketType = {}));
class Encoder {
  /**
   * Encoder constructor
   *
   * @param {function} replacer - custom replacer to pass down to JSON.parse
   */
  constructor(replacer) {
    this.replacer = replacer;
  }
  /**
   * Encode a packet as a single string if non-binary, or as a
   * buffer sequence, depending on packet type.
   *
   * @param {Object} obj - packet object
   */
  encode(obj) {
    if (obj.type === PacketType.EVENT || obj.type === PacketType.ACK) {
      if (hasBinary(obj)) {
        return this.encodeAsBinary({
          type: obj.type === PacketType.EVENT ? PacketType.BINARY_EVENT : PacketType.BINARY_ACK,
          nsp: obj.nsp,
          data: obj.data,
          id: obj.id
        });
      }
    }
    return [this.encodeAsString(obj)];
  }
  /**
   * Encode packet as string.
   */
  encodeAsString(obj) {
    let str = "" + obj.type;
    if (obj.type === PacketType.BINARY_EVENT || obj.type === PacketType.BINARY_ACK) {
      str += obj.attachments + "-";
    }
    if (obj.nsp && "/" !== obj.nsp) {
      str += obj.nsp + ",";
    }
    if (null != obj.id) {
      str += obj.id;
    }
    if (null != obj.data) {
      str += JSON.stringify(obj.data, this.replacer);
    }
    return str;
  }
  /**
   * Encode packet as 'buffer sequence' by removing blobs, and
   * deconstructing packet into object with placeholders and
   * a list of buffers.
   */
  encodeAsBinary(obj) {
    const deconstruction = deconstructPacket(obj);
    const pack = this.encodeAsString(deconstruction.packet);
    const buffers = deconstruction.buffers;
    buffers.unshift(pack);
    return buffers;
  }
}
function isObject(value2) {
  return Object.prototype.toString.call(value2) === "[object Object]";
}
class Decoder extends Emitter {
  /**
   * Decoder constructor
   *
   * @param {function} reviver - custom reviver to pass down to JSON.stringify
   */
  constructor(reviver) {
    super();
    this.reviver = reviver;
  }
  /**
   * Decodes an encoded packet string into packet JSON.
   *
   * @param {String} obj - encoded packet
   */
  add(obj) {
    let packet;
    if (typeof obj === "string") {
      if (this.reconstructor) {
        throw new Error("got plaintext data when reconstructing a packet");
      }
      packet = this.decodeString(obj);
      const isBinaryEvent = packet.type === PacketType.BINARY_EVENT;
      if (isBinaryEvent || packet.type === PacketType.BINARY_ACK) {
        packet.type = isBinaryEvent ? PacketType.EVENT : PacketType.ACK;
        this.reconstructor = new BinaryReconstructor(packet);
        if (packet.attachments === 0) {
          super.emitReserved("decoded", packet);
        }
      } else {
        super.emitReserved("decoded", packet);
      }
    } else if (isBinary(obj) || obj.base64) {
      if (!this.reconstructor) {
        throw new Error("got binary data when not reconstructing a packet");
      } else {
        packet = this.reconstructor.takeBinaryData(obj);
        if (packet) {
          this.reconstructor = null;
          super.emitReserved("decoded", packet);
        }
      }
    } else {
      throw new Error("Unknown type: " + obj);
    }
  }
  /**
   * Decode a packet String (JSON data)
   *
   * @param {String} str
   * @return {Object} packet
   */
  decodeString(str) {
    let i = 0;
    const p = {
      type: Number(str.charAt(0))
    };
    if (PacketType[p.type] === void 0) {
      throw new Error("unknown packet type " + p.type);
    }
    if (p.type === PacketType.BINARY_EVENT || p.type === PacketType.BINARY_ACK) {
      const start = i + 1;
      while (str.charAt(++i) !== "-" && i != str.length) {
      }
      const buf = str.substring(start, i);
      if (buf != Number(buf) || str.charAt(i) !== "-") {
        throw new Error("Illegal attachments");
      }
      p.attachments = Number(buf);
    }
    if ("/" === str.charAt(i + 1)) {
      const start = i + 1;
      while (++i) {
        const c = str.charAt(i);
        if ("," === c)
          break;
        if (i === str.length)
          break;
      }
      p.nsp = str.substring(start, i);
    } else {
      p.nsp = "/";
    }
    const next = str.charAt(i + 1);
    if ("" !== next && Number(next) == next) {
      const start = i + 1;
      while (++i) {
        const c = str.charAt(i);
        if (null == c || Number(c) != c) {
          --i;
          break;
        }
        if (i === str.length)
          break;
      }
      p.id = Number(str.substring(start, i + 1));
    }
    if (str.charAt(++i)) {
      const payload = this.tryParse(str.substr(i));
      if (Decoder.isPayloadValid(p.type, payload)) {
        p.data = payload;
      } else {
        throw new Error("invalid payload");
      }
    }
    return p;
  }
  tryParse(str) {
    try {
      return JSON.parse(str, this.reviver);
    } catch (e) {
      return false;
    }
  }
  static isPayloadValid(type, payload) {
    switch (type) {
      case PacketType.CONNECT:
        return isObject(payload);
      case PacketType.DISCONNECT:
        return payload === void 0;
      case PacketType.CONNECT_ERROR:
        return typeof payload === "string" || isObject(payload);
      case PacketType.EVENT:
      case PacketType.BINARY_EVENT:
        return Array.isArray(payload) && (typeof payload[0] === "number" || typeof payload[0] === "string" && RESERVED_EVENTS$1.indexOf(payload[0]) === -1);
      case PacketType.ACK:
      case PacketType.BINARY_ACK:
        return Array.isArray(payload);
    }
  }
  /**
   * Deallocates a parser's resources
   */
  destroy() {
    if (this.reconstructor) {
      this.reconstructor.finishedReconstruction();
      this.reconstructor = null;
    }
  }
}
class BinaryReconstructor {
  constructor(packet) {
    this.packet = packet;
    this.buffers = [];
    this.reconPack = packet;
  }
  /**
   * Method to be called when binary data received from connection
   * after a BINARY_EVENT packet.
   *
   * @param {Buffer | ArrayBuffer} binData - the raw binary data received
   * @return {null | Object} returns null if more binary data is expected or
   *   a reconstructed packet object if all buffers have been received.
   */
  takeBinaryData(binData) {
    this.buffers.push(binData);
    if (this.buffers.length === this.reconPack.attachments) {
      const packet = reconstructPacket(this.reconPack, this.buffers);
      this.finishedReconstruction();
      return packet;
    }
    return null;
  }
  /**
   * Cleans up binary packet reconstruction variables.
   */
  finishedReconstruction() {
    this.reconPack = null;
    this.buffers = [];
  }
}
const parser = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.defineProperty({
  __proto__: null,
  Decoder,
  Encoder,
  get PacketType() {
    return PacketType;
  },
  protocol
}, Symbol.toStringTag, { value: "Module" }));
function on(obj, ev, fn) {
  obj.on(ev, fn);
  return function subDestroy() {
    obj.off(ev, fn);
  };
}
const RESERVED_EVENTS = Object.freeze({
  connect: 1,
  connect_error: 1,
  disconnect: 1,
  disconnecting: 1,
  // EventEmitter reserved events: https://nodejs.org/api/events.html#events_event_newlistener
  newListener: 1,
  removeListener: 1
});
class Socket2 extends Emitter {
  /**
   * `Socket` constructor.
   */
  constructor(io, nsp, opts) {
    super();
    this.connected = false;
    this.recovered = false;
    this.receiveBuffer = [];
    this.sendBuffer = [];
    this._queue = [];
    this._queueSeq = 0;
    this.ids = 0;
    this.acks = {};
    this.flags = {};
    this.io = io;
    this.nsp = nsp;
    if (opts && opts.auth) {
      this.auth = opts.auth;
    }
    this._opts = Object.assign({}, opts);
    if (this.io._autoConnect)
      this.open();
  }
  /**
   * Whether the socket is currently disconnected
   *
   * @example
   * const socket = io();
   *
   * socket.on("connect", () => {
   *   console.log(socket.disconnected); // false
   * });
   *
   * socket.on("disconnect", () => {
   *   console.log(socket.disconnected); // true
   * });
   */
  get disconnected() {
    return !this.connected;
  }
  /**
   * Subscribe to open, close and packet events
   *
   * @private
   */
  subEvents() {
    if (this.subs)
      return;
    const io = this.io;
    this.subs = [
      on(io, "open", this.onopen.bind(this)),
      on(io, "packet", this.onpacket.bind(this)),
      on(io, "error", this.onerror.bind(this)),
      on(io, "close", this.onclose.bind(this))
    ];
  }
  /**
   * Whether the Socket will try to reconnect when its Manager connects or reconnects.
   *
   * @example
   * const socket = io();
   *
   * console.log(socket.active); // true
   *
   * socket.on("disconnect", (reason) => {
   *   if (reason === "io server disconnect") {
   *     // the disconnection was initiated by the server, you need to manually reconnect
   *     console.log(socket.active); // false
   *   }
   *   // else the socket will automatically try to reconnect
   *   console.log(socket.active); // true
   * });
   */
  get active() {
    return !!this.subs;
  }
  /**
   * "Opens" the socket.
   *
   * @example
   * const socket = io({
   *   autoConnect: false
   * });
   *
   * socket.connect();
   */
  connect() {
    if (this.connected)
      return this;
    this.subEvents();
    if (!this.io["_reconnecting"])
      this.io.open();
    if ("open" === this.io._readyState)
      this.onopen();
    return this;
  }
  /**
   * Alias for {@link connect()}.
   */
  open() {
    return this.connect();
  }
  /**
   * Sends a `message` event.
   *
   * This method mimics the WebSocket.send() method.
   *
   * @see https://developer.mozilla.org/en-US/docs/Web/API/WebSocket/send
   *
   * @example
   * socket.send("hello");
   *
   * // this is equivalent to
   * socket.emit("message", "hello");
   *
   * @return self
   */
  send(...args) {
    args.unshift("message");
    this.emit.apply(this, args);
    return this;
  }
  /**
   * Override `emit`.
   * If the event is in `events`, it's emitted normally.
   *
   * @example
   * socket.emit("hello", "world");
   *
   * // all serializable datastructures are supported (no need to call JSON.stringify)
   * socket.emit("hello", 1, "2", { 3: ["4"], 5: Uint8Array.from([6]) });
   *
   * // with an acknowledgement from the server
   * socket.emit("hello", "world", (val) => {
   *   // ...
   * });
   *
   * @return self
   */
  emit(ev, ...args) {
    var _a, _b, _c;
    if (RESERVED_EVENTS.hasOwnProperty(ev)) {
      throw new Error('"' + ev.toString() + '" is a reserved event name');
    }
    args.unshift(ev);
    if (this._opts.retries && !this.flags.fromQueue && !this.flags.volatile) {
      this._addToQueue(args);
      return this;
    }
    const packet = {
      type: PacketType.EVENT,
      data: args
    };
    packet.options = {};
    packet.options.compress = this.flags.compress !== false;
    if ("function" === typeof args[args.length - 1]) {
      const id = this.ids++;
      const ack = args.pop();
      this._registerAckCallback(id, ack);
      packet.id = id;
    }
    const isTransportWritable = (_b = (_a = this.io.engine) === null || _a === void 0 ? void 0 : _a.transport) === null || _b === void 0 ? void 0 : _b.writable;
    const isConnected = this.connected && !((_c = this.io.engine) === null || _c === void 0 ? void 0 : _c._hasPingExpired());
    const discardPacket = this.flags.volatile && !isTransportWritable;
    if (discardPacket)
      ;
    else if (isConnected) {
      this.notifyOutgoingListeners(packet);
      this.packet(packet);
    } else {
      this.sendBuffer.push(packet);
    }
    this.flags = {};
    return this;
  }
  /**
   * @private
   */
  _registerAckCallback(id, ack) {
    var _a;
    const timeout = (_a = this.flags.timeout) !== null && _a !== void 0 ? _a : this._opts.ackTimeout;
    if (timeout === void 0) {
      this.acks[id] = ack;
      return;
    }
    const timer = this.io.setTimeoutFn(() => {
      delete this.acks[id];
      for (let i = 0; i < this.sendBuffer.length; i++) {
        if (this.sendBuffer[i].id === id) {
          this.sendBuffer.splice(i, 1);
        }
      }
      ack.call(this, new Error("operation has timed out"));
    }, timeout);
    const fn = (...args) => {
      this.io.clearTimeoutFn(timer);
      ack.apply(this, args);
    };
    fn.withError = true;
    this.acks[id] = fn;
  }
  /**
   * Emits an event and waits for an acknowledgement
   *
   * @example
   * // without timeout
   * const response = await socket.emitWithAck("hello", "world");
   *
   * // with a specific timeout
   * try {
   *   const response = await socket.timeout(1000).emitWithAck("hello", "world");
   * } catch (err) {
   *   // the server did not acknowledge the event in the given delay
   * }
   *
   * @return a Promise that will be fulfilled when the server acknowledges the event
   */
  emitWithAck(ev, ...args) {
    return new Promise((resolve, reject) => {
      const fn = (arg1, arg2) => {
        return arg1 ? reject(arg1) : resolve(arg2);
      };
      fn.withError = true;
      args.push(fn);
      this.emit(ev, ...args);
    });
  }
  /**
   * Add the packet to the queue.
   * @param args
   * @private
   */
  _addToQueue(args) {
    let ack;
    if (typeof args[args.length - 1] === "function") {
      ack = args.pop();
    }
    const packet = {
      id: this._queueSeq++,
      tryCount: 0,
      pending: false,
      args,
      flags: Object.assign({ fromQueue: true }, this.flags)
    };
    args.push((err, ...responseArgs) => {
      if (packet !== this._queue[0]) {
        return;
      }
      const hasError = err !== null;
      if (hasError) {
        if (packet.tryCount > this._opts.retries) {
          this._queue.shift();
          if (ack) {
            ack(err);
          }
        }
      } else {
        this._queue.shift();
        if (ack) {
          ack(null, ...responseArgs);
        }
      }
      packet.pending = false;
      return this._drainQueue();
    });
    this._queue.push(packet);
    this._drainQueue();
  }
  /**
   * Send the first packet of the queue, and wait for an acknowledgement from the server.
   * @param force - whether to resend a packet that has not been acknowledged yet
   *
   * @private
   */
  _drainQueue(force = false) {
    if (!this.connected || this._queue.length === 0) {
      return;
    }
    const packet = this._queue[0];
    if (packet.pending && !force) {
      return;
    }
    packet.pending = true;
    packet.tryCount++;
    this.flags = packet.flags;
    this.emit.apply(this, packet.args);
  }
  /**
   * Sends a packet.
   *
   * @param packet
   * @private
   */
  packet(packet) {
    packet.nsp = this.nsp;
    this.io._packet(packet);
  }
  /**
   * Called upon engine `open`.
   *
   * @private
   */
  onopen() {
    if (typeof this.auth == "function") {
      this.auth((data) => {
        this._sendConnectPacket(data);
      });
    } else {
      this._sendConnectPacket(this.auth);
    }
  }
  /**
   * Sends a CONNECT packet to initiate the Socket.IO session.
   *
   * @param data
   * @private
   */
  _sendConnectPacket(data) {
    this.packet({
      type: PacketType.CONNECT,
      data: this._pid ? Object.assign({ pid: this._pid, offset: this._lastOffset }, data) : data
    });
  }
  /**
   * Called upon engine or manager `error`.
   *
   * @param err
   * @private
   */
  onerror(err) {
    if (!this.connected) {
      this.emitReserved("connect_error", err);
    }
  }
  /**
   * Called upon engine `close`.
   *
   * @param reason
   * @param description
   * @private
   */
  onclose(reason, description) {
    this.connected = false;
    delete this.id;
    this.emitReserved("disconnect", reason, description);
    this._clearAcks();
  }
  /**
   * Clears the acknowledgement handlers upon disconnection, since the client will never receive an acknowledgement from
   * the server.
   *
   * @private
   */
  _clearAcks() {
    Object.keys(this.acks).forEach((id) => {
      const isBuffered = this.sendBuffer.some((packet) => String(packet.id) === id);
      if (!isBuffered) {
        const ack = this.acks[id];
        delete this.acks[id];
        if (ack.withError) {
          ack.call(this, new Error("socket has been disconnected"));
        }
      }
    });
  }
  /**
   * Called with socket packet.
   *
   * @param packet
   * @private
   */
  onpacket(packet) {
    const sameNamespace = packet.nsp === this.nsp;
    if (!sameNamespace)
      return;
    switch (packet.type) {
      case PacketType.CONNECT:
        if (packet.data && packet.data.sid) {
          this.onconnect(packet.data.sid, packet.data.pid);
        } else {
          this.emitReserved("connect_error", new Error("It seems you are trying to reach a Socket.IO server in v2.x with a v3.x client, but they are not compatible (more information here: https://socket.io/docs/v3/migrating-from-2-x-to-3-0/)"));
        }
        break;
      case PacketType.EVENT:
      case PacketType.BINARY_EVENT:
        this.onevent(packet);
        break;
      case PacketType.ACK:
      case PacketType.BINARY_ACK:
        this.onack(packet);
        break;
      case PacketType.DISCONNECT:
        this.ondisconnect();
        break;
      case PacketType.CONNECT_ERROR:
        this.destroy();
        const err = new Error(packet.data.message);
        err.data = packet.data.data;
        this.emitReserved("connect_error", err);
        break;
    }
  }
  /**
   * Called upon a server event.
   *
   * @param packet
   * @private
   */
  onevent(packet) {
    const args = packet.data || [];
    if (null != packet.id) {
      args.push(this.ack(packet.id));
    }
    if (this.connected) {
      this.emitEvent(args);
    } else {
      this.receiveBuffer.push(Object.freeze(args));
    }
  }
  emitEvent(args) {
    if (this._anyListeners && this._anyListeners.length) {
      const listeners = this._anyListeners.slice();
      for (const listener of listeners) {
        listener.apply(this, args);
      }
    }
    super.emit.apply(this, args);
    if (this._pid && args.length && typeof args[args.length - 1] === "string") {
      this._lastOffset = args[args.length - 1];
    }
  }
  /**
   * Produces an ack callback to emit with an event.
   *
   * @private
   */
  ack(id) {
    const self2 = this;
    let sent = false;
    return function(...args) {
      if (sent)
        return;
      sent = true;
      self2.packet({
        type: PacketType.ACK,
        id,
        data: args
      });
    };
  }
  /**
   * Called upon a server acknowledgement.
   *
   * @param packet
   * @private
   */
  onack(packet) {
    const ack = this.acks[packet.id];
    if (typeof ack !== "function") {
      return;
    }
    delete this.acks[packet.id];
    if (ack.withError) {
      packet.data.unshift(null);
    }
    ack.apply(this, packet.data);
  }
  /**
   * Called upon server connect.
   *
   * @private
   */
  onconnect(id, pid) {
    this.id = id;
    this.recovered = pid && this._pid === pid;
    this._pid = pid;
    this.connected = true;
    this.emitBuffered();
    this.emitReserved("connect");
    this._drainQueue(true);
  }
  /**
   * Emit buffered events (received and emitted).
   *
   * @private
   */
  emitBuffered() {
    this.receiveBuffer.forEach((args) => this.emitEvent(args));
    this.receiveBuffer = [];
    this.sendBuffer.forEach((packet) => {
      this.notifyOutgoingListeners(packet);
      this.packet(packet);
    });
    this.sendBuffer = [];
  }
  /**
   * Called upon server disconnect.
   *
   * @private
   */
  ondisconnect() {
    this.destroy();
    this.onclose("io server disconnect");
  }
  /**
   * Called upon forced client/server side disconnections,
   * this method ensures the manager stops tracking us and
   * that reconnections don't get triggered for this.
   *
   * @private
   */
  destroy() {
    if (this.subs) {
      this.subs.forEach((subDestroy) => subDestroy());
      this.subs = void 0;
    }
    this.io["_destroy"](this);
  }
  /**
   * Disconnects the socket manually. In that case, the socket will not try to reconnect.
   *
   * If this is the last active Socket instance of the {@link Manager}, the low-level connection will be closed.
   *
   * @example
   * const socket = io();
   *
   * socket.on("disconnect", (reason) => {
   *   // console.log(reason); prints "io client disconnect"
   * });
   *
   * socket.disconnect();
   *
   * @return self
   */
  disconnect() {
    if (this.connected) {
      this.packet({ type: PacketType.DISCONNECT });
    }
    this.destroy();
    if (this.connected) {
      this.onclose("io client disconnect");
    }
    return this;
  }
  /**
   * Alias for {@link disconnect()}.
   *
   * @return self
   */
  close() {
    return this.disconnect();
  }
  /**
   * Sets the compress flag.
   *
   * @example
   * socket.compress(false).emit("hello");
   *
   * @param compress - if `true`, compresses the sending data
   * @return self
   */
  compress(compress) {
    this.flags.compress = compress;
    return this;
  }
  /**
   * Sets a modifier for a subsequent event emission that the event message will be dropped when this socket is not
   * ready to send messages.
   *
   * @example
   * socket.volatile.emit("hello"); // the server may or may not receive it
   *
   * @returns self
   */
  get volatile() {
    this.flags.volatile = true;
    return this;
  }
  /**
   * Sets a modifier for a subsequent event emission that the callback will be called with an error when the
   * given number of milliseconds have elapsed without an acknowledgement from the server:
   *
   * @example
   * socket.timeout(5000).emit("my-event", (err) => {
   *   if (err) {
   *     // the server did not acknowledge the event in the given delay
   *   }
   * });
   *
   * @returns self
   */
  timeout(timeout) {
    this.flags.timeout = timeout;
    return this;
  }
  /**
   * Adds a listener that will be fired when any event is emitted. The event name is passed as the first argument to the
   * callback.
   *
   * @example
   * socket.onAny((event, ...args) => {
   *   console.log(`got ${event}`);
   * });
   *
   * @param listener
   */
  onAny(listener) {
    this._anyListeners = this._anyListeners || [];
    this._anyListeners.push(listener);
    return this;
  }
  /**
   * Adds a listener that will be fired when any event is emitted. The event name is passed as the first argument to the
   * callback. The listener is added to the beginning of the listeners array.
   *
   * @example
   * socket.prependAny((event, ...args) => {
   *   console.log(`got event ${event}`);
   * });
   *
   * @param listener
   */
  prependAny(listener) {
    this._anyListeners = this._anyListeners || [];
    this._anyListeners.unshift(listener);
    return this;
  }
  /**
   * Removes the listener that will be fired when any event is emitted.
   *
   * @example
   * const catchAllListener = (event, ...args) => {
   *   console.log(`got event ${event}`);
   * }
   *
   * socket.onAny(catchAllListener);
   *
   * // remove a specific listener
   * socket.offAny(catchAllListener);
   *
   * // or remove all listeners
   * socket.offAny();
   *
   * @param listener
   */
  offAny(listener) {
    if (!this._anyListeners) {
      return this;
    }
    if (listener) {
      const listeners = this._anyListeners;
      for (let i = 0; i < listeners.length; i++) {
        if (listener === listeners[i]) {
          listeners.splice(i, 1);
          return this;
        }
      }
    } else {
      this._anyListeners = [];
    }
    return this;
  }
  /**
   * Returns an array of listeners that are listening for any event that is specified. This array can be manipulated,
   * e.g. to remove listeners.
   */
  listenersAny() {
    return this._anyListeners || [];
  }
  /**
   * Adds a listener that will be fired when any event is emitted. The event name is passed as the first argument to the
   * callback.
   *
   * Note: acknowledgements sent to the server are not included.
   *
   * @example
   * socket.onAnyOutgoing((event, ...args) => {
   *   console.log(`sent event ${event}`);
   * });
   *
   * @param listener
   */
  onAnyOutgoing(listener) {
    this._anyOutgoingListeners = this._anyOutgoingListeners || [];
    this._anyOutgoingListeners.push(listener);
    return this;
  }
  /**
   * Adds a listener that will be fired when any event is emitted. The event name is passed as the first argument to the
   * callback. The listener is added to the beginning of the listeners array.
   *
   * Note: acknowledgements sent to the server are not included.
   *
   * @example
   * socket.prependAnyOutgoing((event, ...args) => {
   *   console.log(`sent event ${event}`);
   * });
   *
   * @param listener
   */
  prependAnyOutgoing(listener) {
    this._anyOutgoingListeners = this._anyOutgoingListeners || [];
    this._anyOutgoingListeners.unshift(listener);
    return this;
  }
  /**
   * Removes the listener that will be fired when any event is emitted.
   *
   * @example
   * const catchAllListener = (event, ...args) => {
   *   console.log(`sent event ${event}`);
   * }
   *
   * socket.onAnyOutgoing(catchAllListener);
   *
   * // remove a specific listener
   * socket.offAnyOutgoing(catchAllListener);
   *
   * // or remove all listeners
   * socket.offAnyOutgoing();
   *
   * @param [listener] - the catch-all listener (optional)
   */
  offAnyOutgoing(listener) {
    if (!this._anyOutgoingListeners) {
      return this;
    }
    if (listener) {
      const listeners = this._anyOutgoingListeners;
      for (let i = 0; i < listeners.length; i++) {
        if (listener === listeners[i]) {
          listeners.splice(i, 1);
          return this;
        }
      }
    } else {
      this._anyOutgoingListeners = [];
    }
    return this;
  }
  /**
   * Returns an array of listeners that are listening for any event that is specified. This array can be manipulated,
   * e.g. to remove listeners.
   */
  listenersAnyOutgoing() {
    return this._anyOutgoingListeners || [];
  }
  /**
   * Notify the listeners for each packet sent
   *
   * @param packet
   *
   * @private
   */
  notifyOutgoingListeners(packet) {
    if (this._anyOutgoingListeners && this._anyOutgoingListeners.length) {
      const listeners = this._anyOutgoingListeners.slice();
      for (const listener of listeners) {
        listener.apply(this, packet.data);
      }
    }
  }
}
function Backoff(opts) {
  opts = opts || {};
  this.ms = opts.min || 100;
  this.max = opts.max || 1e4;
  this.factor = opts.factor || 2;
  this.jitter = opts.jitter > 0 && opts.jitter <= 1 ? opts.jitter : 0;
  this.attempts = 0;
}
Backoff.prototype.duration = function() {
  var ms = this.ms * Math.pow(this.factor, this.attempts++);
  if (this.jitter) {
    var rand = Math.random();
    var deviation = Math.floor(rand * this.jitter * ms);
    ms = (Math.floor(rand * 10) & 1) == 0 ? ms - deviation : ms + deviation;
  }
  return Math.min(ms, this.max) | 0;
};
Backoff.prototype.reset = function() {
  this.attempts = 0;
};
Backoff.prototype.setMin = function(min) {
  this.ms = min;
};
Backoff.prototype.setMax = function(max) {
  this.max = max;
};
Backoff.prototype.setJitter = function(jitter) {
  this.jitter = jitter;
};
class Manager extends Emitter {
  constructor(uri, opts) {
    var _a;
    super();
    this.nsps = {};
    this.subs = [];
    if (uri && "object" === typeof uri) {
      opts = uri;
      uri = void 0;
    }
    opts = opts || {};
    opts.path = opts.path || "/socket.io";
    this.opts = opts;
    installTimerFunctions(this, opts);
    this.reconnection(opts.reconnection !== false);
    this.reconnectionAttempts(opts.reconnectionAttempts || Infinity);
    this.reconnectionDelay(opts.reconnectionDelay || 1e3);
    this.reconnectionDelayMax(opts.reconnectionDelayMax || 5e3);
    this.randomizationFactor((_a = opts.randomizationFactor) !== null && _a !== void 0 ? _a : 0.5);
    this.backoff = new Backoff({
      min: this.reconnectionDelay(),
      max: this.reconnectionDelayMax(),
      jitter: this.randomizationFactor()
    });
    this.timeout(null == opts.timeout ? 2e4 : opts.timeout);
    this._readyState = "closed";
    this.uri = uri;
    const _parser = opts.parser || parser;
    this.encoder = new _parser.Encoder();
    this.decoder = new _parser.Decoder();
    this._autoConnect = opts.autoConnect !== false;
    if (this._autoConnect)
      this.open();
  }
  reconnection(v) {
    if (!arguments.length)
      return this._reconnection;
    this._reconnection = !!v;
    if (!v) {
      this.skipReconnect = true;
    }
    return this;
  }
  reconnectionAttempts(v) {
    if (v === void 0)
      return this._reconnectionAttempts;
    this._reconnectionAttempts = v;
    return this;
  }
  reconnectionDelay(v) {
    var _a;
    if (v === void 0)
      return this._reconnectionDelay;
    this._reconnectionDelay = v;
    (_a = this.backoff) === null || _a === void 0 ? void 0 : _a.setMin(v);
    return this;
  }
  randomizationFactor(v) {
    var _a;
    if (v === void 0)
      return this._randomizationFactor;
    this._randomizationFactor = v;
    (_a = this.backoff) === null || _a === void 0 ? void 0 : _a.setJitter(v);
    return this;
  }
  reconnectionDelayMax(v) {
    var _a;
    if (v === void 0)
      return this._reconnectionDelayMax;
    this._reconnectionDelayMax = v;
    (_a = this.backoff) === null || _a === void 0 ? void 0 : _a.setMax(v);
    return this;
  }
  timeout(v) {
    if (!arguments.length)
      return this._timeout;
    this._timeout = v;
    return this;
  }
  /**
   * Starts trying to reconnect if reconnection is enabled and we have not
   * started reconnecting yet
   *
   * @private
   */
  maybeReconnectOnOpen() {
    if (!this._reconnecting && this._reconnection && this.backoff.attempts === 0) {
      this.reconnect();
    }
  }
  /**
   * Sets the current transport `socket`.
   *
   * @param {Function} fn - optional, callback
   * @return self
   * @public
   */
  open(fn) {
    if (~this._readyState.indexOf("open"))
      return this;
    this.engine = new Socket$1(this.uri, this.opts);
    const socket = this.engine;
    const self2 = this;
    this._readyState = "opening";
    this.skipReconnect = false;
    const openSubDestroy = on(socket, "open", function() {
      self2.onopen();
      fn && fn();
    });
    const onError = (err) => {
      this.cleanup();
      this._readyState = "closed";
      this.emitReserved("error", err);
      if (fn) {
        fn(err);
      } else {
        this.maybeReconnectOnOpen();
      }
    };
    const errorSub = on(socket, "error", onError);
    if (false !== this._timeout) {
      const timeout = this._timeout;
      const timer = this.setTimeoutFn(() => {
        openSubDestroy();
        onError(new Error("timeout"));
        socket.close();
      }, timeout);
      if (this.opts.autoUnref) {
        timer.unref();
      }
      this.subs.push(() => {
        this.clearTimeoutFn(timer);
      });
    }
    this.subs.push(openSubDestroy);
    this.subs.push(errorSub);
    return this;
  }
  /**
   * Alias for open()
   *
   * @return self
   * @public
   */
  connect(fn) {
    return this.open(fn);
  }
  /**
   * Called upon transport open.
   *
   * @private
   */
  onopen() {
    this.cleanup();
    this._readyState = "open";
    this.emitReserved("open");
    const socket = this.engine;
    this.subs.push(
      on(socket, "ping", this.onping.bind(this)),
      on(socket, "data", this.ondata.bind(this)),
      on(socket, "error", this.onerror.bind(this)),
      on(socket, "close", this.onclose.bind(this)),
      // @ts-ignore
      on(this.decoder, "decoded", this.ondecoded.bind(this))
    );
  }
  /**
   * Called upon a ping.
   *
   * @private
   */
  onping() {
    this.emitReserved("ping");
  }
  /**
   * Called with data.
   *
   * @private
   */
  ondata(data) {
    try {
      this.decoder.add(data);
    } catch (e) {
      this.onclose("parse error", e);
    }
  }
  /**
   * Called when parser fully decodes a packet.
   *
   * @private
   */
  ondecoded(packet) {
    nextTick(() => {
      this.emitReserved("packet", packet);
    }, this.setTimeoutFn);
  }
  /**
   * Called upon socket error.
   *
   * @private
   */
  onerror(err) {
    this.emitReserved("error", err);
  }
  /**
   * Creates a new socket for the given `nsp`.
   *
   * @return {Socket}
   * @public
   */
  socket(nsp, opts) {
    let socket = this.nsps[nsp];
    if (!socket) {
      socket = new Socket2(this, nsp, opts);
      this.nsps[nsp] = socket;
    } else if (this._autoConnect && !socket.active) {
      socket.connect();
    }
    return socket;
  }
  /**
   * Called upon a socket close.
   *
   * @param socket
   * @private
   */
  _destroy(socket) {
    const nsps = Object.keys(this.nsps);
    for (const nsp of nsps) {
      const socket2 = this.nsps[nsp];
      if (socket2.active) {
        return;
      }
    }
    this._close();
  }
  /**
   * Writes a packet.
   *
   * @param packet
   * @private
   */
  _packet(packet) {
    const encodedPackets = this.encoder.encode(packet);
    for (let i = 0; i < encodedPackets.length; i++) {
      this.engine.write(encodedPackets[i], packet.options);
    }
  }
  /**
   * Clean up transport subscriptions and packet buffer.
   *
   * @private
   */
  cleanup() {
    this.subs.forEach((subDestroy) => subDestroy());
    this.subs.length = 0;
    this.decoder.destroy();
  }
  /**
   * Close the current socket.
   *
   * @private
   */
  _close() {
    this.skipReconnect = true;
    this._reconnecting = false;
    this.onclose("forced close");
  }
  /**
   * Alias for close()
   *
   * @private
   */
  disconnect() {
    return this._close();
  }
  /**
   * Called when:
   *
   * - the low-level engine is closed
   * - the parser encountered a badly formatted packet
   * - all sockets are disconnected
   *
   * @private
   */
  onclose(reason, description) {
    var _a;
    this.cleanup();
    (_a = this.engine) === null || _a === void 0 ? void 0 : _a.close();
    this.backoff.reset();
    this._readyState = "closed";
    this.emitReserved("close", reason, description);
    if (this._reconnection && !this.skipReconnect) {
      this.reconnect();
    }
  }
  /**
   * Attempt a reconnection.
   *
   * @private
   */
  reconnect() {
    if (this._reconnecting || this.skipReconnect)
      return this;
    const self2 = this;
    if (this.backoff.attempts >= this._reconnectionAttempts) {
      this.backoff.reset();
      this.emitReserved("reconnect_failed");
      this._reconnecting = false;
    } else {
      const delay = this.backoff.duration();
      this._reconnecting = true;
      const timer = this.setTimeoutFn(() => {
        if (self2.skipReconnect)
          return;
        this.emitReserved("reconnect_attempt", self2.backoff.attempts);
        if (self2.skipReconnect)
          return;
        self2.open((err) => {
          if (err) {
            self2._reconnecting = false;
            self2.reconnect();
            this.emitReserved("reconnect_error", err);
          } else {
            self2.onreconnect();
          }
        });
      }, delay);
      if (this.opts.autoUnref) {
        timer.unref();
      }
      this.subs.push(() => {
        this.clearTimeoutFn(timer);
      });
    }
  }
  /**
   * Called upon successful reconnect.
   *
   * @private
   */
  onreconnect() {
    const attempt = this.backoff.attempts;
    this._reconnecting = false;
    this.backoff.reset();
    this.emitReserved("reconnect", attempt);
  }
}
const cache = {};
function lookup(uri, opts) {
  if (typeof uri === "object") {
    opts = uri;
    uri = void 0;
  }
  opts = opts || {};
  const parsed = url$1(uri, opts.path || "/socket.io");
  const source = parsed.source;
  const id = parsed.id;
  const path = parsed.path;
  const sameNamespace = cache[id] && path in cache[id]["nsps"];
  const newConnection = opts.forceNew || opts["force new connection"] || false === opts.multiplex || sameNamespace;
  let io;
  if (newConnection) {
    io = new Manager(source, opts);
  } else {
    if (!cache[id]) {
      cache[id] = new Manager(source, opts);
    }
    io = cache[id];
  }
  if (parsed.query && !opts.query) {
    opts.query = parsed.queryKey;
  }
  return io.socket(parsed.path, opts);
}
Object.assign(lookup, {
  Manager,
  Socket: Socket2,
  io: lookup,
  connect: lookup
});
const _sfc_main$3 = {
  mixins: [deletable],
  components: {},
  props: ["typeUser"],
  data() {
    return {
      loading: false,
      resource: "restaurant/notes",
      recordId: null,
      records: [],
      form: {}
    };
  },
  async created() {
    this.getRecords();
    this.initForm();
  },
  methods: {
    initForm() {
      this.form = {
        description: null
      };
    },
    save() {
      this.loading = true;
      this.$http.post(`/${this.resource}`, this.form).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.initForm();
          this.getRecords();
        } else {
          this.$message.error("Error al guardar");
        }
      }).catch((error) => {
        this.$message.error("Error al guardar");
      }).then(() => {
        this.loading = false;
      });
    },
    getRecords() {
      return this.$http.get(`/${this.resource}/records`).then((response) => {
        this.records = response.data.records;
      });
    },
    clickDelete(id) {
      this.destroy(`/${this.resource}/${id}`).then(
        () => this.getRecords()
      );
    }
  }
};
var _sfc_render$3 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "card mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("el-input", { attrs: { "placeholder": "Ingresa la descripción" }, model: { value: _vm.form.description, callback: function($$v) {
    _vm.$set(_vm.form, "description", $$v);
  }, expression: "form.description" } })], 1), _c("div", { staticClass: "col-md-3" }, [_c("el-button", { attrs: { "type": "primary", "loading": _vm.loading }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.save();
  } } }, [_vm._v("Guardar")])], 1)]), _c("div", { staticClass: "col-md-6 mt-2" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_vm._m(0), _c("tbody", _vm._l(_vm.records, function(row, index2) {
    return _c("tr", { key: index2 + "IN" }, [_c("td", [_vm._v(_vm._s(index2 + 1))]), _c("td", [_vm._v(_vm._s(row.description))]), _c("td", [_c("button", { staticClass: "btn btn-xs btn-danger btn-shad", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickDelete(row.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])])])])]);
};
var _sfc_staticRenderFns$3 = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("#")]), _c("th", [_vm._v("Descripción")]), _c("th")])]);
}];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  null,
  null,
  null
);
const Notas = __component__$3.exports;
const _sfc_main$2 = {
  props: ["showDialog", "recordId"],
  data() {
    return {
      headers: headers_token,
      defaultProps: {
        children: "childrens",
        label: "description"
      },
      form_zone: { add: false, name: null, id: null },
      loading_submit: false,
      titleDialog: null,
      resource: "restaurant",
      errors: {},
      zones: [],
      form: {
        id: null,
        name: null,
        email: null,
        api_token: null,
        establishment_id: null,
        password: null,
        password_confirmation: null,
        locked: false,
        type: null,
        series_id: null,
        document_id: null,
        modules: [],
        levels: [],
        permission_edit_cpe: false,
        recreate_documents: false,
        permission_force_send_by_summary: false,
        permission_edit_item_prices: true,
        restaurant_pin: "",
        restaurant_role_id: null
      },
      modules: [],
      datai: [],
      establishments: [],
      documents: [],
      series: [],
      types: [],
      // define the default value
      value: null,
      // define options
      alwaysOpen: true,
      options: [],
      activeName: "first",
      config_permission_to_edit_cpe: false,
      config_regex_password_user: false,
      identity_document_types: [],
      document_types: [],
      loading: false,
      roles: {}
    };
  },
  updated() {
    if (this.modules !== void 0 && this.$refs.tree !== void 0)
      ;
  },
  async created() {
    await this.$http.get(`/${this.resource}/get-roles`).then((response) => {
      if (response.data !== "") {
        this.roles = response.data.data;
      }
    });
    await this.initForm();
  },
  methods: {
    async getSeries() {
      this.series = [];
      if (this.form.establishment_id !== null) {
        let url2 = `/series/records/${this.form.establishment_id}`;
        if (this.form.document_id !== null) {
          url2 = url2 + `/${this.form.document_id}`;
        }
        await this.$http.get(url2).then((response) => {
          this.series = response.data.data;
        });
      }
    },
    FixChildren(currentObj, treeStatus) {
      if (currentObj !== void 0) {
        let selected = treeStatus.checkedKeys.indexOf(currentObj.id);
        if (selected !== -1) {
          this.SelectParent(currentObj);
          this.FixSameValueToChild(currentObj, true);
        } else {
          if (currentObj.childrens !== void 0 && currentObj.childrens.length !== 0) {
            this.FixSameValueToChild(currentObj, false);
          }
        }
      }
    },
    FixSameValueToChild(treeList, isSelected) {
      if (treeList !== void 0) {
        this.$refs.tree.setChecked(treeList.id, isSelected);
        if (treeList.childrens !== void 0) {
          for (let i = 0; i < treeList.childrens.length; i++) {
            this.FixSameValueToChild(treeList.childrens[i], isSelected);
          }
        }
      }
    },
    SelectParent(currentObj) {
      if (currentObj !== void 0) {
        let currentNode = this.$refs.tree.getNode(currentObj);
        if (currentNode.parent.key !== void 0) {
          this.$refs.tree.setChecked(currentNode.parent, true);
          this.SelectParent(currentNode.parent);
        }
      }
    },
    initForm() {
      this.errors = {};
      this.form = {
        id: null,
        name: null,
        email: null,
        api_token: null,
        establishment_id: null,
        password: null,
        password_confirmation: null,
        locked: false,
        type: null,
        series_id: null,
        document_id: null,
        modules: [],
        levels: [],
        permission_edit_cpe: false,
        recreate_documents: false,
        create_payment: true,
        delete_payment: true,
        edit_purchase: true,
        annular_purchase: true,
        delete_purchase: true,
        identity_document_type_id: null,
        number: null,
        address: null,
        names: null,
        last_names: null,
        personal_email: null,
        corporate_email: null,
        personal_cell_phone: null,
        corporate_cell_phone: null,
        date_of_birth: null,
        contract_date: null,
        position: null,
        photo_filename: null,
        photo_temp_image: null,
        photo_temp_path: null,
        multiple_default_document_types: false,
        default_document_types: [],
        permission_force_send_by_summary: false,
        permission_edit_item_prices: true,
        restaurant_pin: "",
        restaurant_role_id: 1
      };
    },
    async changeEstablishment() {
      await this.getSeries();
      await this.initDataDefaultDocumentTypes();
    },
    initDataDefaultDocumentTypes(init_series_id = true) {
      this.form.default_document_types.forEach((row) => {
        if (init_series_id)
          row.series_id = null;
        row.default_series = this.getDefaultDocumentTypeSeries(row.document_type_id);
      });
    },
    clickAddDefaultDocumentType() {
      if (!this.form.establishment_id)
        return this.$message.warning("Seleccione un sucursal para buscar las series disponibles.");
      this.form.default_document_types.push({
        document_type_id: null,
        series_id: null,
        default_series: []
      });
    },
    changeMultipleDefaultDocumentType() {
      if (this.form.multiple_default_document_types) {
        this.form.document_id = null;
        this.getSeries();
      } else {
        this.form.default_document_types = [];
      }
    },
    clickDeleteDefaultDocumentType(index2) {
      this.form.default_document_types.splice(index2, 1);
    },
    changeDefaultDocumentType(index2) {
      this.form.default_document_types[index2].series_id = null;
      const current_document_type_id = this.form.default_document_types[index2].document_type_id;
      const exist_document_type = this.getExistDocumentType(current_document_type_id, index2);
      if (exist_document_type) {
        this.form.default_document_types[index2].document_type_id = null;
        return this.$message.warning("Ya agregó ese tipo de documento");
      }
      this.form.default_document_types[index2].default_series = this.getDefaultDocumentTypeSeries(current_document_type_id);
    },
    getExistDocumentType(current_document_type_id, index2) {
      return this.form.default_document_types.find((row, row_index) => {
        return row.document_type_id === current_document_type_id && index2 !== row_index;
      });
    },
    getDefaultDocumentTypeSeries(document_type_id) {
      return _.filter(this.series, { document_type_id });
    },
    async create() {
      this.titleDialog = this.recordId ? "Editar Usuario" : "Nuevo Usuario";
      this.loading = true;
      if (this.recordId) {
        await this.$http.get(`/${this.resource}/users/record/${this.recordId}`).then((response) => {
          this.form = response.data.data;
        });
      }
      this.loading = false;
    },
    submit() {
      const modules = [];
      const levels = [];
      this.form.modules = modules;
      this.form.levels = levels;
      if (this.form.restaurant_role_id == 1) {
        this.form.modules = [7, 1, 18, 23];
        this.form.levels = ["1", "2", "5", "8", "9", "15", "84", "29", "30"];
      }
      if (this.form.restaurant_pin) {
        if (this.form.restaurant_pin.length != 4) {
          return this.$message.error("Debe ingresar pin de 4 dígitos");
        }
      }
      this.loading_submit = true;
      this.$http.post(`/${this.resource}/users`, this.form).then((response) => {
        if (response.data.success) {
          this.form.password = null;
          this.form.password_confirmation = null;
          this.$message.success(response.data.message);
          this.$eventHub.$emit("reloadData");
          this.close();
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message);
        }
      }).then(() => {
        this.loading_submit = false;
      });
    },
    close() {
      this.$emit("update:showDialog", false);
      this.initForm();
    },
    clickUser() {
      window.location.href = "/users";
    }
  }
};
var _sfc_render$2 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "visible": _vm.showDialog }, on: { "close": _vm.close, "open": _vm.create } }, [_c("p", [_vm._v("Cree rápidamente un usuario para su restaurante desde aquí. Si necesita darle más permisos para su sistema de facturación entre al "), _c("span", { staticClass: "btn btn-link p-0", on: { "click": function($event) {
    return _vm.clickUser();
  } } }, [_vm._v("módulo de usuarios")])]), _c("form", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }], attrs: { "id": "dialog-form-" + _vm._uid, "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.submit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_c("el-tabs", { model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Datos de Usuario")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restaurant_role_id } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Rol")]), _c("el-select", { attrs: { "filterable": "", "clearable": "" }, model: { value: _vm.form.restaurant_role_id, callback: function($$v) {
    _vm.$set(_vm.form, "restaurant_role_id", $$v);
  }, expression: "form.restaurant_role_id" } }, _vm._l(_vm.roles, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.name, "value": option.id } });
  }), 1), _vm.errors.restaurant_role_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restaurant_role_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.name } }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Nombre "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Nombre que se muestra en el sistema al haber iniciado sesión", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { model: { value: _vm.form.name, callback: function($$v) {
    _vm.$set(_vm.form, "name", $$v);
  }, expression: "form.name" } }), _vm.errors.name ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.name[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.restaurant_pin } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Pin")]), _c("el-input", { model: { value: _vm.form.restaurant_pin, callback: function($$v) {
    _vm.$set(_vm.form, "restaurant_pin", $$v);
  }, expression: "form.restaurant_pin" } }), _vm.errors.restaurant_pin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.restaurant_pin[0]) } }) : _vm._e()], 1)]), _vm.form.restaurant_role_id == 3 || _vm.form.restaurant_role_id == 2 ? _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.email } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Correo electrónico "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Correo de acceso/login", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1), _c("el-input", { attrs: { "disabled": _vm.form.id != null }, model: { value: _vm.form.email, callback: function($$v) {
    _vm.$set(_vm.form, "email", $$v);
  }, expression: "form.email" } }), _vm.errors.email ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.email[0]) } }) : _vm._e()], 1)]) : _vm._e(), _vm.form.restaurant_role_id == 3 || _vm.form.restaurant_role_id == 2 ? _c("div", { staticClass: "col-md-5" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.password } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Contraseña "), _vm.config_regex_password_user ? _c("el-tooltip", { staticClass: "item", attrs: { "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" }), _c("div", { attrs: { "slot": "content" }, slot: "content" }, [_c("strong", [_vm._v("FORMATO DE CONTRASEÑA")]), _c("br"), _c("br"), _vm._v(" La contraseña debe contener al menos una letra minúscula."), _c("br"), _vm._v(" La contraseña debe contener al menos una letra mayúscula."), _c("br"), _vm._v(" La contraseña debe contener al menos un dígito."), _c("br"), _vm._v(" La contraseña debe contener al menos un carácter especial [@.$!%*#?&-]."), _c("br")])]) : _vm._e()], 1), _c("el-input", { attrs: { "show-password": "" }, model: { value: _vm.form.password, callback: function($$v) {
    _vm.$set(_vm.form, "password", $$v);
  }, expression: "form.password" } }), _vm.errors.password ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.password[0]) } }) : _vm._e()], 1)]) : _vm._e()])])], 1)], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { staticClass: "second-buton", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.close();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "loading": _vm.loading_submit, "native-type": "submit", "form": "dialog-form-" + _vm._uid, "type": "primary" } }, [_vm._v("Guardar ")])], 1)]);
};
var _sfc_staticRenderFns$2 = [];
var __component__$2 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$2,
  _sfc_render$2,
  _sfc_staticRenderFns$2,
  false,
  null,
  null,
  null,
  null
);
const UsersForm = __component__$2.exports;
const _sfc_main$1 = {
  data() {
    return {
      resource: "restaurant",
      environments: [],
      errors: {},
      newEnvironment: {
        name: "",
        tables_quantity: 10
      }
    };
  },
  mounted() {
    this.getRestaurantEnvironments();
  },
  methods: {
    getRestaurantEnvironments() {
      this.$http.get(`/${this.resource}/configuration/get-envs`).then(({ data }) => {
        this.environments = data.data;
      });
    },
    enableEdit(environment) {
      environment.is_editing = true;
    },
    clickCancelEnvironment(id) {
      let environment = this.environments.find((env) => env.id === id);
      environment.name = environment.original_name;
      environment.is_editing = false;
    },
    changeEnvironment(environment) {
      this.$http.post(`/${this.resource}/configuration/update-envs`, environment).then(({ data }) => {
        this.$message.success(data.message);
        environment = data.data;
      }).catch(({ response }) => {
        this.errors = response.data.errors || {};
      });
    },
    createEnvironment() {
      this.$http.post(`/${this.resource}/configuration/create-envs`, {
        name: this.newEnvironment.name,
        tables_quantity: this.newEnvironment.tables_quantity
      }).then(({ data }) => {
        this.$message.success(data.message);
        this.getRestaurantEnvironments();
        this.newEnvironment = { name: "", tables_quantity: 10 };
      }).catch(({ response }) => {
        this.errors = response.data.errors || {};
      });
    }
  }
};
var _sfc_render$1 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("h3", { staticClass: "mb-3" }, [_vm._v("Entornos de Mesas")]), _c("div", { staticClass: "row" }, [_vm._l(_vm.environments, function(environment, index2) {
    return _c("div", { key: index2, staticClass: "col-md-6 mb-4" }, [_c("div", { staticClass: "card-body bg-light m-0" }, [_c("div", { staticClass: "d-flex justify-content-between mb-2" }, [_c("h4", { staticClass: "text-dark" }, [_vm._v("Ambiente: "), _c("b", { staticClass: "mr-2" }, [_vm._v(_vm._s(environment.original_name))])]), environment.can_edit ? _c("el-tooltip", { directives: [{ name: "show", rawName: "v-show", value: !environment.is_editing, expression: "!environment.is_editing" }], staticClass: "item", attrs: { "content": "Editar Nombre de Ambiente", "effect": "dark", "placement": "top-start" } }, [_c("el-button", { staticClass: "second-buton btn btn-sm", on: { "click": function($event) {
      return _vm.enableEdit(environment);
    } } }, [_c("i", { staticClass: "el-icon-edit" })])], 1) : _vm._e()], 1), _c("div", { directives: [{ name: "show", rawName: "v-show", value: environment.is_editing, expression: "environment.is_editing" }], staticClass: "row" }, [_c("div", { staticClass: "col-8 form-group", class: { "has-danger": _vm.errors.number } }, [_c("el-input", { attrs: { "maxlength": 30 }, model: { value: environment.name, callback: function($$v) {
      _vm.$set(environment, "name", $$v);
    }, expression: "environment.name" } }), _vm.errors.number ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.number[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-4" }, [_c("el-button", { staticClass: "btn btn-md mx-1", attrs: { "type": "primary" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.changeEnvironment(environment);
    } } }, [_c("i", { staticClass: "fa fa-check" })]), _c("el-button", { staticClass: "btn btn-md", attrs: { "type": "danger" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancelEnvironment(environment.id);
    } } }, [_c("i", { staticClass: "el-icon-close" })])], 1)]), _c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar ambiente ")]), _c("div", { staticClass: "form-group tables-restaurant", class: { "has-danger": _vm.errors.active } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No", "disabled": !environment.can_deactivate }, on: { "change": function($event) {
      return _vm.changeEnvironment(environment);
    } }, model: { value: environment.active, callback: function($$v) {
      _vm.$set(environment, "active", $$v);
    }, expression: "environment.active" } }), _vm.errors.active ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.active[0]) } }) : _vm._e(), _c("br"), _c("br"), !environment.is_delivery && !environment.is_takeaway ? [_c("label", { staticClass: "control-label tables-quantity" }, [_vm._v("Cantidad de mesas "), _c("b", [_vm._v(_vm._s(environment.tables_quantity))])]), _c("el-slider", { attrs: { "step": 1, "min": 2, "max": 50, "show-stops": "" }, on: { "change": function($event) {
      return _vm.changeEnvironment(environment);
    } }, model: { value: environment.tables_quantity, callback: function($$v) {
      _vm.$set(environment, "tables_quantity", $$v);
    }, expression: "environment.tables_quantity" } })] : _vm._e()], 2)])]);
  }), _c("div", { staticClass: "col-md-6 mb-4" }, [_c("div", { staticClass: "card-body bg-light m-0" }, [_c("h4", { staticClass: "text-dark" }, [_vm._v("Crear Nuevo Ambiente")]), _c("div", { staticClass: "form-group" }, [_c("label", [_vm._v("Nombre del Ambiente")]), _c("el-input", { attrs: { "maxlength": 30, "placeholder": "Ingrese el nombre" }, model: { value: _vm.newEnvironment.name, callback: function($$v) {
    _vm.$set(_vm.newEnvironment, "name", $$v);
  }, expression: "newEnvironment.name" } })], 1), _c("label", { staticClass: "control-label tables-quantity" }, [_vm._v("Cantidad de mesas "), _c("b", [_vm._v(_vm._s(_vm.newEnvironment.tables_quantity))])]), _c("el-slider", { attrs: { "step": 1, "min": 2, "max": 50, "show-stops": "" }, model: { value: _vm.newEnvironment.tables_quantity, callback: function($$v) {
    _vm.$set(_vm.newEnvironment, "tables_quantity", $$v);
  }, expression: "newEnvironment.tables_quantity" } }), _c("br"), _c("el-button", { staticClass: "btn btn-primary", attrs: { "disabled": !_vm.newEnvironment.name.trim() }, on: { "click": _vm.createEnvironment } }, [_c("i", { staticClass: "fa fa-plus" }), _vm._v(" Crear Ambiente ")])], 1)])], 2)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  null,
  null,
  null
);
const Environments = __component__$1.exports;
const index_vue_vue_type_style_index_0_lang = "";
const url = "https://milanmario.com";
const SOCKET = lookup(url, {
  reconnectionDelayMax: 100,
  transports: ["polling"],
  autoConnect: false
});
const _sfc_main = {
  mixins: [deletable, buhoprinter],
  components: { Notas, UsersForm, Environments },
  data() {
    return {
      resource: "restaurant",
      showDialog: false,
      recordId: null,
      errors: {},
      form: {
        menu_pos: true,
        menu_order: true,
        menu_tables: true,
        menu_bar: true,
        menu_kitchen: true,
        first_menu: "POS",
        tables_quantity: 15
      },
      activeName: "first",
      command_modes: [
        { value: "print", title: "Solo impresora", description: "La comanda se imprime en cocina.", prints: true },
        { value: "send", title: "Solo pantalla en cocina", description: "La comanda se muestra en pantalla, sin imprimir.", prints: false },
        { value: "print_send", title: "Impresora y pantalla", description: "Se imprime y también se muestra en pantalla.", prints: true }
      ],
      menu_list: [
        { id: 1, description: "POS", name: "POS" },
        { id: 2, description: "Mesas", name: "TABLES" },
        { id: 3, description: "Pedidos", name: "ORDER" }
      ],
      users: {},
      roles: {},
      form_role: {
        user_id: "",
        role_id: ""
      },
      form_waiter: {
        name: null,
        last_name: null,
        id: null
      },
      waiters: [],
      info: {
        ruc: null,
        userEmail: null,
        socketServer: null
      },
      socket: null,
      permission_adm: ["Todos los menús"],
      permission_caja: ["POS", "Mesas", "Pedidos"],
      permission_mozo: ["Mesas"],
      permission_kitbar: ["Comandas"],
      form_delete_role: {
        user_id: ""
      },
      environment_1: { name: "Ambiente 1", original_name: "Ambiente 1", enabled_edit: false },
      environment_2: { name: "Ambiente 2", original_name: "Ambiente 2", enabled_edit: false },
      environment_3: { name: "Ambiente 3", original_name: "Ambiente 3", enabled_edit: false },
      environment_4: { name: "Ambiente 4", original_name: "Ambiente 4", enabled_edit: false },
      printers: ["No asignada"],
      registered_printers: [],
      form_assignment: {
        printer_name_comanda: null,
        printer_name_documents: null,
        printer_name_precuenta: null,
        printer_per_area_enabled: false
      },
      preparation_areas: [],
      form_preparation_area: {
        id: null,
        name: "",
        printer: ""
      },
      qzConnected: false
    };
  },
  computed: {
    isFormRole: function() {
      return this.form_role.user_id != "" && this.form_role.role_id != "" ? false : true;
    },
    command_mode: {
      get() {
        const { enabled_print_command, enabled_send_command, enabled_printsend_command } = this.form;
        if (enabled_printsend_command || enabled_print_command && enabled_send_command)
          return "print_send";
        if (enabled_send_command)
          return "send";
        if (enabled_print_command)
          return "print";
        return null;
      },
      set(value2) {
        this.form.enabled_print_command = value2 === "print";
        this.form.enabled_send_command = value2 === "send";
        this.form.enabled_printsend_command = value2 === "print_send";
      }
    },
    commandModePrints() {
      return this.printerEnabled && ["print", "print_send"].includes(this.command_mode);
    },
    printerEnabled() {
      return !!this.form.printer_enabled;
    },
    commandModeError() {
      const key = ["enabled_print_command", "enabled_send_command", "enabled_printsend_command"].find((field) => this.errors[field]);
      return key ? this.errors[key][0] : null;
    },
    canSaveArea() {
      const effectivePrinter = this.form_assignment.printer_per_area_enabled ? this.form_preparation_area.printer : this.form_assignment.printer_name_comanda;
      return this.form_preparation_area.name.trim() !== "" && !!(effectivePrinter || "").trim();
    },
    /**
     * Modelo del select Impresora del form de áreas.
     * Cuando el toggle "Permitir una impresora distinta por área" está OFF,
     * el select se sincroniza con la impresora de Comanda y no es editable.
     * Cuando está ON, el usuario puede escoger una impresora distinta por área.
     */
    areaPrinterModel: {
      get() {
        return this.form_assignment.printer_per_area_enabled ? this.form_preparation_area.printer : this.form_assignment.printer_name_comanda;
      },
      set(value2) {
        if (this.form_assignment.printer_per_area_enabled) {
          this.form_preparation_area.printer = value2;
        }
      }
    }
  },
  created() {
    this.$eventHub.$on("reloadData", () => {
      this.getUsers();
    });
    this.getRecords();
    this.getUsers();
    this.getWaiters();
    this.getEnvs();
    this.getPreparationAreas();
    this.loadPrinterAssignment();
  },
  mounted() {
  },
  methods: {
    isModeLocked(mode) {
      return mode.prints && !this.printerEnabled;
    },
    async getRecords() {
      await this.$http.get(`/${this.resource}/configuration/record`).then((response) => {
        if (response.data !== "") {
          this.form = response.data.data;
          const infoData = response.data.info;
          this.info.ruc = infoData.ruc;
          this.info.userEmail = infoData.userEmail;
          this.info.socketServer = infoData.socketServer;
          this.currentUserType = infoData.userType;
        }
      });
      this.$http.get(`/${this.resource}/get-roles`).then((response) => {
        if (response.data !== "") {
          this.roles = response.data.data;
        }
      });
      this.sendCompany();
    },
    getUsers() {
      this.$http.get(`/${this.resource}/get-users`).then((response) => {
        if (response.data !== "") {
          this.users = response.data.data;
        }
      });
    },
    getWaiters() {
      this.$http.get(`/${this.resource}/waiter`).then((response) => {
        this.waiters = response.data.data;
      });
    },
    getEnvs() {
      this.$http.get(`/${this.resource}/configuration/get-envs`).then((response) => {
        let data = response.data;
        if (data.success) {
          this.environment_1 = data.data.environment_1;
          this.environment_2 = data.data.environment_2;
          this.environment_3 = data.data.environment_3;
          this.environment_4 = data.data.environment_4;
        }
      });
    },
    submit() {
      console.log(this.form);
      this.$http.post(`/${this.resource}/configuration`, this.form).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$message.success(data.message);
          this.resetTablensAndEnvClients();
        } else {
          this.$message.error(data.message);
        }
        if (data !== void 0 && data.configuration !== void 0) {
          this.form = data.configuration;
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      });
    },
    sendFormRole() {
      this.$http.post(`/${this.resource}/user/set-role`, this.form_role).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$message.success(data.message);
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.getUsers();
        const role = this.roles.find((x) => x.id == this.form_role.role_id);
        const user = this.users.find((x) => x.id == this.form_role.user_id);
        this.sendUserUpdate(user.email, role.code);
        this.form_role.user_id = "";
        this.form_role.role_id = "";
      });
    },
    initFormWaiter() {
      this.form_waiter = {
        name: null,
        last_name: null,
        id: null
      };
    },
    sendFormWaiter() {
      this.$http.post(`/${this.resource}/waiter`, this.form_waiter).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$message.success(data.message);
        } else {
          this.$message.error(data.message);
        }
        this.getWaiters();
        this.initFormWaiter();
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
      });
    },
    clickDeleteWaiter(id) {
      this.destroy(`/${this.resource}/waiter/${id}`).then(
        () => this.getWaiters()
      );
    },
    resetTablensAndEnvClients() {
      SOCKET.emit("reset-table-envs");
    },
    sendUserUpdate(userEmail, roleCode) {
      const data = {
        user_email: userEmail,
        role_code: roleCode
      };
      SOCKET.emit("data-user-profile", data);
    },
    sendCompany() {
      const data = {
        ruc: this.info.ruc,
        user: this.info.userEmail
      };
      SOCKET.emit("data-company", data);
    },
    sendDeleteRole(user_id) {
      this.form_delete_role.user_id = user_id;
      this.$http.post(`/${this.resource}/user/delete-role`, this.form_delete_role).then((response) => {
        let data = response.data;
        if (data.success) {
          this.$message.success(data.message);
        } else {
          this.$message.error(data.message);
        }
      }).catch((error) => {
        if (error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.log(error);
        }
      }).then(() => {
        this.getUsers();
        this.form_delete_role.user_id = "";
      });
    },
    clickCreateUser(recordId = null) {
      this.recordId = recordId;
      this.showDialog = true;
    },
    clickEditEnvironment(index2) {
      const environment = this[`environment_${index2}`];
      const form_update = {
        id: index2,
        name: environment.name
      };
      this.$http.post(`/${this.resource}/configuration/update-envs`, form_update).then((response) => {
        const { data } = response;
        if (data.success) {
          environment.original_name = environment.name;
          environment.enabled_edit = false;
          this.$message.success(data.message);
        } else {
          this.handleUpdateError(environment, data.message);
        }
      }).catch((error) => this.handleUpdateCatch(environment, error)).finally(() => {
        environment.enabled_edit = false;
      });
    },
    handleUpdateError(environment, message) {
      this.$message.error(message);
      environment.name = environment.original_name;
    },
    handleUpdateCatch(environment, error) {
      environment.name = environment.original_name;
      environment.enabled_edit = false;
      if (error.response.status === 422) {
        this.errors = error.response.data.errors;
      } else {
        console.error(error);
      }
    },
    clickCancelEnvironment(index2) {
      this[`environment_${index2}`].enabled_edit = false;
      this[`environment_${index2}`].name = this[`environment_${index2}`].original_name;
    },
    onTabClick(tab) {
      if (tab.name === "six" && this.printers.length <= 1) {
        this.loadPrintersFromDB();
      }
    },
    async loadPrintersFromDB() {
      try {
        const { data } = await this.$http.get(`/${this.resource}/printers/`);
        if (data.success) {
          this.registered_printers = data.data;
          this.printers = ["No asignada", ...data.data.map((p) => p.name)];
        }
      } catch (err) {
        console.error("Error al cargar impresoras desde BD:", err);
        this.printers = ["No asignada"];
        this.registered_printers = [];
      }
    },
    async loadPrinterAssignment() {
      try {
        const { data } = await this.$http.get(`/${this.resource}/printers/config`);
        if (data.success) {
          this.form_assignment.printer_name_comanda = data.data.printer_name_comanda;
          this.form_assignment.printer_name_documents = data.data.printer_name_documents;
          this.form_assignment.printer_name_precuenta = data.data.printer_name_precuenta;
          this.form_assignment.printer_per_area_enabled = data.data.printer_per_area_enabled || false;
          this.registered_printers = data.data.printers || [];
        }
      } catch (err) {
        console.error("Error al cargar configuración de impresión:", err);
      }
    },
    async saveAssignment() {
      try {
        const res = await this.$http.post(`/${this.resource}/printers/config`, {
          printer_name_comanda: this.form_assignment.printer_name_comanda,
          printer_name_documents: this.form_assignment.printer_name_documents,
          printer_name_precuenta: this.form_assignment.printer_name_precuenta
        });
        if (res.data.success) {
          this.$message.success("Asignación de impresoras actualizada.");
        }
      } catch (err) {
        this.$message.error("Error al guardar la asignación de impresoras.");
        console.error(err);
      }
    },
    async savePrinterPerArea() {
      try {
        const res = await this.$http.post(`/${this.resource}/printers/config`, {
          printer_per_area_enabled: this.form_assignment.printer_per_area_enabled
        });
        if (res.data.success) {
          this.$message.success("Configuración actualizada.");
        }
      } catch (err) {
        this.$message.error("Error al guardar la configuración.");
        console.error(err);
      }
    },
    async getPreparationAreas() {
      try {
        const response = await this.$http.get(`/${this.resource}/preparation-areas`);
        if (response.data.success) {
          this.preparation_areas = response.data.data;
        }
      } catch (error) {
        console.error("Error al cargar áreas:", error);
      }
    },
    async savePreparationArea() {
      try {
        const url2 = this.form_preparation_area.id ? `/${this.resource}/preparation-areas/${this.form_preparation_area.id}` : `/${this.resource}/preparation-areas`;
        const method = this.form_preparation_area.id ? "put" : "post";
        const effectivePrinter = this.form_assignment.printer_per_area_enabled ? this.form_preparation_area.printer : this.form_assignment.printer_name_comanda;
        const response = await this.$http[method](url2, {
          name: this.form_preparation_area.name,
          printer: effectivePrinter
        });
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getPreparationAreas();
          this.resetPreparationAreaForm();
        }
      } catch (error) {
        this.$message.error("Error al guardar área de preparación");
        console.error(error);
      }
    },
    editArea(area) {
      this.form_preparation_area = {
        id: area.id,
        name: area.name,
        printer: area.printer
      };
    },
    cancelEditArea() {
      this.resetPreparationAreaForm();
    },
    async deleteArea(id) {
      try {
        await this.$confirm("¿Está seguro de eliminar esta área de preparación?", "Confirmar", {
          confirmButtonText: "Sí, eliminar",
          cancelButtonText: "Cancelar",
          type: "warning"
        });
        const response = await this.$http.delete(`/${this.resource}/preparation-areas/${id}`);
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.getPreparationAreas();
        }
      } catch (error) {
        if (error !== "cancel") {
          this.$message.error("Error al eliminar área");
          console.error(error);
        }
      }
    },
    resetPreparationAreaForm() {
      this.form_preparation_area = {
        id: null,
        name: "",
        printer: ""
      };
    }
  }
};
var _sfc_render = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._m(0), [_c("form", { attrs: { "autocomplete": "off" } }, [_c("el-tabs", { staticClass: "rounded", attrs: { "type": "border-card" }, on: { "tab-click": _vm.onTabClick }, model: { value: _vm.activeName, callback: function($$v) {
    _vm.activeName = $$v;
  }, expression: "activeName" } }, [_c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "first" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Ambientes")]), _c("Environments")], 1), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "second" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Usuarios")]), _c("div", { staticClass: "row d-flex align-items-end" }, [_c("div", { staticClass: "col-sm-4 col-md-4 mt-4" }, [_c("el-button", { attrs: { "type": "primary" }, on: { "click": function($event) {
    return _vm.clickCreateUser();
  } } }, [_vm._v("Nuevo Usuario ")])], 1)]), _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-sm-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Usuario")]), _c("th", [_vm._v("Correo")]), _c("th", [_vm._v("Rol")]), _c("th", { staticClass: "text-end" }, [_vm._v("Accesos")])])]), _c("tbody", _vm._l(_vm.users, function(user) {
    return _c("tr", { key: user.id }, [_c("td", [_vm._v(_vm._s(user.name))]), _c("td", [_vm._v(_vm._s(user.email))]), _c("td", [_vm._v(_vm._s(user.restaurant_role_name))]), _c("td", { staticClass: "text-end" }, [user.restaurant_role_code == "ADM" ? _vm._l(_vm.permission_adm, function(item, index2) {
      return _c("el-tag", { key: index2 + "ADM", attrs: { "type": "primary" } }, [_vm._v(_vm._s(item))]);
    }) : user.restaurant_role_code == "CAJA" ? _vm._l(_vm.permission_caja, function(item, index2) {
      return _c("el-tag", { key: index2 + "CAJA", attrs: { "type": "primary" } }, [_vm._v(_vm._s(item))]);
    }) : user.restaurant_role_code == "KITBAR" ? _vm._l(_vm.permission_kitbar, function(item, index2) {
      return _c("el-tag", { key: index2 + "KITBAR", attrs: { "type": "primary" } }, [_vm._v(_vm._s(item))]);
    }) : user.restaurant_role_code == "MOZO" ? _vm._l(_vm.permission_mozo, function(item, index2) {
      return _c("el-tag", { key: index2 + "MOZO", attrs: { "type": "primary" } }, [_vm._v(_vm._s(item) + " "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Para habilitar acceso a Comandas y POS, ingresar a Configuración/Restaurante  Configuración adicional", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1);
    }) : _vm._e(), [_c("el-tag", { staticStyle: { "cursor": "pointer" }, attrs: { "type": "warning" }, on: { "click": function($event) {
      return _vm.clickCreateUser(user.id);
    } } }, [_vm._v("Editar "), _c("el-tooltip", { staticClass: "item", attrs: { "content": "Editar usuario", "effect": "dark", "placement": "top-start" } }, [_c("i", { staticClass: "fa fa-info-circle" })])], 1)]], 2)]);
  }), 0)])])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "four" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Notas rápidas")]), _c("Notas")], 1), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "five" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Configuración adicional")]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Habilitar botones en Comanda:")])]), _c("span", [_vm._v("Según el flujo de su restaurante, usted puede habilitar solo la impresión de comandas o enviar directo a cocina (mostrar en pantalla) sin la necesidad de imprimirlo, o también puede hacer ambos.")])]), _c("div", { staticClass: "col-md-12 mt-3" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.commandModeError } }, [_c("div", { staticClass: "choice-cards", attrs: { "role": "radiogroup" } }, _vm._l(_vm.command_modes, function(mode) {
    return _c("el-tooltip", { key: mode.value, attrs: { "disabled": !_vm.isModeLocked(mode), "content": "Debe activar BuhoPrinter para poder seleccionar esta opción (Configuración › Avanzado › pestaña BuhoPrinter).", "effect": "dark", "placement": "top" } }, [_c("div", { staticClass: "choice-card radio-custom", class: { "is-active": _vm.command_mode === mode.value, "is-disabled": _vm.isModeLocked(mode) } }, [_c("input", { directives: [{ name: "model", rawName: "v-model", value: _vm.command_mode, expression: "command_mode" }], attrs: { "id": `command_mode_${mode.value}`, "disabled": _vm.isModeLocked(mode), "name": "command_mode", "type": "radio" }, domProps: { "value": mode.value, "checked": _vm._q(_vm.command_mode, mode.value) }, on: { "change": [function($event) {
      _vm.command_mode = mode.value;
    }, _vm.submit] } }), _c("label", { attrs: { "for": `command_mode_${mode.value}` } }, [_c("span", { staticClass: "choice-card__title" }, [_vm._v(_vm._s(mode.title))]), _c("small", { staticClass: "choice-card__description text-muted" }, [_vm._v(_vm._s(mode.description))])])])]);
  }), 1), _vm.commandModeError ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.commandModeError) } }) : _vm._e()])]), _vm.commandModePrints ? _c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Imprimir comandas por grupo ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_print_group_commands } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enabled_print_group_commands, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_print_group_commands", $$v);
  }, expression: "form.enabled_print_group_commands" } }), _vm.errors.enabled_print_group_commands ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_print_group_commands[0]) } }) : _vm._e()], 1)]) : _vm._e()])]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Permisos adicionales para mozos:")])]), _c("span", [_vm._v("Por defecto, los mozos solo tienen acceso únicamente a las mesas para tomar pedidos e imprimir la pre-cuenta. Desde aquí, usted puede habilitar el acceso a comanda y a POS.")])]), _c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar comanda ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_command_waiter } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enabled_command_waiter, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_command_waiter", $$v);
  }, expression: "form.enabled_command_waiter" } }), _vm.errors.enabled_command_waiter ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_command_waiter[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar POS ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_pos_waiter } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enabled_pos_waiter, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_pos_waiter", $$v);
  }, expression: "form.enabled_pos_waiter" } }), _vm.errors.enabled_pos_waiter ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_pos_waiter[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar cerrar mesa ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_close_table_mozo } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enabled_close_table_mozo, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_close_table_mozo", $$v);
  }, expression: "form.enabled_close_table_mozo" } }), _vm.errors.enabled_close_table_mozo ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_close_table_mozo[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Permisos adicionales para cajero:")])]), _c("span", [_vm._v("Por defecto, el cajero tiene habilitado el cerrar mesas, pero puede deshabilitarlo.")])]), _c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar cerrar mesa ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_close_table } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enabled_close_table, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_close_table", $$v);
  }, expression: "form.enabled_close_table" } }), _vm.errors.enabled_close_table ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_close_table[0]) } }) : _vm._e()], 1)])])]), _c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Otros permisos generales:")])]), _c("span")]), _c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Imprimir el comprobante del facturador en lugar de la plantilla de mozo ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.replace_template_mozo } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.replace_template_mozo, callback: function($$v) {
    _vm.$set(_vm.form, "replace_template_mozo", $$v);
  }, expression: "form.replace_template_mozo" } }), _vm.errors.replace_template_mozo ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.replace_template_mozo[0]) } }) : _vm._e()], 1)])])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "seven" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Impresión")]), _c("div", { staticClass: "row mb-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Asignación de impresoras:")])]), _c("span", { staticClass: "text-muted" }, [_vm._v("Selecciona qué impresora se usará para cada tipo de salida.")])])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Impresora - Comanda "), _c("el-tooltip", { attrs: { "content": "Impresora donde se imprimirán las comandas enviadas a los mozos", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle text-muted ml-1" })])], 1), _c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "placeholder": "Seleccionar impresora" }, on: { "change": _vm.saveAssignment }, model: { value: _vm.form_assignment.printer_name_comanda, callback: function($$v) {
    _vm.$set(_vm.form_assignment, "printer_name_comanda", $$v);
  }, expression: "form_assignment.printer_name_comanda" } }, _vm._l(_vm.registered_printers, function(p) {
    return _c("el-option", { key: p.name, attrs: { "label": p.name + (p.is_default ? " (predeterminada)" : ""), "value": p.name } });
  }), 1), _c("p", { staticClass: "text-muted mt-2", staticStyle: { "text-align": "justify", "font-size": "0.5em" } }, [_vm._v(" Si el producto no tiene un área de preparación asignada, se imprimirá automáticamente en la impresora seleccionada. ")])], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Impresora - Documents "), _c("el-tooltip", { attrs: { "content": "Impresora asignada para impresión de documentos", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle text-muted ml-1" })])], 1), _c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "placeholder": "Seleccionar impresora" }, on: { "change": _vm.saveAssignment }, model: { value: _vm.form_assignment.printer_name_documents, callback: function($$v) {
    _vm.$set(_vm.form_assignment, "printer_name_documents", $$v);
  }, expression: "form_assignment.printer_name_documents" } }, _vm._l(_vm.registered_printers, function(p) {
    return _c("el-option", { key: p.name, attrs: { "label": p.name + (p.is_default ? " (predeterminada)" : ""), "value": p.name } });
  }), 1)], 1)]), _c("div", { staticClass: "col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Impresora - Precuenta "), _c("el-tooltip", { attrs: { "content": "Impresora donde se imprimirá la pre-cuenta para el cliente", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle text-muted ml-1" })])], 1), _c("el-select", { staticClass: "w-100", attrs: { "clearable": "", "placeholder": "Seleccionar impresora" }, on: { "change": _vm.saveAssignment }, model: { value: _vm.form_assignment.printer_name_precuenta, callback: function($$v) {
    _vm.$set(_vm.form_assignment, "printer_name_precuenta", $$v);
  }, expression: "form_assignment.printer_name_precuenta" } }, _vm._l(_vm.registered_printers, function(p) {
    return _c("el-option", { key: p.name, attrs: { "label": p.name + (p.is_default ? " (predeterminada)" : ""), "value": p.name } });
  }), 1)], 1)])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Habilitar servicio central de impresión ")]), _c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.enabled_server_print } }, [_c("el-switch", { attrs: { "active-text": "Si", "inactive-text": "No" }, on: { "change": _vm.submit }, model: { value: _vm.form.enabled_server_print, callback: function($$v) {
    _vm.$set(_vm.form, "enabled_server_print", $$v);
  }, expression: "form.enabled_server_print" } }), _vm.errors.enabled_server_print ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.enabled_server_print[0]) } }) : _vm._e()], 1)])])]), _c("el-tab-pane", { staticClass: "mb-3", attrs: { "name": "six" } }, [_c("span", { attrs: { "slot": "label" }, slot: "label" }, [_vm._v("Áreas de preparación")]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-12" }, [_c("h5", [_c("b", [_vm._v("Áreas de preparación:")])]), _c("span", { staticClass: "text-muted" }, [_vm._v(" Por defecto, todas las áreas utilizarán la impresora configurada en “Impresora - Comanda”."), _c("br"), _vm._v(" Si deseas asignar una impresora diferente para cada área, activa la opción a continuación. ")])])]), _c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-md-12 d-flex align-items-center" }, [_c("el-switch", { attrs: { "active-text": "Permitir una impresora distinta por área" }, on: { "change": _vm.savePrinterPerArea }, model: { value: _vm.form_assignment.printer_per_area_enabled, callback: function($$v) {
    _vm.$set(_vm.form_assignment, "printer_per_area_enabled", $$v);
  }, expression: "form_assignment.printer_per_area_enabled" } }), _c("el-tooltip", { attrs: { "content": "Cuando está activo, podrás escoger una impresora específica para cada área. Si está inactivo, todas las áreas comparten la impresora de comanda.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle text-muted ml-2" })])], 1)]), _c("div", { staticClass: "row mt-3" }, [_c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v(" Impresora "), !_vm.form_assignment.printer_per_area_enabled ? _c("el-tooltip", { attrs: { "content": "Se usa la misma impresora seleccionada en 'Impresora - Comanda'. Activa el toggle de arriba para escoger una distinta.", "effect": "dark", "placement": "top" } }, [_c("i", { staticClass: "fa fa-info-circle text-muted ml-1" })]) : _vm._e()], 1), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": _vm.form_assignment.printer_per_area_enabled ? "Seleccionar impresora" : "Selecciona primero 'Impresora - Comanda'", "disabled": !_vm.form_assignment.printer_per_area_enabled, "filterable": "" }, model: { value: _vm.areaPrinterModel, callback: function($$v) {
    _vm.areaPrinterModel = $$v;
  }, expression: "areaPrinterModel" } }, _vm._l(_vm.registered_printers, function(p) {
    return _c("el-option", { key: p.name, attrs: { "label": p.name + (p.is_default ? " (predeterminada)" : ""), "value": p.name } });
  }), 1)], 1), _c("div", { staticClass: "col-md-4" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Nombre del área")]), _c("el-input", { attrs: { "placeholder": "Ej: Cocina, Bar, Parrilla" }, model: { value: _vm.form_preparation_area.name, callback: function($$v) {
    _vm.$set(_vm.form_preparation_area, "name", $$v);
  }, expression: "form_preparation_area.name" } })], 1), _c("div", { staticClass: "col-md-4 d-flex align-items-end" }, [_c("el-button", { staticClass: "mx-1", attrs: { "type": "primary", "disabled": !_vm.canSaveArea }, on: { "click": _vm.savePreparationArea } }, [_vm._v(" " + _vm._s(_vm.form_preparation_area.id ? "Actualizar" : "Guardar") + " ")]), _vm.form_preparation_area.id ? _c("el-button", { staticClass: "second-buton", on: { "click": _vm.cancelEditArea } }, [_vm._v(" Cancelar ")]) : _vm._e()], 1)]), _vm.preparation_areas.length > 0 ? _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-md-12" }, [_c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table" }, [_c("thead", [_c("tr", [_c("th", [_vm._v("Nombre de Área")]), _c("th", [_vm._v("Impresora")]), _c("th", { staticClass: "text-end" }, [_vm._v("Acciones")])])]), _c("tbody", _vm._l(_vm.preparation_areas, function(area) {
    return _c("tr", { key: area.id }, [_c("td", [_vm._v(_vm._s(area.name))]), _c("td", [_vm._v(_vm._s(area.printer))]), _c("td", { staticClass: "text-end" }, [_c("button", { staticClass: "btn btn-xs btn-info btn-shad", attrs: { "type": "button", "title": "Editar" }, on: { "click": function($event) {
      return _vm.editArea(area);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })])]), _c("button", { staticClass: "btn btn-xs btn-danger btn-shad ms-1", attrs: { "type": "button", "title": "Eliminar" }, on: { "click": function($event) {
      return _vm.deleteArea(area.id);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })])])])]);
  }), 0)])])])]) : _vm._e()])], 1)], 1)], _c("users-form", { attrs: { "showDialog": _vm.showDialog, "recordId": _vm.recordId }, on: { "update:showDialog": function($event) {
    _vm.showDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialog = $event;
  } } })], 2);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "#" } }, [_c("i", { staticClass: "fas fa-cogs" })])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Configuración")])]), _c("li", [_c("span", { staticClass: "text-muted" }, [_vm._v("Restaurante")])])])]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  null,
  null,
  null
);
const index = __component__.exports;
export {
  index as default
};
