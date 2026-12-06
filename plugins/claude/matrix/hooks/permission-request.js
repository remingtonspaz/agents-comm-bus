#!/usr/bin/env node
import { createRequire as __acbCreateRequire } from 'module'; const require = __acbCreateRequire(import.meta.url);
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x)(function(x) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x + '" is not supported');
});
var __commonJS = (cb, mod) => function __require2() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// ../node_modules/ws/lib/constants.js
var require_constants = __commonJS({
  "../node_modules/ws/lib/constants.js"(exports, module) {
    "use strict";
    var BINARY_TYPES = ["nodebuffer", "arraybuffer", "fragments"];
    var hasBlob = typeof Blob !== "undefined";
    if (hasBlob) BINARY_TYPES.push("blob");
    module.exports = {
      BINARY_TYPES,
      CLOSE_TIMEOUT: 3e4,
      EMPTY_BUFFER: Buffer.alloc(0),
      GUID: "258EAFA5-E914-47DA-95CA-C5AB0DC85B11",
      hasBlob,
      kForOnEventAttribute: /* @__PURE__ */ Symbol("kIsForOnEventAttribute"),
      kListener: /* @__PURE__ */ Symbol("kListener"),
      kStatusCode: /* @__PURE__ */ Symbol("status-code"),
      kWebSocket: /* @__PURE__ */ Symbol("websocket"),
      NOOP: () => {
      }
    };
  }
});

// ../node_modules/ws/lib/buffer-util.js
var require_buffer_util = __commonJS({
  "../node_modules/ws/lib/buffer-util.js"(exports, module) {
    "use strict";
    var { EMPTY_BUFFER } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    function concat(list, totalLength) {
      if (list.length === 0) return EMPTY_BUFFER;
      if (list.length === 1) return list[0];
      const target = Buffer.allocUnsafe(totalLength);
      let offset = 0;
      for (let i = 0; i < list.length; i++) {
        const buf = list[i];
        target.set(buf, offset);
        offset += buf.length;
      }
      if (offset < totalLength) {
        return new FastBuffer(target.buffer, target.byteOffset, offset);
      }
      return target;
    }
    function _mask(source, mask, output, offset, length) {
      for (let i = 0; i < length; i++) {
        output[offset + i] = source[i] ^ mask[i & 3];
      }
    }
    function _unmask(buffer, mask) {
      for (let i = 0; i < buffer.length; i++) {
        buffer[i] ^= mask[i & 3];
      }
    }
    function toArrayBuffer(buf) {
      if (buf.length === buf.buffer.byteLength) {
        return buf.buffer;
      }
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length);
    }
    function toBuffer(data) {
      toBuffer.readOnly = true;
      if (Buffer.isBuffer(data)) return data;
      let buf;
      if (data instanceof ArrayBuffer) {
        buf = new FastBuffer(data);
      } else if (ArrayBuffer.isView(data)) {
        buf = new FastBuffer(data.buffer, data.byteOffset, data.byteLength);
      } else {
        buf = Buffer.from(data);
        toBuffer.readOnly = false;
      }
      return buf;
    }
    module.exports = {
      concat,
      mask: _mask,
      toArrayBuffer,
      toBuffer,
      unmask: _unmask
    };
    if (!process.env.WS_NO_BUFFER_UTIL) {
      try {
        const bufferUtil = __require("bufferutil");
        module.exports.mask = function(source, mask, output, offset, length) {
          if (length < 48) _mask(source, mask, output, offset, length);
          else bufferUtil.mask(source, mask, output, offset, length);
        };
        module.exports.unmask = function(buffer, mask) {
          if (buffer.length < 32) _unmask(buffer, mask);
          else bufferUtil.unmask(buffer, mask);
        };
      } catch (e) {
      }
    }
  }
});

// ../node_modules/ws/lib/limiter.js
var require_limiter = __commonJS({
  "../node_modules/ws/lib/limiter.js"(exports, module) {
    "use strict";
    var kDone = /* @__PURE__ */ Symbol("kDone");
    var kRun = /* @__PURE__ */ Symbol("kRun");
    var Limiter = class {
      /**
       * Creates a new `Limiter`.
       *
       * @param {Number} [concurrency=Infinity] The maximum number of jobs allowed
       *     to run concurrently
       */
      constructor(concurrency) {
        this[kDone] = () => {
          this.pending--;
          this[kRun]();
        };
        this.concurrency = concurrency || Infinity;
        this.jobs = [];
        this.pending = 0;
      }
      /**
       * Adds a job to the queue.
       *
       * @param {Function} job The job to run
       * @public
       */
      add(job) {
        this.jobs.push(job);
        this[kRun]();
      }
      /**
       * Removes a job from the queue and runs it if possible.
       *
       * @private
       */
      [kRun]() {
        if (this.pending === this.concurrency) return;
        if (this.jobs.length) {
          const job = this.jobs.shift();
          this.pending++;
          job(this[kDone]);
        }
      }
    };
    module.exports = Limiter;
  }
});

// ../node_modules/ws/lib/permessage-deflate.js
var require_permessage_deflate = __commonJS({
  "../node_modules/ws/lib/permessage-deflate.js"(exports, module) {
    "use strict";
    var zlib = __require("zlib");
    var bufferUtil = require_buffer_util();
    var Limiter = require_limiter();
    var { kStatusCode } = require_constants();
    var FastBuffer = Buffer[Symbol.species];
    var TRAILER = Buffer.from([0, 0, 255, 255]);
    var kPerMessageDeflate = /* @__PURE__ */ Symbol("permessage-deflate");
    var kTotalLength = /* @__PURE__ */ Symbol("total-length");
    var kCallback = /* @__PURE__ */ Symbol("callback");
    var kBuffers = /* @__PURE__ */ Symbol("buffers");
    var kError = /* @__PURE__ */ Symbol("error");
    var zlibLimiter;
    var PerMessageDeflate = class {
      /**
       * Creates a PerMessageDeflate instance.
       *
       * @param {Object} [options] Configuration options
       * @param {(Boolean|Number)} [options.clientMaxWindowBits] Advertise support
       *     for, or request, a custom client window size
       * @param {Boolean} [options.clientNoContextTakeover=false] Advertise/
       *     acknowledge disabling of client context takeover
       * @param {Number} [options.concurrencyLimit=10] The number of concurrent
       *     calls to zlib
       * @param {(Boolean|Number)} [options.serverMaxWindowBits] Request/confirm the
       *     use of a custom server window size
       * @param {Boolean} [options.serverNoContextTakeover=false] Request/accept
       *     disabling of server context takeover
       * @param {Number} [options.threshold=1024] Size (in bytes) below which
       *     messages should not be compressed if context takeover is disabled
       * @param {Object} [options.zlibDeflateOptions] Options to pass to zlib on
       *     deflate
       * @param {Object} [options.zlibInflateOptions] Options to pass to zlib on
       *     inflate
       * @param {Boolean} [isServer=false] Create the instance in either server or
       *     client mode
       * @param {Number} [maxPayload=0] The maximum allowed message length
       */
      constructor(options, isServer, maxPayload) {
        this._maxPayload = maxPayload | 0;
        this._options = options || {};
        this._threshold = this._options.threshold !== void 0 ? this._options.threshold : 1024;
        this._isServer = !!isServer;
        this._deflate = null;
        this._inflate = null;
        this.params = null;
        if (!zlibLimiter) {
          const concurrency = this._options.concurrencyLimit !== void 0 ? this._options.concurrencyLimit : 10;
          zlibLimiter = new Limiter(concurrency);
        }
      }
      /**
       * @type {String}
       */
      static get extensionName() {
        return "permessage-deflate";
      }
      /**
       * Create an extension negotiation offer.
       *
       * @return {Object} Extension parameters
       * @public
       */
      offer() {
        const params = {};
        if (this._options.serverNoContextTakeover) {
          params.server_no_context_takeover = true;
        }
        if (this._options.clientNoContextTakeover) {
          params.client_no_context_takeover = true;
        }
        if (this._options.serverMaxWindowBits) {
          params.server_max_window_bits = this._options.serverMaxWindowBits;
        }
        if (this._options.clientMaxWindowBits) {
          params.client_max_window_bits = this._options.clientMaxWindowBits;
        } else if (this._options.clientMaxWindowBits == null) {
          params.client_max_window_bits = true;
        }
        return params;
      }
      /**
       * Accept an extension negotiation offer/response.
       *
       * @param {Array} configurations The extension negotiation offers/reponse
       * @return {Object} Accepted configuration
       * @public
       */
      accept(configurations) {
        configurations = this.normalizeParams(configurations);
        this.params = this._isServer ? this.acceptAsServer(configurations) : this.acceptAsClient(configurations);
        return this.params;
      }
      /**
       * Releases all resources used by the extension.
       *
       * @public
       */
      cleanup() {
        if (this._inflate) {
          this._inflate.close();
          this._inflate = null;
        }
        if (this._deflate) {
          const callback = this._deflate[kCallback];
          this._deflate.close();
          this._deflate = null;
          if (callback) {
            callback(
              new Error(
                "The deflate stream was closed while data was being processed"
              )
            );
          }
        }
      }
      /**
       *  Accept an extension negotiation offer.
       *
       * @param {Array} offers The extension negotiation offers
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsServer(offers) {
        const opts = this._options;
        const accepted = offers.find((params) => {
          if (opts.serverNoContextTakeover === false && params.server_no_context_takeover || params.server_max_window_bits && (opts.serverMaxWindowBits === false || typeof opts.serverMaxWindowBits === "number" && opts.serverMaxWindowBits > params.server_max_window_bits) || typeof opts.clientMaxWindowBits === "number" && !params.client_max_window_bits) {
            return false;
          }
          return true;
        });
        if (!accepted) {
          throw new Error("None of the extension offers can be accepted");
        }
        if (opts.serverNoContextTakeover) {
          accepted.server_no_context_takeover = true;
        }
        if (opts.clientNoContextTakeover) {
          accepted.client_no_context_takeover = true;
        }
        if (typeof opts.serverMaxWindowBits === "number") {
          accepted.server_max_window_bits = opts.serverMaxWindowBits;
        }
        if (typeof opts.clientMaxWindowBits === "number") {
          accepted.client_max_window_bits = opts.clientMaxWindowBits;
        } else if (accepted.client_max_window_bits === true || opts.clientMaxWindowBits === false) {
          delete accepted.client_max_window_bits;
        }
        return accepted;
      }
      /**
       * Accept the extension negotiation response.
       *
       * @param {Array} response The extension negotiation response
       * @return {Object} Accepted configuration
       * @private
       */
      acceptAsClient(response) {
        const params = response[0];
        if (this._options.clientNoContextTakeover === false && params.client_no_context_takeover) {
          throw new Error('Unexpected parameter "client_no_context_takeover"');
        }
        if (!params.client_max_window_bits) {
          if (typeof this._options.clientMaxWindowBits === "number") {
            params.client_max_window_bits = this._options.clientMaxWindowBits;
          }
        } else if (this._options.clientMaxWindowBits === false || typeof this._options.clientMaxWindowBits === "number" && params.client_max_window_bits > this._options.clientMaxWindowBits) {
          throw new Error(
            'Unexpected or invalid parameter "client_max_window_bits"'
          );
        }
        return params;
      }
      /**
       * Normalize parameters.
       *
       * @param {Array} configurations The extension negotiation offers/reponse
       * @return {Array} The offers/response with normalized parameters
       * @private
       */
      normalizeParams(configurations) {
        configurations.forEach((params) => {
          Object.keys(params).forEach((key) => {
            let value = params[key];
            if (value.length > 1) {
              throw new Error(`Parameter "${key}" must have only a single value`);
            }
            value = value[0];
            if (key === "client_max_window_bits") {
              if (value !== true) {
                const num = +value;
                if (!Number.isInteger(num) || num < 8 || num > 15) {
                  throw new TypeError(
                    `Invalid value for parameter "${key}": ${value}`
                  );
                }
                value = num;
              } else if (!this._isServer) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else if (key === "server_max_window_bits") {
              const num = +value;
              if (!Number.isInteger(num) || num < 8 || num > 15) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
              value = num;
            } else if (key === "client_no_context_takeover" || key === "server_no_context_takeover") {
              if (value !== true) {
                throw new TypeError(
                  `Invalid value for parameter "${key}": ${value}`
                );
              }
            } else {
              throw new Error(`Unknown parameter "${key}"`);
            }
            params[key] = value;
          });
        });
        return configurations;
      }
      /**
       * Decompress data. Concurrency limited.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      decompress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._decompress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Compress data. Concurrency limited.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @public
       */
      compress(data, fin, callback) {
        zlibLimiter.add((done) => {
          this._compress(data, fin, (err, result) => {
            done();
            callback(err, result);
          });
        });
      }
      /**
       * Decompress data.
       *
       * @param {Buffer} data Compressed data
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _decompress(data, fin, callback) {
        const endpoint = this._isServer ? "client" : "server";
        if (!this._inflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._inflate = zlib.createInflateRaw({
            ...this._options.zlibInflateOptions,
            windowBits
          });
          this._inflate[kPerMessageDeflate] = this;
          this._inflate[kTotalLength] = 0;
          this._inflate[kBuffers] = [];
          this._inflate.on("error", inflateOnError);
          this._inflate.on("data", inflateOnData);
        }
        this._inflate[kCallback] = callback;
        this._inflate.write(data);
        if (fin) this._inflate.write(TRAILER);
        this._inflate.flush(() => {
          const err = this._inflate[kError];
          if (err) {
            this._inflate.close();
            this._inflate = null;
            callback(err);
            return;
          }
          const data2 = bufferUtil.concat(
            this._inflate[kBuffers],
            this._inflate[kTotalLength]
          );
          if (this._inflate._readableState.endEmitted) {
            this._inflate.close();
            this._inflate = null;
          } else {
            this._inflate[kTotalLength] = 0;
            this._inflate[kBuffers] = [];
            if (fin && this.params[`${endpoint}_no_context_takeover`]) {
              this._inflate.reset();
            }
          }
          callback(null, data2);
        });
      }
      /**
       * Compress data.
       *
       * @param {(Buffer|String)} data Data to compress
       * @param {Boolean} fin Specifies whether or not this is the last fragment
       * @param {Function} callback Callback
       * @private
       */
      _compress(data, fin, callback) {
        const endpoint = this._isServer ? "server" : "client";
        if (!this._deflate) {
          const key = `${endpoint}_max_window_bits`;
          const windowBits = typeof this.params[key] !== "number" ? zlib.Z_DEFAULT_WINDOWBITS : this.params[key];
          this._deflate = zlib.createDeflateRaw({
            ...this._options.zlibDeflateOptions,
            windowBits
          });
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          this._deflate.on("data", deflateOnData);
        }
        this._deflate[kCallback] = callback;
        this._deflate.write(data);
        this._deflate.flush(zlib.Z_SYNC_FLUSH, () => {
          if (!this._deflate) {
            return;
          }
          let data2 = bufferUtil.concat(
            this._deflate[kBuffers],
            this._deflate[kTotalLength]
          );
          if (fin) {
            data2 = new FastBuffer(data2.buffer, data2.byteOffset, data2.length - 4);
          }
          this._deflate[kCallback] = null;
          this._deflate[kTotalLength] = 0;
          this._deflate[kBuffers] = [];
          if (fin && this.params[`${endpoint}_no_context_takeover`]) {
            this._deflate.reset();
          }
          callback(null, data2);
        });
      }
    };
    module.exports = PerMessageDeflate;
    function deflateOnData(chunk) {
      this[kBuffers].push(chunk);
      this[kTotalLength] += chunk.length;
    }
    function inflateOnData(chunk) {
      this[kTotalLength] += chunk.length;
      if (this[kPerMessageDeflate]._maxPayload < 1 || this[kTotalLength] <= this[kPerMessageDeflate]._maxPayload) {
        this[kBuffers].push(chunk);
        return;
      }
      this[kError] = new RangeError("Max payload size exceeded");
      this[kError].code = "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH";
      this[kError][kStatusCode] = 1009;
      this.removeListener("data", inflateOnData);
      this.reset();
    }
    function inflateOnError(err) {
      this[kPerMessageDeflate]._inflate = null;
      if (this[kError]) {
        this[kCallback](this[kError]);
        return;
      }
      err[kStatusCode] = 1007;
      this[kCallback](err);
    }
  }
});

// ../node_modules/ws/lib/validation.js
var require_validation = __commonJS({
  "../node_modules/ws/lib/validation.js"(exports, module) {
    "use strict";
    var { isUtf8 } = __require("buffer");
    var { hasBlob } = require_constants();
    var tokenChars = [
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 0 - 15
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      // 16 - 31
      0,
      1,
      0,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      1,
      1,
      0,
      1,
      1,
      0,
      // 32 - 47
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      0,
      0,
      0,
      // 48 - 63
      0,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 64 - 79
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      0,
      0,
      1,
      1,
      // 80 - 95
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      // 96 - 111
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      0,
      1,
      0,
      1,
      0
      // 112 - 127
    ];
    function isValidStatusCode(code) {
      return code >= 1e3 && code <= 1014 && code !== 1004 && code !== 1005 && code !== 1006 || code >= 3e3 && code <= 4999;
    }
    function _isValidUTF8(buf) {
      const len = buf.length;
      let i = 0;
      while (i < len) {
        if ((buf[i] & 128) === 0) {
          i++;
        } else if ((buf[i] & 224) === 192) {
          if (i + 1 === len || (buf[i + 1] & 192) !== 128 || (buf[i] & 254) === 192) {
            return false;
          }
          i += 2;
        } else if ((buf[i] & 240) === 224) {
          if (i + 2 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || buf[i] === 224 && (buf[i + 1] & 224) === 128 || // Overlong
          buf[i] === 237 && (buf[i + 1] & 224) === 160) {
            return false;
          }
          i += 3;
        } else if ((buf[i] & 248) === 240) {
          if (i + 3 >= len || (buf[i + 1] & 192) !== 128 || (buf[i + 2] & 192) !== 128 || (buf[i + 3] & 192) !== 128 || buf[i] === 240 && (buf[i + 1] & 240) === 128 || // Overlong
          buf[i] === 244 && buf[i + 1] > 143 || buf[i] > 244) {
            return false;
          }
          i += 4;
        } else {
          return false;
        }
      }
      return true;
    }
    function isBlob(value) {
      return hasBlob && typeof value === "object" && typeof value.arrayBuffer === "function" && typeof value.type === "string" && typeof value.stream === "function" && (value[Symbol.toStringTag] === "Blob" || value[Symbol.toStringTag] === "File");
    }
    module.exports = {
      isBlob,
      isValidStatusCode,
      isValidUTF8: _isValidUTF8,
      tokenChars
    };
    if (isUtf8) {
      module.exports.isValidUTF8 = function(buf) {
        return buf.length < 24 ? _isValidUTF8(buf) : isUtf8(buf);
      };
    } else if (!process.env.WS_NO_UTF_8_VALIDATE) {
      try {
        const isValidUTF8 = __require("utf-8-validate");
        module.exports.isValidUTF8 = function(buf) {
          return buf.length < 32 ? _isValidUTF8(buf) : isValidUTF8(buf);
        };
      } catch (e) {
      }
    }
  }
});

// ../node_modules/ws/lib/receiver.js
var require_receiver = __commonJS({
  "../node_modules/ws/lib/receiver.js"(exports, module) {
    "use strict";
    var { Writable } = __require("stream");
    var PerMessageDeflate = require_permessage_deflate();
    var {
      BINARY_TYPES,
      EMPTY_BUFFER,
      kStatusCode,
      kWebSocket
    } = require_constants();
    var { concat, toArrayBuffer, unmask } = require_buffer_util();
    var { isValidStatusCode, isValidUTF8 } = require_validation();
    var FastBuffer = Buffer[Symbol.species];
    var GET_INFO = 0;
    var GET_PAYLOAD_LENGTH_16 = 1;
    var GET_PAYLOAD_LENGTH_64 = 2;
    var GET_MASK = 3;
    var GET_DATA = 4;
    var INFLATING = 5;
    var DEFER_EVENT = 6;
    var Receiver2 = class extends Writable {
      /**
       * Creates a Receiver instance.
       *
       * @param {Object} [options] Options object
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {String} [options.binaryType=nodebuffer] The type for binary data
       * @param {Object} [options.extensions] An object containing the negotiated
       *     extensions
       * @param {Boolean} [options.isServer=false] Specifies whether to operate in
       *     client or server mode
       * @param {Number} [options.maxPayload=0] The maximum allowed message length
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       */
      constructor(options = {}) {
        super();
        this._allowSynchronousEvents = options.allowSynchronousEvents !== void 0 ? options.allowSynchronousEvents : true;
        this._binaryType = options.binaryType || BINARY_TYPES[0];
        this._extensions = options.extensions || {};
        this._isServer = !!options.isServer;
        this._maxPayload = options.maxPayload | 0;
        this._skipUTF8Validation = !!options.skipUTF8Validation;
        this[kWebSocket] = void 0;
        this._bufferedBytes = 0;
        this._buffers = [];
        this._compressed = false;
        this._payloadLength = 0;
        this._mask = void 0;
        this._fragmented = 0;
        this._masked = false;
        this._fin = false;
        this._opcode = 0;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragments = [];
        this._errored = false;
        this._loop = false;
        this._state = GET_INFO;
      }
      /**
       * Implements `Writable.prototype._write()`.
       *
       * @param {Buffer} chunk The chunk of data to write
       * @param {String} encoding The character encoding of `chunk`
       * @param {Function} cb Callback
       * @private
       */
      _write(chunk, encoding, cb) {
        if (this._opcode === 8 && this._state == GET_INFO) return cb();
        this._bufferedBytes += chunk.length;
        this._buffers.push(chunk);
        this.startLoop(cb);
      }
      /**
       * Consumes `n` bytes from the buffered data.
       *
       * @param {Number} n The number of bytes to consume
       * @return {Buffer} The consumed bytes
       * @private
       */
      consume(n) {
        this._bufferedBytes -= n;
        if (n === this._buffers[0].length) return this._buffers.shift();
        if (n < this._buffers[0].length) {
          const buf = this._buffers[0];
          this._buffers[0] = new FastBuffer(
            buf.buffer,
            buf.byteOffset + n,
            buf.length - n
          );
          return new FastBuffer(buf.buffer, buf.byteOffset, n);
        }
        const dst = Buffer.allocUnsafe(n);
        do {
          const buf = this._buffers[0];
          const offset = dst.length - n;
          if (n >= buf.length) {
            dst.set(this._buffers.shift(), offset);
          } else {
            dst.set(new Uint8Array(buf.buffer, buf.byteOffset, n), offset);
            this._buffers[0] = new FastBuffer(
              buf.buffer,
              buf.byteOffset + n,
              buf.length - n
            );
          }
          n -= buf.length;
        } while (n > 0);
        return dst;
      }
      /**
       * Starts the parsing loop.
       *
       * @param {Function} cb Callback
       * @private
       */
      startLoop(cb) {
        this._loop = true;
        do {
          switch (this._state) {
            case GET_INFO:
              this.getInfo(cb);
              break;
            case GET_PAYLOAD_LENGTH_16:
              this.getPayloadLength16(cb);
              break;
            case GET_PAYLOAD_LENGTH_64:
              this.getPayloadLength64(cb);
              break;
            case GET_MASK:
              this.getMask();
              break;
            case GET_DATA:
              this.getData(cb);
              break;
            case INFLATING:
            case DEFER_EVENT:
              this._loop = false;
              return;
          }
        } while (this._loop);
        if (!this._errored) cb();
      }
      /**
       * Reads the first two bytes of a frame.
       *
       * @param {Function} cb Callback
       * @private
       */
      getInfo(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        const buf = this.consume(2);
        if ((buf[0] & 48) !== 0) {
          const error = this.createError(
            RangeError,
            "RSV2 and RSV3 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_2_3"
          );
          cb(error);
          return;
        }
        const compressed = (buf[0] & 64) === 64;
        if (compressed && !this._extensions[PerMessageDeflate.extensionName]) {
          const error = this.createError(
            RangeError,
            "RSV1 must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_RSV_1"
          );
          cb(error);
          return;
        }
        this._fin = (buf[0] & 128) === 128;
        this._opcode = buf[0] & 15;
        this._payloadLength = buf[1] & 127;
        if (this._opcode === 0) {
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (!this._fragmented) {
            const error = this.createError(
              RangeError,
              "invalid opcode 0",
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._opcode = this._fragmented;
        } else if (this._opcode === 1 || this._opcode === 2) {
          if (this._fragmented) {
            const error = this.createError(
              RangeError,
              `invalid opcode ${this._opcode}`,
              true,
              1002,
              "WS_ERR_INVALID_OPCODE"
            );
            cb(error);
            return;
          }
          this._compressed = compressed;
        } else if (this._opcode > 7 && this._opcode < 11) {
          if (!this._fin) {
            const error = this.createError(
              RangeError,
              "FIN must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_FIN"
            );
            cb(error);
            return;
          }
          if (compressed) {
            const error = this.createError(
              RangeError,
              "RSV1 must be clear",
              true,
              1002,
              "WS_ERR_UNEXPECTED_RSV_1"
            );
            cb(error);
            return;
          }
          if (this._payloadLength > 125 || this._opcode === 8 && this._payloadLength === 1) {
            const error = this.createError(
              RangeError,
              `invalid payload length ${this._payloadLength}`,
              true,
              1002,
              "WS_ERR_INVALID_CONTROL_PAYLOAD_LENGTH"
            );
            cb(error);
            return;
          }
        } else {
          const error = this.createError(
            RangeError,
            `invalid opcode ${this._opcode}`,
            true,
            1002,
            "WS_ERR_INVALID_OPCODE"
          );
          cb(error);
          return;
        }
        if (!this._fin && !this._fragmented) this._fragmented = this._opcode;
        this._masked = (buf[1] & 128) === 128;
        if (this._isServer) {
          if (!this._masked) {
            const error = this.createError(
              RangeError,
              "MASK must be set",
              true,
              1002,
              "WS_ERR_EXPECTED_MASK"
            );
            cb(error);
            return;
          }
        } else if (this._masked) {
          const error = this.createError(
            RangeError,
            "MASK must be clear",
            true,
            1002,
            "WS_ERR_UNEXPECTED_MASK"
          );
          cb(error);
          return;
        }
        if (this._payloadLength === 126) this._state = GET_PAYLOAD_LENGTH_16;
        else if (this._payloadLength === 127) this._state = GET_PAYLOAD_LENGTH_64;
        else this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+16).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength16(cb) {
        if (this._bufferedBytes < 2) {
          this._loop = false;
          return;
        }
        this._payloadLength = this.consume(2).readUInt16BE(0);
        this.haveLength(cb);
      }
      /**
       * Gets extended payload length (7+64).
       *
       * @param {Function} cb Callback
       * @private
       */
      getPayloadLength64(cb) {
        if (this._bufferedBytes < 8) {
          this._loop = false;
          return;
        }
        const buf = this.consume(8);
        const num = buf.readUInt32BE(0);
        if (num > Math.pow(2, 53 - 32) - 1) {
          const error = this.createError(
            RangeError,
            "Unsupported WebSocket frame: payload length > 2^53 - 1",
            false,
            1009,
            "WS_ERR_UNSUPPORTED_DATA_PAYLOAD_LENGTH"
          );
          cb(error);
          return;
        }
        this._payloadLength = num * Math.pow(2, 32) + buf.readUInt32BE(4);
        this.haveLength(cb);
      }
      /**
       * Payload length has been read.
       *
       * @param {Function} cb Callback
       * @private
       */
      haveLength(cb) {
        if (this._payloadLength && this._opcode < 8) {
          this._totalPayloadLength += this._payloadLength;
          if (this._totalPayloadLength > this._maxPayload && this._maxPayload > 0) {
            const error = this.createError(
              RangeError,
              "Max payload size exceeded",
              false,
              1009,
              "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
            );
            cb(error);
            return;
          }
        }
        if (this._masked) this._state = GET_MASK;
        else this._state = GET_DATA;
      }
      /**
       * Reads mask bytes.
       *
       * @private
       */
      getMask() {
        if (this._bufferedBytes < 4) {
          this._loop = false;
          return;
        }
        this._mask = this.consume(4);
        this._state = GET_DATA;
      }
      /**
       * Reads data bytes.
       *
       * @param {Function} cb Callback
       * @private
       */
      getData(cb) {
        let data = EMPTY_BUFFER;
        if (this._payloadLength) {
          if (this._bufferedBytes < this._payloadLength) {
            this._loop = false;
            return;
          }
          data = this.consume(this._payloadLength);
          if (this._masked && (this._mask[0] | this._mask[1] | this._mask[2] | this._mask[3]) !== 0) {
            unmask(data, this._mask);
          }
        }
        if (this._opcode > 7) {
          this.controlMessage(data, cb);
          return;
        }
        if (this._compressed) {
          this._state = INFLATING;
          this.decompress(data, cb);
          return;
        }
        if (data.length) {
          this._messageLength = this._totalPayloadLength;
          this._fragments.push(data);
        }
        this.dataMessage(cb);
      }
      /**
       * Decompresses data.
       *
       * @param {Buffer} data Compressed data
       * @param {Function} cb Callback
       * @private
       */
      decompress(data, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        perMessageDeflate.decompress(data, this._fin, (err, buf) => {
          if (err) return cb(err);
          if (buf.length) {
            this._messageLength += buf.length;
            if (this._messageLength > this._maxPayload && this._maxPayload > 0) {
              const error = this.createError(
                RangeError,
                "Max payload size exceeded",
                false,
                1009,
                "WS_ERR_UNSUPPORTED_MESSAGE_LENGTH"
              );
              cb(error);
              return;
            }
            this._fragments.push(buf);
          }
          this.dataMessage(cb);
          if (this._state === GET_INFO) this.startLoop(cb);
        });
      }
      /**
       * Handles a data message.
       *
       * @param {Function} cb Callback
       * @private
       */
      dataMessage(cb) {
        if (!this._fin) {
          this._state = GET_INFO;
          return;
        }
        const messageLength = this._messageLength;
        const fragments = this._fragments;
        this._totalPayloadLength = 0;
        this._messageLength = 0;
        this._fragmented = 0;
        this._fragments = [];
        if (this._opcode === 2) {
          let data;
          if (this._binaryType === "nodebuffer") {
            data = concat(fragments, messageLength);
          } else if (this._binaryType === "arraybuffer") {
            data = toArrayBuffer(concat(fragments, messageLength));
          } else if (this._binaryType === "blob") {
            data = new Blob(fragments);
          } else {
            data = fragments;
          }
          if (this._allowSynchronousEvents) {
            this.emit("message", data, true);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", data, true);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        } else {
          const buf = concat(fragments, messageLength);
          if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
            const error = this.createError(
              Error,
              "invalid UTF-8 sequence",
              true,
              1007,
              "WS_ERR_INVALID_UTF8"
            );
            cb(error);
            return;
          }
          if (this._state === INFLATING || this._allowSynchronousEvents) {
            this.emit("message", buf, false);
            this._state = GET_INFO;
          } else {
            this._state = DEFER_EVENT;
            setImmediate(() => {
              this.emit("message", buf, false);
              this._state = GET_INFO;
              this.startLoop(cb);
            });
          }
        }
      }
      /**
       * Handles a control message.
       *
       * @param {Buffer} data Data to handle
       * @return {(Error|RangeError|undefined)} A possible error
       * @private
       */
      controlMessage(data, cb) {
        if (this._opcode === 8) {
          if (data.length === 0) {
            this._loop = false;
            this.emit("conclude", 1005, EMPTY_BUFFER);
            this.end();
          } else {
            const code = data.readUInt16BE(0);
            if (!isValidStatusCode(code)) {
              const error = this.createError(
                RangeError,
                `invalid status code ${code}`,
                true,
                1002,
                "WS_ERR_INVALID_CLOSE_CODE"
              );
              cb(error);
              return;
            }
            const buf = new FastBuffer(
              data.buffer,
              data.byteOffset + 2,
              data.length - 2
            );
            if (!this._skipUTF8Validation && !isValidUTF8(buf)) {
              const error = this.createError(
                Error,
                "invalid UTF-8 sequence",
                true,
                1007,
                "WS_ERR_INVALID_UTF8"
              );
              cb(error);
              return;
            }
            this._loop = false;
            this.emit("conclude", code, buf);
            this.end();
          }
          this._state = GET_INFO;
          return;
        }
        if (this._allowSynchronousEvents) {
          this.emit(this._opcode === 9 ? "ping" : "pong", data);
          this._state = GET_INFO;
        } else {
          this._state = DEFER_EVENT;
          setImmediate(() => {
            this.emit(this._opcode === 9 ? "ping" : "pong", data);
            this._state = GET_INFO;
            this.startLoop(cb);
          });
        }
      }
      /**
       * Builds an error object.
       *
       * @param {function(new:Error|RangeError)} ErrorCtor The error constructor
       * @param {String} message The error message
       * @param {Boolean} prefix Specifies whether or not to add a default prefix to
       *     `message`
       * @param {Number} statusCode The status code
       * @param {String} errorCode The exposed error code
       * @return {(Error|RangeError)} The error
       * @private
       */
      createError(ErrorCtor, message, prefix, statusCode, errorCode2) {
        this._loop = false;
        this._errored = true;
        const err = new ErrorCtor(
          prefix ? `Invalid WebSocket frame: ${message}` : message
        );
        Error.captureStackTrace(err, this.createError);
        err.code = errorCode2;
        err[kStatusCode] = statusCode;
        return err;
      }
    };
    module.exports = Receiver2;
  }
});

// ../node_modules/ws/lib/sender.js
var require_sender = __commonJS({
  "../node_modules/ws/lib/sender.js"(exports, module) {
    "use strict";
    var { Duplex } = __require("stream");
    var { randomFillSync } = __require("crypto");
    var PerMessageDeflate = require_permessage_deflate();
    var { EMPTY_BUFFER, kWebSocket, NOOP } = require_constants();
    var { isBlob, isValidStatusCode } = require_validation();
    var { mask: applyMask, toBuffer } = require_buffer_util();
    var kByteLength = /* @__PURE__ */ Symbol("kByteLength");
    var maskBuffer = Buffer.alloc(4);
    var RANDOM_POOL_SIZE = 8 * 1024;
    var randomPool;
    var randomPoolPointer = RANDOM_POOL_SIZE;
    var DEFAULT = 0;
    var DEFLATING = 1;
    var GET_BLOB_DATA = 2;
    var Sender2 = class _Sender {
      /**
       * Creates a Sender instance.
       *
       * @param {Duplex} socket The connection socket
       * @param {Object} [extensions] An object containing the negotiated extensions
       * @param {Function} [generateMask] The function used to generate the masking
       *     key
       */
      constructor(socket, extensions, generateMask) {
        this._extensions = extensions || {};
        if (generateMask) {
          this._generateMask = generateMask;
          this._maskBuffer = Buffer.alloc(4);
        }
        this._socket = socket;
        this._firstFragment = true;
        this._compress = false;
        this._bufferedBytes = 0;
        this._queue = [];
        this._state = DEFAULT;
        this.onerror = NOOP;
        this[kWebSocket] = void 0;
      }
      /**
       * Frames a piece of data according to the HyBi WebSocket protocol.
       *
       * @param {(Buffer|String)} data The data to frame
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @return {(Buffer|String)[]} The framed data
       * @public
       */
      static frame(data, options) {
        let mask;
        let merge = false;
        let offset = 2;
        let skipMasking = false;
        if (options.mask) {
          mask = options.maskBuffer || maskBuffer;
          if (options.generateMask) {
            options.generateMask(mask);
          } else {
            if (randomPoolPointer === RANDOM_POOL_SIZE) {
              if (randomPool === void 0) {
                randomPool = Buffer.alloc(RANDOM_POOL_SIZE);
              }
              randomFillSync(randomPool, 0, RANDOM_POOL_SIZE);
              randomPoolPointer = 0;
            }
            mask[0] = randomPool[randomPoolPointer++];
            mask[1] = randomPool[randomPoolPointer++];
            mask[2] = randomPool[randomPoolPointer++];
            mask[3] = randomPool[randomPoolPointer++];
          }
          skipMasking = (mask[0] | mask[1] | mask[2] | mask[3]) === 0;
          offset = 6;
        }
        let dataLength;
        if (typeof data === "string") {
          if ((!options.mask || skipMasking) && options[kByteLength] !== void 0) {
            dataLength = options[kByteLength];
          } else {
            data = Buffer.from(data);
            dataLength = data.length;
          }
        } else {
          dataLength = data.length;
          merge = options.mask && options.readOnly && !skipMasking;
        }
        let payloadLength = dataLength;
        if (dataLength >= 65536) {
          offset += 8;
          payloadLength = 127;
        } else if (dataLength > 125) {
          offset += 2;
          payloadLength = 126;
        }
        const target = Buffer.allocUnsafe(merge ? dataLength + offset : offset);
        target[0] = options.fin ? options.opcode | 128 : options.opcode;
        if (options.rsv1) target[0] |= 64;
        target[1] = payloadLength;
        if (payloadLength === 126) {
          target.writeUInt16BE(dataLength, 2);
        } else if (payloadLength === 127) {
          target[2] = target[3] = 0;
          target.writeUIntBE(dataLength, 4, 6);
        }
        if (!options.mask) return [target, data];
        target[1] |= 128;
        target[offset - 4] = mask[0];
        target[offset - 3] = mask[1];
        target[offset - 2] = mask[2];
        target[offset - 1] = mask[3];
        if (skipMasking) return [target, data];
        if (merge) {
          applyMask(data, mask, target, offset, dataLength);
          return [target];
        }
        applyMask(data, mask, data, 0, dataLength);
        return [target, data];
      }
      /**
       * Sends a close message to the other peer.
       *
       * @param {Number} [code] The status code component of the body
       * @param {(String|Buffer)} [data] The message component of the body
       * @param {Boolean} [mask=false] Specifies whether or not to mask the message
       * @param {Function} [cb] Callback
       * @public
       */
      close(code, data, mask, cb) {
        let buf;
        if (code === void 0) {
          buf = EMPTY_BUFFER;
        } else if (typeof code !== "number" || !isValidStatusCode(code)) {
          throw new TypeError("First argument must be a valid error code number");
        } else if (data === void 0 || !data.length) {
          buf = Buffer.allocUnsafe(2);
          buf.writeUInt16BE(code, 0);
        } else {
          const length = Buffer.byteLength(data);
          if (length > 123) {
            throw new RangeError("The message must not be greater than 123 bytes");
          }
          buf = Buffer.allocUnsafe(2 + length);
          buf.writeUInt16BE(code, 0);
          if (typeof data === "string") {
            buf.write(data, 2);
          } else {
            buf.set(data, 2);
          }
        }
        const options = {
          [kByteLength]: buf.length,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 8,
          readOnly: false,
          rsv1: false
        };
        if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, buf, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(buf, options), cb);
        }
      }
      /**
       * Sends a ping message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      ping(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 9,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a pong message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Boolean} [mask=false] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback
       * @public
       */
      pong(data, mask, cb) {
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (byteLength > 125) {
          throw new RangeError("The data size must not be greater than 125 bytes");
        }
        const options = {
          [kByteLength]: byteLength,
          fin: true,
          generateMask: this._generateMask,
          mask,
          maskBuffer: this._maskBuffer,
          opcode: 10,
          readOnly,
          rsv1: false
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, false, options, cb]);
          } else {
            this.getBlobData(data, false, options, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, false, options, cb]);
        } else {
          this.sendFrame(_Sender.frame(data, options), cb);
        }
      }
      /**
       * Sends a data message to the other peer.
       *
       * @param {*} data The message to send
       * @param {Object} options Options object
       * @param {Boolean} [options.binary=false] Specifies whether `data` is binary
       *     or text
       * @param {Boolean} [options.compress=false] Specifies whether or not to
       *     compress `data`
       * @param {Boolean} [options.fin=false] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Function} [cb] Callback
       * @public
       */
      send(data, options, cb) {
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        let opcode = options.binary ? 2 : 1;
        let rsv1 = options.compress;
        let byteLength;
        let readOnly;
        if (typeof data === "string") {
          byteLength = Buffer.byteLength(data);
          readOnly = false;
        } else if (isBlob(data)) {
          byteLength = data.size;
          readOnly = false;
        } else {
          data = toBuffer(data);
          byteLength = data.length;
          readOnly = toBuffer.readOnly;
        }
        if (this._firstFragment) {
          this._firstFragment = false;
          if (rsv1 && perMessageDeflate && perMessageDeflate.params[perMessageDeflate._isServer ? "server_no_context_takeover" : "client_no_context_takeover"]) {
            rsv1 = byteLength >= perMessageDeflate._threshold;
          }
          this._compress = rsv1;
        } else {
          rsv1 = false;
          opcode = 0;
        }
        if (options.fin) this._firstFragment = true;
        const opts = {
          [kByteLength]: byteLength,
          fin: options.fin,
          generateMask: this._generateMask,
          mask: options.mask,
          maskBuffer: this._maskBuffer,
          opcode,
          readOnly,
          rsv1
        };
        if (isBlob(data)) {
          if (this._state !== DEFAULT) {
            this.enqueue([this.getBlobData, data, this._compress, opts, cb]);
          } else {
            this.getBlobData(data, this._compress, opts, cb);
          }
        } else if (this._state !== DEFAULT) {
          this.enqueue([this.dispatch, data, this._compress, opts, cb]);
        } else {
          this.dispatch(data, this._compress, opts, cb);
        }
      }
      /**
       * Gets the contents of a blob as binary data.
       *
       * @param {Blob} blob The blob
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     the data
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      getBlobData(blob, compress, options, cb) {
        this._bufferedBytes += options[kByteLength];
        this._state = GET_BLOB_DATA;
        blob.arrayBuffer().then((arrayBuffer) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while the blob was being read"
            );
            process.nextTick(callCallbacks, this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          const data = toBuffer(arrayBuffer);
          if (!compress) {
            this._state = DEFAULT;
            this.sendFrame(_Sender.frame(data, options), cb);
            this.dequeue();
          } else {
            this.dispatch(data, compress, options, cb);
          }
        }).catch((err) => {
          process.nextTick(onError, this, err, cb);
        });
      }
      /**
       * Dispatches a message.
       *
       * @param {(Buffer|String)} data The message to send
       * @param {Boolean} [compress=false] Specifies whether or not to compress
       *     `data`
       * @param {Object} options Options object
       * @param {Boolean} [options.fin=false] Specifies whether or not to set the
       *     FIN bit
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Boolean} [options.mask=false] Specifies whether or not to mask
       *     `data`
       * @param {Buffer} [options.maskBuffer] The buffer used to store the masking
       *     key
       * @param {Number} options.opcode The opcode
       * @param {Boolean} [options.readOnly=false] Specifies whether `data` can be
       *     modified
       * @param {Boolean} [options.rsv1=false] Specifies whether or not to set the
       *     RSV1 bit
       * @param {Function} [cb] Callback
       * @private
       */
      dispatch(data, compress, options, cb) {
        if (!compress) {
          this.sendFrame(_Sender.frame(data, options), cb);
          return;
        }
        const perMessageDeflate = this._extensions[PerMessageDeflate.extensionName];
        this._bufferedBytes += options[kByteLength];
        this._state = DEFLATING;
        perMessageDeflate.compress(data, options.fin, (_, buf) => {
          if (this._socket.destroyed) {
            const err = new Error(
              "The socket was closed while data was being compressed"
            );
            callCallbacks(this, err, cb);
            return;
          }
          this._bufferedBytes -= options[kByteLength];
          this._state = DEFAULT;
          options.readOnly = false;
          this.sendFrame(_Sender.frame(buf, options), cb);
          this.dequeue();
        });
      }
      /**
       * Executes queued send operations.
       *
       * @private
       */
      dequeue() {
        while (this._state === DEFAULT && this._queue.length) {
          const params = this._queue.shift();
          this._bufferedBytes -= params[3][kByteLength];
          Reflect.apply(params[0], this, params.slice(1));
        }
      }
      /**
       * Enqueues a send operation.
       *
       * @param {Array} params Send operation parameters.
       * @private
       */
      enqueue(params) {
        this._bufferedBytes += params[3][kByteLength];
        this._queue.push(params);
      }
      /**
       * Sends a frame.
       *
       * @param {(Buffer | String)[]} list The frame to send
       * @param {Function} [cb] Callback
       * @private
       */
      sendFrame(list, cb) {
        if (list.length === 2) {
          this._socket.cork();
          this._socket.write(list[0]);
          this._socket.write(list[1], cb);
          this._socket.uncork();
        } else {
          this._socket.write(list[0], cb);
        }
      }
    };
    module.exports = Sender2;
    function callCallbacks(sender, err, cb) {
      if (typeof cb === "function") cb(err);
      for (let i = 0; i < sender._queue.length; i++) {
        const params = sender._queue[i];
        const callback = params[params.length - 1];
        if (typeof callback === "function") callback(err);
      }
    }
    function onError(sender, err, cb) {
      callCallbacks(sender, err, cb);
      sender.onerror(err);
    }
  }
});

// ../node_modules/ws/lib/event-target.js
var require_event_target = __commonJS({
  "../node_modules/ws/lib/event-target.js"(exports, module) {
    "use strict";
    var { kForOnEventAttribute, kListener } = require_constants();
    var kCode = /* @__PURE__ */ Symbol("kCode");
    var kData = /* @__PURE__ */ Symbol("kData");
    var kError = /* @__PURE__ */ Symbol("kError");
    var kMessage = /* @__PURE__ */ Symbol("kMessage");
    var kReason = /* @__PURE__ */ Symbol("kReason");
    var kTarget = /* @__PURE__ */ Symbol("kTarget");
    var kType = /* @__PURE__ */ Symbol("kType");
    var kWasClean = /* @__PURE__ */ Symbol("kWasClean");
    var Event = class {
      /**
       * Create a new `Event`.
       *
       * @param {String} type The name of the event
       * @throws {TypeError} If the `type` argument is not specified
       */
      constructor(type) {
        this[kTarget] = null;
        this[kType] = type;
      }
      /**
       * @type {*}
       */
      get target() {
        return this[kTarget];
      }
      /**
       * @type {String}
       */
      get type() {
        return this[kType];
      }
    };
    Object.defineProperty(Event.prototype, "target", { enumerable: true });
    Object.defineProperty(Event.prototype, "type", { enumerable: true });
    var CloseEvent = class extends Event {
      /**
       * Create a new `CloseEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {Number} [options.code=0] The status code explaining why the
       *     connection was closed
       * @param {String} [options.reason=''] A human-readable string explaining why
       *     the connection was closed
       * @param {Boolean} [options.wasClean=false] Indicates whether or not the
       *     connection was cleanly closed
       */
      constructor(type, options = {}) {
        super(type);
        this[kCode] = options.code === void 0 ? 0 : options.code;
        this[kReason] = options.reason === void 0 ? "" : options.reason;
        this[kWasClean] = options.wasClean === void 0 ? false : options.wasClean;
      }
      /**
       * @type {Number}
       */
      get code() {
        return this[kCode];
      }
      /**
       * @type {String}
       */
      get reason() {
        return this[kReason];
      }
      /**
       * @type {Boolean}
       */
      get wasClean() {
        return this[kWasClean];
      }
    };
    Object.defineProperty(CloseEvent.prototype, "code", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "reason", { enumerable: true });
    Object.defineProperty(CloseEvent.prototype, "wasClean", { enumerable: true });
    var ErrorEvent = class extends Event {
      /**
       * Create a new `ErrorEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.error=null] The error that generated this event
       * @param {String} [options.message=''] The error message
       */
      constructor(type, options = {}) {
        super(type);
        this[kError] = options.error === void 0 ? null : options.error;
        this[kMessage] = options.message === void 0 ? "" : options.message;
      }
      /**
       * @type {*}
       */
      get error() {
        return this[kError];
      }
      /**
       * @type {String}
       */
      get message() {
        return this[kMessage];
      }
    };
    Object.defineProperty(ErrorEvent.prototype, "error", { enumerable: true });
    Object.defineProperty(ErrorEvent.prototype, "message", { enumerable: true });
    var MessageEvent = class extends Event {
      /**
       * Create a new `MessageEvent`.
       *
       * @param {String} type The name of the event
       * @param {Object} [options] A dictionary object that allows for setting
       *     attributes via object members of the same name
       * @param {*} [options.data=null] The message content
       */
      constructor(type, options = {}) {
        super(type);
        this[kData] = options.data === void 0 ? null : options.data;
      }
      /**
       * @type {*}
       */
      get data() {
        return this[kData];
      }
    };
    Object.defineProperty(MessageEvent.prototype, "data", { enumerable: true });
    var EventTarget = {
      /**
       * Register an event listener.
       *
       * @param {String} type A string representing the event type to listen for
       * @param {(Function|Object)} handler The listener to add
       * @param {Object} [options] An options object specifies characteristics about
       *     the event listener
       * @param {Boolean} [options.once=false] A `Boolean` indicating that the
       *     listener should be invoked at most once after being added. If `true`,
       *     the listener would be automatically removed when invoked.
       * @public
       */
      addEventListener(type, handler, options = {}) {
        for (const listener of this.listeners(type)) {
          if (!options[kForOnEventAttribute] && listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            return;
          }
        }
        let wrapper;
        if (type === "message") {
          wrapper = function onMessage(data, isBinary) {
            const event = new MessageEvent("message", {
              data: isBinary ? data : data.toString()
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "close") {
          wrapper = function onClose(code, message) {
            const event = new CloseEvent("close", {
              code,
              reason: message.toString(),
              wasClean: this._closeFrameReceived && this._closeFrameSent
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "error") {
          wrapper = function onError(error) {
            const event = new ErrorEvent("error", {
              error,
              message: error.message
            });
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else if (type === "open") {
          wrapper = function onOpen() {
            const event = new Event("open");
            event[kTarget] = this;
            callListener(handler, this, event);
          };
        } else {
          return;
        }
        wrapper[kForOnEventAttribute] = !!options[kForOnEventAttribute];
        wrapper[kListener] = handler;
        if (options.once) {
          this.once(type, wrapper);
        } else {
          this.on(type, wrapper);
        }
      },
      /**
       * Remove an event listener.
       *
       * @param {String} type A string representing the event type to remove
       * @param {(Function|Object)} handler The listener to remove
       * @public
       */
      removeEventListener(type, handler) {
        for (const listener of this.listeners(type)) {
          if (listener[kListener] === handler && !listener[kForOnEventAttribute]) {
            this.removeListener(type, listener);
            break;
          }
        }
      }
    };
    module.exports = {
      CloseEvent,
      ErrorEvent,
      Event,
      EventTarget,
      MessageEvent
    };
    function callListener(listener, thisArg, event) {
      if (typeof listener === "object" && listener.handleEvent) {
        listener.handleEvent.call(listener, event);
      } else {
        listener.call(thisArg, event);
      }
    }
  }
});

// ../node_modules/ws/lib/extension.js
var require_extension = __commonJS({
  "../node_modules/ws/lib/extension.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function push(dest, name, elem) {
      if (dest[name] === void 0) dest[name] = [elem];
      else dest[name].push(elem);
    }
    function parse(header) {
      const offers = /* @__PURE__ */ Object.create(null);
      let params = /* @__PURE__ */ Object.create(null);
      let mustUnescape = false;
      let isEscaping = false;
      let inQuotes = false;
      let extensionName;
      let paramName;
      let start = -1;
      let code = -1;
      let end = -1;
      let i = 0;
      for (; i < header.length; i++) {
        code = header.charCodeAt(i);
        if (extensionName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (i !== 0 && (code === 32 || code === 9)) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            const name = header.slice(start, end);
            if (code === 44) {
              push(offers, name, params);
              params = /* @__PURE__ */ Object.create(null);
            } else {
              extensionName = name;
            }
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else if (paramName === void 0) {
          if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (code === 32 || code === 9) {
            if (end === -1 && start !== -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            push(params, header.slice(start, end), true);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            start = end = -1;
          } else if (code === 61 && start !== -1 && end === -1) {
            paramName = header.slice(start, i);
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        } else {
          if (isEscaping) {
            if (tokenChars[code] !== 1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (start === -1) start = i;
            else if (!mustUnescape) mustUnescape = true;
            isEscaping = false;
          } else if (inQuotes) {
            if (tokenChars[code] === 1) {
              if (start === -1) start = i;
            } else if (code === 34 && start !== -1) {
              inQuotes = false;
              end = i;
            } else if (code === 92) {
              isEscaping = true;
            } else {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
          } else if (code === 34 && header.charCodeAt(i - 1) === 61) {
            inQuotes = true;
          } else if (end === -1 && tokenChars[code] === 1) {
            if (start === -1) start = i;
          } else if (start !== -1 && (code === 32 || code === 9)) {
            if (end === -1) end = i;
          } else if (code === 59 || code === 44) {
            if (start === -1) {
              throw new SyntaxError(`Unexpected character at index ${i}`);
            }
            if (end === -1) end = i;
            let value = header.slice(start, end);
            if (mustUnescape) {
              value = value.replace(/\\/g, "");
              mustUnescape = false;
            }
            push(params, paramName, value);
            if (code === 44) {
              push(offers, extensionName, params);
              params = /* @__PURE__ */ Object.create(null);
              extensionName = void 0;
            }
            paramName = void 0;
            start = end = -1;
          } else {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
        }
      }
      if (start === -1 || inQuotes || code === 32 || code === 9) {
        throw new SyntaxError("Unexpected end of input");
      }
      if (end === -1) end = i;
      const token = header.slice(start, end);
      if (extensionName === void 0) {
        push(offers, token, params);
      } else {
        if (paramName === void 0) {
          push(params, token, true);
        } else if (mustUnescape) {
          push(params, paramName, token.replace(/\\/g, ""));
        } else {
          push(params, paramName, token);
        }
        push(offers, extensionName, params);
      }
      return offers;
    }
    function format(extensions) {
      return Object.keys(extensions).map((extension) => {
        let configurations = extensions[extension];
        if (!Array.isArray(configurations)) configurations = [configurations];
        return configurations.map((params) => {
          return [extension].concat(
            Object.keys(params).map((k) => {
              let values = params[k];
              if (!Array.isArray(values)) values = [values];
              return values.map((v) => v === true ? k : `${k}=${v}`).join("; ");
            })
          ).join("; ");
        }).join(", ");
      }).join(", ");
    }
    module.exports = { format, parse };
  }
});

// ../node_modules/ws/lib/websocket.js
var require_websocket = __commonJS({
  "../node_modules/ws/lib/websocket.js"(exports, module) {
    "use strict";
    var EventEmitter = __require("events");
    var https = __require("https");
    var http = __require("http");
    var net = __require("net");
    var tls = __require("tls");
    var { randomBytes, createHash: createHash2 } = __require("crypto");
    var { Duplex, Readable } = __require("stream");
    var { URL } = __require("url");
    var PerMessageDeflate = require_permessage_deflate();
    var Receiver2 = require_receiver();
    var Sender2 = require_sender();
    var { isBlob } = require_validation();
    var {
      BINARY_TYPES,
      CLOSE_TIMEOUT,
      EMPTY_BUFFER,
      GUID,
      kForOnEventAttribute,
      kListener,
      kStatusCode,
      kWebSocket,
      NOOP
    } = require_constants();
    var {
      EventTarget: { addEventListener, removeEventListener }
    } = require_event_target();
    var { format, parse } = require_extension();
    var { toBuffer } = require_buffer_util();
    var kAborted = /* @__PURE__ */ Symbol("kAborted");
    var protocolVersions = [8, 13];
    var readyStates = ["CONNECTING", "OPEN", "CLOSING", "CLOSED"];
    var subprotocolRegex = /^[!#$%&'*+\-.0-9A-Z^_`|a-z~]+$/;
    var WebSocket2 = class _WebSocket extends EventEmitter {
      /**
       * Create a new `WebSocket`.
       *
       * @param {(String|URL)} address The URL to which to connect
       * @param {(String|String[])} [protocols] The subprotocols
       * @param {Object} [options] Connection options
       */
      constructor(address, protocols, options) {
        super();
        this._binaryType = BINARY_TYPES[0];
        this._closeCode = 1006;
        this._closeFrameReceived = false;
        this._closeFrameSent = false;
        this._closeMessage = EMPTY_BUFFER;
        this._closeTimer = null;
        this._errorEmitted = false;
        this._extensions = {};
        this._paused = false;
        this._protocol = "";
        this._readyState = _WebSocket.CONNECTING;
        this._receiver = null;
        this._sender = null;
        this._socket = null;
        if (address !== null) {
          this._bufferedAmount = 0;
          this._isServer = false;
          this._redirects = 0;
          if (protocols === void 0) {
            protocols = [];
          } else if (!Array.isArray(protocols)) {
            if (typeof protocols === "object" && protocols !== null) {
              options = protocols;
              protocols = [];
            } else {
              protocols = [protocols];
            }
          }
          initAsClient(this, address, protocols, options);
        } else {
          this._autoPong = options.autoPong;
          this._closeTimeout = options.closeTimeout;
          this._isServer = true;
        }
      }
      /**
       * For historical reasons, the custom "nodebuffer" type is used by the default
       * instead of "blob".
       *
       * @type {String}
       */
      get binaryType() {
        return this._binaryType;
      }
      set binaryType(type) {
        if (!BINARY_TYPES.includes(type)) return;
        this._binaryType = type;
        if (this._receiver) this._receiver._binaryType = type;
      }
      /**
       * @type {Number}
       */
      get bufferedAmount() {
        if (!this._socket) return this._bufferedAmount;
        return this._socket._writableState.length + this._sender._bufferedBytes;
      }
      /**
       * @type {String}
       */
      get extensions() {
        return Object.keys(this._extensions).join();
      }
      /**
       * @type {Boolean}
       */
      get isPaused() {
        return this._paused;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onclose() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onerror() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onopen() {
        return null;
      }
      /**
       * @type {Function}
       */
      /* istanbul ignore next */
      get onmessage() {
        return null;
      }
      /**
       * @type {String}
       */
      get protocol() {
        return this._protocol;
      }
      /**
       * @type {Number}
       */
      get readyState() {
        return this._readyState;
      }
      /**
       * @type {String}
       */
      get url() {
        return this._url;
      }
      /**
       * Set up the socket and the internal resources.
       *
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Object} options Options object
       * @param {Boolean} [options.allowSynchronousEvents=false] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Function} [options.generateMask] The function used to generate the
       *     masking key
       * @param {Number} [options.maxPayload=0] The maximum allowed message size
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @private
       */
      setSocket(socket, head, options) {
        const receiver = new Receiver2({
          allowSynchronousEvents: options.allowSynchronousEvents,
          binaryType: this.binaryType,
          extensions: this._extensions,
          isServer: this._isServer,
          maxPayload: options.maxPayload,
          skipUTF8Validation: options.skipUTF8Validation
        });
        const sender = new Sender2(socket, this._extensions, options.generateMask);
        this._receiver = receiver;
        this._sender = sender;
        this._socket = socket;
        receiver[kWebSocket] = this;
        sender[kWebSocket] = this;
        socket[kWebSocket] = this;
        receiver.on("conclude", receiverOnConclude);
        receiver.on("drain", receiverOnDrain);
        receiver.on("error", receiverOnError);
        receiver.on("message", receiverOnMessage);
        receiver.on("ping", receiverOnPing);
        receiver.on("pong", receiverOnPong);
        sender.onerror = senderOnError;
        if (socket.setTimeout) socket.setTimeout(0);
        if (socket.setNoDelay) socket.setNoDelay();
        if (head.length > 0) socket.unshift(head);
        socket.on("close", socketOnClose);
        socket.on("data", socketOnData);
        socket.on("end", socketOnEnd);
        socket.on("error", socketOnError);
        this._readyState = _WebSocket.OPEN;
        this.emit("open");
      }
      /**
       * Emit the `'close'` event.
       *
       * @private
       */
      emitClose() {
        if (!this._socket) {
          this._readyState = _WebSocket.CLOSED;
          this.emit("close", this._closeCode, this._closeMessage);
          return;
        }
        if (this._extensions[PerMessageDeflate.extensionName]) {
          this._extensions[PerMessageDeflate.extensionName].cleanup();
        }
        this._receiver.removeAllListeners();
        this._readyState = _WebSocket.CLOSED;
        this.emit("close", this._closeCode, this._closeMessage);
      }
      /**
       * Start a closing handshake.
       *
       *          +----------+   +-----------+   +----------+
       *     - - -|ws.close()|-->|close frame|-->|ws.close()|- - -
       *    |     +----------+   +-----------+   +----------+     |
       *          +----------+   +-----------+         |
       * CLOSING  |ws.close()|<--|close frame|<--+-----+       CLOSING
       *          +----------+   +-----------+   |
       *    |           |                        |   +---+        |
       *                +------------------------+-->|fin| - - - -
       *    |         +---+                      |   +---+
       *     - - - - -|fin|<---------------------+
       *              +---+
       *
       * @param {Number} [code] Status code explaining why the connection is closing
       * @param {(String|Buffer)} [data] The reason why the connection is
       *     closing
       * @public
       */
      close(code, data) {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this.readyState === _WebSocket.CLOSING) {
          if (this._closeFrameSent && (this._closeFrameReceived || this._receiver._writableState.errorEmitted)) {
            this._socket.end();
          }
          return;
        }
        this._readyState = _WebSocket.CLOSING;
        this._sender.close(code, data, !this._isServer, (err) => {
          if (err) return;
          this._closeFrameSent = true;
          if (this._closeFrameReceived || this._receiver._writableState.errorEmitted) {
            this._socket.end();
          }
        });
        setCloseTimer(this);
      }
      /**
       * Pause the socket.
       *
       * @public
       */
      pause() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = true;
        this._socket.pause();
      }
      /**
       * Send a ping.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the ping is sent
       * @public
       */
      ping(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.ping(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Send a pong.
       *
       * @param {*} [data] The data to send
       * @param {Boolean} [mask] Indicates whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when the pong is sent
       * @public
       */
      pong(data, mask, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof data === "function") {
          cb = data;
          data = mask = void 0;
        } else if (typeof mask === "function") {
          cb = mask;
          mask = void 0;
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        if (mask === void 0) mask = !this._isServer;
        this._sender.pong(data || EMPTY_BUFFER, mask, cb);
      }
      /**
       * Resume the socket.
       *
       * @public
       */
      resume() {
        if (this.readyState === _WebSocket.CONNECTING || this.readyState === _WebSocket.CLOSED) {
          return;
        }
        this._paused = false;
        if (!this._receiver._writableState.needDrain) this._socket.resume();
      }
      /**
       * Send a data message.
       *
       * @param {*} data The message to send
       * @param {Object} [options] Options object
       * @param {Boolean} [options.binary] Specifies whether `data` is binary or
       *     text
       * @param {Boolean} [options.compress] Specifies whether or not to compress
       *     `data`
       * @param {Boolean} [options.fin=true] Specifies whether the fragment is the
       *     last one
       * @param {Boolean} [options.mask] Specifies whether or not to mask `data`
       * @param {Function} [cb] Callback which is executed when data is written out
       * @public
       */
      send(data, options, cb) {
        if (this.readyState === _WebSocket.CONNECTING) {
          throw new Error("WebSocket is not open: readyState 0 (CONNECTING)");
        }
        if (typeof options === "function") {
          cb = options;
          options = {};
        }
        if (typeof data === "number") data = data.toString();
        if (this.readyState !== _WebSocket.OPEN) {
          sendAfterClose(this, data, cb);
          return;
        }
        const opts = {
          binary: typeof data !== "string",
          mask: !this._isServer,
          compress: true,
          fin: true,
          ...options
        };
        if (!this._extensions[PerMessageDeflate.extensionName]) {
          opts.compress = false;
        }
        this._sender.send(data || EMPTY_BUFFER, opts, cb);
      }
      /**
       * Forcibly close the connection.
       *
       * @public
       */
      terminate() {
        if (this.readyState === _WebSocket.CLOSED) return;
        if (this.readyState === _WebSocket.CONNECTING) {
          const msg = "WebSocket was closed before the connection was established";
          abortHandshake(this, this._req, msg);
          return;
        }
        if (this._socket) {
          this._readyState = _WebSocket.CLOSING;
          this._socket.destroy();
        }
      }
    };
    Object.defineProperty(WebSocket2, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2.prototype, "CONNECTING", {
      enumerable: true,
      value: readyStates.indexOf("CONNECTING")
    });
    Object.defineProperty(WebSocket2, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2.prototype, "OPEN", {
      enumerable: true,
      value: readyStates.indexOf("OPEN")
    });
    Object.defineProperty(WebSocket2, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSING", {
      enumerable: true,
      value: readyStates.indexOf("CLOSING")
    });
    Object.defineProperty(WebSocket2, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    Object.defineProperty(WebSocket2.prototype, "CLOSED", {
      enumerable: true,
      value: readyStates.indexOf("CLOSED")
    });
    [
      "binaryType",
      "bufferedAmount",
      "extensions",
      "isPaused",
      "protocol",
      "readyState",
      "url"
    ].forEach((property) => {
      Object.defineProperty(WebSocket2.prototype, property, { enumerable: true });
    });
    ["open", "error", "close", "message"].forEach((method) => {
      Object.defineProperty(WebSocket2.prototype, `on${method}`, {
        enumerable: true,
        get() {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) return listener[kListener];
          }
          return null;
        },
        set(handler) {
          for (const listener of this.listeners(method)) {
            if (listener[kForOnEventAttribute]) {
              this.removeListener(method, listener);
              break;
            }
          }
          if (typeof handler !== "function") return;
          this.addEventListener(method, handler, {
            [kForOnEventAttribute]: true
          });
        }
      });
    });
    WebSocket2.prototype.addEventListener = addEventListener;
    WebSocket2.prototype.removeEventListener = removeEventListener;
    module.exports = WebSocket2;
    function initAsClient(websocket, address, protocols, options) {
      const opts = {
        allowSynchronousEvents: true,
        autoPong: true,
        closeTimeout: CLOSE_TIMEOUT,
        protocolVersion: protocolVersions[1],
        maxPayload: 100 * 1024 * 1024,
        skipUTF8Validation: false,
        perMessageDeflate: true,
        followRedirects: false,
        maxRedirects: 10,
        ...options,
        socketPath: void 0,
        hostname: void 0,
        protocol: void 0,
        timeout: void 0,
        method: "GET",
        host: void 0,
        path: void 0,
        port: void 0
      };
      websocket._autoPong = opts.autoPong;
      websocket._closeTimeout = opts.closeTimeout;
      if (!protocolVersions.includes(opts.protocolVersion)) {
        throw new RangeError(
          `Unsupported protocol version: ${opts.protocolVersion} (supported versions: ${protocolVersions.join(", ")})`
        );
      }
      let parsedUrl;
      if (address instanceof URL) {
        parsedUrl = address;
      } else {
        try {
          parsedUrl = new URL(address);
        } catch (e) {
          throw new SyntaxError(`Invalid URL: ${address}`);
        }
      }
      if (parsedUrl.protocol === "http:") {
        parsedUrl.protocol = "ws:";
      } else if (parsedUrl.protocol === "https:") {
        parsedUrl.protocol = "wss:";
      }
      websocket._url = parsedUrl.href;
      const isSecure = parsedUrl.protocol === "wss:";
      const isIpcUrl = parsedUrl.protocol === "ws+unix:";
      let invalidUrlMessage;
      if (parsedUrl.protocol !== "ws:" && !isSecure && !isIpcUrl) {
        invalidUrlMessage = `The URL's protocol must be one of "ws:", "wss:", "http:", "https:", or "ws+unix:"`;
      } else if (isIpcUrl && !parsedUrl.pathname) {
        invalidUrlMessage = "The URL's pathname is empty";
      } else if (parsedUrl.hash) {
        invalidUrlMessage = "The URL contains a fragment identifier";
      }
      if (invalidUrlMessage) {
        const err = new SyntaxError(invalidUrlMessage);
        if (websocket._redirects === 0) {
          throw err;
        } else {
          emitErrorAndClose(websocket, err);
          return;
        }
      }
      const defaultPort = isSecure ? 443 : 80;
      const key = randomBytes(16).toString("base64");
      const request = isSecure ? https.request : http.request;
      const protocolSet = /* @__PURE__ */ new Set();
      let perMessageDeflate;
      opts.createConnection = opts.createConnection || (isSecure ? tlsConnect : netConnect);
      opts.defaultPort = opts.defaultPort || defaultPort;
      opts.port = parsedUrl.port || defaultPort;
      opts.host = parsedUrl.hostname.startsWith("[") ? parsedUrl.hostname.slice(1, -1) : parsedUrl.hostname;
      opts.headers = {
        ...opts.headers,
        "Sec-WebSocket-Version": opts.protocolVersion,
        "Sec-WebSocket-Key": key,
        Connection: "Upgrade",
        Upgrade: "websocket"
      };
      opts.path = parsedUrl.pathname + parsedUrl.search;
      opts.timeout = opts.handshakeTimeout;
      if (opts.perMessageDeflate) {
        perMessageDeflate = new PerMessageDeflate(
          opts.perMessageDeflate !== true ? opts.perMessageDeflate : {},
          false,
          opts.maxPayload
        );
        opts.headers["Sec-WebSocket-Extensions"] = format({
          [PerMessageDeflate.extensionName]: perMessageDeflate.offer()
        });
      }
      if (protocols.length) {
        for (const protocol of protocols) {
          if (typeof protocol !== "string" || !subprotocolRegex.test(protocol) || protocolSet.has(protocol)) {
            throw new SyntaxError(
              "An invalid or duplicated subprotocol was specified"
            );
          }
          protocolSet.add(protocol);
        }
        opts.headers["Sec-WebSocket-Protocol"] = protocols.join(",");
      }
      if (opts.origin) {
        if (opts.protocolVersion < 13) {
          opts.headers["Sec-WebSocket-Origin"] = opts.origin;
        } else {
          opts.headers.Origin = opts.origin;
        }
      }
      if (parsedUrl.username || parsedUrl.password) {
        opts.auth = `${parsedUrl.username}:${parsedUrl.password}`;
      }
      if (isIpcUrl) {
        const parts = opts.path.split(":");
        opts.socketPath = parts[0];
        opts.path = parts[1];
      }
      let req;
      if (opts.followRedirects) {
        if (websocket._redirects === 0) {
          websocket._originalIpc = isIpcUrl;
          websocket._originalSecure = isSecure;
          websocket._originalHostOrSocketPath = isIpcUrl ? opts.socketPath : parsedUrl.host;
          const headers = options && options.headers;
          options = { ...options, headers: {} };
          if (headers) {
            for (const [key2, value] of Object.entries(headers)) {
              options.headers[key2.toLowerCase()] = value;
            }
          }
        } else if (websocket.listenerCount("redirect") === 0) {
          const isSameHost = isIpcUrl ? websocket._originalIpc ? opts.socketPath === websocket._originalHostOrSocketPath : false : websocket._originalIpc ? false : parsedUrl.host === websocket._originalHostOrSocketPath;
          if (!isSameHost || websocket._originalSecure && !isSecure) {
            delete opts.headers.authorization;
            delete opts.headers.cookie;
            if (!isSameHost) delete opts.headers.host;
            opts.auth = void 0;
          }
        }
        if (opts.auth && !options.headers.authorization) {
          options.headers.authorization = "Basic " + Buffer.from(opts.auth).toString("base64");
        }
        req = websocket._req = request(opts);
        if (websocket._redirects) {
          websocket.emit("redirect", websocket.url, req);
        }
      } else {
        req = websocket._req = request(opts);
      }
      if (opts.timeout) {
        req.on("timeout", () => {
          abortHandshake(websocket, req, "Opening handshake has timed out");
        });
      }
      req.on("error", (err) => {
        if (req === null || req[kAborted]) return;
        req = websocket._req = null;
        emitErrorAndClose(websocket, err);
      });
      req.on("response", (res) => {
        const location = res.headers.location;
        const statusCode = res.statusCode;
        if (location && opts.followRedirects && statusCode >= 300 && statusCode < 400) {
          if (++websocket._redirects > opts.maxRedirects) {
            abortHandshake(websocket, req, "Maximum redirects exceeded");
            return;
          }
          req.abort();
          let addr;
          try {
            addr = new URL(location, address);
          } catch (e) {
            const err = new SyntaxError(`Invalid URL: ${location}`);
            emitErrorAndClose(websocket, err);
            return;
          }
          initAsClient(websocket, addr, protocols, options);
        } else if (!websocket.emit("unexpected-response", req, res)) {
          abortHandshake(
            websocket,
            req,
            `Unexpected server response: ${res.statusCode}`
          );
        }
      });
      req.on("upgrade", (res, socket, head) => {
        websocket.emit("upgrade", res);
        if (websocket.readyState !== WebSocket2.CONNECTING) return;
        req = websocket._req = null;
        const upgrade = res.headers.upgrade;
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          abortHandshake(websocket, socket, "Invalid Upgrade header");
          return;
        }
        const digest = createHash2("sha1").update(key + GUID).digest("base64");
        if (res.headers["sec-websocket-accept"] !== digest) {
          abortHandshake(websocket, socket, "Invalid Sec-WebSocket-Accept header");
          return;
        }
        const serverProt = res.headers["sec-websocket-protocol"];
        let protError;
        if (serverProt !== void 0) {
          if (!protocolSet.size) {
            protError = "Server sent a subprotocol but none was requested";
          } else if (!protocolSet.has(serverProt)) {
            protError = "Server sent an invalid subprotocol";
          }
        } else if (protocolSet.size) {
          protError = "Server sent no subprotocol";
        }
        if (protError) {
          abortHandshake(websocket, socket, protError);
          return;
        }
        if (serverProt) websocket._protocol = serverProt;
        const secWebSocketExtensions = res.headers["sec-websocket-extensions"];
        if (secWebSocketExtensions !== void 0) {
          if (!perMessageDeflate) {
            const message = "Server sent a Sec-WebSocket-Extensions header but no extension was requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          let extensions;
          try {
            extensions = parse(secWebSocketExtensions);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          const extensionNames = Object.keys(extensions);
          if (extensionNames.length !== 1 || extensionNames[0] !== PerMessageDeflate.extensionName) {
            const message = "Server indicated an extension that was not requested";
            abortHandshake(websocket, socket, message);
            return;
          }
          try {
            perMessageDeflate.accept(extensions[PerMessageDeflate.extensionName]);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Extensions header";
            abortHandshake(websocket, socket, message);
            return;
          }
          websocket._extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
        }
        websocket.setSocket(socket, head, {
          allowSynchronousEvents: opts.allowSynchronousEvents,
          generateMask: opts.generateMask,
          maxPayload: opts.maxPayload,
          skipUTF8Validation: opts.skipUTF8Validation
        });
      });
      if (opts.finishRequest) {
        opts.finishRequest(req, websocket);
      } else {
        req.end();
      }
    }
    function emitErrorAndClose(websocket, err) {
      websocket._readyState = WebSocket2.CLOSING;
      websocket._errorEmitted = true;
      websocket.emit("error", err);
      websocket.emitClose();
    }
    function netConnect(options) {
      options.path = options.socketPath;
      return net.connect(options);
    }
    function tlsConnect(options) {
      options.path = void 0;
      if (!options.servername && options.servername !== "") {
        options.servername = net.isIP(options.host) ? "" : options.host;
      }
      return tls.connect(options);
    }
    function abortHandshake(websocket, stream, message) {
      websocket._readyState = WebSocket2.CLOSING;
      const err = new Error(message);
      Error.captureStackTrace(err, abortHandshake);
      if (stream.setHeader) {
        stream[kAborted] = true;
        stream.abort();
        if (stream.socket && !stream.socket.destroyed) {
          stream.socket.destroy();
        }
        process.nextTick(emitErrorAndClose, websocket, err);
      } else {
        stream.destroy(err);
        stream.once("error", websocket.emit.bind(websocket, "error"));
        stream.once("close", websocket.emitClose.bind(websocket));
      }
    }
    function sendAfterClose(websocket, data, cb) {
      if (data) {
        const length = isBlob(data) ? data.size : toBuffer(data).length;
        if (websocket._socket) websocket._sender._bufferedBytes += length;
        else websocket._bufferedAmount += length;
      }
      if (cb) {
        const err = new Error(
          `WebSocket is not open: readyState ${websocket.readyState} (${readyStates[websocket.readyState]})`
        );
        process.nextTick(cb, err);
      }
    }
    function receiverOnConclude(code, reason) {
      const websocket = this[kWebSocket];
      websocket._closeFrameReceived = true;
      websocket._closeMessage = reason;
      websocket._closeCode = code;
      if (websocket._socket[kWebSocket] === void 0) return;
      websocket._socket.removeListener("data", socketOnData);
      process.nextTick(resume, websocket._socket);
      if (code === 1005) websocket.close();
      else websocket.close(code, reason);
    }
    function receiverOnDrain() {
      const websocket = this[kWebSocket];
      if (!websocket.isPaused) websocket._socket.resume();
    }
    function receiverOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket._socket[kWebSocket] !== void 0) {
        websocket._socket.removeListener("data", socketOnData);
        process.nextTick(resume, websocket._socket);
        websocket.close(err[kStatusCode]);
      }
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function receiverOnFinish() {
      this[kWebSocket].emitClose();
    }
    function receiverOnMessage(data, isBinary) {
      this[kWebSocket].emit("message", data, isBinary);
    }
    function receiverOnPing(data) {
      const websocket = this[kWebSocket];
      if (websocket._autoPong) websocket.pong(data, !this._isServer, NOOP);
      websocket.emit("ping", data);
    }
    function receiverOnPong(data) {
      this[kWebSocket].emit("pong", data);
    }
    function resume(stream) {
      stream.resume();
    }
    function senderOnError(err) {
      const websocket = this[kWebSocket];
      if (websocket.readyState === WebSocket2.CLOSED) return;
      if (websocket.readyState === WebSocket2.OPEN) {
        websocket._readyState = WebSocket2.CLOSING;
        setCloseTimer(websocket);
      }
      this._socket.end();
      if (!websocket._errorEmitted) {
        websocket._errorEmitted = true;
        websocket.emit("error", err);
      }
    }
    function setCloseTimer(websocket) {
      websocket._closeTimer = setTimeout(
        websocket._socket.destroy.bind(websocket._socket),
        websocket._closeTimeout
      );
    }
    function socketOnClose() {
      const websocket = this[kWebSocket];
      this.removeListener("close", socketOnClose);
      this.removeListener("data", socketOnData);
      this.removeListener("end", socketOnEnd);
      websocket._readyState = WebSocket2.CLOSING;
      if (!this._readableState.endEmitted && !websocket._closeFrameReceived && !websocket._receiver._writableState.errorEmitted && this._readableState.length !== 0) {
        const chunk = this.read(this._readableState.length);
        websocket._receiver.write(chunk);
      }
      websocket._receiver.end();
      this[kWebSocket] = void 0;
      clearTimeout(websocket._closeTimer);
      if (websocket._receiver._writableState.finished || websocket._receiver._writableState.errorEmitted) {
        websocket.emitClose();
      } else {
        websocket._receiver.on("error", receiverOnFinish);
        websocket._receiver.on("finish", receiverOnFinish);
      }
    }
    function socketOnData(chunk) {
      if (!this[kWebSocket]._receiver.write(chunk)) {
        this.pause();
      }
    }
    function socketOnEnd() {
      const websocket = this[kWebSocket];
      websocket._readyState = WebSocket2.CLOSING;
      websocket._receiver.end();
      this.end();
    }
    function socketOnError() {
      const websocket = this[kWebSocket];
      this.removeListener("error", socketOnError);
      this.on("error", NOOP);
      if (websocket) {
        websocket._readyState = WebSocket2.CLOSING;
        this.destroy();
      }
    }
  }
});

// ../node_modules/ws/lib/stream.js
var require_stream = __commonJS({
  "../node_modules/ws/lib/stream.js"(exports, module) {
    "use strict";
    var WebSocket2 = require_websocket();
    var { Duplex } = __require("stream");
    function emitClose(stream) {
      stream.emit("close");
    }
    function duplexOnEnd() {
      if (!this.destroyed && this._writableState.finished) {
        this.destroy();
      }
    }
    function duplexOnError(err) {
      this.removeListener("error", duplexOnError);
      this.destroy();
      if (this.listenerCount("error") === 0) {
        this.emit("error", err);
      }
    }
    function createWebSocketStream2(ws, options) {
      let terminateOnDestroy = true;
      const duplex = new Duplex({
        ...options,
        autoDestroy: false,
        emitClose: false,
        objectMode: false,
        writableObjectMode: false
      });
      ws.on("message", function message(msg, isBinary) {
        const data = !isBinary && duplex._readableState.objectMode ? msg.toString() : msg;
        if (!duplex.push(data)) ws.pause();
      });
      ws.once("error", function error(err) {
        if (duplex.destroyed) return;
        terminateOnDestroy = false;
        duplex.destroy(err);
      });
      ws.once("close", function close() {
        if (duplex.destroyed) return;
        duplex.push(null);
      });
      duplex._destroy = function(err, callback) {
        if (ws.readyState === ws.CLOSED) {
          callback(err);
          process.nextTick(emitClose, duplex);
          return;
        }
        let called = false;
        ws.once("error", function error(err2) {
          called = true;
          callback(err2);
        });
        ws.once("close", function close() {
          if (!called) callback(err);
          process.nextTick(emitClose, duplex);
        });
        if (terminateOnDestroy) ws.terminate();
      };
      duplex._final = function(callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open4() {
            duplex._final(callback);
          });
          return;
        }
        if (ws._socket === null) return;
        if (ws._socket._writableState.finished) {
          callback();
          if (duplex._readableState.endEmitted) duplex.destroy();
        } else {
          ws._socket.once("finish", function finish() {
            callback();
          });
          ws.close();
        }
      };
      duplex._read = function() {
        if (ws.isPaused) ws.resume();
      };
      duplex._write = function(chunk, encoding, callback) {
        if (ws.readyState === ws.CONNECTING) {
          ws.once("open", function open4() {
            duplex._write(chunk, encoding, callback);
          });
          return;
        }
        ws.send(chunk, callback);
      };
      duplex.on("end", duplexOnEnd);
      duplex.on("error", duplexOnError);
      return duplex;
    }
    module.exports = createWebSocketStream2;
  }
});

// ../node_modules/ws/lib/subprotocol.js
var require_subprotocol = __commonJS({
  "../node_modules/ws/lib/subprotocol.js"(exports, module) {
    "use strict";
    var { tokenChars } = require_validation();
    function parse(header) {
      const protocols = /* @__PURE__ */ new Set();
      let start = -1;
      let end = -1;
      let i = 0;
      for (i; i < header.length; i++) {
        const code = header.charCodeAt(i);
        if (end === -1 && tokenChars[code] === 1) {
          if (start === -1) start = i;
        } else if (i !== 0 && (code === 32 || code === 9)) {
          if (end === -1 && start !== -1) end = i;
        } else if (code === 44) {
          if (start === -1) {
            throw new SyntaxError(`Unexpected character at index ${i}`);
          }
          if (end === -1) end = i;
          const protocol2 = header.slice(start, end);
          if (protocols.has(protocol2)) {
            throw new SyntaxError(`The "${protocol2}" subprotocol is duplicated`);
          }
          protocols.add(protocol2);
          start = end = -1;
        } else {
          throw new SyntaxError(`Unexpected character at index ${i}`);
        }
      }
      if (start === -1 || end !== -1) {
        throw new SyntaxError("Unexpected end of input");
      }
      const protocol = header.slice(start, i);
      if (protocols.has(protocol)) {
        throw new SyntaxError(`The "${protocol}" subprotocol is duplicated`);
      }
      protocols.add(protocol);
      return protocols;
    }
    module.exports = { parse };
  }
});

// ../node_modules/ws/lib/websocket-server.js
var require_websocket_server = __commonJS({
  "../node_modules/ws/lib/websocket-server.js"(exports, module) {
    "use strict";
    var EventEmitter = __require("events");
    var http = __require("http");
    var { Duplex } = __require("stream");
    var { createHash: createHash2 } = __require("crypto");
    var extension = require_extension();
    var PerMessageDeflate = require_permessage_deflate();
    var subprotocol = require_subprotocol();
    var WebSocket2 = require_websocket();
    var { CLOSE_TIMEOUT, GUID, kWebSocket } = require_constants();
    var keyRegex = /^[+/0-9A-Za-z]{22}==$/;
    var RUNNING = 0;
    var CLOSING = 1;
    var CLOSED = 2;
    var WebSocketServer2 = class extends EventEmitter {
      /**
       * Create a `WebSocketServer` instance.
       *
       * @param {Object} options Configuration options
       * @param {Boolean} [options.allowSynchronousEvents=true] Specifies whether
       *     any of the `'message'`, `'ping'`, and `'pong'` events can be emitted
       *     multiple times in the same tick
       * @param {Boolean} [options.autoPong=true] Specifies whether or not to
       *     automatically send a pong in response to a ping
       * @param {Number} [options.backlog=511] The maximum length of the queue of
       *     pending connections
       * @param {Boolean} [options.clientTracking=true] Specifies whether or not to
       *     track clients
       * @param {Number} [options.closeTimeout=30000] Duration in milliseconds to
       *     wait for the closing handshake to finish after `websocket.close()` is
       *     called
       * @param {Function} [options.handleProtocols] A hook to handle protocols
       * @param {String} [options.host] The hostname where to bind the server
       * @param {Number} [options.maxPayload=104857600] The maximum allowed message
       *     size
       * @param {Boolean} [options.noServer=false] Enable no server mode
       * @param {String} [options.path] Accept only connections matching this path
       * @param {(Boolean|Object)} [options.perMessageDeflate=false] Enable/disable
       *     permessage-deflate
       * @param {Number} [options.port] The port where to bind the server
       * @param {(http.Server|https.Server)} [options.server] A pre-created HTTP/S
       *     server to use
       * @param {Boolean} [options.skipUTF8Validation=false] Specifies whether or
       *     not to skip UTF-8 validation for text and close messages
       * @param {Function} [options.verifyClient] A hook to reject connections
       * @param {Function} [options.WebSocket=WebSocket] Specifies the `WebSocket`
       *     class to use. It must be the `WebSocket` class or class that extends it
       * @param {Function} [callback] A listener for the `listening` event
       */
      constructor(options, callback) {
        super();
        options = {
          allowSynchronousEvents: true,
          autoPong: true,
          maxPayload: 100 * 1024 * 1024,
          skipUTF8Validation: false,
          perMessageDeflate: false,
          handleProtocols: null,
          clientTracking: true,
          closeTimeout: CLOSE_TIMEOUT,
          verifyClient: null,
          noServer: false,
          backlog: null,
          // use default (511 as implemented in net.js)
          server: null,
          host: null,
          path: null,
          port: null,
          WebSocket: WebSocket2,
          ...options
        };
        if (options.port == null && !options.server && !options.noServer || options.port != null && (options.server || options.noServer) || options.server && options.noServer) {
          throw new TypeError(
            'One and only one of the "port", "server", or "noServer" options must be specified'
          );
        }
        if (options.port != null) {
          this._server = http.createServer((req, res) => {
            const body = http.STATUS_CODES[426];
            res.writeHead(426, {
              "Content-Length": body.length,
              "Content-Type": "text/plain"
            });
            res.end(body);
          });
          this._server.listen(
            options.port,
            options.host,
            options.backlog,
            callback
          );
        } else if (options.server) {
          this._server = options.server;
        }
        if (this._server) {
          const emitConnection = this.emit.bind(this, "connection");
          this._removeListeners = addListeners(this._server, {
            listening: this.emit.bind(this, "listening"),
            error: this.emit.bind(this, "error"),
            upgrade: (req, socket, head) => {
              this.handleUpgrade(req, socket, head, emitConnection);
            }
          });
        }
        if (options.perMessageDeflate === true) options.perMessageDeflate = {};
        if (options.clientTracking) {
          this.clients = /* @__PURE__ */ new Set();
          this._shouldEmitClose = false;
        }
        this.options = options;
        this._state = RUNNING;
      }
      /**
       * Returns the bound address, the address family name, and port of the server
       * as reported by the operating system if listening on an IP socket.
       * If the server is listening on a pipe or UNIX domain socket, the name is
       * returned as a string.
       *
       * @return {(Object|String|null)} The address of the server
       * @public
       */
      address() {
        if (this.options.noServer) {
          throw new Error('The server is operating in "noServer" mode');
        }
        if (!this._server) return null;
        return this._server.address();
      }
      /**
       * Stop the server from accepting new connections and emit the `'close'` event
       * when all existing connections are closed.
       *
       * @param {Function} [cb] A one-time listener for the `'close'` event
       * @public
       */
      close(cb) {
        if (this._state === CLOSED) {
          if (cb) {
            this.once("close", () => {
              cb(new Error("The server is not running"));
            });
          }
          process.nextTick(emitClose, this);
          return;
        }
        if (cb) this.once("close", cb);
        if (this._state === CLOSING) return;
        this._state = CLOSING;
        if (this.options.noServer || this.options.server) {
          if (this._server) {
            this._removeListeners();
            this._removeListeners = this._server = null;
          }
          if (this.clients) {
            if (!this.clients.size) {
              process.nextTick(emitClose, this);
            } else {
              this._shouldEmitClose = true;
            }
          } else {
            process.nextTick(emitClose, this);
          }
        } else {
          const server = this._server;
          this._removeListeners();
          this._removeListeners = this._server = null;
          server.close(() => {
            emitClose(this);
          });
        }
      }
      /**
       * See if a given request should be handled by this server instance.
       *
       * @param {http.IncomingMessage} req Request object to inspect
       * @return {Boolean} `true` if the request is valid, else `false`
       * @public
       */
      shouldHandle(req) {
        if (this.options.path) {
          const index = req.url.indexOf("?");
          const pathname = index !== -1 ? req.url.slice(0, index) : req.url;
          if (pathname !== this.options.path) return false;
        }
        return true;
      }
      /**
       * Handle a HTTP Upgrade request.
       *
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @public
       */
      handleUpgrade(req, socket, head, cb) {
        socket.on("error", socketOnError);
        const key = req.headers["sec-websocket-key"];
        const upgrade = req.headers.upgrade;
        const version = +req.headers["sec-websocket-version"];
        if (req.method !== "GET") {
          const message = "Invalid HTTP method";
          abortHandshakeOrEmitwsClientError(this, req, socket, 405, message);
          return;
        }
        if (upgrade === void 0 || upgrade.toLowerCase() !== "websocket") {
          const message = "Invalid Upgrade header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (key === void 0 || !keyRegex.test(key)) {
          const message = "Missing or invalid Sec-WebSocket-Key header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
          return;
        }
        if (version !== 13 && version !== 8) {
          const message = "Missing or invalid Sec-WebSocket-Version header";
          abortHandshakeOrEmitwsClientError(this, req, socket, 400, message, {
            "Sec-WebSocket-Version": "13, 8"
          });
          return;
        }
        if (!this.shouldHandle(req)) {
          abortHandshake(socket, 400);
          return;
        }
        const secWebSocketProtocol = req.headers["sec-websocket-protocol"];
        let protocols = /* @__PURE__ */ new Set();
        if (secWebSocketProtocol !== void 0) {
          try {
            protocols = subprotocol.parse(secWebSocketProtocol);
          } catch (err) {
            const message = "Invalid Sec-WebSocket-Protocol header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        const secWebSocketExtensions = req.headers["sec-websocket-extensions"];
        const extensions = {};
        if (this.options.perMessageDeflate && secWebSocketExtensions !== void 0) {
          const perMessageDeflate = new PerMessageDeflate(
            this.options.perMessageDeflate,
            true,
            this.options.maxPayload
          );
          try {
            const offers = extension.parse(secWebSocketExtensions);
            if (offers[PerMessageDeflate.extensionName]) {
              perMessageDeflate.accept(offers[PerMessageDeflate.extensionName]);
              extensions[PerMessageDeflate.extensionName] = perMessageDeflate;
            }
          } catch (err) {
            const message = "Invalid or unacceptable Sec-WebSocket-Extensions header";
            abortHandshakeOrEmitwsClientError(this, req, socket, 400, message);
            return;
          }
        }
        if (this.options.verifyClient) {
          const info = {
            origin: req.headers[`${version === 8 ? "sec-websocket-origin" : "origin"}`],
            secure: !!(req.socket.authorized || req.socket.encrypted),
            req
          };
          if (this.options.verifyClient.length === 2) {
            this.options.verifyClient(info, (verified, code, message, headers) => {
              if (!verified) {
                return abortHandshake(socket, code || 401, message, headers);
              }
              this.completeUpgrade(
                extensions,
                key,
                protocols,
                req,
                socket,
                head,
                cb
              );
            });
            return;
          }
          if (!this.options.verifyClient(info)) return abortHandshake(socket, 401);
        }
        this.completeUpgrade(extensions, key, protocols, req, socket, head, cb);
      }
      /**
       * Upgrade the connection to WebSocket.
       *
       * @param {Object} extensions The accepted extensions
       * @param {String} key The value of the `Sec-WebSocket-Key` header
       * @param {Set} protocols The subprotocols
       * @param {http.IncomingMessage} req The request object
       * @param {Duplex} socket The network socket between the server and client
       * @param {Buffer} head The first packet of the upgraded stream
       * @param {Function} cb Callback
       * @throws {Error} If called more than once with the same socket
       * @private
       */
      completeUpgrade(extensions, key, protocols, req, socket, head, cb) {
        if (!socket.readable || !socket.writable) return socket.destroy();
        if (socket[kWebSocket]) {
          throw new Error(
            "server.handleUpgrade() was called more than once with the same socket, possibly due to a misconfiguration"
          );
        }
        if (this._state > RUNNING) return abortHandshake(socket, 503);
        const digest = createHash2("sha1").update(key + GUID).digest("base64");
        const headers = [
          "HTTP/1.1 101 Switching Protocols",
          "Upgrade: websocket",
          "Connection: Upgrade",
          `Sec-WebSocket-Accept: ${digest}`
        ];
        const ws = new this.options.WebSocket(null, void 0, this.options);
        if (protocols.size) {
          const protocol = this.options.handleProtocols ? this.options.handleProtocols(protocols, req) : protocols.values().next().value;
          if (protocol) {
            headers.push(`Sec-WebSocket-Protocol: ${protocol}`);
            ws._protocol = protocol;
          }
        }
        if (extensions[PerMessageDeflate.extensionName]) {
          const params = extensions[PerMessageDeflate.extensionName].params;
          const value = extension.format({
            [PerMessageDeflate.extensionName]: [params]
          });
          headers.push(`Sec-WebSocket-Extensions: ${value}`);
          ws._extensions = extensions;
        }
        this.emit("headers", headers, req);
        socket.write(headers.concat("\r\n").join("\r\n"));
        socket.removeListener("error", socketOnError);
        ws.setSocket(socket, head, {
          allowSynchronousEvents: this.options.allowSynchronousEvents,
          maxPayload: this.options.maxPayload,
          skipUTF8Validation: this.options.skipUTF8Validation
        });
        if (this.clients) {
          this.clients.add(ws);
          ws.on("close", () => {
            this.clients.delete(ws);
            if (this._shouldEmitClose && !this.clients.size) {
              process.nextTick(emitClose, this);
            }
          });
        }
        cb(ws, req);
      }
    };
    module.exports = WebSocketServer2;
    function addListeners(server, map) {
      for (const event of Object.keys(map)) server.on(event, map[event]);
      return function removeListeners() {
        for (const event of Object.keys(map)) {
          server.removeListener(event, map[event]);
        }
      };
    }
    function emitClose(server) {
      server._state = CLOSED;
      server.emit("close");
    }
    function socketOnError() {
      this.destroy();
    }
    function abortHandshake(socket, code, message, headers) {
      message = message || http.STATUS_CODES[code];
      headers = {
        Connection: "close",
        "Content-Type": "text/html",
        "Content-Length": Buffer.byteLength(message),
        ...headers
      };
      socket.once("finish", socket.destroy);
      socket.end(
        `HTTP/1.1 ${code} ${http.STATUS_CODES[code]}\r
` + Object.keys(headers).map((h) => `${h}: ${headers[h]}`).join("\r\n") + "\r\n\r\n" + message
      );
    }
    function abortHandshakeOrEmitwsClientError(server, req, socket, code, message, headers) {
      if (server.listenerCount("wsClientError")) {
        const err = new Error(message);
        Error.captureStackTrace(err, abortHandshakeOrEmitwsClientError);
        server.emit("wsClientError", err, socket, req);
      } else {
        abortHandshake(socket, code, message, headers);
      }
    }
  }
});

// dist/core-daemon/host-runtime/entry-ensures.js
import { existsSync as existsSync4 } from "node:fs";
import path13 from "node:path";

// dist/core-daemon/bootstrap/ensure-daemon.js
import { spawn } from "node:child_process";
import { closeSync, mkdirSync, openSync } from "node:fs";
import { mkdir as mkdir5, open as open3, readFile as readFile4, rm as rm4 } from "node:fs/promises";
import path7 from "node:path";

// dist/core-daemon/storage/audit.js
import { createReadStream } from "node:fs";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { createInterface } from "node:readline/promises";

// dist/core-daemon/storage/jsonl.js
import { open } from "node:fs/promises";
async function appendJsonLine(path18, value) {
  const handle = await open(path18, "a");
  try {
    await handle.writeFile(`${JSON.stringify(value)}
`, "utf8");
    await handle.sync();
  } finally {
    await handle.close();
  }
}

// dist/core-daemon/storage/audit.js
function utcDay(timestamp) {
  return new Date(timestamp).toISOString().slice(0, 10);
}
var JsonlAuditStore = class {
  root;
  constructor(root) {
    this.root = root;
  }
  async append(event) {
    const path18 = this.pathFor(event.timestamp);
    await mkdir(dirname(path18), { recursive: true });
    await appendJsonLine(path18, event);
  }
  pathFor(timestamp) {
    return join(this.root, "audit", `${utcDay(timestamp)}.jsonl`);
  }
  async hasInboundReceived(conversation_id, message, auditTimestamp) {
    const path18 = this.pathFor(auditTimestamp ?? Date.now());
    try {
      const lines = createInterface({
        input: createReadStream(path18, { encoding: "utf8" }),
        crlfDelay: Infinity
      });
      for await (const line of lines) {
        if (line.trim() === "")
          continue;
        const event = JSON.parse(line);
        if (event.kind === "inbound_received" && event.conversation_id === conversation_id && event.detail?.platform_message_id === message.platform_message_id) {
          return true;
        }
      }
    } catch {
      return false;
    }
    return false;
  }
};

// dist/core-daemon/config.js
var DAEMON_NAME = "agents-comm-bus";
var DAEMON_VERSION = "0.2.72";
var IPC_PROTOCOL_VERSION = "1.3.0";
var IPC_HOST = "127.0.0.1";
var DEFAULT_BOOTSTRAP_TIMEOUT_MS = 2e4;
var DEFAULT_BOOTSTRAP_RETRY_MS = 50;
var DEFAULT_SPAWN_LOCK_STALE_GRACE_MS = 2e3;
function protocolMajor(version) {
  return version.split(".", 1)[0] ?? version;
}
function isProtocolCompatible(daemonProtocolVersion, clientProtocolVersion) {
  return protocolMajor(daemonProtocolVersion) === protocolMajor(clientProtocolVersion);
}

// dist/core-daemon/paths.js
import os from "node:os";
import path2 from "node:path";

// dist/core-daemon/project-path.js
import path from "node:path";
function normalizeProjectPath(project) {
  let resolved = path.resolve(project);
  if (path.sep === "\\") {
    resolved = resolved.replace(/\//g, "\\");
  } else {
    resolved = resolved.replace(/\\/g, "/");
  }
  if (/^[A-Za-z]:/.test(resolved)) {
    resolved = resolved[0].toUpperCase() + resolved.slice(1);
  }
  const isBareRoot = resolved === path.sep || path.sep === "\\" && /^[A-Za-z]:\\$/.test(resolved);
  if (resolved.length > 1 && resolved.endsWith(path.sep) && !isBareRoot) {
    resolved = resolved.slice(0, -1);
  }
  return resolved;
}

// dist/core-daemon/paths.js
function stateRoot(options = {}) {
  return path2.resolve(options.stateRoot ?? path2.join(options.homeDir ?? os.homedir(), `.${DAEMON_NAME}`));
}
function resolveStatePaths(options = {}) {
  const root = stateRoot(options);
  const database = path2.join(root, `${DAEMON_NAME}.db`);
  return {
    root,
    database,
    databaseWal: `${database}-wal`,
    databaseShm: `${database}-shm`,
    auditDir: path2.join(root, "audit"),
    chatsDir: path2.join(root, "chats"),
    tokensDir: path2.join(root, "tokens"),
    pidFile: path2.join(root, "daemon.pid"),
    portFile: path2.join(root, "port"),
    spawnLock: path2.join(root, ".spawn.lock")
  };
}
function discoveryRoot(options = {}) {
  return path2.resolve(options.discoveryRoot ?? stateRoot(options));
}
function normalizeDaemonRootPath(root) {
  return normalizeProjectPath(root);
}
function resolveDiscoveryPaths(options = {}) {
  const root = discoveryRoot(options);
  return {
    root,
    pidFile: path2.join(root, "daemon.pid"),
    portFile: path2.join(root, "port"),
    spawnLock: path2.join(root, ".spawn.lock")
  };
}

// ../node_modules/ws/wrapper.mjs
var import_stream = __toESM(require_stream(), 1);
var import_receiver = __toESM(require_receiver(), 1);
var import_sender = __toESM(require_sender(), 1);
var import_websocket = __toESM(require_websocket(), 1);
var import_websocket_server = __toESM(require_websocket_server(), 1);
var wrapper_default = import_websocket.default;

// dist/core-daemon/ipc/protocol.js
var IPC_MESSAGE_TYPES = {
  clientHello: "client.hello",
  daemonHello: "daemon.hello",
  daemonError: "daemon.error",
  request: "request",
  response: "response"
};
function createClientHello(input) {
  return {
    type: IPC_MESSAGE_TYPES.clientHello,
    protocolVersion: input.protocolVersion ?? IPC_PROTOCOL_VERSION,
    clientVersion: input.clientVersion,
    metadata: {
      pid: process.pid,
      cwd: process.cwd(),
      ...input.metadata
    }
  };
}
function parseIpcMessage(data) {
  const text = typeof data === "string" ? data : Buffer.isBuffer(data) ? data.toString("utf8") : String(data);
  const parsed = JSON.parse(text);
  if (parsed.type !== IPC_MESSAGE_TYPES.clientHello && parsed.type !== IPC_MESSAGE_TYPES.daemonHello && parsed.type !== IPC_MESSAGE_TYPES.daemonError && parsed.type !== IPC_MESSAGE_TYPES.request && parsed.type !== IPC_MESSAGE_TYPES.response) {
    throw new Error("Invalid agents-comm-bus IPC message type.");
  }
  return parsed;
}
function parseHandshakeMessage(data) {
  const message = parseIpcMessage(data);
  if (message.type !== IPC_MESSAGE_TYPES.clientHello && message.type !== IPC_MESSAGE_TYPES.daemonHello && message.type !== IPC_MESSAGE_TYPES.daemonError) {
    throw new Error("Invalid agents-comm-bus IPC handshake message type.");
  }
  return message;
}
function createRequest(method, params) {
  return {
    type: IPC_MESSAGE_TYPES.request,
    id: cryptoRandomId(),
    method,
    params
  };
}
function cryptoRandomId() {
  return `ipc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2)}`;
}

// dist/core-daemon/ipc/client.js
var DEFAULT_IPC_REQUEST_TIMEOUT_MS = 10 * 60 * 1e3;
var IpcRequestTimeoutError = class extends Error {
  requestId;
  method;
  timeoutMs;
  constructor(requestId, method, timeoutMs) {
    super(`agents-comm-bus IPC request timed out after ${timeoutMs}ms (method=${method}, id=${requestId}). The daemon may be hung; restart it (kill the PID in ~/.agents-comm-bus/daemon.pid, remove port + daemon.pid) and retry.`);
    this.name = "IpcRequestTimeoutError";
    this.requestId = requestId;
    this.method = method;
    this.timeoutMs = timeoutMs;
  }
};
async function connectIpc(options) {
  const host = options.host ?? IPC_HOST;
  const timeoutMs = options.timeoutMs ?? 1e3;
  const requestTimeoutMs = options.requestTimeoutMs ?? DEFAULT_IPC_REQUEST_TIMEOUT_MS;
  const socket = new wrapper_default(`ws://${host}:${options.port}`);
  const hello = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      socket.close();
      reject(new Error(`Timed out waiting for agents-comm-bus IPC handshake on ${host}:${options.port}.`));
    }, timeoutMs);
    socket.once("open", () => {
      socket.send(JSON.stringify(createClientHello({
        clientVersion: options.clientVersion,
        protocolVersion: options.protocolVersion ?? IPC_PROTOCOL_VERSION,
        metadata: options.metadata
      })));
    });
    socket.once("message", (data) => {
      try {
        const message = parseHandshakeMessage(data);
        if (message.type === IPC_MESSAGE_TYPES.daemonError) {
          throw new Error(message.message);
        }
        if (message.type !== IPC_MESSAGE_TYPES.daemonHello) {
          throw new Error("Expected agents-comm-bus daemon hello handshake.");
        }
        clearTimeout(timeout);
        resolve(message);
      } catch (error) {
        clearTimeout(timeout);
        socket.close();
        reject(error);
      }
    });
    socket.once("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
  });
  return {
    socket,
    hello,
    request: (method, params) => sendRequest(socket, createRequest(method, params), requestTimeoutMs),
    close: () => socket.close()
  };
}
async function sendRequest(socket, request, requestTimeoutMs) {
  socket.send(JSON.stringify(request));
  return new Promise((resolve, reject) => {
    let settled = false;
    const onMessage = (data) => {
      try {
        const message = parseIpcMessage(data);
        if (message.type !== IPC_MESSAGE_TYPES.response || message.id !== request.id) {
          return;
        }
        const response = message;
        if (!response.ok) {
          settle(() => {
            reject(new Error(response.error ?? "agents-comm-bus request failed"));
          });
          return;
        }
        settle(() => {
          resolve(response.result);
        });
      } catch (error) {
        settle(() => {
          reject(error);
        });
      }
    };
    const onError = (error) => {
      settle(() => {
        reject(error);
      });
    };
    const onClose = () => {
      settle(() => {
        reject(new Error("agents-comm-bus IPC socket closed before the request completed."));
      });
    };
    const cleanup = () => {
      clearTimeout(timeout);
      socket.off("message", onMessage);
      socket.off("error", onError);
      socket.off("close", onClose);
    };
    const settle = (fn) => {
      if (settled)
        return;
      settled = true;
      cleanup();
      fn();
    };
    const timeout = setTimeout(() => {
      settle(() => {
        reject(new IpcRequestTimeoutError(request.id, request.method, requestTimeoutMs));
      });
    }, requestTimeoutMs);
    timeout.unref?.();
    socket.on("message", onMessage);
    socket.once("error", onError);
    socket.once("close", onClose);
  });
}

// dist/core-daemon/bootstrap/handshake.js
async function probeDaemon(options) {
  const connection = await connectIpc({
    port: options.port,
    clientVersion: options.clientVersion ?? DAEMON_VERSION,
    protocolVersion: options.protocolVersion ?? IPC_PROTOCOL_VERSION,
    metadata: options.metadata,
    timeoutMs: options.timeoutMs
  });
  connection.close();
  return connection.hello;
}

// dist/core-daemon/bootstrap/spawn-lock.js
import { constants } from "node:fs";
import { open as open2, mkdir as mkdir2, readFile, rm } from "node:fs/promises";
import path3 from "node:path";
function parseSpawnLockToken(raw) {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {};
  }
  const parts = trimmed.split(":");
  if (parts.length !== 2) {
    return {};
  }
  const pid = Number(parts[0]);
  const timestamp = Number(parts[1]);
  return {
    pid: Number.isInteger(pid) && pid > 0 ? pid : void 0,
    timestamp: Number.isFinite(timestamp) && timestamp > 0 ? timestamp : void 0
  };
}
function isTokenContentStale(token, options) {
  const { pid, timestamp } = parseSpawnLockToken(token);
  if (pid === void 0 || timestamp === void 0) {
    return true;
  }
  if (!options.isPidAlive(pid)) {
    return true;
  }
  return Date.now() - timestamp > options.staleTimeoutMs;
}
async function removeSpawnLockIfTokenMatches(lockPath, expectedToken) {
  try {
    const current = await readFile(lockPath, "utf8");
    if (current.trim() !== expectedToken) {
      return false;
    }
    await rm(lockPath, { force: true });
    return true;
  } catch {
    return false;
  }
}
async function removeStaleSpawnLock(lockPath, options = {}) {
  const resolved = resolveSpawnLockOptions(options);
  let observedRaw;
  try {
    observedRaw = await readFile(lockPath, "utf8");
  } catch {
    return false;
  }
  const observedToken = observedRaw.trim();
  if (!isTokenContentStale(observedToken, resolved)) {
    return false;
  }
  if (options.testHookAfterStaleCheck) {
    await options.testHookAfterStaleCheck();
  }
  return removeSpawnLockIfTokenMatches(lockPath, observedToken);
}
async function tryAcquireSpawnLock(lockPath, options = {}) {
  await mkdir2(path3.dirname(lockPath), { recursive: true });
  const acquired = await createSpawnLock(lockPath);
  if (acquired) {
    return acquired;
  }
  if (!await removeStaleSpawnLock(lockPath, options)) {
    return void 0;
  }
  return createSpawnLock(lockPath);
}
async function createSpawnLock(lockPath) {
  try {
    const handle = await open2(lockPath, constants.O_CREAT | constants.O_EXCL | constants.O_WRONLY);
    const token = `${process.pid}:${Date.now()}`;
    await handle.writeFile(`${token}
`, "utf8");
    await handle.close();
    return {
      path: lockPath,
      acquired: true,
      token,
      release: async () => {
        await removeSpawnLockIfTokenMatches(lockPath, token);
      }
    };
  } catch (error) {
    if (isAlreadyExistsError(error)) {
      return void 0;
    }
    throw error;
  }
}
function resolveSpawnLockOptions(options) {
  return {
    isPidAlive: options.isPidAlive ?? defaultIsPidAlive,
    staleTimeoutMs: options.staleTimeoutMs ?? defaultSpawnLockStaleTimeoutMs()
  };
}
function defaultSpawnLockStaleTimeoutMs(bootstrapTimeoutMs = DEFAULT_BOOTSTRAP_TIMEOUT_MS) {
  return bootstrapTimeoutMs + DEFAULT_SPAWN_LOCK_STALE_GRACE_MS;
}
function defaultIsPidAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
function isAlreadyExistsError(error) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "EEXIST";
}

// dist/core-daemon/bootstrap/discovery-claim.js
import { mkdir as mkdir4, readFile as readFile3, rename as rename2, rm as rm3, writeFile as writeFile2, link as link2 } from "node:fs/promises";
import path5 from "node:path";

// dist/core-daemon/runtime/process-start-epoch.js
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
function createProcessStartIdentityCache(probe, now = Date.now, ttlMs = 1e3, selfPid = process.pid) {
  const values = /* @__PURE__ */ new Map();
  const pending = /* @__PURE__ */ new Map();
  let generation = 0;
  const prefetch = async (pids, refresh = false) => {
    const ids = [...new Set(pids)].filter((pid) => Number.isInteger(pid) && pid > 0);
    const pinned = (pid) => pid === selfPid && values.get(pid)?.value != null;
    const missing = ids.filter((pid) => !pending.has(pid) && !pinned(pid) && (refresh || !values.has(pid) || now() - values.get(pid).at >= ttlMs));
    if (missing.length) {
      const epoch = generation;
      const work = Promise.resolve().then(() => probe(missing)).catch(() => /* @__PURE__ */ new Map()).then((results) => {
        if (epoch !== generation)
          return;
        for (const pid of missing)
          values.set(pid, { value: results.get(pid) ?? null, at: now() });
        for (const pid of values.keys()) {
          if (values.size <= 4096)
            break;
          if (pid !== selfPid)
            values.delete(pid);
        }
      }).finally(() => {
        if (epoch === generation)
          for (const pid of missing)
            pending.delete(pid);
      });
      for (const pid of missing)
        pending.set(pid, work);
    }
    await Promise.all(ids.map((pid) => pending.get(pid)));
  };
  return {
    read(pid) {
      if (pending.has(pid))
        return null;
      const entry = values.get(pid);
      if (entry && (pid === selfPid && entry.value != null || now() - entry.at < ttlMs))
        return entry.value;
      void prefetch([pid]);
      return null;
    },
    prefetch,
    reset() {
      generation += 1;
      values.clear();
      pending.clear();
    }
  };
}
function execText(file, args) {
  return new Promise((resolve, reject) => {
    execFile(file, args, { encoding: "utf8", windowsHide: true, timeout: 2e3, maxBuffer: 1024 * 1024 }, (error, stdout) => error ? reject(error) : resolve(stdout));
  });
}
async function probeProcessIdentities(pids, platform = process.platform, run = execText) {
  const result = /* @__PURE__ */ new Map();
  pids = [...new Set(pids)].filter((pid) => Number.isInteger(pid) && pid > 0);
  if (!pids.length)
    return result;
  if (platform === "win32") {
    const out = await run("powershell.exe", [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      `Get-Process -Id ${pids.join(",")} -ErrorAction SilentlyContinue | ForEach-Object { try { '{0}:{1}' -f $_.Id,$_.StartTime.ToUniversalTime().Ticks } catch {} }`
    ]);
    for (const line of out.trim().split(/\r?\n/)) {
      const match = /^(\d+):(\d+)$/.exec(line.trim());
      if (match)
        result.set(Number(match[1]), Number(BigInt(match[2]) / 10000n - 62135596800000n));
    }
  } else if (platform === "darwin") {
    const out = await run("ps", ["-o", "pid=,lstart=", "-p", pids.join(",")]);
    for (const line of out.trim().split(/\r?\n/)) {
      const match = /^\s*(\d+)\s+(.+)$/.exec(line);
      if (match && Number.isFinite(Date.parse(match[2])))
        result.set(Number(match[1]), Date.parse(match[2]));
    }
  }
  return result;
}
var identityCache = createProcessStartIdentityCache(probeProcessIdentities);
function readProcessStartIdentity(pid, options = {}) {
  if (!Number.isInteger(pid) || pid <= 0)
    return null;
  try {
    if (options.readProcStat && options.readBootId) {
      return readLinuxProcessStartIdentity(pid, options);
    }
    if (process.platform === "linux") {
      return readLinuxProcessStartIdentity(pid, options);
    }
    if (process.platform === "darwin" || process.platform === "win32") {
      return identityCache.read(pid);
    }
  } catch {
    return null;
  }
  return null;
}
function fnv1a32(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}
function readLinuxBootId(options) {
  if (options.readBootId)
    return options.readBootId();
  try {
    return readFileSync("/proc/sys/kernel/random/boot_id", "utf8").trim();
  } catch {
    return null;
  }
}
function readLinuxStartTicks(pid, readProcStat) {
  const raw = readProcStat?.(pid) ?? (() => {
    try {
      return readFileSync(`/proc/${pid}/stat`, "utf8");
    } catch {
      return null;
    }
  })();
  if (!raw)
    return null;
  const closeParen = raw.lastIndexOf(")");
  if (closeParen < 0)
    return null;
  const fields = raw.slice(closeParen + 2).split(" ");
  const startTicks = Number(fields[19]);
  return Number.isFinite(startTicks) ? startTicks : null;
}
function readLinuxProcessStartIdentity(pid, options) {
  const bootId = readLinuxBootId(options);
  const startTicks = readLinuxStartTicks(pid, options.readProcStat);
  if (!bootId || startTicks == null)
    return null;
  return fnv1a32(`${bootId}:${startTicks}`);
}
var currentProcessStart;
function currentProcessStartEpochMs() {
  if (currentProcessStart !== void 0)
    return currentProcessStart;
  const fromOs = readProcessStartIdentity(process.pid);
  currentProcessStart = fromOs ?? Date.now() - Math.round(process.uptime() * 1e3);
  return currentProcessStart;
}

// dist/core-daemon/bootstrap/discovery-guard.js
import { randomUUID } from "node:crypto";
import { mkdir as mkdir3, readFile as readFile2, rename, rm as rm2, stat, writeFile, link } from "node:fs/promises";
import path4 from "node:path";
var GUARD_FILE = "owner.lock";
var RECLAIM_FILE = "owner.lock.reclaim";
var RECLAIM2_FILE = "owner.lock.reclaim2";
var RETRY_MS = 20;
var DEFAULT_MAX_WAIT_MS = 2e3;
var loggedDeadReclaim2Paths = /* @__PURE__ */ new Set();
function discoveryGuardFile(discoveryRoot2) {
  return path4.join(discoveryRoot2, GUARD_FILE);
}
function discoveryReclaimLockFile(discoveryRoot2) {
  return path4.join(discoveryRoot2, RECLAIM_FILE);
}
function discoveryReclaim2LockFile(discoveryRoot2) {
  return path4.join(discoveryRoot2, RECLAIM2_FILE);
}
function parseDiscoveryGuardToken(raw) {
  const trimmed = raw.trim();
  if (!trimmed)
    return void 0;
  try {
    const parsed = JSON.parse(trimmed);
    if (typeof parsed.pid !== "number" || !Number.isInteger(parsed.pid) || parsed.pid <= 0 || typeof parsed.at !== "number" || !Number.isFinite(parsed.at)) {
      return void 0;
    }
    const startedAt = parsed.startedAt === null || parsed.startedAt === void 0 ? null : typeof parsed.startedAt === "number" && Number.isFinite(parsed.startedAt) ? parsed.startedAt : void 0;
    if (startedAt === void 0 && parsed.startedAt !== null && parsed.startedAt !== void 0) {
      return void 0;
    }
    const nonce = typeof parsed.nonce === "string" ? parsed.nonce : "";
    return { pid: parsed.pid, startedAt: startedAt ?? null, at: parsed.at, nonce };
  } catch {
    return void 0;
  }
}
function guardTokensEqual(a, b) {
  return a.pid === b.pid && a.startedAt === b.startedAt && a.at === b.at && a.nonce === b.nonce;
}
async function withDiscoveryGuard(discoveryRoot2, self, fn, options = {}) {
  await mkdir3(discoveryRoot2, { recursive: true });
  const isPidAlive2 = options.isPidAlive ?? defaultIsPidAlive2;
  const deadline = Date.now() + (options.maxWaitMs ?? DEFAULT_MAX_WAIT_MS);
  let acquiredToken;
  while (Date.now() <= deadline) {
    const attempt = await tryAcquireGuard(discoveryRoot2, self, isPidAlive2, options);
    if (attempt.kind === "acquired") {
      acquiredToken = attempt.token;
      try {
        return { ok: true, value: await fn() };
      } finally {
        await releaseGuardIfTokenMatches(discoveryGuardFile(discoveryRoot2), acquiredToken);
      }
    }
    if (attempt.kind === "contended") {
      await sleep(RETRY_MS);
      continue;
    }
    return { ok: false, reason: "guard_contended" };
  }
  return { ok: false, reason: "guard_contended" };
}
async function tryAcquireGuard(discoveryRoot2, self, isPidAlive2, options) {
  const reclaim2Raw = await readGuardRaw(discoveryReclaim2LockFile(discoveryRoot2));
  if (reclaim2Raw !== null) {
    const reclaim2 = parseDiscoveryGuardToken(reclaim2Raw);
    if (reclaim2 && !isPidAlive2(reclaim2.pid)) {
      logDeadReclaim2Once(discoveryReclaim2LockFile(discoveryRoot2));
    }
    return { kind: "failed" };
  }
  const guardPath = discoveryGuardFile(discoveryRoot2);
  const token = buildGuardToken(self, options.now);
  const published = await publishFileViaLink(guardPath, token, self.pid, options);
  if (published === "ok") {
    return { kind: "acquired", token };
  }
  const raw = await readGuardRaw(guardPath);
  if (raw === null) {
    return { kind: "contended" };
  }
  const existing = parseDiscoveryGuardToken(raw);
  if (!existing) {
    return { kind: "contended" };
  }
  if (existing.pid === self.pid) {
    return { kind: "contended" };
  }
  if (isPidAlive2(existing.pid)) {
    return { kind: "contended" };
  }
  await options.beforeReclaim?.();
  const reclaimed = await reclaimDeadGuard(discoveryRoot2, self, existing, isPidAlive2, options);
  return reclaimed ? { kind: "contended" } : { kind: "failed" };
}
async function reclaimDeadGuard(discoveryRoot2, self, deadToken, isPidAlive2, options) {
  const reclaimHeld = await tryAcquireReclaimLock(discoveryRoot2, self, isPidAlive2, options);
  if (!reclaimHeld)
    return false;
  try {
    await options.beforeQuarantine?.();
    return await quarantineVerifiedGuard(discoveryRoot2, self, deadToken, options);
  } finally {
    await releaseGuardIfTokenMatches(discoveryReclaimLockFile(discoveryRoot2), reclaimHeld);
  }
}
async function tryAcquireReclaimLock(discoveryRoot2, self, isPidAlive2, options) {
  const reclaimPath = discoveryReclaimLockFile(discoveryRoot2);
  const reclaimToken = buildGuardToken({ pid: self.pid, startedAt: self.startedAt }, options.now);
  if (await publishFileViaLink(reclaimPath, reclaimToken, self.pid, options) === "ok") {
    return reclaimToken;
  }
  const raw = await readGuardRaw(reclaimPath);
  if (!raw)
    return void 0;
  const existing = parseDiscoveryGuardToken(raw);
  if (!existing)
    return void 0;
  if (isPidAlive2(existing.pid))
    return void 0;
  await options.beforeReclaim2?.();
  const recovered = await recoverDeadReclaimLockUnderReclaim2(discoveryRoot2, self, existing, isPidAlive2, options);
  if (!recovered)
    return void 0;
  const retryToken = buildGuardToken({ pid: self.pid, startedAt: self.startedAt }, options.now);
  if (await publishFileViaLink(reclaimPath, retryToken, self.pid, options) === "ok") {
    return retryToken;
  }
  return void 0;
}
async function recoverDeadReclaimLockUnderReclaim2(discoveryRoot2, self, expectedDeadToken, isPidAlive2, options) {
  const reclaim2Path = discoveryReclaim2LockFile(discoveryRoot2);
  const reclaim2Raw = await readGuardRaw(reclaim2Path);
  if (reclaim2Raw !== null) {
    const reclaim2 = parseDiscoveryGuardToken(reclaim2Raw);
    if (reclaim2 && !isPidAlive2(reclaim2.pid)) {
      logDeadReclaim2Once(reclaim2Path);
    }
    return false;
  }
  const reclaim2Token = buildGuardToken({ pid: self.pid, startedAt: self.startedAt }, options.now);
  if (await publishFileViaLink(reclaim2Path, reclaim2Token, self.pid, options) !== "ok") {
    return false;
  }
  const reclaimPath = discoveryReclaimLockFile(discoveryRoot2);
  try {
    const reread = await readGuardRaw(reclaimPath);
    const current = reread ? parseDiscoveryGuardToken(reread) : void 0;
    if (!current || !guardTokensEqual(current, expectedDeadToken)) {
      return false;
    }
    return await quarantineVerifiedGuardFile(reclaimPath, self, expectedDeadToken, options.now);
  } finally {
    await releaseGuardIfTokenMatches(reclaim2Path, reclaim2Token);
  }
}
function logDeadReclaim2Once(reclaim2Path) {
  if (loggedDeadReclaim2Paths.has(reclaim2Path))
    return;
  loggedDeadReclaim2Paths.add(reclaim2Path);
  console.error(`dead discovery reclaim2 token at ${reclaim2Path}; manual cleanup required`);
}
async function quarantineVerifiedGuard(discoveryRoot2, self, expectedDeadToken, options) {
  return quarantineVerifiedGuardFile(discoveryGuardFile(discoveryRoot2), self, expectedDeadToken, options.now);
}
async function quarantineVerifiedGuardFile(guardPath, self, expectedDeadToken, now) {
  const raw = await readGuardRaw(guardPath);
  if (!raw)
    return false;
  const current = parseDiscoveryGuardToken(raw);
  if (!current || !guardTokensEqual(current, expectedDeadToken)) {
    return false;
  }
  const clock = now ?? Date.now;
  const stalePath = `${guardPath}.stale.${self.pid}.${clock()}`;
  try {
    await rename(guardPath, stalePath);
  } catch {
    return false;
  }
  await rm2(stalePath, { force: true });
  return true;
}
async function publishFileViaLink(targetPath, content, selfPid, options = {}) {
  const clock = options.now ?? Date.now;
  const tempPath = `${targetPath}.tmp.${selfPid}.${clock()}.${randomUUID()}`;
  try {
    await writeFile(tempPath, content, { encoding: "utf8", flag: "wx" });
    await options.beforeGuardLink?.();
    try {
      await link(tempPath, targetPath);
      return "ok";
    } catch (error) {
      if (isAlreadyExistsError2(error))
        return "eexist";
      throw error;
    }
  } finally {
    await rm2(tempPath, { force: true });
  }
}
function buildGuardToken(self, now) {
  const clock = now ?? Date.now;
  const token = {
    pid: self.pid,
    startedAt: self.startedAt,
    at: clock(),
    nonce: randomUUID()
  };
  return `${JSON.stringify(token)}
`;
}
async function readGuardRaw(filePath) {
  try {
    return await readFile2(filePath, "utf8");
  } catch {
    return null;
  }
}
async function releaseGuardIfTokenMatches(guardPath, expectedToken) {
  try {
    const current = await readFile2(guardPath, "utf8");
    if (current !== expectedToken)
      return;
    await rm2(guardPath, { force: true });
  } catch {
  }
}
function defaultIsPidAlive2(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code !== "ESRCH";
  }
}
function isAlreadyExistsError2(error) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "EEXIST";
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// dist/core-daemon/bootstrap/discovery-claim.js
var OWNER_FILE = "owner.json";
function discoveryOwnerFile(discoveryRoot2) {
  return path5.join(discoveryRoot2, OWNER_FILE);
}
async function readDiscoveryClaim(discoveryRoot2) {
  const read = await readDiscoveryClaimRaw(discoveryRoot2);
  return read?.claim;
}
async function readDiscoveryClaimRaw(discoveryRoot2) {
  try {
    const raw = await readFile3(discoveryOwnerFile(discoveryRoot2), "utf8");
    if (raw.length === 0)
      return void 0;
    const claim = parseDiscoveryClaim(raw);
    if (!claim)
      return void 0;
    return { raw, claim };
  } catch {
    return void 0;
  }
}
function parseDiscoveryClaim(raw) {
  if (raw.length === 0)
    return void 0;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.pid !== "number" || !Number.isInteger(parsed.pid) || parsed.pid <= 0 || typeof parsed.port !== "number" || !Number.isInteger(parsed.port) || parsed.port <= 0 || parsed.port >= 65536 || typeof parsed.stateRoot !== "string" || parsed.stateRoot.length === 0 || typeof parsed.protocolVersion !== "string" || parsed.protocolVersion.length === 0) {
      return void 0;
    }
    const startedAt = parsed.startedAt === null || parsed.startedAt === void 0 ? null : typeof parsed.startedAt === "number" && Number.isFinite(parsed.startedAt) ? parsed.startedAt : void 0;
    if (startedAt === void 0 && parsed.startedAt !== null && parsed.startedAt !== void 0) {
      return void 0;
    }
    const nonce = typeof parsed.nonce === "string" ? parsed.nonce : void 0;
    return {
      pid: parsed.pid,
      port: parsed.port,
      stateRoot: parsed.stateRoot,
      startedAt: startedAt ?? null,
      protocolVersion: parsed.protocolVersion,
      ...nonce !== void 0 ? { nonce } : {}
    };
  } catch {
    return void 0;
  }
}

// dist/core-daemon/bootstrap/node-binary.js
import { statSync } from "node:fs";
import path6 from "node:path";
var DAEMON_NODE_ENV = "AGENTS_COMM_BUS_NODE";
function resolveDaemonNodeBinary(input) {
  const platform = input.platform ?? process.platform;
  const pathApi = platform === "win32" ? path6.win32 : path6.posix;
  const override = input.env[DAEMON_NODE_ENV]?.trim();
  if (override)
    return override;
  const base = pathApi.basename(input.execPath).toLowerCase();
  if (base === "node" || base === "node.exe")
    return input.execPath;
  const binaryName = platform === "win32" ? "node.exe" : "node";
  for (const dir of pathDirectories(input.env, platform)) {
    const candidate = pathApi.join(dir, binaryName);
    if (isFile(candidate))
      return candidate;
  }
  throw new Error(`agents-comm-bus: refusing to start the daemon with non-node host binary ${input.execPath}; no ${binaryName} was found on PATH. Install node or set ${DAEMON_NODE_ENV} to a node binary.`);
}
function pathDirectories(env, platform) {
  const key = platform === "win32" ? Object.keys(env).find((name) => name.toLowerCase() === "path") : "PATH";
  const raw = key === void 0 ? void 0 : env[key];
  if (!raw)
    return [];
  return raw.split(platform === "win32" ? ";" : ":").map((dir) => dir.trim().replace(/^"(.*)"$/, "$1")).filter((dir) => dir.length > 0);
}
function isFile(candidate) {
  try {
    return statSync(candidate).isFile();
  } catch {
    return false;
  }
}

// dist/core-daemon/bootstrap/ensure-daemon.js
var DAEMON_CHILD_ENV = "AGENTS_COMM_BUS_DAEMON_CHILD";
function claimToIncumbentIdentity(claim) {
  return { pid: claim.pid, port: claim.port, startedAt: claim.startedAt };
}
async function ensureDaemon(options = {}) {
  const env = options.env ?? process.env;
  const stateRoot2 = options.stateRoot ?? env.AGENTS_COMM_BUS_ROOT ?? env.AGENTS_COMM_BUS_STATE_ROOT;
  const paths = resolveStatePaths({ stateRoot: stateRoot2 });
  const pinsDiscovery = options.stateRoot !== void 0 && options.discoveryRoot === void 0;
  const discoveryPaths = resolveDiscoveryPaths({
    stateRoot: paths.root,
    discoveryRoot: options.discoveryRoot ?? (pinsDiscovery ? paths.root : env.AGENTS_COMM_BUS_DISCOVERY_ROOT)
  });
  if (pinsDiscovery && env.AGENTS_COMM_BUS_DISCOVERY_ROOT) {
    (options.log ?? console.error)(`agents-comm-bus: ignoring AGENTS_COMM_BUS_DISCOVERY_ROOT=${env.AGENTS_COMM_BUS_DISCOVERY_ROOT}; explicit stateRoot ${paths.root} without discoveryRoot pins discovery to the state root`);
  }
  await mkdir5(paths.root, { recursive: true });
  await mkdir5(discoveryPaths.root, { recursive: true });
  warnIfSourceModeSharesDiscoveryRoot({
    stateRoot: paths.root,
    discoveryRoot: discoveryPaths.root,
    env,
    log: options.log ?? console.error
  });
  const timeoutMs = options.timeoutMs ?? DEFAULT_BOOTSTRAP_TIMEOUT_MS;
  const retryMs = options.retryMs ?? DEFAULT_BOOTSTRAP_RETRY_MS;
  const clientProtocolVersion = options.protocolVersion ?? IPC_PROTOCOL_VERSION;
  const deadline = Date.now() + timeoutMs;
  const isPidAlive2 = options.isPidAlive ?? defaultIsPidAlive3;
  let warnedBusy = false;
  let foreignRoot;
  let auditedForeign = false;
  let auditedUnknown = false;
  let auditedTerminateSkipped = false;
  const audit = new JsonlAuditStore(paths.root);
  const probe = async (port) => {
    const pid = await readPidFile(discoveryPaths.pidFile);
    const budget = Math.max(1, Math.min(deadline - Date.now(), pid !== void 0 && isPidAlive2(pid) ? 5e3 : Math.min(1e3, retryMs * 4)));
    let timer;
    try {
      return await Promise.race([
        options.probeDaemon ? options.probeDaemon(port) : probeDaemon({
          port,
          clientVersion: options.clientVersion ?? DAEMON_VERSION,
          protocolVersion: clientProtocolVersion,
          metadata: options.metadata,
          timeoutMs: budget
        }),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("daemon probe timed out")), budget);
        })
      ]);
    } finally {
      if (timer)
        clearTimeout(timer);
    }
  };
  const probeDiscovery = async () => {
    const claimRead = await readDiscoveryClaimRaw(discoveryPaths.root);
    const claim = claimRead?.claim;
    const incumbent = claim ? claimToIncumbentIdentity(claim) : { pid: await readPidFile(discoveryPaths.pidFile) };
    if (claim) {
      const normalizedExpected = normalizeDaemonRootPath(paths.root);
      const normalizedClaimRoot = normalizeDaemonRootPath(claim.stateRoot);
      if (normalizedClaimRoot !== normalizedExpected) {
        foreignRoot = claim.stateRoot;
        if (!auditedForeign) {
          auditedForeign = true;
          await audit.append({
            timestamp: Date.now(),
            kind: "daemon_discovery_foreign_state_root",
            detail: {
              port: claim.port,
              pid: claim.pid,
              expected_state_root: paths.root,
              reported_state_root: claim.stateRoot
            }
          }).catch(() => {
          });
        }
        return void 0;
      }
      try {
        const hello = await probe(claim.port);
        const reported2 = hello.metadata?.stateRoot;
        if (typeof reported2 === "string" && reported2.length > 0) {
          if (normalizeDaemonRootPath(reported2) !== normalizedExpected) {
            foreignRoot = reported2;
            if (!auditedForeign) {
              auditedForeign = true;
              await audit.append({
                timestamp: Date.now(),
                kind: "daemon_discovery_foreign_state_root",
                detail: {
                  port: claim.port,
                  pid: hello.metadata?.pid,
                  expected_state_root: paths.root,
                  reported_state_root: reported2
                }
              }).catch(() => {
              });
            }
            return void 0;
          }
          foreignRoot = void 0;
        }
        return {
          port: claim.port,
          hello,
          incumbent,
          decisionClaim: claim,
          decisionClaimRaw: claimRead?.raw
        };
      } catch (error) {
        const pid = claim.pid;
        const dead = !isPidAlive2(pid);
        const refused = error?.code === "ECONNREFUSED";
        if (foreignRoot === void 0 && (dead || refused)) {
          return void 0;
        }
        if (!dead) {
          if (!warnedBusy) {
            warnedBusy = true;
            (options.log ?? console.error)(`agents-comm-bus: daemon pid ${pid} is alive but unresponsive; waiting`);
          }
        }
        return void 0;
      }
    }
    const found = await probeFromPortFile(discoveryPaths.portFile, probe, {
      discoveryRoot: discoveryPaths.root,
      pidFile: discoveryPaths.pidFile,
      isPidAlive: isPidAlive2,
      allowCleanup: () => foreignRoot === void 0,
      onBusy: (pid) => {
        if (warnedBusy)
          return;
        warnedBusy = true;
        (options.log ?? console.error)(`agents-comm-bus: daemon pid ${pid} is alive but unresponsive; waiting`);
      }
    });
    if (!found)
      return void 0;
    const reported = found.hello.metadata?.stateRoot;
    if (typeof reported !== "string" || reported.length === 0) {
      if (!auditedUnknown) {
        auditedUnknown = true;
        await audit.append({
          timestamp: Date.now(),
          kind: "daemon_discovery_state_root_unknown",
          detail: { port: found.port, pid: found.hello.metadata?.pid, expected_state_root: paths.root }
        }).catch(() => {
        });
      }
      const fallbackIncumbent = {
        pid: found.hello.metadata?.pid ?? incumbent.pid,
        port: found.port
      };
      return { ...found, incumbent: fallbackIncumbent };
    }
    if (normalizeDaemonRootPath(reported) === normalizeDaemonRootPath(paths.root)) {
      foreignRoot = void 0;
      const matchedIncumbent = {
        pid: found.hello.metadata?.pid ?? incumbent.pid,
        port: found.port
      };
      return { ...found, incumbent: matchedIncumbent };
    }
    foreignRoot = reported;
    if (!auditedForeign) {
      auditedForeign = true;
      await audit.append({
        timestamp: Date.now(),
        kind: "daemon_discovery_foreign_state_root",
        detail: {
          port: found.port,
          pid: found.hello.metadata?.pid,
          expected_state_root: paths.root,
          reported_state_root: reported
        }
      }).catch(() => {
      });
    }
    return void 0;
  };
  const existing = await probeDiscovery();
  if (existing) {
    const reuse = classifyDaemonReuse(existing.hello.protocolVersion, clientProtocolVersion);
    if (reuse === "compatible") {
      return { port: existing.port, hello: existing.hello, spawned: false };
    }
    if (reuse === "daemon_newer") {
      throw new Error(`agents-comm-bus daemon protocol ${existing.hello.protocolVersion} is newer than this client's ${clientProtocolVersion}; restart this session to pick up the newer agent surface`);
    }
    const terminated = await terminateMismatchedDaemon({
      paths: discoveryPaths,
      stateRoot: paths.root,
      livePort: existing.port,
      liveProtocol: existing.hello.protocolVersion,
      clientProtocol: clientProtocolVersion,
      helloPid: existing.hello.metadata?.pid,
      incumbent: existing.incumbent,
      decisionClaim: existing.decisionClaim,
      decisionClaimRaw: existing.decisionClaimRaw,
      terminateDaemon: options.terminateDaemon ?? defaultTerminateDaemon,
      isPidAlive: options.isPidAlive ?? defaultIsPidAlive3,
      retryMs,
      audit,
      auditedTerminateSkipped: () => auditedTerminateSkipped,
      markTerminateSkippedAudited: () => {
        auditedTerminateSkipped = true;
      }
    });
    if (!terminated) {
      const retry = await probeDiscovery();
      if (retry && classifyDaemonReuse(retry.hello.protocolVersion, clientProtocolVersion) === "compatible") {
        return { port: retry.port, hello: retry.hello, spawned: false };
      }
    }
  }
  const afterTerminate = Date.now() < deadline ? await probeDiscovery() : void 0;
  if (afterTerminate && classifyDaemonReuse(afterTerminate.hello.protocolVersion, clientProtocolVersion) === "compatible") {
    return { port: afterTerminate.port, hello: afterTerminate.hello, spawned: false };
  }
  if (foreignRoot === void 0)
    await cleanupStalePidAndPort({
      stateRoot: paths.root,
      discoveryRoot: discoveryPaths.root,
      pidFile: discoveryPaths.pidFile,
      portFile: discoveryPaths.portFile,
      isPidAlive: options.isPidAlive ?? defaultIsPidAlive3
    });
  let spawned = false;
  const spawnLockOptions = {
    isPidAlive: isPidAlive2,
    staleTimeoutMs: defaultSpawnLockStaleTimeoutMs(timeoutMs)
  };
  while (Date.now() <= deadline) {
    const lock = await tryAcquireSpawnLock(discoveryPaths.spawnLock, spawnLockOptions);
    if (lock) {
      try {
        const recheck = compatibleDiscoveryResult(await probeDiscovery(), clientProtocolVersion);
        if (recheck) {
          return { ...recheck, spawned };
        }
        const claim = await readDiscoveryClaim(discoveryPaths.root);
        const incumbentPid = claim?.pid ?? await readPidFile(discoveryPaths.pidFile);
        const foreignSquatter = foreignRoot !== void 0;
        if (!foreignSquatter && incumbentPid !== void 0 && isPidAlive2(incumbentPid)) {
          const found3 = compatibleDiscoveryResult(await waitForDaemon(probeDiscovery, deadline, retryMs), clientProtocolVersion);
          if (found3)
            return { ...found3, spawned };
          break;
        }
        if (Date.now() >= deadline)
          break;
        if (env[DAEMON_CHILD_ENV] === "1") {
          throw new Error(`agents-comm-bus: refusing to start a daemon from a process that was itself started as a daemon child (${DAEMON_CHILD_ENV}=1; recursive spawn guard)`);
        }
        if (options.spawnDaemon) {
          await options.spawnDaemon(paths, discoveryPaths);
        } else {
          defaultSpawnDaemon(paths, discoveryPaths, env);
        }
        spawned = true;
        const found2 = compatibleDiscoveryResult(await waitForDaemon(probeDiscovery, deadline, retryMs), clientProtocolVersion);
        if (found2) {
          return { ...found2, spawned: true };
        }
      } finally {
        await lock.release();
      }
    }
    const found = compatibleDiscoveryResult(await waitForDaemon(probeDiscovery, deadline, retryMs), clientProtocolVersion);
    if (found) {
      return { ...found, spawned };
    }
    if (foreignRoot === void 0)
      await cleanupStalePidAndPort({
        stateRoot: paths.root,
        discoveryRoot: discoveryPaths.root,
        pidFile: discoveryPaths.pidFile,
        portFile: discoveryPaths.portFile,
        isPidAlive: isPidAlive2
      });
    await removeStaleSpawnLock(discoveryPaths.spawnLock, spawnLockOptions);
  }
  const finalClaim = await readDiscoveryClaim(discoveryPaths.root);
  const finalPidFile = await readPidFile(discoveryPaths.pidFile);
  const livePid = finalClaim?.pid !== void 0 && isPidAlive2(finalClaim.pid) ? finalClaim.pid : finalPidFile !== void 0 && isPidAlive2(finalPidFile) ? finalPidFile : void 0;
  return await throwDaemonBootstrapTimeoutError(discoveryPaths.root, paths.root, livePid, foreignRoot);
}
var DAEMON_STDERR_LOG_TAIL_MAX_BYTES = 4096;
async function readBoundedDaemonStderrTail(stateRoot2) {
  const logPath = daemonStderrLogPath(stateRoot2);
  let handle;
  try {
    handle = await open3(logPath, "r");
    const fileStat = await handle.stat();
    if (fileStat.size === 0)
      return "";
    const readStart = Math.max(0, fileStat.size - DAEMON_STDERR_LOG_TAIL_MAX_BYTES);
    const readLength = fileStat.size - readStart;
    const buffer = Buffer.alloc(readLength);
    const { bytesRead } = await handle.read(buffer, 0, readLength, readStart);
    return buffer.subarray(0, bytesRead).toString("utf8");
  } catch {
    return null;
  } finally {
    await handle?.close().catch(() => {
    });
  }
}
async function throwDaemonBootstrapTimeoutError(discoveryRoot2, stateRoot2, livePid, foreignRoot) {
  const logPath = daemonStderrLogPath(stateRoot2);
  let message = `Timed out starting agents-comm-bus daemon under ${discoveryRoot2}.`;
  if (livePid !== void 0)
    message += ` Daemon pid ${livePid} is alive but unresponsive; no replacement spawned.`;
  if (foreignRoot !== void 0) {
    message += ` Discovery reports foreign state root ${foreignRoot}; spawn may replace the squatter.`;
  }
  message += `
Daemon stderr log: ${logPath}`;
  const tail = await readBoundedDaemonStderrTail(stateRoot2);
  if (tail === null) {
    message += " (log unavailable)";
  } else if (tail.length === 0) {
    message += " (log empty)";
  } else {
    message += `
--- recent stderr (last ${DAEMON_STDERR_LOG_TAIL_MAX_BYTES} bytes) ---
${tail}
--- end stderr ---`;
  }
  throw new Error(message);
}
function classifyDaemonReuse(daemonProtocol, clientProtocol) {
  if (isProtocolCompatible(daemonProtocol, clientProtocol))
    return "compatible";
  return Number(protocolMajor(daemonProtocol)) > Number(protocolMajor(clientProtocol)) ? "daemon_newer" : "daemon_older";
}
function compatibleDiscoveryResult(found, clientProtocolVersion) {
  if (!found)
    return void 0;
  if (classifyDaemonReuse(found.hello.protocolVersion, clientProtocolVersion) !== "compatible") {
    return void 0;
  }
  return { port: found.port, hello: found.hello };
}
async function terminateMismatchedDaemon(input) {
  const decisionIncumbent = input.incumbent;
  const decisionClaim = input.decisionClaim;
  const decisionClaimRaw = input.decisionClaimRaw;
  let terminatePid = input.helloPid;
  if (terminatePid === void 0 || !Number.isInteger(terminatePid) || terminatePid <= 0) {
    if (!decisionClaim) {
      const legacyPid = await readPidFile(input.paths.pidFile);
      if (legacyPid !== void 0) {
        terminatePid = legacyPid;
      }
    }
  }
  if (terminatePid === void 0 || !Number.isInteger(terminatePid) || terminatePid <= 0) {
    if (!input.auditedTerminateSkipped()) {
      input.markTerminateSkippedAudited();
      await input.audit.append({
        timestamp: Date.now(),
        kind: "daemon_terminate_skipped_identity_unknown",
        detail: { port: input.livePort, reason: "hello_pid_missing" }
      }).catch(() => {
      });
    }
    return false;
  }
  if (decisionClaim && terminatePid !== decisionClaim.pid) {
    if (!input.auditedTerminateSkipped()) {
      input.markTerminateSkippedAudited();
      await input.audit.append({
        timestamp: Date.now(),
        kind: "daemon_terminate_skipped_identity_unknown",
        detail: { port: input.livePort, claim_pid: decisionClaim.pid, hello_pid: terminatePid }
      }).catch(() => {
      });
    }
    return false;
  }
  if (decisionClaim && decisionClaimRaw !== void 0) {
    const reread = await readDiscoveryClaimRaw(input.paths.root);
    if (!reread || reread.raw !== decisionClaimRaw) {
      if (!input.auditedTerminateSkipped()) {
        input.markTerminateSkippedAudited();
        await input.audit.append({
          timestamp: Date.now(),
          kind: "daemon_terminate_skipped_identity_unknown",
          detail: { port: input.livePort, reason: "claim_changed" }
        }).catch(() => {
        });
      }
      return false;
    }
  } else {
    const ownerPresent = await readDiscoveryClaim(input.paths.root);
    const legacyPid = await readPidFile(input.paths.pidFile);
    const legacyPort = await readPortFile(input.paths.portFile);
    const decisionPid = decisionIncumbent.pid ?? terminatePid;
    if (ownerPresent !== void 0 || legacyPid !== decisionPid || legacyPort !== input.livePort) {
      if (!input.auditedTerminateSkipped()) {
        input.markTerminateSkippedAudited();
        await input.audit.append({
          timestamp: Date.now(),
          kind: "daemon_terminate_skipped_identity_unknown",
          detail: { port: input.livePort, reason: "legacy_changed" }
        }).catch(() => {
        });
      }
      return false;
    }
  }
  await input.terminateDaemon(terminatePid);
  for (let attempt = 0; attempt < 20 && input.isPidAlive(terminatePid); attempt += 1) {
    await sleep2(input.retryMs);
  }
  if (input.isPidAlive(terminatePid)) {
    throw new Error(`agents-comm-bus daemon pid ${terminatePid} speaks incompatible IPC protocol ${input.liveProtocol} (client ${input.clientProtocol}); failed to terminate old daemon`);
  }
  const guardedCleanup = await withDiscoveryGuard(input.paths.root, { pid: process.pid, startedAt: currentProcessStartEpochMs() }, async () => {
    if (decisionClaim && decisionClaimRaw !== void 0) {
      const reread = await readDiscoveryClaimRaw(input.paths.root);
      if (!reread || reread.raw !== decisionClaimRaw) {
        return;
      }
      await rm4(discoveryOwnerFile(input.paths.root), { force: true });
      await rm4(input.paths.pidFile, { force: true });
      await rm4(input.paths.portFile, { force: true });
      return;
    }
    const ownerPresent = await readDiscoveryClaim(input.paths.root);
    if (ownerPresent !== void 0) {
      return;
    }
    const legacyPid = await readPidFile(input.paths.pidFile);
    const legacyPort = await readPortFile(input.paths.portFile);
    if (legacyPid !== terminatePid || legacyPort !== input.livePort) {
      return;
    }
    await rm4(input.paths.pidFile, { force: true });
    await rm4(input.paths.portFile, { force: true });
  }, { isPidAlive: input.isPidAlive });
  if (!guardedCleanup.ok) {
  }
  return true;
}
async function probeFromPortFile(portFile, probe, options) {
  const port = await readPortFile(portFile);
  if (port === void 0) {
    return void 0;
  }
  try {
    return { port, hello: await probe(port) };
  } catch (error) {
    const pid = await readPidFile(options.pidFile);
    const dead = pid !== void 0 && !options.isPidAlive(pid);
    const refused = error?.code === "ECONNREFUSED";
    if (options.allowCleanup?.() !== false && (dead || refused)) {
      await withDiscoveryGuard(options.discoveryRoot, { pid: process.pid, startedAt: currentProcessStartEpochMs() }, async () => {
        if (options.allowCleanup?.() === false || await readDiscoveryClaim(options.discoveryRoot))
          return;
        const currentPid = await readPidFile(options.pidFile);
        if (currentPid !== pid || await readPortFile(portFile) !== port)
          return;
        if (refused || currentPid !== void 0 && !options.isPidAlive(currentPid)) {
          await rm4(portFile, { force: true });
        }
      }, { isPidAlive: options.isPidAlive });
    } else if (pid !== void 0 && !dead) {
      options.onBusy(pid);
    }
    return void 0;
  }
}
async function waitForDaemon(probeDiscovery, deadline, retryMs) {
  while (Date.now() <= deadline) {
    const found = await probeDiscovery();
    if (found) {
      return found;
    }
    await sleep2(retryMs);
  }
  return void 0;
}
function daemonStderrLogPath(stateRoot2) {
  return path7.join(stateRoot2, "daemon.stderr.log");
}
function daemonSpawnStdio(stateRoot2) {
  mkdirSync(stateRoot2, { recursive: true });
  const logFd = openSync(daemonStderrLogPath(stateRoot2), "a");
  return ["ignore", logFd, logFd];
}
async function cleanupStalePidAndPort(input) {
  const owner = await readDiscoveryClaim(input.discoveryRoot);
  if (owner !== void 0) {
    return;
  }
  const guarded = await withDiscoveryGuard(input.discoveryRoot, { pid: process.pid, startedAt: currentProcessStartEpochMs() }, async () => {
    const ownerInGuard = await readDiscoveryClaim(input.discoveryRoot);
    if (ownerInGuard !== void 0) {
      return;
    }
    const pid = await readPidFile(input.pidFile);
    if (pid !== void 0 && !input.isPidAlive(pid)) {
      await rm4(input.pidFile, { force: true });
      await rm4(input.portFile, { force: true });
      const audit = new JsonlAuditStore(input.stateRoot);
      await audit.append({
        timestamp: Date.now(),
        kind: "discovery_stale_cleanup",
        detail: { stale_pid: pid, pid_file: input.pidFile, port_file: input.portFile }
      }).catch(() => {
      });
    }
  }, { isPidAlive: input.isPidAlive });
  if (!guarded.ok) {
  }
}
async function readPortFile(portFile) {
  try {
    const raw = (await readFile4(portFile, "utf8")).trim();
    const port = Number(raw);
    return Number.isInteger(port) && port > 0 && port < 65536 ? port : void 0;
  } catch {
    return void 0;
  }
}
async function readPidFile(pidFile) {
  try {
    const raw = (await readFile4(pidFile, "utf8")).trim();
    const pid = Number(raw);
    return Number.isInteger(pid) && pid > 0 ? pid : void 0;
  } catch {
    return void 0;
  }
}
function defaultIsPidAlive3(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code !== "ESRCH";
  }
}
function defaultTerminateDaemon(pid) {
  if (pid === process.pid) {
    throw new Error("refusing to terminate current process as daemon");
  }
  process.kill(pid, "SIGTERM");
}
function buildDaemonSpawnPlan(paths, discoveryPaths, env = process.env, execPath = process.execPath) {
  const binOverride = env.AGENTS_COMM_BUS_BIN;
  const daemonEntry = binOverride ? path7.resolve(binOverride) : path7.join(paths.root, "bin", "daemon.js");
  return {
    // AGE-114: never process.execPath blindly; a non-node host binary would
    // run `daemon.js serve` as its own input.
    command: resolveDaemonNodeBinary({ execPath, env }),
    args: [daemonEntry, "serve"],
    options: {
      detached: true,
      windowsHide: true,
      env: {
        ...env,
        AGENTS_COMM_BUS_STATE_ROOT: paths.root,
        AGENTS_COMM_BUS_DISCOVERY_ROOT: discoveryPaths.root,
        [DAEMON_CHILD_ENV]: "1"
      }
    }
  };
}
function defaultSpawnDaemon(paths, discoveryPaths, env = process.env) {
  const plan = buildDaemonSpawnPlan(paths, discoveryPaths, env);
  const stdio = daemonSpawnStdio(paths.root);
  const child = spawn(plan.command, plan.args, { ...plan.options, stdio });
  try {
    closeSync(stdio[1]);
  } catch {
  }
  child.unref();
}
function warnIfSourceModeSharesDiscoveryRoot(input) {
  if (!input.env.AGENTS_COMM_BUS_BIN)
    return;
  if (path7.resolve(input.stateRoot) !== path7.resolve(input.discoveryRoot))
    return;
  input.log("agents-comm-bus: source/dev daemon is sharing the production discovery root; set discoveryRoot in .agents-comm-bus-dev.json (for example .agents-comm-bus-discovery/) to let dev and prod daemons coexist.");
}
function sleep2(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// dist/core-daemon/host-runtime/ensure-central-install.js
import path11 from "node:path";
import { existsSync as existsSync2 } from "node:fs";
import { readFile as readFile7 } from "node:fs/promises";

// dist/core-daemon/host-runtime/run-central-install.js
import path10 from "node:path";
import { existsSync } from "node:fs";

// dist/core-daemon/host-runtime/reconcile-central-install.js
var VERSION_FILE_SCHEMA = 1;
function reconcileInstall(actor, state) {
  const daemon = reconcileArtifact("daemon", actor, state.daemonVersionFile, state.daemonExists, void 0);
  const adapter = reconcileArtifact("adapter", actor, state.adapterVersionFile, state.adapterExists, actor.comm);
  const requiresSpawn = !state.daemonRunning;
  const requiresDaemonRestart = state.daemonRunning && daemon.contentReplaced;
  const requiresAdapterReload = state.daemonRunning && adapter.contentReplaced;
  return {
    daemon,
    adapter,
    requiresSpawn,
    requiresDaemonRestart,
    requiresAdapterReload,
    reasons: [...daemon.reasons, ...adapter.reasons]
  };
}
function reconcileArtifact(kind, actor, existing, bundleExists, contentId) {
  const incomingVersion = kind === "daemon" ? actor.daemonBundleVersion : actor.adapterBundleVersion;
  const entry = makeEntry(actor, kind);
  if (!existing) {
    const record2 = {
      schema_version: VERSION_FILE_SCHEMA,
      content_version: incomingVersion,
      content_kind: kind,
      ...contentId ? { content_id: contentId } : {},
      content_source: entry,
      installed_by: [entry]
    };
    return {
      writeBundle: true,
      writeVersionFile: true,
      contentReplaced: true,
      resultingContentVersion: incomingVersion,
      resultingVersionFile: record2,
      reasons: [`cold install: no existing ${kind}`]
    };
  }
  const { list, changed } = upsertInstalledBy(existing.installed_by, entry);
  const record = { ...existing, installed_by: list };
  const reasons = [];
  let writeBundle = false;
  let contentReplaced = false;
  const cmp = compareVersions(incomingVersion, existing.content_version);
  if (cmp > 0) {
    writeBundle = true;
    contentReplaced = true;
    record.content_version = incomingVersion;
    record.content_source = entry;
    reasons.push(`upgrade ${kind}: incoming ${incomingVersion} > installed ${existing.content_version}`);
  } else if (cmp === 0) {
    reasons.push(`no content change: incoming ${kind} equals installed ${incomingVersion}`);
    if (!bundleExists) {
      writeBundle = true;
      reasons.push(`recovery: ${kind} blob missing on disk, rewriting at installed version`);
    }
  } else {
    reasons.push(`no downgrade: incoming ${kind} ${incomingVersion} < installed ${existing.content_version}`);
    if (!bundleExists) {
      writeBundle = true;
      contentReplaced = true;
      record.content_version = incomingVersion;
      record.content_source = entry;
      reasons.push(`recovery: ${kind} blob missing and only older bundle available; restoring at ${incomingVersion}`);
    }
  }
  return {
    writeBundle,
    writeVersionFile: changed || contentReplaced,
    contentReplaced,
    resultingContentVersion: record.content_version,
    resultingVersionFile: record,
    reasons
  };
}
function upsertInstalledBy(list, entry) {
  const idx = list.findIndex((e) => e.agent === entry.agent && e.comm === entry.comm);
  if (idx === -1) {
    return { list: [...list, entry], changed: true };
  }
  const prev = list[idx];
  if (prev.plugin_version === entry.plugin_version && prev.bundle_version === entry.bundle_version) {
    return { list, changed: false };
  }
  const next = list.slice();
  next[idx] = entry;
  return { list: next, changed: true };
}
function makeEntry(actor, kind) {
  return {
    agent: actor.agent,
    comm: actor.comm,
    plugin_version: actor.pluginVersion,
    bundle_version: kind === "daemon" ? actor.daemonBundleVersion : actor.adapterBundleVersion,
    installed_at: actor.installedAt
  };
}
function compareVersions(a, b) {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  const n = Math.max(pa.length, pb.length);
  for (let i = 0; i < n; i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (typeof x === "number" && typeof y === "number") {
      if (x !== y)
        return x < y ? -1 : 1;
    } else {
      const xs = String(x);
      const ys = String(y);
      if (xs !== ys)
        return xs < ys ? -1 : 1;
    }
  }
  return 0;
}
function parseVersion(v) {
  return String(v).split("-")[0].split(".").map((s) => {
    const num = Number(s);
    return Number.isInteger(num) ? num : s;
  });
}
async function executeInstallPlan(plan, actor, paths, fs3) {
  const daemonSrc = actor.pluginInstallDir ? `${actor.pluginInstallDir}/daemon.bundle.js` : null;
  const adapterSrc = actor.pluginInstallDir ? `${actor.pluginInstallDir}/${actor.comm}.adapter.bundle.js` : null;
  if (plan.daemon.writeBundle && !daemonSrc) {
    throw new Error("executeInstallPlan: daemon bundle write required but actor.pluginInstallDir is unset");
  }
  if (plan.adapter.writeBundle && !adapterSrc) {
    throw new Error("executeInstallPlan: adapter bundle write required but actor.pluginInstallDir is unset");
  }
  const wroteBundles = [];
  const wroteVersionFiles = [];
  if (plan.daemon.writeBundle) {
    const binDir = dirname2(paths.daemonBundle);
    await fs3.mkdirp(binDir);
    await fs3.copyFile(daemonSrc, paths.daemonBundle);
    wroteBundles.push(paths.daemonBundle);
    for (const name of actor.daemonSidecars ?? []) {
      await fs3.copyFile(`${actor.pluginInstallDir}/${name}`, join2(binDir, name));
    }
    await fs3.writeFile(join2(binDir, "package.json"), '{\n  "type": "module"\n}\n');
  }
  if (plan.daemon.writeVersionFile) {
    await fs3.mkdirp(dirname2(paths.daemonVersionFile));
    await fs3.writeFile(paths.daemonVersionFile, serialize(plan.daemon.resultingVersionFile));
    wroteVersionFiles.push(paths.daemonVersionFile);
  }
  if (plan.adapter.writeBundle) {
    const adapterDir = dirname2(paths.adapterBundle);
    await fs3.mkdirp(adapterDir);
    await fs3.copyFile(adapterSrc, paths.adapterBundle);
    await fs3.writeFile(join2(adapterDir, "package.json"), '{\n  "type": "module"\n}\n');
    wroteBundles.push(paths.adapterBundle);
  }
  if (plan.adapter.writeVersionFile) {
    await fs3.mkdirp(dirname2(paths.adapterVersionFile));
    await fs3.writeFile(paths.adapterVersionFile, serialize(plan.adapter.resultingVersionFile));
    wroteVersionFiles.push(paths.adapterVersionFile);
  }
  return { wroteBundles, wroteVersionFiles };
}
function serialize(record) {
  return `${JSON.stringify(record, null, 2)}
`;
}
var CLI_LAUNCHER_NAMES = ["agents-comm", "agents-comm-bus"];
async function installCliLaunchers(paths, cliSrc, fs3) {
  const binDir = dirname2(paths.cliBundle);
  await fs3.mkdirp(binDir);
  await fs3.copyFile(cliSrc, paths.cliBundle);
  for (const name of CLI_LAUNCHER_NAMES) {
    await fs3.writeFile(join2(binDir, `${name}.cmd`), `@echo off\r
node "%~dp0cli.js" %*\r
`);
    const posix = join2(binDir, name);
    await fs3.writeFile(posix, `#!/bin/sh
exec node "$(dirname "$0")/cli.js" "$@"
`);
    await fs3.chmod?.(posix, 493);
  }
}
function dirname2(p) {
  const i = Math.max(p.lastIndexOf("/"), p.lastIndexOf("\\"));
  return i === -1 ? "." : p.slice(0, i);
}
function join2(dir, name) {
  return `${dir}/${name}`;
}

// dist/core-daemon/host-runtime/node-fs-seam.js
import { mkdir as mkdir6, copyFile, writeFile as writeFile3, rename as rename3, access, readFile as readFile5, chmod } from "node:fs/promises";
import path8 from "node:path";

// dist/core-daemon/host-runtime/strip-bom.js
function stripBom(text) {
  return typeof text === "string" && text.charCodeAt(0) === 65279 ? text.slice(1) : text;
}

// dist/core-daemon/host-runtime/node-fs-seam.js
function createAtomicNodeFsSeam() {
  return {
    mkdirp: async (dir) => {
      await mkdir6(dir, { recursive: true });
    },
    copyFile: async (from, to) => {
      const tmp = `${to}.tmp`;
      await copyFile(from, tmp);
      await rename3(tmp, to);
    },
    writeFile: async (file, data) => {
      const tmp = `${file}.tmp`;
      await writeFile3(tmp, data, "utf8");
      await rename3(tmp, file);
    },
    chmod: async (file, mode) => {
      await chmod(file, mode);
    }
  };
}
async function readCentralState(stateRoot2, comm) {
  const paths = resolveCentralPaths(stateRoot2, comm);
  return {
    daemonExists: await pathExists(paths.daemonBundle),
    daemonVersionFile: await readJsonOrNull(paths.daemonVersionFile),
    adapterExists: await pathExists(paths.adapterBundle),
    adapterVersionFile: await readJsonOrNull(paths.adapterVersionFile),
    daemonRunning: false
  };
}
async function pathExists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}
async function readJsonOrNull(p) {
  try {
    return JSON.parse(stripBom(await readFile5(p, "utf8")));
  } catch {
    return null;
  }
}
function resolveCentralPaths(stateRoot2, comm) {
  const bin = path8.join(stateRoot2, "bin");
  const adapters = path8.join(stateRoot2, "adapters");
  return {
    daemonBundle: path8.join(bin, "daemon.js"),
    daemonVersionFile: path8.join(bin, "version.json"),
    cliBundle: path8.join(bin, "cli.js"),
    adapterBundle: path8.join(adapters, `${comm}.js`),
    adapterVersionFile: path8.join(adapters, `${comm}.version.json`)
  };
}

// dist/core-daemon/host-runtime/install-lock.js
import { constants as constants2 } from "node:fs";
import { open as fsOpen, readFile as readFile6, rm as rm5, mkdir as mkdir7, stat as stat2 } from "node:fs/promises";
import path9 from "node:path";
var DEFAULTS = { timeoutMs: 5e3, retryMs: 50, staleMs: 3e4 };
var TRANSIENT_WIN32_OPEN_CODES = /* @__PURE__ */ new Set(["EPERM", "EBUSY", "EACCES"]);
async function acquireInstallLock(lockPath, options = {}) {
  const timeoutMs = options.timeoutMs ?? DEFAULTS.timeoutMs;
  const retryMs = options.retryMs ?? DEFAULTS.retryMs;
  const staleMs = options.staleMs ?? DEFAULTS.staleMs;
  const now = options.now ?? Date.now;
  const sleep3 = options.sleep ?? defaultSleep;
  const openFn = options.open ?? fsOpen;
  const platform = options.platform ?? process.platform;
  await mkdir7(path9.dirname(lockPath), { recursive: true });
  const token = `${process.pid}:${now()}`;
  const start = now();
  let stoleStale = false;
  for (; ; ) {
    let handle;
    try {
      handle = await openFn(lockPath, constants2.O_CREAT | constants2.O_EXCL | constants2.O_WRONLY);
    } catch (error) {
      if (isAlreadyExistsError3(error)) {
        if (await stealIfStale(lockPath, staleMs, now)) {
          stoleStale = true;
          continue;
        }
      } else if (!isTransientOpenError(error, platform)) {
        throw error;
      }
      if (now() - start >= timeoutMs) {
        throw lockTimeoutError(lockPath, timeoutMs, error);
      }
      await sleep3(retryMs);
      continue;
    }
    try {
      await handle.writeFile(`${token}
`, "utf8");
      await handle.close();
    } catch (error) {
      await handle.close().catch(() => {
      });
      throw error;
    }
    return {
      path: lockPath,
      token,
      stoleStale,
      release: async () => {
        try {
          const current = await readFile6(lockPath, "utf8");
          if (current.trim() === token) {
            await rm5(lockPath, { force: true });
          }
        } catch {
        }
      }
    };
  }
}
async function stealIfStale(lockPath, staleMs, now) {
  try {
    const info = await stat2(lockPath);
    if (now() - info.mtimeMs > staleMs) {
      await rm5(lockPath, { force: true });
      return true;
    }
  } catch {
  }
  return false;
}
function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
function isAlreadyExistsError3(error) {
  return errorCode(error) === "EEXIST";
}
function isTransientOpenError(error, platform) {
  if (platform !== "win32")
    return false;
  const code = errorCode(error);
  return code !== null && TRANSIENT_WIN32_OPEN_CODES.has(code);
}
function errorCode(error) {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = error.code;
    return typeof code === "string" ? code : null;
  }
  return null;
}
function lockTimeoutError(lockPath, timeoutMs, cause) {
  const code = errorCode(cause);
  if (code !== null && code !== "EEXIST") {
    const error = new Error(`central install lock at ${lockPath}: transient filesystem error ${code} persisted; timed out after ${timeoutMs}ms`);
    error.cause = cause;
    return error;
  }
  return new Error(`central install lock at ${lockPath} is held; timed out after ${timeoutMs}ms`);
}

// dist/core-daemon/host-runtime/run-central-install.js
var INSTALL_LOCK_NAME = "install.lock";
async function runCentralInstall(stateRoot2, actor, deps = {}) {
  const fs3 = deps.fs ?? createAtomicNodeFsSeam();
  const lockPath = path10.join(stateRoot2, INSTALL_LOCK_NAME);
  const lock = await acquireInstallLock(lockPath, deps.lock ?? {});
  try {
    const state = await readCentralState(stateRoot2, actor.comm);
    state.daemonRunning = deps.daemonRunning ?? false;
    const plan = reconcileInstall(actor, state);
    const paths = resolveCentralPaths(stateRoot2, actor.comm);
    const result = await executeInstallPlan(plan, actor, paths, fs3);
    if (plan.daemon.writeBundle && actor.pluginInstallDir) {
      const cliSrc = path10.join(actor.pluginInstallDir, "cli.bundle.js");
      if (existsSync(cliSrc)) {
        await installCliLaunchers(paths, cliSrc, fs3);
        result.wroteBundles.push(paths.cliBundle);
      }
    }
    return { plan, result, stoleStale: lock.stoleStale };
  } finally {
    await lock.release();
  }
}

// dist/core-daemon/host-runtime/ensure-central-install.js
var INSTALL_STAMP_NAME = "install-stamp.json";
function resolveInstallMode(env) {
  return env && env.AGENTS_COMM_BUS_BIN ? "source" : "production";
}
async function readInstallStamp(pluginInstallDir, deps = {}) {
  if (!pluginInstallDir)
    return null;
  const read = deps.readFile ?? readFile7;
  try {
    const raw = await read(path11.join(pluginInstallDir, INSTALL_STAMP_NAME), "utf8");
    const parsed = JSON.parse(stripBom(raw));
    if (!parsed || parsed.schema_version !== 1 || typeof parsed.plugin_version !== "string" || typeof parsed.daemon_bundle_version !== "string" || typeof parsed.adapter_bundle_version !== "string" || !isValidAdapterBundleVersionsMap(parsed.adapter_bundle_versions)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}
async function ensureCentralInstall(options) {
  const env = options.env ?? process.env;
  const mode = resolveInstallMode(env);
  if (mode === "source") {
    return { mode: "source", skipped: true };
  }
  const stamp = await readInstallStamp(options.pluginInstallDir, options.deps);
  if (!options.pluginInstallDir || !stamp) {
    if (options.stateRoot && existsSync2(path11.join(options.stateRoot, "bin", "daemon.js"))) {
      return { mode: "production", skipped: true };
    }
    throw new Error(`central install (production mode): missing or invalid plugin install metadata.
  - no source-mode signal (no AGENTS_COMM_BUS_BIN, no .agents-comm-bus-dev.json marker resolved)
  - no valid packaged install artifact (expected ${INSTALL_STAMP_NAME} under pluginInstallDir=${options.pluginInstallDir ?? "<unset>"})
Fix one of:
  - source/dev checkout: create .agents-comm-bus-dev.json at the repo root (see .agents-comm-bus-dev.json.example), or set AGENTS_COMM_BUS_BIN
  - packaged install: provide the staged plugin artifacts incl. ${INSTALL_STAMP_NAME}`);
  }
  const resolvedAgent = options.agent ?? stamp.agent;
  const resolvedComm = options.comm ?? stamp.comm;
  const resolvedAdapterBundleVersion = resolveAdapterBundleVersion(stamp, resolvedComm ?? "");
  if (typeof resolvedAgent !== "string" || resolvedAgent.length === 0 || typeof resolvedComm !== "string" || resolvedComm.length === 0) {
    throw new Error(`central install (production mode): install stamp resolved an invalid actor identity (agent=${JSON.stringify(resolvedAgent)}, comm=${JSON.stringify(resolvedComm)}). The stamp must carry agent + comm, or the caller must supply them.`);
  }
  const actor = {
    agent: resolvedAgent,
    comm: resolvedComm,
    pluginVersion: stamp.plugin_version,
    daemonBundleVersion: stamp.daemon_bundle_version,
    adapterBundleVersion: resolvedAdapterBundleVersion,
    pluginInstallDir: options.pluginInstallDir,
    installedAt: options.installedAt ?? (/* @__PURE__ */ new Date()).toISOString(),
    ...Array.isArray(stamp.daemon_sidecars) ? { daemonSidecars: stamp.daemon_sidecars } : {}
  };
  if (await centralInstallContentIsCurrent(options.stateRoot, resolvedComm, stamp, resolvedAdapterBundleVersion, options.deps)) {
    return { mode: "production", actor, skipped: true };
  }
  if (options.readOnlyIfCentralInstalled && await centralInstallHasRunnableContent(options.stateRoot, resolvedComm, options.deps)) {
    return { mode: "production", actor, skipped: true };
  }
  const run = options.deps?.runCentralInstall ?? runCentralInstall;
  const outcome = await run(options.stateRoot, actor, {
    fs: options.deps?.fs,
    lock: options.lock,
    daemonRunning: options.daemonRunning ?? false
  });
  return { mode: "production", actor, ...outcome };
}
async function centralInstallContentIsCurrent(stateRoot2, comm, stamp, adapterBundleVersion, deps = {}) {
  const readState = deps.readCentralState ?? readCentralState;
  try {
    const state = await readState(stateRoot2, comm);
    return Boolean(state.daemonExists && state.adapterExists && state.daemonVersionFile?.content_version === stamp.daemon_bundle_version && state.adapterVersionFile?.content_version === adapterBundleVersion);
  } catch {
    return false;
  }
}
function resolveAdapterBundleVersion(stamp, comm) {
  const fromMap = stamp.adapter_bundle_versions?.[comm];
  if (typeof fromMap === "string" && fromMap.length > 0) {
    return fromMap;
  }
  return stamp.adapter_bundle_version;
}
function isValidAdapterBundleVersionsMap(value) {
  if (value === void 0)
    return true;
  if (typeof value !== "object" || value === null || Array.isArray(value))
    return false;
  return Object.entries(value).every(([k, v]) => typeof k === "string" && k.length > 0 && typeof v === "string" && v.length > 0);
}
async function centralInstallHasRunnableContent(stateRoot2, comm, deps = {}) {
  const readState = deps.readCentralState ?? readCentralState;
  try {
    const state = await readState(stateRoot2, comm);
    return Boolean(state.daemonExists && state.adapterExists);
  } catch {
    return false;
  }
}

// dist/core-daemon/host-runtime/dev-config-resolver.js
import { readFileSync as readFileSync2, existsSync as existsSync3 } from "node:fs";
import path12 from "node:path";
var DEV_MARKER_NAME = ".agents-comm-bus-dev.json";
function resolveDevConfig(projectRoot, deps = {}) {
  const exists = deps.exists ?? existsSync3;
  const readFile8 = deps.readFile ?? ((p) => readFileSync2(p, "utf8"));
  const markerPath = path12.join(projectRoot, DEV_MARKER_NAME);
  if (!exists(markerPath)) {
    return { env: {}, status: "none", reasons: [`no dev marker at ${markerPath}`] };
  }
  let parsed;
  try {
    parsed = JSON.parse(stripBom(readFile8(markerPath)));
  } catch (error) {
    return {
      env: {},
      status: "rejected",
      reasons: [`dev marker unparseable: ${error instanceof Error ? error.message : String(error)}`]
    };
  }
  const daemonBinRaw = parsed && typeof parsed === "object" && parsed !== null && "daemonBin" in parsed && typeof parsed.daemonBin === "string" ? parsed.daemonBin : null;
  if (!daemonBinRaw) {
    return { env: {}, status: "rejected", reasons: ["dev marker missing string field `daemonBin`"] };
  }
  const daemonBin = path12.resolve(projectRoot, daemonBinRaw);
  if (!isInside(projectRoot, daemonBin)) {
    return { env: {}, status: "rejected", reasons: [`dev marker daemonBin escapes project root: ${daemonBinRaw}`] };
  }
  if (!exists(daemonBin)) {
    return { env: {}, status: "rejected", reasons: [`dev marker daemonBin does not exist: ${daemonBin}`] };
  }
  const env = { AGENTS_COMM_BUS_BIN: daemonBin };
  const reasons = [`dev marker applied from ${markerPath}`];
  const record = parsed;
  if (typeof record.stateRoot === "string" && record.stateRoot.length > 0) {
    const stateRoot2 = path12.resolve(projectRoot, record.stateRoot);
    if (isInside(projectRoot, stateRoot2))
      env.AGENTS_COMM_BUS_ROOT = stateRoot2;
    else
      reasons.push(`ignoring stateRoot outside project root: ${record.stateRoot}`);
  }
  if (typeof record.discoveryRoot === "string" && record.discoveryRoot.length > 0) {
    const discoveryRoot2 = path12.resolve(projectRoot, record.discoveryRoot);
    if (isInside(projectRoot, discoveryRoot2))
      env.AGENTS_COMM_BUS_DISCOVERY_ROOT = discoveryRoot2;
    else
      reasons.push(`ignoring discoveryRoot outside project root: ${record.discoveryRoot}`);
  }
  if (typeof record.adaptersDir === "string" && record.adaptersDir.length > 0) {
    const adaptersDir = path12.resolve(projectRoot, record.adaptersDir);
    if (isInside(projectRoot, adaptersDir))
      env.AGENTS_COMM_BUS_ADAPTERS_DIR = adaptersDir;
    else
      reasons.push(`ignoring adaptersDir outside project root: ${record.adaptersDir}`);
  }
  return { env, status: "applied", reasons };
}
function applyDevConfig(baseEnv, projectRoot, deps = {}) {
  const devConfig = resolveDevConfig(projectRoot, deps);
  return { env: { ...baseEnv, ...devConfig.env }, devConfig };
}
function isInside(root, candidate) {
  const rel = path12.relative(root, candidate);
  if (rel === "")
    return true;
  return !rel.startsWith("..") && !path12.isAbsolute(rel);
}

// dist/core-daemon/host-runtime/entry-ensures.js
function resolveEntryContext(fromDir, deps = {}) {
  const exists = deps.exists ?? existsSync4;
  return {
    projectRoot: findAncestorContaining(fromDir, DEV_MARKER_NAME, exists),
    pluginInstallDir: findAncestorContaining(fromDir, INSTALL_STAMP_NAME, exists)
  };
}
function findAncestorContaining(dir, name, exists) {
  let current = path13.resolve(dir);
  for (; ; ) {
    if (exists(path13.join(current, name)))
      return current;
    const parent = path13.dirname(current);
    if (parent === current)
      return void 0;
    current = parent;
  }
}
async function entryEnsures(options) {
  const { agent, comm, skipCentralInstall = false, stateRoot: stateRoot2, discoveryRoot: discoveryRoot2, fromDir, projectRoot, pluginInstallDir, env = process.env, ensureDaemonOptions = {}, daemonRunning = false, readOnlyCentralInstall = false, deps = {} } = options ?? {};
  const ensureDaemonFn = deps.ensureDaemon ?? ensureDaemon;
  const ensureCentralInstallFn = deps.ensureCentralInstall ?? ensureCentralInstall;
  let resolvedProjectRoot = projectRoot;
  let resolvedPluginInstallDir = pluginInstallDir;
  if (fromDir && (resolvedProjectRoot === void 0 || resolvedPluginInstallDir === void 0)) {
    const ctx = resolveEntryContext(fromDir, deps.entryContextDeps);
    resolvedProjectRoot = resolvedProjectRoot ?? ctx.projectRoot;
    resolvedPluginInstallDir = resolvedPluginInstallDir ?? ctx.pluginInstallDir;
  }
  const resolvedEnv = resolvedProjectRoot ? applyDevConfig(env, resolvedProjectRoot, deps.devConfigDeps).env : env;
  const resolveStatePathsFn = deps.resolveStatePaths ?? resolveStatePaths;
  const canonicalStateRoot = stateRoot2 ?? resolvedEnv.AGENTS_COMM_BUS_ROOT ?? resolveStatePathsFn({ stateRoot: resolvedEnv.AGENTS_COMM_BUS_STATE_ROOT }).root;
  const canonicalDiscoveryRoot = ensureDaemonOptions.discoveryRoot ?? discoveryRoot2 ?? resolvedEnv.AGENTS_COMM_BUS_DISCOVERY_ROOT ?? canonicalStateRoot;
  const centralInstall = skipCentralInstall ? { mode: resolveInstallMode(resolvedEnv), skipped: true } : await ensureCentralInstallFn({
    stateRoot: canonicalStateRoot,
    agent,
    comm,
    pluginInstallDir: resolvedPluginInstallDir,
    env: resolvedEnv,
    daemonRunning,
    readOnlyIfCentralInstalled: readOnlyCentralInstall,
    deps: deps.centralInstallDeps
  });
  const daemon = await ensureDaemonFn({
    ...ensureDaemonOptions,
    stateRoot: canonicalStateRoot,
    discoveryRoot: canonicalDiscoveryRoot,
    env: {
      ...resolvedEnv,
      AGENTS_COMM_BUS_DISCOVERY_ROOT: canonicalDiscoveryRoot
    }
  });
  return {
    ...daemon,
    centralInstall,
    stateRoot: canonicalStateRoot,
    discoveryRoot: canonicalDiscoveryRoot,
    env: {
      ...resolvedEnv,
      AGENTS_COMM_BUS_DISCOVERY_ROOT: canonicalDiscoveryRoot
    }
  };
}

// ../hosts/common/hook-degraded.js
var AGENTS_COMM_BUS_DEGRADED_MESSAGE = "\u26A0\uFE0F agents-comm-bus: daemon unreachable \u2014 comm integration degraded this turn";

// ../hosts/common/comm-labels.js
function parseAgentsCommLabels(raw) {
  if (raw === void 0 || raw === null) return null;
  const trimmed = String(raw).trim();
  if (trimmed.length === 0) return null;
  const map = {};
  for (const entry of trimmed.split(",")) {
    const piece = entry.trim();
    if (piece.length === 0) {
      throw new Error(`AGENTS_COMM_LABELS contains an empty entry in "${raw}"`);
    }
    const colon = piece.indexOf(":");
    if (colon <= 0 || colon === piece.length - 1) {
      throw new Error(`AGENTS_COMM_LABELS entry "${piece}" is malformed; expected comm:label`);
    }
    const comm = piece.slice(0, colon).trim();
    const label = piece.slice(colon + 1).trim();
    if (comm.length === 0 || label.length === 0) {
      throw new Error(`AGENTS_COMM_LABELS entry "${piece}" is malformed; expected comm:label`);
    }
    if (map[comm] !== void 0) {
      throw new Error(`AGENTS_COMM_LABELS lists comm "${comm}" more than once`);
    }
    map[comm] = label;
  }
  return map;
}
function serializeAccountLabelScope(scope) {
  if (!scope || Object.keys(scope).length === 0) return null;
  const sorted = Object.keys(scope).sort();
  const canonical = {};
  for (const comm of sorted) {
    canonical[comm] = scope[comm];
  }
  return JSON.stringify(canonical);
}
function accountLabelScopeFromEnv(env = process.env) {
  return serializeAccountLabelScope(parseAgentsCommLabels(env.AGENTS_COMM_LABELS));
}
function accountLabelScopeFromEnvSafe(env = process.env, log = (message) => console.error(message)) {
  try {
    return accountLabelScopeFromEnv(env);
  } catch (error) {
    const raw = env.AGENTS_COMM_LABELS;
    log(
      `ERROR: malformed AGENTS_COMM_LABELS=${JSON.stringify(raw)}: ${error instanceof Error ? error.message : String(error)}. This session is scope-inert: it will not consume any comm registration until AGENTS_COMM_LABELS is corrected and the session is restarted.`
    );
    return '{"__agents_comm_invalid__":"invalid"}';
  }
}

// ../hosts/claude/hooks/wake-support.js
import { createHash } from "node:crypto";
import { execSync, execFileSync } from "node:child_process";
import fs from "node:fs";
import os3 from "node:os";
import path15 from "node:path";
import { fileURLToPath } from "node:url";

// dist/core-daemon/bridges/claude/wake.js
import crypto from "node:crypto";
import os2 from "node:os";
import path14 from "node:path";

// dist/core-daemon/session-label-scope.js
function serializeAccountLabelScope2(scope) {
  if (!scope || Object.keys(scope).length === 0)
    return null;
  const sorted = Object.keys(scope).sort();
  const canonical = {};
  for (const comm of sorted) {
    canonical[comm] = scope[comm];
  }
  return JSON.stringify(canonical);
}
function parseAccountLabelScope(stored) {
  if (stored === void 0 || stored === null)
    return null;
  const trimmed = stored.trim();
  if (trimmed.length === 0)
    return null;
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    throw new Error(`account_label_scope is not valid JSON: ${stored}`);
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error(`account_label_scope must be a JSON object: ${stored}`);
  }
  const map = {};
  for (const [comm, label] of Object.entries(parsed)) {
    if (typeof label !== "string" || label.length === 0) {
      throw new Error(`account_label_scope value for "${comm}" must be a non-empty string`);
    }
    map[comm] = label;
  }
  return map;
}

// dist/core-daemon/runtime/session-owner-liveness.js
var DEFAULT_SESSION_OWNER_RECENCY_MS = 24 * 60 * 60 * 1e3;

// dist/core-daemon/runtime/session-end-sweep.js
var DEFAULT_SESSION_END_SWEEP_INTERVAL_MS = 60 * 60 * 1e3;

// dist/core-daemon/bridges/claude/wake.js
function hashProjectKey(projectPath) {
  let hash = 2166136261;
  for (let i = 0; i < projectPath.length; i += 1) {
    hash ^= projectPath.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash.toString(16).padStart(8, "0");
}
function claudeWakeDirForProject(projectPath, homeDir = os2.homedir(), accountLabelScope = null) {
  const canonical = normalizeProjectPath(projectPath);
  const basename = path14.basename(canonical) || "project";
  const legacyDir = `${basename}-${hashProjectKey(canonical)}`;
  let canonicalScope;
  try {
    canonicalScope = serializeAccountLabelScope2(parseAccountLabelScope(accountLabelScope));
  } catch (error) {
    console.error(`agents-comm-bus: invalid persisted Claude account_label_scope; using a scope-inert wake directory: ${error instanceof Error ? error.message : String(error)}`);
    canonicalScope = `__invalid__:${accountLabelScope}`;
  }
  return path14.join(homeDir, ".agents-comm-bus", "claude-wake", "sessions", canonicalScope ? `${legacyDir}-${crypto.createHash("sha256").update(canonicalScope).digest("hex").slice(0, 12)}` : legacyDir);
}

// ../hosts/claude/hooks/wake-support.js
var __filename = fileURLToPath(import.meta.url);
var __dirname = path15.dirname(__filename);
function resolveProjectPath() {
  return normalizeProjectPath(process.env.CLAUDE_PROJECT_DIR || process.env.PWD || process.cwd());
}
function resolveClaudeWakeDir(projectPath = resolveProjectPath(), env = process.env) {
  return claudeWakeDirForProject(
    projectPath,
    void 0,
    accountLabelScopeFromEnvSafe(env)
  );
}
function isPidAlive(pid) {
  if (!Number.isInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}
function readWatcherPid(wakeDir) {
  try {
    const raw = fs.readFileSync(path15.join(wakeDir, "watcher.pid"), "utf8").trim();
    const pid = Number.parseInt(raw, 10);
    return Number.isInteger(pid) ? pid : null;
  } catch {
    return null;
  }
}
var WATCHER_META_FILE = "watcher.json";
function readWatcherMeta(wakeDir) {
  try {
    return JSON.parse(fs.readFileSync(path15.join(wakeDir, WATCHER_META_FILE), "utf8"));
  } catch {
    return null;
  }
}
function readAuthoritativeWatcherPid(wakeDir) {
  const meta = readWatcherMeta(wakeDir);
  if (meta && Number.isInteger(meta.pid) && meta.pid > 0) return meta.pid;
  return readWatcherPid(wakeDir);
}
function defaultWriteWatcherPid(wakeDir, pid) {
  fs.writeFileSync(path15.join(wakeDir, "watcher.pid"), `${pid}
`, "utf8");
}
function writeWatcherMeta(wakeDir, meta) {
  const finalPath = path15.join(wakeDir, WATCHER_META_FILE);
  const tmpPath = `${finalPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(meta)}
`, "utf8");
  fs.renameSync(tmpPath, finalPath);
}
function defaultReadProcessCommandLine(pid) {
  try {
    const out = execFileSync(
      "powershell",
      ["-NoProfile", "-Command", `(Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}').CommandLine`],
      { encoding: "utf-8", windowsHide: true, timeout: 5e3 }
    );
    return String(out).trim();
  } catch {
    return "";
  }
}
function parseSessionDirArg(cmd) {
  const m = /-SessionDir\s+(?:"([^"]+)"|(\S+))/i.exec(cmd);
  return m ? m[1] ?? m[2] : null;
}
function samePath(a, b) {
  try {
    return path15.resolve(a).toLowerCase() === path15.resolve(b).toLowerCase();
  } catch {
    return false;
  }
}
function parseIntArg(cmd, name) {
  const m = new RegExp(`-${name}\\s+(\\d+)`, "i").exec(cmd);
  return m ? Number.parseInt(m[1], 10) : null;
}
function inspectWatcher(pid, wakeDir, readProcessCommandLine) {
  if (!pid) return { state: "foreign" };
  const cmd = readProcessCommandLine(pid);
  if (!cmd) return { state: "unverifiable" };
  if (!/enter-watcher/i.test(cmd)) return { state: "foreign" };
  const sessionDir = parseSessionDirArg(cmd);
  if (!sessionDir || !samePath(sessionDir, wakeDir)) return { state: "foreign" };
  return { state: "ours", claudePid: parseIntArg(cmd, "ClaudePid") ?? 0, hwnd: parseIntArg(cmd, "WindowHandle") };
}
function watcherMetaMatches(wakeDir, pid) {
  const meta = readWatcherMeta(wakeDir);
  return Boolean(meta && meta.pid === pid && Number.isInteger(meta.claudePid) && meta.claudePid > 0);
}
function dedupeLiveWatcher(pid, wakeDir, alreadyRunningReason, deps) {
  const { pidAlive, readProcessCommandLine, writeMeta, log } = deps;
  if (!pid || !pidAlive(pid)) return null;
  const info = inspectWatcher(pid, wakeDir, readProcessCommandLine);
  if (info.state === "unverifiable") {
    log(`watcher ${pid} identity temporarily unverifiable; not spawning, will retry next hook`);
    return { started: false, pid, wakeDir, reason: "identity_unverifiable" };
  }
  if (info.state === "foreign") return null;
  if (!(Number.isInteger(info.claudePid) && info.claudePid > 0)) return null;
  if (!watcherMetaMatches(wakeDir, pid)) {
    try {
      writeMeta(wakeDir, { pid, claudePid: info.claudePid, hwnd: info.hwnd ?? null });
      log(`Adopted existing watcher ${pid} into watcher.json`);
    } catch {
    }
  }
  return { started: false, pid, wakeDir, reason: alreadyRunningReason };
}
function retireWatcher(pid, wakeDir, killWatcher, readProcessCommandLine, log) {
  if (!pid) return;
  const { state } = inspectWatcher(pid, wakeDir, readProcessCommandLine);
  if (state !== "ours") {
    log(`Not retiring PID ${pid}: identity=${state} (fail-closed; only 'ours' is killed)`);
    return;
  }
  try {
    killWatcher(pid);
    log(`Retired superseded watcher PID ${pid}`);
  } catch {
  }
}
function hasPreciseWatcherSelector(cmdInfo) {
  return Boolean(cmdInfo?.hwnd || cmdInfo?.pid);
}
var PROCESS_CHAIN_MAX_DEPTH = 30;
function parseProcessSnapshotLines(text) {
  return String(text).split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
    const parts = line.split(":");
    if (parts.length < 3) return null;
    const pid = Number.parseInt(parts[0], 10);
    const parentPid = Number.parseInt(parts[1], 10);
    const name = parts.slice(2).join(":").trim().toLowerCase();
    if (!Number.isFinite(pid)) return null;
    return {
      pid,
      parentPid: Number.isFinite(parentPid) ? parentPid : 0,
      name: name || null
    };
  }).filter(Boolean);
}
function buildProcessChainFromSnapshot(snapshotLines, startPid, options = {}) {
  const maxDepth = options.maxDepth ?? PROCESS_CHAIN_MAX_DEPTH;
  const byPid = /* @__PURE__ */ new Map();
  for (const row of snapshotLines) {
    byPid.set(row.pid, row);
  }
  const chain = [];
  const seen = /* @__PURE__ */ new Set();
  let cur = Number.parseInt(startPid, 10);
  for (let depth = 0; depth < maxDepth; depth += 1) {
    if (!Number.isFinite(cur) || cur <= 0) break;
    if (seen.has(cur)) break;
    seen.add(cur);
    const row = byPid.get(cur);
    if (!row) break;
    chain.push({ pid: cur, name: row.name });
    if (!row.parentPid || row.parentPid <= 0) break;
    cur = row.parentPid;
  }
  return chain;
}
function readProcessChainViaCim(startPid, log = () => {
}) {
  const psScript = `$ProgressPreference='SilentlyContinue';Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,Name |ForEach-Object { Write-Output ("{0}:{1}:{2}" -f $_.ProcessId,$_.ParentProcessId,$_.Name) }`;
  const encoded = Buffer.from(psScript, "utf16le").toString("base64");
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const result = execFileSync(
        "powershell",
        ["-NoProfile", "-ExecutionPolicy", "Bypass", "-EncodedCommand", encoded],
        { encoding: "utf-8", windowsHide: true, timeout: 8e3 }
      );
      const snapshot = parseProcessSnapshotLines(result);
      const chain = buildProcessChainFromSnapshot(snapshot, startPid);
      if (chain.length > 0) return chain;
    } catch (error) {
      log(`readProcessChainViaCim attempt ${attempt + 1} failed: ${error.message}`);
    }
  }
  return [];
}
function resolveMainWindowHandle(pid) {
  try {
    const result = execFileSync(
      "powershell",
      ["-NoProfile", "-Command", `(Get-Process -Id ${pid}).MainWindowHandle.ToInt64()`],
      { encoding: "utf-8", windowsHide: true, timeout: 5e3 }
    );
    const hwnd = Number.parseInt(result.trim(), 10);
    return Number.isFinite(hwnd) && hwnd > 0 ? hwnd : null;
  } catch {
    return null;
  }
}
function defaultSyncSleep(ms) {
  if (ms <= 0) return;
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}
function walkCmdClaudeChain(chain, log) {
  log(`process chain: ${chain.map((c) => `${c.name || "?"}#${c.pid}`).join(" <- ")}`);
  for (let i = 1; i < chain.length; i += 1) {
    if (chain[i].name === "cmd.exe" && chain[i - 1].name === "claude.exe") {
      const cmdPid = chain[i].pid;
      const claudePid = chain[i - 1].pid;
      return {
        pid: cmdPid,
        hwnd: resolveMainWindowHandle(cmdPid),
        claudePid
      };
    }
  }
  return null;
}
function findCmdAncestor(log = () => {
}, deps = {}) {
  const platform = deps.platform ?? os3.platform();
  if (platform !== "win32") return null;
  const env = deps.env ?? process.env;
  if (env.HERDR_ENV === "1") {
    log("herdr pane: no cmd.exe console; skipping cmd ancestor walk");
    return null;
  }
  const backoffMs = deps.backoffMs ?? [0, 500, 1e3];
  const sleep3 = deps.sleep ?? defaultSyncSleep;
  const readChain = deps.readChain ?? ((chainLog) => {
    const chain = readProcessChainViaCim(process.pid, chainLog);
    return walkCmdClaudeChain(chain, chainLog);
  });
  try {
    for (let attempt = 0; attempt < backoffMs.length; attempt += 1) {
      const delayMs = backoffMs[attempt];
      if (delayMs > 0) sleep3(delayMs);
      const result = readChain(log);
      if (result) {
        log(`findCmdAncestor attempt ${attempt + 1}/${backoffMs.length}: resolved`);
        return result;
      }
      log(`findCmdAncestor attempt ${attempt + 1}/${backoffMs.length}: no cmd->claude match`);
    }
    log("no persistent cmd.exe ancestor found (parent of claude.exe)");
    return null;
  } catch (error) {
    log(`findCmdAncestor error: ${error.message}`);
    return null;
  }
}
function claudeExecutableName(name) {
  const lower = String(name || "").toLowerCase();
  return lower === "claude.exe" || lower === "claude";
}
function walkClaudePidFromChain(chain, log) {
  log(`process chain: ${chain.map((c) => `${c.name || "?"}#${c.pid}`).join(" <- ")}`);
  for (const entry of chain) {
    if (claudeExecutableName(entry.name)) return entry.pid;
  }
  return null;
}
var OWNER_PID_CACHE_TTL_MS = 5 * 60 * 1e3;
function claudeOwnerCachePath(session) {
  const digest = createHash("sha256").update(String(session)).digest("hex").slice(0, 24);
  return path15.join(os3.tmpdir(), "agents-comm-bus-claude-owner", `${digest}.json`);
}
function findClaudeOwnerPid(log = () => {
}, deps = {}) {
  const env = deps.env ?? process.env;
  const findCmd = deps.findCmdAncestor ?? findCmdAncestor;
  const isHerdr = env.HERDR_ENV === "1";
  if (!isHerdr) {
    const cmd = findCmd(log, deps);
    if (cmd?.claudePid) return cmd.claudePid;
  }
  const platform = deps.platform ?? os3.platform();
  if (platform !== "win32") return null;
  try {
    const chain = deps.readChainRaw ? deps.readChainRaw(log) : readProcessChainViaCim(process.pid, log);
    return walkClaudePidFromChain(chain, log);
  } catch (error) {
    log(`findClaudeOwnerPid error: ${error.message}`);
    return null;
  }
}
function resolveClaudeOwnerPidCached({ session, log = () => {
}, deps = {} }) {
  const nowFn = deps.now ?? (() => Date.now());
  const pidAlive = deps.pidAlive ?? isPidAlive;
  const fsDeps = deps.fs ?? fs;
  const resolve = deps.resolve ?? ((chainLog, resolveDeps) => findClaudeOwnerPid(chainLog, resolveDeps));
  const cachePath = deps.cachePath ?? claudeOwnerCachePath(session);
  try {
    const raw = fsDeps.readFileSync(cachePath, "utf8");
    const cached = JSON.parse(raw);
    const ageMs = nowFn() - cached.resolvedAt;
    if (Number.isInteger(cached.pid) && cached.pid > 0 && ageMs >= 0 && ageMs < OWNER_PID_CACHE_TTL_MS && pidAlive(cached.pid)) {
      return cached.pid;
    }
  } catch {
  }
  const pid = resolve(log, deps);
  if (pid) {
    try {
      fsDeps.mkdirSync(path15.dirname(cachePath), { recursive: true });
      const tmpPath = `${cachePath}.${process.pid}.${nowFn()}.tmp`;
      fsDeps.writeFileSync(tmpPath, `${JSON.stringify({ pid, resolvedAt: nowFn() })}
`, "utf8");
      fsDeps.renameSync(tmpPath, cachePath);
    } catch {
    }
  }
  return pid;
}
function enterWatcherScriptCandidates(fromDir = __dirname) {
  return [
    // Staged plugin MCP shim: plugins/claude/<comm>/scripts/
    path15.resolve(fromDir, "scripts", "enter-watcher.ps1"),
    // Staged hook bundle: <plugin>/hooks/ → ../scripts/
    path15.resolve(fromDir, "..", "scripts", "enter-watcher.ps1"),
    // MCP shim dev bundle (mcp-server/dist) or hosts/claude source → <repo>/scripts/
    path15.resolve(fromDir, "..", "..", "scripts", "enter-watcher.ps1"),
    // Source hook tree: hosts/claude/hooks/ → ../../../scripts/
    path15.resolve(fromDir, "..", "..", "..", "scripts", "enter-watcher.ps1")
  ];
}
function resolveEnterWatcherScript(fromDir = __dirname) {
  return enterWatcherScriptCandidates(fromDir).find((candidate) => fs.existsSync(candidate)) ?? null;
}
function escapeForPwshSingleQuoted(value) {
  return String(value).replace(/'/g, "''");
}
function buildStartProcessCommand(watcherScript, watcherArgs) {
  const argList = [
    "'-ExecutionPolicy'",
    "'Bypass'",
    "'-WindowStyle'",
    "'Hidden'",
    "'-File'",
    `'${escapeForPwshSingleQuoted(watcherScript)}'`,
    ...watcherArgs.map((arg) => `'${escapeForPwshSingleQuoted(arg)}'`)
  ].join(", ");
  return `Start-Process -FilePath 'powershell' -ArgumentList ${argList} -WindowStyle Hidden -PassThru | Select-Object -ExpandProperty Id`;
}
function tryAcquireWatcherLock(wakeDir, log) {
  const lockFile = path15.join(wakeDir, "watcher.lock");
  try {
    fs.writeFileSync(lockFile, `${process.pid}
`, { flag: "wx" });
    return lockFile;
  } catch {
    try {
      const ageMs = Date.now() - fs.statSync(lockFile).mtimeMs;
      if (ageMs < 3e4) {
        log("watcher spawn already in progress (lock <30s old); skipping");
        return null;
      }
      fs.unlinkSync(lockFile);
      fs.writeFileSync(lockFile, `${process.pid}
`, { flag: "wx" });
      return lockFile;
    } catch {
      log("could not acquire watcher spawn lock");
      return null;
    }
  }
}
function ensureClaudeWakeWatcher(options = {}) {
  const log = options.log || (() => {
  });
  const pidAlive = options.isPidAlive || isPidAlive;
  const killWatcher = options.killWatcher || ((pid) => process.kill(pid));
  const readProcessCommandLine = options.readProcessCommandLine || defaultReadProcessCommandLine;
  const writeMeta = options.writeWatcherMeta || writeWatcherMeta;
  const writeWatcherPid = options.writeWatcherPid || defaultWriteWatcherPid;
  if (os3.platform() !== "win32") {
    log("Auto-watcher only supported on Windows");
    return { started: false, reason: "unsupported_platform" };
  }
  const projectPath = options.projectPath || resolveProjectPath();
  const wakeDir = options.wakeDir || resolveClaudeWakeDir(projectPath, options.env || process.env);
  fs.mkdirSync(wakeDir, { recursive: true });
  const identityDeps = { pidAlive, readProcessCommandLine, writeMeta, log };
  const existingPid = readAuthoritativeWatcherPid(wakeDir);
  const existingDedupe = dedupeLiveWatcher(existingPid, wakeDir, "already_running", identityDeps);
  if (existingDedupe) return existingDedupe;
  const watcherScript = resolveEnterWatcherScript(__dirname);
  if (!watcherScript) {
    log("ERROR: Watcher script not found (enter-watcher.ps1) in any known layout");
    return { started: false, wakeDir, reason: "missing_script" };
  }
  const lockFile = tryAcquireWatcherLock(wakeDir, log);
  if (!lockFile) {
    return { started: false, wakeDir, reason: "lock_held" };
  }
  try {
    const racedPid = readAuthoritativeWatcherPid(wakeDir);
    if (racedPid !== existingPid) {
      const racedDedupe = dedupeLiveWatcher(racedPid, wakeDir, "raced_already_running", identityDeps);
      if (racedDedupe) return racedDedupe;
    }
    const cmdInfo = options.cmdInfo !== void 0 ? options.cmdInfo : findCmdAncestor(log);
    if (!hasPreciseWatcherSelector(cmdInfo)) {
      log(
        "no cmd ancestor resolved; skipping watcher spawn (relying on next-hook retry + AGE-69 backoff)"
      );
      return { started: false, reason: "no_cmd_ancestor", wakeDir };
    }
    const watcherArgs = ["-SessionDir", wakeDir];
    if (cmdInfo.hwnd) {
      watcherArgs.push("-WindowHandle", String(cmdInfo.hwnd));
    } else if (cmdInfo.pid) {
      watcherArgs.push("-TargetPid", String(cmdInfo.pid));
    }
    if (cmdInfo.claudePid) {
      watcherArgs.push("-ClaudePid", String(cmdInfo.claudePid));
    }
    const command = buildStartProcessCommand(watcherScript, watcherArgs);
    log(`Spawning watcher via Start-Process: ${command}`);
    const spawnWatcher = options.spawnWatcher ?? ((spawnCommand) => {
      const stdout = execFileSync("powershell", ["-NoProfile", "-Command", spawnCommand], {
        encoding: "utf-8",
        windowsHide: true,
        timeout: 1e4
      });
      return Number.parseInt(stdout.trim(), 10);
    });
    const watcherPid = spawnWatcher(command);
    if (!Number.isInteger(watcherPid) || watcherPid <= 0) {
      log(`Watcher spawn returned invalid pid: ${String(watcherPid)}`);
      return { started: false, wakeDir, reason: "invalid_pid" };
    }
    try {
      writeMeta(wakeDir, {
        pid: watcherPid,
        claudePid: cmdInfo.claudePid ?? 0,
        hwnd: cmdInfo.hwnd ?? null
      });
    } catch (metaError) {
      let terminated = false;
      try {
        killWatcher(watcherPid);
        terminated = true;
      } catch {
        terminated = false;
      }
      if (terminated) {
        log(
          `Watcher metadata write failed (${metaError.message}); killed owned new watcher ${watcherPid}; prior record preserved`
        );
      } else {
        let mirrored = false;
        try {
          writeWatcherPid(wakeDir, watcherPid);
          mirrored = true;
        } catch {
          mirrored = false;
        }
        if (mirrored) {
          try {
            fs.rmSync(path15.join(wakeDir, WATCHER_META_FILE), { force: true });
          } catch {
          }
        }
        log(
          `Watcher metadata write failed (${metaError.message}) AND could not kill new watcher ${watcherPid}; mirrored its pid${mirrored ? " and dropped stale metadata" : ""} for discovery`
        );
      }
      return { started: false, wakeDir, reason: "meta_write_failed" };
    }
    try {
      writeWatcherPid(wakeDir, watcherPid);
    } catch (pidError) {
      log(`watcher.pid mirror write failed (${pidError.message}); watcher.json is authoritative for ${watcherPid}`);
    }
    const retired = /* @__PURE__ */ new Set();
    for (const priorPid of [existingPid, racedPid]) {
      if (priorPid && priorPid !== watcherPid && !retired.has(priorPid) && pidAlive(priorPid)) {
        retired.add(priorPid);
        retireWatcher(priorPid, wakeDir, killWatcher, readProcessCommandLine, log);
      }
    }
    log(
      `Spawned Claude wake watcher (PID: ${watcherPid}, wakeDir: ${wakeDir}, target=${cmdInfo.hwnd ? `hwnd:${cmdInfo.hwnd}` : `pid:${cmdInfo.pid}`})`
    );
    return { started: true, pid: watcherPid, wakeDir, cmdInfo };
  } catch (error) {
    log(`Watcher spawn error: ${error.message}`);
    try {
      fs.appendFileSync(
        path15.join(wakeDir, "debug.log"),
        `[${(/* @__PURE__ */ new Date()).toISOString()}] wake-support spawn error: ${error.message}
`
      );
    } catch {
    }
    return { started: false, wakeDir, reason: "spawn_error", error: error.message };
  } finally {
    try {
      fs.unlinkSync(lockFile);
    } catch {
    }
  }
}

// ../hosts/common/claude-wake-after-register.js
function ensureClaudeWakeWatcherAfterRegister(registerResult, watcherOptions, deps = {}) {
  const env = deps.env ?? watcherOptions?.env ?? process.env;
  if (env.HERDR_ENV === "1") return;
  if (registerResult?.wake_strategy === "herdr") return;
  const ensure = deps.ensureClaudeWakeWatcher ?? ensureClaudeWakeWatcher;
  ensure(watcherOptions);
}

// ../hosts/common/herdr-env.js
import fs2 from "node:fs";
import os4 from "node:os";
import path17 from "node:path";

// dist/core-daemon/runtime/herdr.js
import crypto2 from "node:crypto";
import { execFile as execFile2 } from "node:child_process";
import { promisify } from "node:util";
import path16 from "node:path";
var execFileAsync = promisify(execFile2);
function normalizeHerdrSocketPath(socketPath) {
  const resolved = path16.resolve(socketPath);
  return process.platform === "win32" ? resolved.toLowerCase() : resolved;
}
function herdrSessionId(identity) {
  const socket = normalizeHerdrSocketPath(identity.socket_path);
  const digest = crypto2.createHash("sha256").update(`${identity.agent}
${socket}
${identity.pane_id}`).digest("hex").slice(0, 24);
  return `herdr_${digest}`;
}

// ../hosts/common/herdr-env.js
var SUPPORTED_AGENTS = /* @__PURE__ */ new Set(["claude", "codex", "pi"]);
function newestHerdrStandaloneBinary(homeDir = os4.homedir()) {
  const releasesRoot = path17.join(homeDir, ".herdr", "packages", "standalone", "releases");
  try {
    const entries = fs2.readdirSync(releasesRoot, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort((a, b) => a.localeCompare(b, void 0, { numeric: true }));
    for (let i = entries.length - 1; i >= 0; i -= 1) {
      const dir = path17.join(releasesRoot, entries[i]);
      const exe = process.platform === "win32" ? path17.join(dir, "herdr.exe") : path17.join(dir, "herdr");
      if (fs2.existsSync(exe)) return exe;
    }
  } catch {
  }
  return null;
}
function resolveHerdrBinPath(env = process.env) {
  if (typeof env.HERDR_BIN_PATH === "string" && env.HERDR_BIN_PATH.trim()) {
    return env.HERDR_BIN_PATH.trim();
  }
  return newestHerdrStandaloneBinary() ?? void 0;
}
function herdrIdentityFromEnv(agent, env = process.env) {
  if (!SUPPORTED_AGENTS.has(agent)) return null;
  if (env.HERDR_ENV !== "1") return null;
  const pane_id = env.HERDR_PANE_ID;
  const socket_path = env.HERDR_SOCKET_PATH;
  if (typeof pane_id !== "string" || !pane_id.trim()) return null;
  if (typeof socket_path !== "string" || !socket_path.trim()) return null;
  const identity = {
    type: "herdr",
    agent,
    pane_id: pane_id.trim(),
    socket_path: socket_path.trim()
  };
  if (typeof env.HERDR_WORKSPACE_ID === "string" && env.HERDR_WORKSPACE_ID.trim()) {
    identity.workspace_id = env.HERDR_WORKSPACE_ID.trim();
  }
  if (typeof env.HERDR_TAB_ID === "string" && env.HERDR_TAB_ID.trim()) {
    identity.tab_id = env.HERDR_TAB_ID.trim();
  }
  const bin_path = resolveHerdrBinPath(env);
  if (bin_path) identity.bin_path = bin_path;
  return identity;
}
function herdrSessionIdFromEnv(agent, env = process.env) {
  const identity = herdrIdentityFromEnv(agent, env);
  return identity ? herdrSessionId(identity) : null;
}
function wakeStrictFromDevMarker(projectDir, deps = {}) {
  const exists = deps.exists ?? fs2.existsSync;
  const readFile8 = deps.readFile ?? ((p) => fs2.readFileSync(p, "utf8"));
  const markerPath = path17.join(projectDir, DEV_MARKER_NAME);
  if (!exists(markerPath)) return null;
  try {
    const parsed = JSON.parse(stripBom(readFile8(markerPath)));
    if (!parsed || typeof parsed !== "object") return null;
    const wakeStrict = parsed.wakeStrict;
    return wakeStrict === "herdr" ? "herdr" : null;
  } catch {
    return null;
  }
}
function herdrWakeFieldsForRegister(agent, projectDir, env = process.env) {
  const identity = herdrIdentityFromEnv(agent, env);
  if (!identity) return {};
  const wake_strict = wakeStrictFromDevMarker(projectDir, {
    exists: (p) => {
      try {
        return fs2.existsSync(p);
      } catch {
        return false;
      }
    }
  });
  return {
    herdr_identity: identity,
    ...wake_strict ? { wake_strict } : {}
  };
}

// ../hosts/common/claude-session-id.js
import crypto3 from "node:crypto";
function resolveClaudeSessionId(hookInput) {
  const herdr = herdrSessionIdFromEnv("claude");
  if (herdr) return herdr;
  const raw = hookInput?.session_id || hookInput?.sessionId || process.env.CLAUDE_SESSION_ID || `${process.cwd()}:${process.env.CLAUDE_PROJECT_DIR || ""}`;
  return `claude_${crypto3.createHash("sha256").update(String(raw)).digest("hex").slice(0, 24)}`;
}

// ../hosts/claude/hooks/permission-request.js
var CLIENT_VERSION = "claude-hook-phase2";
var DEFAULT_TTL_SECONDS = 60 * 60;
async function readStdinJson() {
  let input = "";
  for await (const chunk of process.stdin) input += chunk;
  if (!input.trim()) return null;
  return JSON.parse(input);
}
async function openDaemonConnection(metadata) {
  const daemon = await entryEnsures({
    fromDir: import.meta.dirname,
    agent: "claude",
    env: process.env,
    ensureDaemonOptions: { clientVersion: CLIENT_VERSION, metadata }
  });
  return connectIpc({
    port: daemon.port,
    clientVersion: CLIENT_VERSION,
    metadata
  });
}
function escapeHtml(text) {
  if (typeof text !== "string") return String(text);
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function questionOptions(toolInput) {
  const firstQuestion = toolInput?.questions?.[0];
  if (!firstQuestion) return void 0;
  return (firstQuestion.options || []).map((option) => {
    const description = option.description ? ` - ${option.description}` : "";
    return `${option.label}${description}`;
  });
}
function normalizedQuestions(toolInput) {
  const raw = toolInput?.questions;
  if (!Array.isArray(raw) || raw.length === 0) return void 0;
  return raw.slice(0, 8).map((q) => ({
    question: q.question,
    header: q.header,
    multiSelect: Boolean(q.multiSelect),
    options: (q.options || []).map((option) => ({
      label: option.label,
      description: option.description
    }))
  }));
}
function formatAskUserQuestion(toolInput) {
  const questions = toolInput?.questions || [];
  if (questions.length === 0) return null;
  let message = `\u2753 <b>Claude has a question</b>
`;
  for (const q of questions) {
    message += `
<b>${escapeHtml(q.question)}</b>
`;
    const options = q.options || [];
    for (let i = 0; i < options.length; i += 1) {
      const opt = options[i];
      message += `
<b>${i + 1}.</b> ${escapeHtml(opt.label)}`;
      if (opt.description) {
        message += `
    <i>${escapeHtml(opt.description)}</i>`;
      }
    }
    message += `
<b>${options.length + 1}.</b> Other (custom text)`;
    if (q.multiSelect) {
      message += `

<i>(Multi-select: reply with comma-separated numbers)</i>`;
    }
  }
  message += `

Reply with <b>number</b> to select, or <b>y</b> to approve`;
  return message;
}
function formatExitPlanMode() {
  let message = `\u{1F4CB} <b>Plan Ready for Review</b>
`;
  message += `
Claude has finished planning and wants your approval to proceed.`;
  message += `

Reply: <b>y</b> (approve) / <b>n</b> (reject)`;
  return message;
}
function formatEnterPlanMode() {
  let message = `\u{1F4DD} <b>Enter Plan Mode?</b>
`;
  message += `
Claude wants to switch to planning mode to design an approach before implementing.`;
  message += `

Reply: <b>y</b> (approve) / <b>n</b> (reject)`;
  return message;
}
function formatToolPermission(toolName, toolInput) {
  let details = "";
  if (toolName === "Bash" && toolInput?.command) {
    details = `<code>${escapeHtml(toolInput.command)}</code>`;
  } else if ((toolName === "Edit" || toolName === "Write" || toolName === "Read") && toolInput?.file_path) {
    details = `File: <code>${escapeHtml(toolInput.file_path)}</code>`;
  } else if (toolInput) {
    const keys = Object.keys(toolInput).slice(0, 3);
    details = keys.map((k) => `${escapeHtml(k)}: ${escapeHtml(JSON.stringify(toolInput[k]).slice(0, 80))}`).join("\n");
  }
  let message = `\u{1F510} <b>Permission Request</b>
`;
  message += `
<b>Tool:</b> ${escapeHtml(toolName)}`;
  if (details) message += `
${details}`;
  message += `

Reply: <b>y</b> (yes) / <b>n</b> (no) / <b>a</b> (always)`;
  return message;
}
function promptText(toolName, toolInput) {
  if (toolName === "AskUserQuestion") {
    return formatAskUserQuestion(toolInput) || formatToolPermission(toolName, toolInput);
  }
  if (toolName === "ExitPlanMode") return formatExitPlanMode(toolInput);
  if (toolName === "EnterPlanMode") return formatEnterPlanMode(toolInput);
  return formatToolPermission(toolName, toolInput);
}
function queryKind(toolName) {
  if (toolName === "AskUserQuestion") return "choice";
  return "approval";
}
function promptType(toolName) {
  if (toolName === "AskUserQuestion") return "question";
  if (toolName === "ExitPlanMode") return "plan_approval";
  if (toolName === "EnterPlanMode") return "plan_entry";
  return "permission";
}
function failClosed(toolName) {
  if (toolName === "AskUserQuestion") return { decision: { behavior: "deny" } };
  return { decision: { behavior: "ask" } };
}
function extractResolution(result) {
  if (!result) return null;
  if (result.nativeHookJson) return { nativeHookJson: result.nativeHookJson };
  if (result.hookJson) return { nativeHookJson: result.hookJson };
  return result.resolution || result.decision || result;
}
function translateDecision(result, toolName) {
  const resolution = extractResolution(result);
  if (!resolution) return failClosed(toolName);
  if (resolution.nativeHookJson) return resolution.nativeHookJson;
  const decision = typeof resolution === "string" ? resolution : resolution.decision || resolution.behavior;
  switch (decision) {
    case "allow":
      return { decision: { behavior: "allow" } };
    case "always_allow":
      return { decision: { behavior: "allow" } };
    case "deny":
      return { decision: { behavior: "deny" } };
    case "select_option":
      return {
        decision: { behavior: "allow" },
        hookSpecificOutput: {
          hookEventName: "PermissionRequest",
          selectedOptionIndex: resolution.selected_option_index
        }
      };
    case "text":
      return {
        decision: { behavior: "allow" },
        hookSpecificOutput: {
          hookEventName: "PermissionRequest",
          text: resolution.text
        }
      };
    default:
      return failClosed(toolName);
  }
}
async function main() {
  let hookInput;
  try {
    hookInput = await readStdinJson();
  } catch {
    console.log(JSON.stringify({ decision: { behavior: "ask" } }));
    return;
  }
  if (!hookInput) {
    console.log(JSON.stringify({ decision: { behavior: "ask" } }));
    return;
  }
  const toolName = hookInput.tool_name || hookInput.toolName || "PermissionRequest";
  const toolInput = hookInput.tool_input || hookInput.toolInput || {};
  const session = resolveClaudeSessionId(hookInput);
  const project = resolveProjectPath();
  const wakeDir = resolveClaudeWakeDir(project);
  const watcherLog = (message) => process.stderr.write(`[claude-permission-request] ${message}
`);
  const watcherOptions = { projectPath: project, wakeDir, log: watcherLog };
  const metadata = {
    shimName: "hosts/claude/hooks/permission-request.js",
    agent: "claude",
    project,
    hookEventName: "PermissionRequest",
    session
  };
  const claudePid = resolveClaudeOwnerPidCached({ session, log: watcherLog });
  let ipc;
  try {
    ipc = await openDaemonConnection(metadata);
    const registerResult = await ipc.request("claude_register_session", {
      agent: "claude",
      session,
      project,
      cwd: project,
      wake_dir: wakeDir,
      hook: "PermissionRequest",
      claude: hookInput,
      owner_process_pid: claudePid,
      owner_process_label: "claude",
      account_label_scope: accountLabelScopeFromEnvSafe(),
      ...herdrWakeFieldsForRegister("claude", project)
    });
    ensureClaudeWakeWatcherAfterRegister(registerResult, watcherOptions);
    const queryPayload = {
      kind: queryKind(toolName),
      prompt_text: promptText(toolName, toolInput),
      prompt_format: "html",
      options: questionOptions(toolInput),
      prompt_type: promptType(toolName)
    };
    if (toolName === "AskUserQuestion" && Array.isArray(toolInput.questions) && toolInput.questions.length > 0) {
      queryPayload.questions = normalizedQuestions(toolInput);
    }
    const result = await ipc.request("claude_open_query", {
      agent: "claude",
      session,
      project,
      cwd: project,
      ttl_seconds: DEFAULT_TTL_SECONDS,
      query: queryPayload,
      claude: {
        tool_name: toolName,
        tool_input: toolInput,
        hook_input: hookInput
      }
    });
    console.log(JSON.stringify(translateDecision(result, toolName)));
  } catch (error) {
    ensureClaudeWakeWatcherAfterRegister(null, watcherOptions);
    process.stderr.write(`Claude PermissionRequest daemon hook fell back: ${error.message}
`);
    console.log(JSON.stringify({
      systemMessage: AGENTS_COMM_BUS_DEGRADED_MESSAGE,
      ...failClosed(toolName)
    }));
  } finally {
    ipc?.close();
  }
}
main().catch((error) => {
  process.stderr.write(`Claude PermissionRequest hook error: ${error.message}
`);
  console.log(JSON.stringify({ decision: { behavior: "ask" } }));
});
