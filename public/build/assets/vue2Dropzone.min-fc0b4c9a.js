import { c as commonjsGlobal, g as getDefaultExportFromCjs } from "./index-2203e924.js";
var vue2Dropzone$1 = { exports: {} };
(function(module, exports) {
  !function(e, t) {
    module.exports = t();
  }(commonjsGlobal, function() {
    var e, t = (function(e2) {
      var t2 = function() {
        function e3(e4, t3) {
          for (var i3 = 0; i3 < t3.length; i3++) {
            var n2 = t3[i3];
            n2.enumerable = n2.enumerable || false, n2.configurable = true, "value" in n2 && (n2.writable = true), Object.defineProperty(e4, n2.key, n2);
          }
        }
        return function(t3, i3, n2) {
          return i3 && e3(t3.prototype, i3), n2 && e3(t3, n2), t3;
        };
      }();
      function i2(e3, t3) {
        if (!e3)
          throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
        return !t3 || "object" != typeof t3 && "function" != typeof t3 ? e3 : t3;
      }
      function n(e3, t3) {
        if (!(e3 instanceof t3))
          throw new TypeError("Cannot call a class as a function");
      }
      var r = function() {
        function e3() {
          n(this, e3);
        }
        return t2(e3, [{ key: "on", value: function(e4, t3) {
          return this._callbacks = this._callbacks || {}, this._callbacks[e4] || (this._callbacks[e4] = []), this._callbacks[e4].push(t3), this;
        } }, { key: "emit", value: function(e4) {
          this._callbacks = this._callbacks || {};
          var t3 = this._callbacks[e4];
          if (t3) {
            for (var i3 = arguments.length, n2 = Array(i3 > 1 ? i3 - 1 : 0), r2 = 1; r2 < i3; r2++)
              n2[r2 - 1] = arguments[r2];
            for (var o2 = 0, s2 = s2 = t3; ; ) {
              if (o2 >= s2.length)
                break;
              s2[o2++].apply(this, n2);
            }
          }
          return this;
        } }, { key: "off", value: function(e4, t3) {
          if (!this._callbacks || 0 === arguments.length)
            return this._callbacks = {}, this;
          var i3 = this._callbacks[e4];
          if (!i3)
            return this;
          if (1 === arguments.length)
            return delete this._callbacks[e4], this;
          for (var n2 = 0; n2 < i3.length; n2++) {
            if (i3[n2] === t3) {
              i3.splice(n2, 1);
              break;
            }
          }
          return this;
        } }]), e3;
      }(), o = function(e3) {
        function o2(e4, t3) {
          n(this, o2);
          var r2, s2 = i2(this, (o2.__proto__ || Object.getPrototypeOf(o2)).call(this)), a2 = void 0;
          if (s2.element = e4, s2.version = o2.version, s2.defaultOptions.previewTemplate = s2.defaultOptions.previewTemplate.replace(/\n*/g, ""), s2.clickableElements = [], s2.listeners = [], s2.files = [], "string" == typeof s2.element && (s2.element = document.querySelector(s2.element)), !s2.element || null == s2.element.nodeType)
            throw new Error("Invalid dropzone element.");
          if (s2.element.dropzone)
            throw new Error("Dropzone already attached.");
          o2.instances.push(s2), s2.element.dropzone = s2;
          var l2, u2 = null != (r2 = o2.optionsForElement(s2.element)) ? r2 : {};
          if (s2.options = o2.extend({}, s2.defaultOptions, u2, null != t3 ? t3 : {}), s2.options.forceFallback || !o2.isBrowserSupported())
            return l2 = s2.options.fallback.call(s2), i2(s2, l2);
          if (null == s2.options.url && (s2.options.url = s2.element.getAttribute("action")), !s2.options.url)
            throw new Error("No URL provided.");
          if (s2.options.acceptedFiles && s2.options.acceptedMimeTypes)
            throw new Error("You can't provide both 'acceptedFiles' and 'acceptedMimeTypes'. 'acceptedMimeTypes' is deprecated.");
          if (s2.options.uploadMultiple && s2.options.chunking)
            throw new Error("You cannot set both: uploadMultiple and chunking.");
          return s2.options.acceptedMimeTypes && (s2.options.acceptedFiles = s2.options.acceptedMimeTypes, delete s2.options.acceptedMimeTypes), null != s2.options.renameFilename && (s2.options.renameFile = function(e5) {
            return s2.options.renameFilename.call(s2, e5.name, e5);
          }), s2.options.method = s2.options.method.toUpperCase(), (a2 = s2.getExistingFallback()) && a2.parentNode && a2.parentNode.removeChild(a2), false !== s2.options.previewsContainer && (s2.options.previewsContainer ? s2.previewsContainer = o2.getElement(s2.options.previewsContainer, "previewsContainer") : s2.previewsContainer = s2.element), s2.options.clickable && (true === s2.options.clickable ? s2.clickableElements = [s2.element] : s2.clickableElements = o2.getElements(s2.options.clickable, "clickable")), s2.init(), s2;
        }
        return function(e4, t3) {
          if ("function" != typeof t3 && null !== t3)
            throw new TypeError("Super expression must either be null or a function, not " + typeof t3);
          e4.prototype = Object.create(t3 && t3.prototype, { constructor: { value: e4, enumerable: false, writable: true, configurable: true } }), t3 && (Object.setPrototypeOf ? Object.setPrototypeOf(e4, t3) : e4.__proto__ = t3);
        }(o2, r), t2(o2, null, [{ key: "initClass", value: function() {
          this.prototype.Emitter = r, this.prototype.events = ["drop", "dragstart", "dragend", "dragenter", "dragover", "dragleave", "addedfile", "addedfiles", "removedfile", "thumbnail", "error", "errormultiple", "processing", "processingmultiple", "uploadprogress", "totaluploadprogress", "sending", "sendingmultiple", "success", "successmultiple", "canceled", "canceledmultiple", "complete", "completemultiple", "reset", "maxfilesexceeded", "maxfilesreached", "queuecomplete"], this.prototype.defaultOptions = { url: null, method: "post", withCredentials: false, timeout: 3e4, parallelUploads: 2, uploadMultiple: false, chunking: false, forceChunking: false, chunkSize: 2e6, parallelChunkUploads: false, retryChunks: false, retryChunksLimit: 3, maxFilesize: 256, paramName: "file", createImageThumbnails: true, maxThumbnailFilesize: 10, thumbnailWidth: 120, thumbnailHeight: 120, thumbnailMethod: "crop", resizeWidth: null, resizeHeight: null, resizeMimeType: null, resizeQuality: 0.8, resizeMethod: "contain", filesizeBase: 1e3, maxFiles: null, headers: null, clickable: true, ignoreHiddenFiles: true, acceptedFiles: null, acceptedMimeTypes: null, autoProcessQueue: true, autoQueue: true, addRemoveLinks: false, previewsContainer: null, hiddenInputContainer: "body", capture: null, renameFilename: null, renameFile: null, forceFallback: false, dictDefaultMessage: "Drop files here to upload", dictFallbackMessage: "Your browser does not support drag'n'drop file uploads.", dictFallbackText: "Please use the fallback form below to upload your files like in the olden days.", dictFileTooBig: "File is too big ({{filesize}}MiB). Max filesize: {{maxFilesize}}MiB.", dictInvalidFileType: "You can't upload files of this type.", dictResponseError: "Server responded with {{statusCode}} code.", dictCancelUpload: "Cancel upload", dictUploadCanceled: "Upload canceled.", dictCancelUploadConfirmation: "Are you sure you want to cancel this upload?", dictRemoveFile: "Remove file", dictRemoveFileConfirmation: null, dictMaxFilesExceeded: "You can not upload any more files.", dictFileSizeUnits: { tb: "TB", gb: "GB", mb: "MB", kb: "KB", b: "b" }, init: function() {
          }, params: function(e4, t3, i3) {
            if (i3)
              return { dzuuid: i3.file.upload.uuid, dzchunkindex: i3.index, dztotalfilesize: i3.file.size, dzchunksize: this.options.chunkSize, dztotalchunkcount: i3.file.upload.totalChunkCount, dzchunkbyteoffset: i3.index * this.options.chunkSize };
          }, accept: function(e4, t3) {
            return t3();
          }, chunksUploaded: function(e4, t3) {
            t3();
          }, fallback: function() {
            var e4 = void 0;
            this.element.className = this.element.className + " dz-browser-not-supported";
            for (var t3 = 0, i3 = i3 = this.element.getElementsByTagName("div"); ; ) {
              if (t3 >= i3.length)
                break;
              var n2 = i3[t3++];
              if (/(^| )dz-message($| )/.test(n2.className)) {
                e4 = n2, n2.className = "dz-message";
                break;
              }
            }
            e4 || (e4 = o2.createElement('<div class="dz-message"><span></span></div>'), this.element.appendChild(e4));
            var r2 = e4.getElementsByTagName("span")[0];
            return r2 && (null != r2.textContent ? r2.textContent = this.options.dictFallbackMessage : null != r2.innerText && (r2.innerText = this.options.dictFallbackMessage)), this.element.appendChild(this.getFallbackForm());
          }, resize: function(e4, t3, i3, n2) {
            var r2 = { srcX: 0, srcY: 0, srcWidth: e4.width, srcHeight: e4.height }, o3 = e4.width / e4.height;
            null == t3 && null == i3 ? (t3 = r2.srcWidth, i3 = r2.srcHeight) : null == t3 ? t3 = i3 * o3 : null == i3 && (i3 = t3 / o3);
            var s2 = (t3 = Math.min(t3, r2.srcWidth)) / (i3 = Math.min(i3, r2.srcHeight));
            if (r2.srcWidth > t3 || r2.srcHeight > i3)
              if ("crop" === n2)
                o3 > s2 ? (r2.srcHeight = e4.height, r2.srcWidth = r2.srcHeight * s2) : (r2.srcWidth = e4.width, r2.srcHeight = r2.srcWidth / s2);
              else {
                if ("contain" !== n2)
                  throw new Error("Unknown resizeMethod '" + n2 + "'");
                o3 > s2 ? i3 = t3 / o3 : t3 = i3 * o3;
              }
            return r2.srcX = (e4.width - r2.srcWidth) / 2, r2.srcY = (e4.height - r2.srcHeight) / 2, r2.trgWidth = t3, r2.trgHeight = i3, r2;
          }, transformFile: function(e4, t3) {
            return (this.options.resizeWidth || this.options.resizeHeight) && e4.type.match(/image.*/) ? this.resizeImage(e4, this.options.resizeWidth, this.options.resizeHeight, this.options.resizeMethod, t3) : t3(e4);
          }, previewTemplate: '<div class="dz-preview dz-file-preview">\n  <div class="dz-image"><img data-dz-thumbnail /></div>\n  <div class="dz-details">\n    <div class="dz-size"><span data-dz-size></span></div>\n    <div class="dz-filename"><span data-dz-name></span></div>\n  </div>\n  <div class="dz-progress"><span class="dz-upload" data-dz-uploadprogress></span></div>\n  <div class="dz-error-message"><span data-dz-errormessage></span></div>\n  <div class="dz-success-mark">\n    <svg width="54px" height="54px" viewBox="0 0 54 54" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns">\n      <title>Check</title>\n      <defs></defs>\n      <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage">\n        <path d="M23.5,31.8431458 L17.5852419,25.9283877 C16.0248253,24.3679711 13.4910294,24.366835 11.9289322,25.9289322 C10.3700136,27.4878508 10.3665912,30.0234455 11.9283877,31.5852419 L20.4147581,40.0716123 C20.5133999,40.1702541 20.6159315,40.2626649 20.7218615,40.3488435 C22.2835669,41.8725651 24.794234,41.8626202 26.3461564,40.3106978 L43.3106978,23.3461564 C44.8771021,21.7797521 44.8758057,19.2483887 43.3137085,17.6862915 C41.7547899,16.1273729 39.2176035,16.1255422 37.6538436,17.6893022 L23.5,31.8431458 Z M27,53 C41.3594035,53 53,41.3594035 53,27 C53,12.6405965 41.3594035,1 27,1 C12.6405965,1 1,12.6405965 1,27 C1,41.3594035 12.6405965,53 27,53 Z" id="Oval-2" stroke-opacity="0.198794158" stroke="#747474" fill-opacity="0.816519475" fill="#FFFFFF" sketch:type="MSShapeGroup"></path>\n      </g>\n    </svg>\n  </div>\n  <div class="dz-error-mark">\n    <svg width="54px" height="54px" viewBox="0 0 54 54" version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:sketch="http://www.bohemiancoding.com/sketch/ns">\n      <title>Error</title>\n      <defs></defs>\n      <g id="Page-1" stroke="none" stroke-width="1" fill="none" fill-rule="evenodd" sketch:type="MSPage">\n        <g id="Check-+-Oval-2" sketch:type="MSLayerGroup" stroke="#747474" stroke-opacity="0.198794158" fill="#FFFFFF" fill-opacity="0.816519475">\n          <path d="M32.6568542,29 L38.3106978,23.3461564 C39.8771021,21.7797521 39.8758057,19.2483887 38.3137085,17.6862915 C36.7547899,16.1273729 34.2176035,16.1255422 32.6538436,17.6893022 L27,23.3431458 L21.3461564,17.6893022 C19.7823965,16.1255422 17.2452101,16.1273729 15.6862915,17.6862915 C14.1241943,19.2483887 14.1228979,21.7797521 15.6893022,23.3461564 L21.3431458,29 L15.6893022,34.6538436 C14.1228979,36.2202479 14.1241943,38.7516113 15.6862915,40.3137085 C17.2452101,41.8726271 19.7823965,41.8744578 21.3461564,40.3106978 L27,34.6568542 L32.6538436,40.3106978 C34.2176035,41.8744578 36.7547899,41.8726271 38.3137085,40.3137085 C39.8758057,38.7516113 39.8771021,36.2202479 38.3106978,34.6538436 L32.6568542,29 Z M27,53 C41.3594035,53 53,41.3594035 53,27 C53,12.6405965 41.3594035,1 27,1 C12.6405965,1 1,12.6405965 1,27 C1,41.3594035 12.6405965,53 27,53 Z" id="Oval-2" sketch:type="MSShapeGroup"></path>\n        </g>\n      </g>\n    </svg>\n  </div>\n</div>', drop: function(e4) {
            return this.element.classList.remove("dz-drag-hover");
          }, dragstart: function(e4) {
          }, dragend: function(e4) {
            return this.element.classList.remove("dz-drag-hover");
          }, dragenter: function(e4) {
            return this.element.classList.add("dz-drag-hover");
          }, dragover: function(e4) {
            return this.element.classList.add("dz-drag-hover");
          }, dragleave: function(e4) {
            return this.element.classList.remove("dz-drag-hover");
          }, paste: function(e4) {
          }, reset: function() {
            return this.element.classList.remove("dz-started");
          }, addedfile: function(e4) {
            var t3 = this;
            if (this.element === this.previewsContainer && this.element.classList.add("dz-started"), this.previewsContainer) {
              e4.previewElement = o2.createElement(this.options.previewTemplate.trim()), e4.previewTemplate = e4.previewElement, this.previewsContainer.appendChild(e4.previewElement);
              for (var i3 = 0, n2 = n2 = e4.previewElement.querySelectorAll("[data-dz-name]"); ; ) {
                if (i3 >= n2.length)
                  break;
                var r2 = n2[i3++];
                r2.textContent = e4.name;
              }
              for (var s2 = 0, a2 = a2 = e4.previewElement.querySelectorAll("[data-dz-size]"); !(s2 >= a2.length); )
                (r2 = a2[s2++]).innerHTML = this.filesize(e4.size);
              this.options.addRemoveLinks && (e4._removeLink = o2.createElement('<a class="dz-remove" href="javascript:undefined;" data-dz-remove>' + this.options.dictRemoveFile + "</a>"), e4.previewElement.appendChild(e4._removeLink));
              for (var l2 = function(i4) {
                return i4.preventDefault(), i4.stopPropagation(), e4.status === o2.UPLOADING ? o2.confirm(t3.options.dictCancelUploadConfirmation, function() {
                  return t3.removeFile(e4);
                }) : t3.options.dictRemoveFileConfirmation ? o2.confirm(t3.options.dictRemoveFileConfirmation, function() {
                  return t3.removeFile(e4);
                }) : t3.removeFile(e4);
              }, u2 = 0, d = d = e4.previewElement.querySelectorAll("[data-dz-remove]"); ; ) {
                if (u2 >= d.length)
                  break;
                d[u2++].addEventListener("click", l2);
              }
            }
          }, removedfile: function(e4) {
            return null != e4.previewElement && null != e4.previewElement.parentNode && e4.previewElement.parentNode.removeChild(e4.previewElement), this._updateMaxFilesReachedClass();
          }, thumbnail: function(e4, t3) {
            if (e4.previewElement) {
              e4.previewElement.classList.remove("dz-file-preview");
              for (var i3 = 0, n2 = n2 = e4.previewElement.querySelectorAll("[data-dz-thumbnail]"); ; ) {
                if (i3 >= n2.length)
                  break;
                var r2 = n2[i3++];
                r2.alt = e4.name, r2.src = t3;
              }
              return setTimeout(function() {
                return e4.previewElement.classList.add("dz-image-preview");
              }, 1);
            }
          }, error: function(e4, t3) {
            if (e4.previewElement) {
              e4.previewElement.classList.add("dz-error"), "String" != typeof t3 && t3.error && (t3 = t3.error);
              for (var i3 = 0, n2 = n2 = e4.previewElement.querySelectorAll("[data-dz-errormessage]"); ; ) {
                if (i3 >= n2.length)
                  break;
                n2[i3++].textContent = t3;
              }
            }
          }, errormultiple: function() {
          }, processing: function(e4) {
            if (e4.previewElement && (e4.previewElement.classList.add("dz-processing"), e4._removeLink))
              return e4._removeLink.innerHTML = this.options.dictCancelUpload;
          }, processingmultiple: function() {
          }, uploadprogress: function(e4, t3, i3) {
            if (e4.previewElement)
              for (var n2 = 0, r2 = r2 = e4.previewElement.querySelectorAll("[data-dz-uploadprogress]"); ; ) {
                if (n2 >= r2.length)
                  break;
                var o3 = r2[n2++];
                "PROGRESS" === o3.nodeName ? o3.value = t3 : o3.style.width = t3 + "%";
              }
          }, totaluploadprogress: function() {
          }, sending: function() {
          }, sendingmultiple: function() {
          }, success: function(e4) {
            if (e4.previewElement)
              return e4.previewElement.classList.add("dz-success");
          }, successmultiple: function() {
          }, canceled: function(e4) {
            return this.emit("error", e4, this.options.dictUploadCanceled);
          }, canceledmultiple: function() {
          }, complete: function(e4) {
            if (e4._removeLink && (e4._removeLink.innerHTML = this.options.dictRemoveFile), e4.previewElement)
              return e4.previewElement.classList.add("dz-complete");
          }, completemultiple: function() {
          }, maxfilesexceeded: function() {
          }, maxfilesreached: function() {
          }, queuecomplete: function() {
          }, addedfiles: function() {
          } }, this.prototype._thumbnailQueue = [], this.prototype._processingThumbnail = false;
        } }, { key: "extend", value: function(e4) {
          for (var t3 = arguments.length, i3 = Array(t3 > 1 ? t3 - 1 : 0), n2 = 1; n2 < t3; n2++)
            i3[n2 - 1] = arguments[n2];
          for (var r2 = 0, o3 = o3 = i3; ; ) {
            if (r2 >= o3.length)
              break;
            var s2 = o3[r2++];
            for (var a2 in s2) {
              var l2 = s2[a2];
              e4[a2] = l2;
            }
          }
          return e4;
        } }]), t2(o2, [{ key: "getAcceptedFiles", value: function() {
          return this.files.filter(function(e4) {
            return e4.accepted;
          }).map(function(e4) {
            return e4;
          });
        } }, { key: "getRejectedFiles", value: function() {
          return this.files.filter(function(e4) {
            return !e4.accepted;
          }).map(function(e4) {
            return e4;
          });
        } }, { key: "getFilesWithStatus", value: function(e4) {
          return this.files.filter(function(t3) {
            return t3.status === e4;
          }).map(function(e5) {
            return e5;
          });
        } }, { key: "getQueuedFiles", value: function() {
          return this.getFilesWithStatus(o2.QUEUED);
        } }, { key: "getUploadingFiles", value: function() {
          return this.getFilesWithStatus(o2.UPLOADING);
        } }, { key: "getAddedFiles", value: function() {
          return this.getFilesWithStatus(o2.ADDED);
        } }, { key: "getActiveFiles", value: function() {
          return this.files.filter(function(e4) {
            return e4.status === o2.UPLOADING || e4.status === o2.QUEUED;
          }).map(function(e4) {
            return e4;
          });
        } }, { key: "init", value: function() {
          var e4 = this;
          if ("form" === this.element.tagName && this.element.setAttribute("enctype", "multipart/form-data"), this.element.classList.contains("dropzone") && !this.element.querySelector(".dz-message") && this.element.appendChild(o2.createElement('<div class="dz-default dz-message"><span>' + this.options.dictDefaultMessage + "</span></div>")), this.clickableElements.length) {
            !function t4() {
              return e4.hiddenFileInput && e4.hiddenFileInput.parentNode.removeChild(e4.hiddenFileInput), e4.hiddenFileInput = document.createElement("input"), e4.hiddenFileInput.setAttribute("type", "file"), (null === e4.options.maxFiles || e4.options.maxFiles > 1) && e4.hiddenFileInput.setAttribute("multiple", "multiple"), e4.hiddenFileInput.className = "dz-hidden-input", null !== e4.options.acceptedFiles && e4.hiddenFileInput.setAttribute("accept", e4.options.acceptedFiles), null !== e4.options.capture && e4.hiddenFileInput.setAttribute("capture", e4.options.capture), e4.hiddenFileInput.style.visibility = "hidden", e4.hiddenFileInput.style.position = "absolute", e4.hiddenFileInput.style.top = "0", e4.hiddenFileInput.style.left = "0", e4.hiddenFileInput.style.height = "0", e4.hiddenFileInput.style.width = "0", o2.getElement(e4.options.hiddenInputContainer, "hiddenInputContainer").appendChild(e4.hiddenFileInput), e4.hiddenFileInput.addEventListener("change", function() {
                var i4 = e4.hiddenFileInput.files;
                if (i4.length)
                  for (var n3 = 0, r3 = r3 = i4; !(n3 >= r3.length); ) {
                    var o3 = r3[n3++];
                    e4.addFile(o3);
                  }
                return e4.emit("addedfiles", i4), t4();
              });
            }();
          }
          this.URL = null !== window.URL ? window.URL : window.webkitURL;
          for (var t3 = 0, i3 = i3 = this.events; ; ) {
            if (t3 >= i3.length)
              break;
            var n2 = i3[t3++];
            this.on(n2, this.options[n2]);
          }
          this.on("uploadprogress", function() {
            return e4.updateTotalUploadProgress();
          }), this.on("removedfile", function() {
            return e4.updateTotalUploadProgress();
          }), this.on("canceled", function(t4) {
            return e4.emit("complete", t4);
          }), this.on("complete", function(t4) {
            if (0 === e4.getAddedFiles().length && 0 === e4.getUploadingFiles().length && 0 === e4.getQueuedFiles().length)
              return setTimeout(function() {
                return e4.emit("queuecomplete");
              }, 0);
          });
          var r2 = function(e5) {
            return e5.stopPropagation(), e5.preventDefault ? e5.preventDefault() : e5.returnValue = false;
          };
          return this.listeners = [{ element: this.element, events: { dragstart: function(t4) {
            return e4.emit("dragstart", t4);
          }, dragenter: function(t4) {
            return r2(t4), e4.emit("dragenter", t4);
          }, dragover: function(t4) {
            var i4 = void 0;
            try {
              i4 = t4.dataTransfer.effectAllowed;
            } catch (e5) {
            }
            return t4.dataTransfer.dropEffect = "move" === i4 || "linkMove" === i4 ? "move" : "copy", r2(t4), e4.emit("dragover", t4);
          }, dragleave: function(t4) {
            return e4.emit("dragleave", t4);
          }, drop: function(t4) {
            return r2(t4), e4.drop(t4);
          }, dragend: function(t4) {
            return e4.emit("dragend", t4);
          } } }], this.clickableElements.forEach(function(t4) {
            return e4.listeners.push({ element: t4, events: { click: function(i4) {
              return (t4 !== e4.element || i4.target === e4.element || o2.elementInside(i4.target, e4.element.querySelector(".dz-message"))) && e4.hiddenFileInput.click(), true;
            } } });
          }), this.enable(), this.options.init.call(this);
        } }, { key: "destroy", value: function() {
          return this.disable(), this.removeAllFiles(true), (null != this.hiddenFileInput ? this.hiddenFileInput.parentNode : void 0) && (this.hiddenFileInput.parentNode.removeChild(this.hiddenFileInput), this.hiddenFileInput = null), delete this.element.dropzone, o2.instances.splice(o2.instances.indexOf(this), 1);
        } }, { key: "updateTotalUploadProgress", value: function() {
          var e4 = void 0, t3 = 0, i3 = 0;
          if (this.getActiveFiles().length) {
            for (var n2 = 0, r2 = r2 = this.getActiveFiles(); ; ) {
              if (n2 >= r2.length)
                break;
              var o3 = r2[n2++];
              t3 += o3.upload.bytesSent, i3 += o3.upload.total;
            }
            e4 = 100 * t3 / i3;
          } else
            e4 = 100;
          return this.emit("totaluploadprogress", e4, i3, t3);
        } }, { key: "_getParamName", value: function(e4) {
          return "function" == typeof this.options.paramName ? this.options.paramName(e4) : this.options.paramName + (this.options.uploadMultiple ? "[" + e4 + "]" : "");
        } }, { key: "_renameFile", value: function(e4) {
          return "function" != typeof this.options.renameFile ? e4.name : this.options.renameFile(e4);
        } }, { key: "getFallbackForm", value: function() {
          var e4, t3 = void 0;
          if (e4 = this.getExistingFallback())
            return e4;
          var i3 = '<div class="dz-fallback">';
          this.options.dictFallbackText && (i3 += "<p>" + this.options.dictFallbackText + "</p>"), i3 += '<input type="file" name="' + this._getParamName(0) + '" ' + (this.options.uploadMultiple ? 'multiple="multiple"' : void 0) + ' /><input type="submit" value="Upload!"></div>';
          var n2 = o2.createElement(i3);
          return "FORM" !== this.element.tagName ? (t3 = o2.createElement('<form action="' + this.options.url + '" enctype="multipart/form-data" method="' + this.options.method + '"></form>')).appendChild(n2) : (this.element.setAttribute("enctype", "multipart/form-data"), this.element.setAttribute("method", this.options.method)), null != t3 ? t3 : n2;
        } }, { key: "getExistingFallback", value: function() {
          for (var e4 = function(e5) {
            for (var t4 = 0, i4 = i4 = e5; ; ) {
              if (t4 >= i4.length)
                break;
              var n3 = i4[t4++];
              if (/(^| )fallback($| )/.test(n3.className))
                return n3;
            }
          }, t3 = ["div", "form"], i3 = 0; i3 < t3.length; i3++) {
            var n2, r2 = t3[i3];
            if (n2 = e4(this.element.getElementsByTagName(r2)))
              return n2;
          }
        } }, { key: "setupEventListeners", value: function() {
          return this.listeners.map(function(e4) {
            return function() {
              var t3 = [];
              for (var i3 in e4.events) {
                var n2 = e4.events[i3];
                t3.push(e4.element.addEventListener(i3, n2, false));
              }
              return t3;
            }();
          });
        } }, { key: "removeEventListeners", value: function() {
          return this.listeners.map(function(e4) {
            return function() {
              var t3 = [];
              for (var i3 in e4.events) {
                var n2 = e4.events[i3];
                t3.push(e4.element.removeEventListener(i3, n2, false));
              }
              return t3;
            }();
          });
        } }, { key: "disable", value: function() {
          var e4 = this;
          return this.clickableElements.forEach(function(e5) {
            return e5.classList.remove("dz-clickable");
          }), this.removeEventListeners(), this.disabled = true, this.files.map(function(t3) {
            return e4.cancelUpload(t3);
          });
        } }, { key: "enable", value: function() {
          return delete this.disabled, this.clickableElements.forEach(function(e4) {
            return e4.classList.add("dz-clickable");
          }), this.setupEventListeners();
        } }, { key: "filesize", value: function(e4) {
          var t3 = 0, i3 = "b";
          if (e4 > 0) {
            for (var n2 = ["tb", "gb", "mb", "kb", "b"], r2 = 0; r2 < n2.length; r2++) {
              var o3 = n2[r2];
              if (e4 >= Math.pow(this.options.filesizeBase, 4 - r2) / 10) {
                t3 = e4 / Math.pow(this.options.filesizeBase, 4 - r2), i3 = o3;
                break;
              }
            }
            t3 = Math.round(10 * t3) / 10;
          }
          return "<strong>" + t3 + "</strong> " + this.options.dictFileSizeUnits[i3];
        } }, { key: "_updateMaxFilesReachedClass", value: function() {
          return null != this.options.maxFiles && this.getAcceptedFiles().length >= this.options.maxFiles ? (this.getAcceptedFiles().length === this.options.maxFiles && this.emit("maxfilesreached", this.files), this.element.classList.add("dz-max-files-reached")) : this.element.classList.remove("dz-max-files-reached");
        } }, { key: "drop", value: function(e4) {
          if (e4.dataTransfer) {
            this.emit("drop", e4);
            for (var t3 = [], i3 = 0; i3 < e4.dataTransfer.files.length; i3++)
              t3[i3] = e4.dataTransfer.files[i3];
            if (this.emit("addedfiles", t3), t3.length) {
              var n2 = e4.dataTransfer.items;
              n2 && n2.length && null != n2[0].webkitGetAsEntry ? this._addFilesFromItems(n2) : this.handleFiles(t3);
            }
          }
        } }, { key: "paste", value: function(e4) {
          if (null != (t3 = null != e4 ? e4.clipboardData : void 0, i3 = function(e5) {
            return e5.items;
          }, null != t3 ? i3(t3) : void 0)) {
            var t3, i3;
            this.emit("paste", e4);
            var n2 = e4.clipboardData.items;
            return n2.length ? this._addFilesFromItems(n2) : void 0;
          }
        } }, { key: "handleFiles", value: function(e4) {
          for (var t3 = 0, i3 = i3 = e4; ; ) {
            if (t3 >= i3.length)
              break;
            var n2 = i3[t3++];
            this.addFile(n2);
          }
        } }, { key: "_addFilesFromItems", value: function(e4) {
          var t3 = this;
          return function() {
            for (var i3 = [], n2 = 0, r2 = r2 = e4; ; ) {
              if (n2 >= r2.length)
                break;
              var o3, s2 = r2[n2++];
              null != s2.webkitGetAsEntry && (o3 = s2.webkitGetAsEntry()) ? o3.isFile ? i3.push(t3.addFile(s2.getAsFile())) : o3.isDirectory ? i3.push(t3._addFilesFromDirectory(o3, o3.name)) : i3.push(void 0) : null != s2.getAsFile && (null == s2.kind || "file" === s2.kind) ? i3.push(t3.addFile(s2.getAsFile())) : i3.push(void 0);
            }
            return i3;
          }();
        } }, { key: "_addFilesFromDirectory", value: function(e4, t3) {
          var i3 = this, n2 = e4.createReader(), r2 = function(e5) {
            return t4 = console, i4 = "log", n3 = function(t5) {
              return t5.log(e5);
            }, null != t4 && "function" == typeof t4[i4] ? n3(t4, i4) : void 0;
            var t4, i4, n3;
          };
          return function e5() {
            return n2.readEntries(function(n3) {
              if (n3.length > 0) {
                for (var r3 = 0, o3 = o3 = n3; !(r3 >= o3.length); ) {
                  var s2 = o3[r3++];
                  s2.isFile ? s2.file(function(e6) {
                    if (!i3.options.ignoreHiddenFiles || "." !== e6.name.substring(0, 1))
                      return e6.fullPath = t3 + "/" + e6.name, i3.addFile(e6);
                  }) : s2.isDirectory && i3._addFilesFromDirectory(s2, t3 + "/" + s2.name);
                }
                e5();
              }
              return null;
            }, r2);
          }();
        } }, { key: "accept", value: function(e4, t3) {
          return this.options.maxFilesize && e4.size > 1024 * this.options.maxFilesize * 1024 ? t3(this.options.dictFileTooBig.replace("{{filesize}}", Math.round(e4.size / 1024 / 10.24) / 100).replace("{{maxFilesize}}", this.options.maxFilesize)) : o2.isValidFile(e4, this.options.acceptedFiles) ? null != this.options.maxFiles && this.getAcceptedFiles().length >= this.options.maxFiles ? (t3(this.options.dictMaxFilesExceeded.replace("{{maxFiles}}", this.options.maxFiles)), this.emit("maxfilesexceeded", e4)) : this.options.accept.call(this, e4, t3) : t3(this.options.dictInvalidFileType);
        } }, { key: "addFile", value: function(e4) {
          var t3 = this;
          return e4.upload = { uuid: o2.uuidv4(), progress: 0, total: e4.size, bytesSent: 0, filename: this._renameFile(e4), chunked: this.options.chunking && (this.options.forceChunking || e4.size > this.options.chunkSize), totalChunkCount: Math.ceil(e4.size / this.options.chunkSize) }, this.files.push(e4), e4.status = o2.ADDED, this.emit("addedfile", e4), this._enqueueThumbnail(e4), this.accept(e4, function(i3) {
            return i3 ? (e4.accepted = false, t3._errorProcessing([e4], i3)) : (e4.accepted = true, t3.options.autoQueue && t3.enqueueFile(e4)), t3._updateMaxFilesReachedClass();
          });
        } }, { key: "enqueueFiles", value: function(e4) {
          for (var t3 = 0, i3 = i3 = e4; ; ) {
            if (t3 >= i3.length)
              break;
            var n2 = i3[t3++];
            this.enqueueFile(n2);
          }
          return null;
        } }, { key: "enqueueFile", value: function(e4) {
          var t3 = this;
          if (e4.status !== o2.ADDED || true !== e4.accepted)
            throw new Error("This file can't be queued because it has already been processed or was rejected.");
          if (e4.status = o2.QUEUED, this.options.autoProcessQueue)
            return setTimeout(function() {
              return t3.processQueue();
            }, 0);
        } }, { key: "_enqueueThumbnail", value: function(e4) {
          var t3 = this;
          if (this.options.createImageThumbnails && e4.type.match(/image.*/) && e4.size <= 1024 * this.options.maxThumbnailFilesize * 1024)
            return this._thumbnailQueue.push(e4), setTimeout(function() {
              return t3._processThumbnailQueue();
            }, 0);
        } }, { key: "_processThumbnailQueue", value: function() {
          var e4 = this;
          if (!this._processingThumbnail && 0 !== this._thumbnailQueue.length) {
            this._processingThumbnail = true;
            var t3 = this._thumbnailQueue.shift();
            return this.createThumbnail(t3, this.options.thumbnailWidth, this.options.thumbnailHeight, this.options.thumbnailMethod, true, function(i3) {
              return e4.emit("thumbnail", t3, i3), e4._processingThumbnail = false, e4._processThumbnailQueue();
            });
          }
        } }, { key: "removeFile", value: function(e4) {
          if (e4.status === o2.UPLOADING && this.cancelUpload(e4), this.files = s(this.files, e4), this.emit("removedfile", e4), 0 === this.files.length)
            return this.emit("reset");
        } }, { key: "removeAllFiles", value: function(e4) {
          null == e4 && (e4 = false);
          for (var t3 = 0, i3 = i3 = this.files.slice(); ; ) {
            if (t3 >= i3.length)
              break;
            var n2 = i3[t3++];
            (n2.status !== o2.UPLOADING || e4) && this.removeFile(n2);
          }
          return null;
        } }, { key: "resizeImage", value: function(e4, t3, i3, n2, r2) {
          var s2 = this;
          return this.createThumbnail(e4, t3, i3, n2, true, function(t4, i4) {
            if (null == i4)
              return r2(e4);
            var n3 = s2.options.resizeMimeType;
            null == n3 && (n3 = e4.type);
            var a2 = i4.toDataURL(n3, s2.options.resizeQuality);
            return "image/jpeg" !== n3 && "image/jpg" !== n3 || (a2 = u.restore(e4.dataURL, a2)), r2(o2.dataURItoBlob(a2));
          });
        } }, { key: "createThumbnail", value: function(e4, t3, i3, n2, r2, o3) {
          var s2 = this, a2 = new FileReader();
          return a2.onload = function() {
            if (e4.dataURL = a2.result, "image/svg+xml" !== e4.type)
              return s2.createThumbnailFromUrl(e4, t3, i3, n2, r2, o3);
            null != o3 && o3(a2.result);
          }, a2.readAsDataURL(e4);
        } }, { key: "createThumbnailFromUrl", value: function(e4, t3, i3, n2, r2, o3, s2) {
          var a2 = this, u2 = document.createElement("img");
          return s2 && (u2.crossOrigin = s2), u2.onload = function() {
            var s3 = function(e5) {
              return e5(1);
            };
            return "undefined" != typeof EXIF && null !== EXIF && r2 && (s3 = function(e5) {
              return EXIF.getData(u2, function() {
                return e5(EXIF.getTag(this, "Orientation"));
              });
            }), s3(function(r3) {
              e4.width = u2.width, e4.height = u2.height;
              var s4 = a2.options.resize.call(a2, e4, t3, i3, n2), d = document.createElement("canvas"), c = d.getContext("2d");
              switch (d.width = s4.trgWidth, d.height = s4.trgHeight, r3 > 4 && (d.width = s4.trgHeight, d.height = s4.trgWidth), r3) {
                case 2:
                  c.translate(d.width, 0), c.scale(-1, 1);
                  break;
                case 3:
                  c.translate(d.width, d.height), c.rotate(Math.PI);
                  break;
                case 4:
                  c.translate(0, d.height), c.scale(1, -1);
                  break;
                case 5:
                  c.rotate(0.5 * Math.PI), c.scale(1, -1);
                  break;
                case 6:
                  c.rotate(0.5 * Math.PI), c.translate(0, -d.width);
                  break;
                case 7:
                  c.rotate(0.5 * Math.PI), c.translate(d.height, -d.width), c.scale(-1, 1);
                  break;
                case 8:
                  c.rotate(-0.5 * Math.PI), c.translate(-d.height, 0);
              }
              l(c, u2, null != s4.srcX ? s4.srcX : 0, null != s4.srcY ? s4.srcY : 0, s4.srcWidth, s4.srcHeight, null != s4.trgX ? s4.trgX : 0, null != s4.trgY ? s4.trgY : 0, s4.trgWidth, s4.trgHeight);
              var p = d.toDataURL("image/png");
              if (null != o3)
                return o3(p, d);
            });
          }, null != o3 && (u2.onerror = o3), u2.src = e4.dataURL;
        } }, { key: "processQueue", value: function() {
          var e4 = this.options.parallelUploads, t3 = this.getUploadingFiles().length, i3 = t3;
          if (!(t3 >= e4)) {
            var n2 = this.getQueuedFiles();
            if (n2.length > 0) {
              if (this.options.uploadMultiple)
                return this.processFiles(n2.slice(0, e4 - t3));
              for (; i3 < e4; ) {
                if (!n2.length)
                  return;
                this.processFile(n2.shift()), i3++;
              }
            }
          }
        } }, { key: "processFile", value: function(e4) {
          return this.processFiles([e4]);
        } }, { key: "processFiles", value: function(e4) {
          for (var t3 = 0, i3 = i3 = e4; ; ) {
            if (t3 >= i3.length)
              break;
            var n2 = i3[t3++];
            n2.processing = true, n2.status = o2.UPLOADING, this.emit("processing", n2);
          }
          return this.options.uploadMultiple && this.emit("processingmultiple", e4), this.uploadFiles(e4);
        } }, { key: "_getFilesWithXhr", value: function(e4) {
          return this.files.filter(function(t3) {
            return t3.xhr === e4;
          }).map(function(e5) {
            return e5;
          });
        } }, { key: "cancelUpload", value: function(e4) {
          if (e4.status === o2.UPLOADING) {
            for (var t3 = this._getFilesWithXhr(e4.xhr), i3 = 0, n2 = n2 = t3; ; ) {
              if (i3 >= n2.length)
                break;
              n2[i3++].status = o2.CANCELED;
            }
            void 0 !== e4.xhr && e4.xhr.abort();
            for (var r2 = 0, s2 = s2 = t3; ; ) {
              if (r2 >= s2.length)
                break;
              var a2 = s2[r2++];
              this.emit("canceled", a2);
            }
            this.options.uploadMultiple && this.emit("canceledmultiple", t3);
          } else
            e4.status !== o2.ADDED && e4.status !== o2.QUEUED || (e4.status = o2.CANCELED, this.emit("canceled", e4), this.options.uploadMultiple && this.emit("canceledmultiple", [e4]));
          if (this.options.autoProcessQueue)
            return this.processQueue();
        } }, { key: "resolveOption", value: function(e4) {
          if ("function" == typeof e4) {
            for (var t3 = arguments.length, i3 = Array(t3 > 1 ? t3 - 1 : 0), n2 = 1; n2 < t3; n2++)
              i3[n2 - 1] = arguments[n2];
            return e4.apply(this, i3);
          }
          return e4;
        } }, { key: "uploadFile", value: function(e4) {
          return this.uploadFiles([e4]);
        } }, { key: "uploadFiles", value: function(e4) {
          var t3 = this;
          this._transformFiles(e4, function(i3) {
            if (e4[0].upload.chunked) {
              var n2 = e4[0], r2 = i3[0];
              n2.upload.chunks = [];
              var s2 = function() {
                for (var i4 = 0; void 0 !== n2.upload.chunks[i4]; )
                  i4++;
                if (!(i4 >= n2.upload.totalChunkCount)) {
                  var s3 = i4 * t3.options.chunkSize, a3 = Math.min(s3 + t3.options.chunkSize, n2.size), l3 = { name: t3._getParamName(0), data: r2.webkitSlice ? r2.webkitSlice(s3, a3) : r2.slice(s3, a3), filename: n2.upload.filename, chunkIndex: i4 };
                  n2.upload.chunks[i4] = { file: n2, index: i4, dataBlock: l3, status: o2.UPLOADING, progress: 0, retries: 0 }, t3._uploadData(e4, [l3]);
                }
              };
              if (n2.upload.finishedChunkUpload = function(i4) {
                var r3 = true;
                i4.status = o2.SUCCESS, i4.dataBlock = null, i4.xhr = null;
                for (var a3 = 0; a3 < n2.upload.totalChunkCount; a3++) {
                  if (void 0 === n2.upload.chunks[a3])
                    return s2();
                  n2.upload.chunks[a3].status !== o2.SUCCESS && (r3 = false);
                }
                r3 && t3.options.chunksUploaded(n2, function() {
                  t3._finished(e4, "", null);
                });
              }, t3.options.parallelChunkUploads)
                for (var a2 = 0; a2 < n2.upload.totalChunkCount; a2++)
                  s2();
              else
                s2();
            } else {
              for (var l2 = [], u2 = 0; u2 < e4.length; u2++)
                l2[u2] = { name: t3._getParamName(u2), data: i3[u2], filename: e4[u2].upload.filename };
              t3._uploadData(e4, l2);
            }
          });
        } }, { key: "_getChunk", value: function(e4, t3) {
          for (var i3 = 0; i3 < e4.upload.totalChunkCount; i3++)
            if (void 0 !== e4.upload.chunks[i3] && e4.upload.chunks[i3].xhr === t3)
              return e4.upload.chunks[i3];
        } }, { key: "_uploadData", value: function(e4, t3) {
          for (var i3 = this, n2 = new XMLHttpRequest(), r2 = 0, s2 = s2 = e4; ; ) {
            if (r2 >= s2.length)
              break;
            s2[r2++].xhr = n2;
          }
          e4[0].upload.chunked && (e4[0].upload.chunks[t3[0].chunkIndex].xhr = n2);
          var a2 = this.resolveOption(this.options.method, e4), l2 = this.resolveOption(this.options.url, e4);
          n2.open(a2, l2, true), n2.timeout = this.resolveOption(this.options.timeout, e4), n2.withCredentials = !!this.options.withCredentials, n2.onload = function(t4) {
            i3._finishedUploading(e4, n2, t4);
          }, n2.onerror = function() {
            i3._handleUploadError(e4, n2);
          }, (null != n2.upload ? n2.upload : n2).onprogress = function(t4) {
            return i3._updateFilesUploadProgress(e4, n2, t4);
          };
          var u2 = { Accept: "application/json", "Cache-Control": "no-cache", "X-Requested-With": "XMLHttpRequest" };
          for (var d in this.options.headers && o2.extend(u2, this.options.headers), u2) {
            var c = u2[d];
            c && n2.setRequestHeader(d, c);
          }
          var p = new FormData();
          if (this.options.params) {
            var h = this.options.params;
            for (var f in "function" == typeof h && (h = h.call(this, e4, n2, e4[0].upload.chunked ? this._getChunk(e4[0], n2) : null)), h) {
              var m = h[f];
              p.append(f, m);
            }
          }
          for (var v = 0, g = g = e4; ; ) {
            if (v >= g.length)
              break;
            var k = g[v++];
            this.emit("sending", k, n2, p);
          }
          this.options.uploadMultiple && this.emit("sendingmultiple", e4, n2, p), this._addFormElementData(p);
          for (var y = 0; y < t3.length; y++) {
            var b = t3[y];
            p.append(b.name, b.data, b.filename);
          }
          this.submitRequest(n2, p, e4);
        } }, { key: "_transformFiles", value: function(e4, t3) {
          for (var i3 = this, n2 = [], r2 = 0, o3 = function(o4) {
            i3.options.transformFile.call(i3, e4[o4], function(i4) {
              n2[o4] = i4, ++r2 === e4.length && t3(n2);
            });
          }, s2 = 0; s2 < e4.length; s2++)
            o3(s2);
        } }, { key: "_addFormElementData", value: function(e4) {
          if ("FORM" === this.element.tagName)
            for (var t3 = 0, i3 = i3 = this.element.querySelectorAll("input, textarea, select, button"); ; ) {
              if (t3 >= i3.length)
                break;
              var n2 = i3[t3++], r2 = n2.getAttribute("name"), o3 = n2.getAttribute("type");
              if (o3 && (o3 = o3.toLowerCase()), null != r2)
                if ("SELECT" === n2.tagName && n2.hasAttribute("multiple"))
                  for (var s2 = 0, a2 = a2 = n2.options; ; ) {
                    if (s2 >= a2.length)
                      break;
                    var l2 = a2[s2++];
                    l2.selected && e4.append(r2, l2.value);
                  }
                else
                  (!o3 || "checkbox" !== o3 && "radio" !== o3 || n2.checked) && e4.append(r2, n2.value);
            }
        } }, { key: "_updateFilesUploadProgress", value: function(e4, t3, i3) {
          var n2 = void 0;
          if (void 0 !== i3) {
            if (n2 = 100 * i3.loaded / i3.total, e4[0].upload.chunked) {
              var r2 = e4[0], o3 = this._getChunk(r2, t3);
              o3.progress = n2, o3.total = i3.total, o3.bytesSent = i3.loaded, r2.upload.progress = 0, r2.upload.total = 0, r2.upload.bytesSent = 0;
              for (var s2 = 0; s2 < r2.upload.totalChunkCount; s2++)
                void 0 !== r2.upload.chunks[s2] && void 0 !== r2.upload.chunks[s2].progress && (r2.upload.progress += r2.upload.chunks[s2].progress, r2.upload.total += r2.upload.chunks[s2].total, r2.upload.bytesSent += r2.upload.chunks[s2].bytesSent);
              r2.upload.progress = r2.upload.progress / r2.upload.totalChunkCount;
            } else
              for (var a2 = 0, l2 = l2 = e4; ; ) {
                if (a2 >= l2.length)
                  break;
                var u2 = l2[a2++];
                u2.upload.progress = n2, u2.upload.total = i3.total, u2.upload.bytesSent = i3.loaded;
              }
            for (var d = 0, c = c = e4; ; ) {
              if (d >= c.length)
                break;
              var p = c[d++];
              this.emit("uploadprogress", p, p.upload.progress, p.upload.bytesSent);
            }
          } else {
            var h = true;
            n2 = 100;
            for (var f = 0, m = m = e4; ; ) {
              if (f >= m.length)
                break;
              var v = m[f++];
              100 === v.upload.progress && v.upload.bytesSent === v.upload.total || (h = false), v.upload.progress = n2, v.upload.bytesSent = v.upload.total;
            }
            if (h)
              return;
            for (var g = 0, k = k = e4; ; ) {
              if (g >= k.length)
                break;
              var y = k[g++];
              this.emit("uploadprogress", y, n2, y.upload.bytesSent);
            }
          }
        } }, { key: "_finishedUploading", value: function(e4, t3, i3) {
          var n2 = void 0;
          if (e4[0].status !== o2.CANCELED && 4 === t3.readyState) {
            if ("arraybuffer" !== t3.responseType && "blob" !== t3.responseType && (n2 = t3.responseText, t3.getResponseHeader("content-type") && ~t3.getResponseHeader("content-type").indexOf("application/json")))
              try {
                n2 = JSON.parse(n2);
              } catch (e5) {
                i3 = e5, n2 = "Invalid JSON response from server.";
              }
            this._updateFilesUploadProgress(e4), 200 <= t3.status && t3.status < 300 ? e4[0].upload.chunked ? e4[0].upload.finishedChunkUpload(this._getChunk(e4[0], t3)) : this._finished(e4, n2, i3) : this._handleUploadError(e4, t3, n2);
          }
        } }, { key: "_handleUploadError", value: function(e4, t3, i3) {
          if (e4[0].status !== o2.CANCELED) {
            if (e4[0].upload.chunked && this.options.retryChunks) {
              var n2 = this._getChunk(e4[0], t3);
              if (n2.retries++ < this.options.retryChunksLimit)
                return void this._uploadData(e4, [n2.dataBlock]);
              console.warn("Retried this chunk too often. Giving up.");
            }
            for (var r2 = 0, s2 = s2 = e4; ; ) {
              if (r2 >= s2.length)
                break;
              s2[r2++], this._errorProcessing(e4, i3 || this.options.dictResponseError.replace("{{statusCode}}", t3.status), t3);
            }
          }
        } }, { key: "submitRequest", value: function(e4, t3, i3) {
          e4.send(t3);
        } }, { key: "_finished", value: function(e4, t3, i3) {
          for (var n2 = 0, r2 = r2 = e4; ; ) {
            if (n2 >= r2.length)
              break;
            var s2 = r2[n2++];
            s2.status = o2.SUCCESS, this.emit("success", s2, t3, i3), this.emit("complete", s2);
          }
          if (this.options.uploadMultiple && (this.emit("successmultiple", e4, t3, i3), this.emit("completemultiple", e4)), this.options.autoProcessQueue)
            return this.processQueue();
        } }, { key: "_errorProcessing", value: function(e4, t3, i3) {
          for (var n2 = 0, r2 = r2 = e4; ; ) {
            if (n2 >= r2.length)
              break;
            var s2 = r2[n2++];
            s2.status = o2.ERROR, this.emit("error", s2, t3, i3), this.emit("complete", s2);
          }
          if (this.options.uploadMultiple && (this.emit("errormultiple", e4, t3, i3), this.emit("completemultiple", e4)), this.options.autoProcessQueue)
            return this.processQueue();
        } }], [{ key: "uuidv4", value: function() {
          return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(e4) {
            var t3 = 16 * Math.random() | 0;
            return ("x" === e4 ? t3 : 3 & t3 | 8).toString(16);
          });
        } }]), o2;
      }();
      o.initClass(), o.version = "5.5.1", o.options = {}, o.optionsForElement = function(e3) {
        return e3.getAttribute("id") ? o.options[a(e3.getAttribute("id"))] : void 0;
      }, o.instances = [], o.forElement = function(e3) {
        if ("string" == typeof e3 && (e3 = document.querySelector(e3)), null == (null != e3 ? e3.dropzone : void 0))
          throw new Error("No Dropzone found for given element. This is probably because you're trying to access it before Dropzone had the time to initialize. Use the `init` option to setup any additional observers on your Dropzone.");
        return e3.dropzone;
      }, o.autoDiscover = true, o.discover = function() {
        var e3 = void 0;
        if (document.querySelectorAll)
          e3 = document.querySelectorAll(".dropzone");
        else {
          e3 = [];
          var t3 = function(t4) {
            return function() {
              for (var i3 = [], n2 = 0, r2 = r2 = t4; ; ) {
                if (n2 >= r2.length)
                  break;
                var o2 = r2[n2++];
                /(^| )dropzone($| )/.test(o2.className) ? i3.push(e3.push(o2)) : i3.push(void 0);
              }
              return i3;
            }();
          };
          t3(document.getElementsByTagName("div")), t3(document.getElementsByTagName("form"));
        }
        return function() {
          for (var t4 = [], i3 = 0, n2 = n2 = e3; ; ) {
            if (i3 >= n2.length)
              break;
            var r2 = n2[i3++];
            false !== o.optionsForElement(r2) ? t4.push(new o(r2)) : t4.push(void 0);
          }
          return t4;
        }();
      }, o.blacklistedBrowsers = [/opera.*(Macintosh|Windows Phone).*version\/12/i], o.isBrowserSupported = function() {
        var e3 = true;
        if (window.File && window.FileReader && window.FileList && window.Blob && window.FormData && document.querySelector)
          if ("classList" in document.createElement("a"))
            for (var t3 = 0, i3 = i3 = o.blacklistedBrowsers; ; ) {
              if (t3 >= i3.length)
                break;
              i3[t3++].test(navigator.userAgent) && (e3 = false);
            }
          else
            e3 = false;
        else
          e3 = false;
        return e3;
      }, o.dataURItoBlob = function(e3) {
        for (var t3 = atob(e3.split(",")[1]), i3 = e3.split(",")[0].split(":")[1].split(";")[0], n2 = new ArrayBuffer(t3.length), r2 = new Uint8Array(n2), o2 = 0, s2 = t3.length, a2 = 0 <= s2; a2 ? o2 <= s2 : o2 >= s2; a2 ? o2++ : o2--)
          r2[o2] = t3.charCodeAt(o2);
        return new Blob([n2], { type: i3 });
      };
      var s = function(e3, t3) {
        return e3.filter(function(e4) {
          return e4 !== t3;
        }).map(function(e4) {
          return e4;
        });
      }, a = function(e3) {
        return e3.replace(/[\-_](\w)/g, function(e4) {
          return e4.charAt(1).toUpperCase();
        });
      };
      o.createElement = function(e3) {
        var t3 = document.createElement("div");
        return t3.innerHTML = e3, t3.childNodes[0];
      }, o.elementInside = function(e3, t3) {
        if (e3 === t3)
          return true;
        for (; e3 = e3.parentNode; )
          if (e3 === t3)
            return true;
        return false;
      }, o.getElement = function(e3, t3) {
        var i3 = void 0;
        if ("string" == typeof e3 ? i3 = document.querySelector(e3) : null != e3.nodeType && (i3 = e3), null == i3)
          throw new Error("Invalid `" + t3 + "` option provided. Please provide a CSS selector or a plain HTML element.");
        return i3;
      }, o.getElements = function(e3, t3) {
        var i3 = void 0, n2 = void 0;
        if (e3 instanceof Array) {
          n2 = [];
          try {
            for (var r2 = 0, o2 = o2 = e3; !(r2 >= o2.length); )
              i3 = o2[r2++], n2.push(this.getElement(i3, t3));
          } catch (e4) {
            n2 = null;
          }
        } else if ("string" == typeof e3) {
          n2 = [];
          for (var s2 = 0, a2 = a2 = document.querySelectorAll(e3); !(s2 >= a2.length); )
            i3 = a2[s2++], n2.push(i3);
        } else
          null != e3.nodeType && (n2 = [e3]);
        if (null == n2 || !n2.length)
          throw new Error("Invalid `" + t3 + "` option provided. Please provide a CSS selector, a plain HTML element or a list of those.");
        return n2;
      }, o.confirm = function(e3, t3, i3) {
        return window.confirm(e3) ? t3() : null != i3 ? i3() : void 0;
      }, o.isValidFile = function(e3, t3) {
        if (!t3)
          return true;
        t3 = t3.split(",");
        for (var i3 = e3.type, n2 = i3.replace(/\/.*$/, ""), r2 = 0, o2 = o2 = t3; ; ) {
          if (r2 >= o2.length)
            break;
          var s2 = o2[r2++];
          if ("." === (s2 = s2.trim()).charAt(0)) {
            if (-1 !== e3.name.toLowerCase().indexOf(s2.toLowerCase(), e3.name.length - s2.length))
              return true;
          } else if (/\/\*$/.test(s2)) {
            if (n2 === s2.replace(/\/.*$/, ""))
              return true;
          } else if (i3 === s2)
            return true;
        }
        return false;
      }, "undefined" != typeof jQuery && null !== jQuery && (jQuery.fn.dropzone = function(e3) {
        return this.each(function() {
          return new o(this, e3);
        });
      }), null !== e2 ? e2.exports = o : window.Dropzone = o, o.ADDED = "added", o.QUEUED = "queued", o.ACCEPTED = o.QUEUED, o.UPLOADING = "uploading", o.PROCESSING = o.UPLOADING, o.CANCELED = "canceled", o.ERROR = "error", o.SUCCESS = "success";
      var l = function(e3, t3, i3, n2, r2, o2, s2, a2, l2, u2) {
        var d = function(e4) {
          e4.naturalWidth;
          var t4 = e4.naturalHeight, i4 = document.createElement("canvas");
          i4.width = 1, i4.height = t4;
          var n3 = i4.getContext("2d");
          n3.drawImage(e4, 0, 0);
          for (var r3 = n3.getImageData(1, 0, 1, t4).data, o3 = 0, s3 = t4, a3 = t4; a3 > o3; )
            0 === r3[4 * (a3 - 1) + 3] ? s3 = a3 : o3 = a3, a3 = s3 + o3 >> 1;
          var l3 = a3 / t4;
          return 0 === l3 ? 1 : l3;
        }(t3);
        return e3.drawImage(t3, i3, n2, r2, o2, s2, a2, l2, u2 / d);
      }, u = function() {
        function e3() {
          n(this, e3);
        }
        return t2(e3, null, [{ key: "initClass", value: function() {
          this.KEY_STR = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
        } }, { key: "encode64", value: function(e4) {
          for (var t3 = "", i3 = void 0, n2 = void 0, r2 = "", o2 = void 0, s2 = void 0, a2 = void 0, l2 = "", u2 = 0; o2 = (i3 = e4[u2++]) >> 2, s2 = (3 & i3) << 4 | (n2 = e4[u2++]) >> 4, a2 = (15 & n2) << 2 | (r2 = e4[u2++]) >> 6, l2 = 63 & r2, isNaN(n2) ? a2 = l2 = 64 : isNaN(r2) && (l2 = 64), t3 = t3 + this.KEY_STR.charAt(o2) + this.KEY_STR.charAt(s2) + this.KEY_STR.charAt(a2) + this.KEY_STR.charAt(l2), i3 = n2 = r2 = "", o2 = s2 = a2 = l2 = "", u2 < e4.length; )
            ;
          return t3;
        } }, { key: "restore", value: function(e4, t3) {
          if (!e4.match("data:image/jpeg;base64,"))
            return t3;
          var i3 = this.decode64(e4.replace("data:image/jpeg;base64,", "")), n2 = this.slice2Segments(i3), r2 = this.exifManipulation(t3, n2);
          return "data:image/jpeg;base64," + this.encode64(r2);
        } }, { key: "exifManipulation", value: function(e4, t3) {
          var i3 = this.getExifArray(t3), n2 = this.insertExif(e4, i3);
          return new Uint8Array(n2);
        } }, { key: "getExifArray", value: function(e4) {
          for (var t3 = void 0, i3 = 0; i3 < e4.length; ) {
            if (255 === (t3 = e4[i3])[0] & 225 === t3[1])
              return t3;
            i3++;
          }
          return [];
        } }, { key: "insertExif", value: function(e4, t3) {
          var i3 = e4.replace("data:image/jpeg;base64,", ""), n2 = this.decode64(i3), r2 = n2.indexOf(255, 3), o2 = n2.slice(0, r2), s2 = n2.slice(r2), a2 = o2;
          return a2 = (a2 = a2.concat(t3)).concat(s2);
        } }, { key: "slice2Segments", value: function(e4) {
          for (var t3 = 0, i3 = []; ; ) {
            if (255 === e4[t3] & 218 === e4[t3 + 1])
              break;
            if (255 === e4[t3] & 216 === e4[t3 + 1])
              t3 += 2;
            else {
              var n2 = t3 + (256 * e4[t3 + 2] + e4[t3 + 3]) + 2, r2 = e4.slice(t3, n2);
              i3.push(r2), t3 = n2;
            }
            if (t3 > e4.length)
              break;
          }
          return i3;
        } }, { key: "decode64", value: function(e4) {
          var t3 = void 0, i3 = void 0, n2 = "", r2 = void 0, o2 = void 0, s2 = "", a2 = 0, l2 = [];
          for (/[^A-Za-z0-9\+\/\=]/g.exec(e4) && console.warn("There were invalid base64 characters in the input text.\nValid base64 characters are A-Z, a-z, 0-9, '+', '/',and '='\nExpect errors in decoding."), e4 = e4.replace(/[^A-Za-z0-9\+\/\=]/g, ""); t3 = this.KEY_STR.indexOf(e4.charAt(a2++)) << 2 | (r2 = this.KEY_STR.indexOf(e4.charAt(a2++))) >> 4, i3 = (15 & r2) << 4 | (o2 = this.KEY_STR.indexOf(e4.charAt(a2++))) >> 2, n2 = (3 & o2) << 6 | (s2 = this.KEY_STR.indexOf(e4.charAt(a2++))), l2.push(t3), 64 !== o2 && l2.push(i3), 64 !== s2 && l2.push(n2), t3 = i3 = n2 = "", r2 = o2 = s2 = "", a2 < e4.length; )
            ;
          return l2;
        } }]), e3;
      }();
      u.initClass(), o._autoDiscoverFunction = function() {
        if (o.autoDiscover)
          return o.discover();
      }, function(e3, t3) {
        var i3 = false, n2 = true, r2 = e3.document, o2 = r2.documentElement, s2 = r2.addEventListener ? "addEventListener" : "attachEvent", a2 = r2.addEventListener ? "removeEventListener" : "detachEvent", l2 = r2.addEventListener ? "" : "on", u2 = function n3(o3) {
          if ("readystatechange" !== o3.type || "complete" === r2.readyState)
            return ("load" === o3.type ? e3 : r2)[a2](l2 + o3.type, n3, false), !i3 && (i3 = true) ? t3.call(e3, o3.type || o3) : void 0;
        };
        if ("complete" !== r2.readyState) {
          if (r2.createEventObject && o2.doScroll) {
            try {
              n2 = !e3.frameElement;
            } catch (e4) {
            }
            n2 && function e4() {
              try {
                o2.doScroll("left");
              } catch (t4) {
                return void setTimeout(e4, 50);
              }
              return u2("poll");
            }();
          }
          r2[s2](l2 + "DOMContentLoaded", u2, false), r2[s2](l2 + "readystatechange", u2, false), e3[s2](l2 + "load", u2, false);
        }
      }(window, o._autoDiscoverFunction);
    }(e = { exports: {} }, e.exports), e.exports), i = { getSignedURL(e2, t2) {
      let i2 = { filePath: e2.name, contentType: e2.type };
      return new Promise((n, r) => {
        var o = new FormData();
        let s = new XMLHttpRequest(), a = "function" == typeof t2.signingURL ? t2.signingURL(e2) : t2.signingURL;
        s.open("POST", a), s.onload = function() {
          200 == s.status ? n(JSON.parse(s.response)) : r(s.statusText);
        }, s.onerror = function(e3) {
          console.error("Network Error : Could not send request to AWS (Maybe CORS errors)"), r(e3);
        }, true === t2.withCredentials && (s.withCredentials = true), Object.entries(t2.headers || {}).forEach(([e3, t3]) => {
          s.setRequestHeader(e3, t3);
        }), i2 = Object.assign(i2, t2.params || {}), Object.entries(i2).forEach(([e3, t3]) => {
          o.append(e3, t3);
        }), s.send(o);
      });
    }, sendFile(e2, t2, i2) {
      var n = i2 ? this.setResponseHandler : this.sendS3Handler;
      return this.getSignedURL(e2, t2).then((t3) => n(t3, e2)).catch((e3) => e3);
    }, setResponseHandler(e2, t2) {
      t2.s3Signature = e2.signature, t2.s3Url = e2.postEndpoint;
    }, sendS3Handler(e2, t2) {
      let i2 = new FormData(), n = e2.signature;
      return Object.keys(n).forEach(function(e3) {
        i2.append(e3, n[e3]);
      }), i2.append("file", t2), new Promise((t3, n2) => {
        let r = new XMLHttpRequest();
        r.open("POST", e2.postEndpoint), r.onload = function() {
          if (201 == r.status) {
            var e3 = new window.DOMParser().parseFromString(r.response, "text/xml").firstChild.children[0].innerHTML;
            t3({ success: true, message: e3 });
          } else {
            var i3 = new window.DOMParser().parseFromString(r.response, "text/xml").firstChild.children[0].innerHTML;
            n2({ success: false, message: i3 + ". Request is marked as resolved when returns as status 201" });
          }
        }, r.onerror = function(e3) {
          var t4 = new window.DOMParser().parseFromString(r.response, "text/xml").firstChild.children[1].innerHTML;
          n2({ success: false, message: t4 });
        }, r.send(i2);
      });
    } };
    t.autoDiscover = false;
    return function(e2, t2, i2, n, r, o, s, a, l, u) {
      "boolean" != typeof s && (l = a, a = s, s = false);
      var d, c = "function" == typeof i2 ? i2.options : i2;
      if (e2 && e2.render && (c.render = e2.render, c.staticRenderFns = e2.staticRenderFns, c._compiled = true, r && (c.functional = true)), n && (c._scopeId = n), o ? (d = function(e3) {
        (e3 = e3 || this.$vnode && this.$vnode.ssrContext || this.parent && this.parent.$vnode && this.parent.$vnode.ssrContext) || "undefined" == typeof __VUE_SSR_CONTEXT__ || (e3 = __VUE_SSR_CONTEXT__), t2 && t2.call(this, l(e3)), e3 && e3._registeredComponents && e3._registeredComponents.add(o);
      }, c._ssrRegister = d) : t2 && (d = s ? function() {
        t2.call(this, u(this.$root.$options.shadowRoot));
      } : function(e3) {
        t2.call(this, a(e3));
      }), d)
        if (c.functional) {
          var p = c.render;
          c.render = function(e3, t3) {
            return d.call(t3), p(e3, t3);
          };
        } else {
          var h = c.beforeCreate;
          c.beforeCreate = h ? [].concat(h, d) : [d];
        }
      return i2;
    }({ render: function() {
      var e2 = this.$createElement, t2 = this._self._c || e2;
      return t2("div", { ref: "dropzoneElement", class: { "vue-dropzone dropzone": this.includeStyling }, attrs: { id: this.id } }, [this.useCustomSlot ? t2("div", { staticClass: "dz-message" }, [this._t("default", [this._v("Drop files here to upload")])], 2) : this._e()]);
    }, staticRenderFns: [] }, void 0, { props: { id: { type: String, required: true, default: "dropzone" }, options: { type: Object, required: true }, includeStyling: { type: Boolean, default: true, required: false }, awss3: { type: Object, required: false, default: null }, destroyDropzone: { type: Boolean, default: true, required: false }, duplicateCheck: { type: Boolean, default: false, required: false }, useCustomSlot: { type: Boolean, default: false, required: false } }, data: () => ({ isS3: false, isS3OverridesServerPropagation: false, wasQueueAutoProcess: true }), computed: { dropzoneSettings() {
      let e2 = { thumbnailWidth: 200, thumbnailHeight: 200 };
      return Object.keys(this.options).forEach(function(t2) {
        e2[t2] = this.options[t2];
      }, this), null !== this.awss3 && (e2.autoProcessQueue = false, this.isS3 = true, this.isS3OverridesServerPropagation = false === this.awss3.sendFileToServer, void 0 !== this.options.autoProcessQueue && (this.wasQueueAutoProcess = this.options.autoProcessQueue), this.isS3OverridesServerPropagation && (e2.url = (e3) => e3[0].s3Url)), e2;
    } }, mounted() {
      if (this.$isServer && this.hasBeenMounted)
        return;
      this.hasBeenMounted = true, this.dropzone = new t(this.$refs.dropzoneElement, this.dropzoneSettings);
      let e2 = this;
      this.dropzone.on("thumbnail", function(t2, i2) {
        e2.$emit("vdropzone-thumbnail", t2, i2);
      }), this.dropzone.on("addedfile", function(t2) {
        var i2, n;
        if (e2.duplicateCheck && this.files.length)
          for (i2 = 0, n = this.files.length; i2 < n - 1; i2++)
            this.files[i2].name === t2.name && this.files[i2].size === t2.size && this.files[i2].lastModifiedDate.toString() === t2.lastModifiedDate.toString() && (this.removeFile(t2), e2.$emit("vdropzone-duplicate-file", t2));
        e2.$emit("vdropzone-file-added", t2), e2.isS3 && e2.wasQueueAutoProcess && !t2.manuallyAdded && e2.getSignedAndUploadToS3(t2);
      }), this.dropzone.on("addedfiles", function(t2) {
        e2.$emit("vdropzone-files-added", t2);
      }), this.dropzone.on("removedfile", function(t2) {
        e2.$emit("vdropzone-removed-file", t2), t2.manuallyAdded && null !== e2.dropzone.options.maxFiles && e2.dropzone.options.maxFiles++;
      }), this.dropzone.on("success", function(t2, i2) {
        if (e2.$emit("vdropzone-success", t2, i2), e2.isS3) {
          if (e2.isS3OverridesServerPropagation) {
            var n = new window.DOMParser().parseFromString(i2, "text/xml").firstChild.children[0].innerHTML;
            e2.$emit("vdropzone-s3-upload-success", n);
          }
          e2.wasQueueAutoProcess && e2.setOption("autoProcessQueue", false);
        }
      }), this.dropzone.on("successmultiple", function(t2, i2) {
        e2.$emit("vdropzone-success-multiple", t2, i2);
      }), this.dropzone.on("error", function(t2, i2, n) {
        e2.$emit("vdropzone-error", t2, i2, n), this.isS3 && e2.$emit("vdropzone-s3-upload-error");
      }), this.dropzone.on("errormultiple", function(t2, i2, n) {
        e2.$emit("vdropzone-error-multiple", t2, i2, n);
      }), this.dropzone.on("sending", function(t2, i2, n) {
        if (e2.isS3)
          if (e2.isS3OverridesServerPropagation) {
            let e3 = t2.s3Signature;
            Object.keys(e3).forEach(function(t3) {
              n.append(t3, e3[t3]);
            });
          } else
            n.append("s3ObjectLocation", t2.s3ObjectLocation);
        e2.$emit("vdropzone-sending", t2, i2, n);
      }), this.dropzone.on("sendingmultiple", function(t2, i2, n) {
        e2.$emit("vdropzone-sending-multiple", t2, i2, n);
      }), this.dropzone.on("complete", function(t2) {
        e2.$emit("vdropzone-complete", t2);
      }), this.dropzone.on("completemultiple", function(t2) {
        e2.$emit("vdropzone-complete-multiple", t2);
      }), this.dropzone.on("canceled", function(t2) {
        e2.$emit("vdropzone-canceled", t2);
      }), this.dropzone.on("canceledmultiple", function(t2) {
        e2.$emit("vdropzone-canceled-multiple", t2);
      }), this.dropzone.on("maxfilesreached", function(t2) {
        e2.$emit("vdropzone-max-files-reached", t2);
      }), this.dropzone.on("maxfilesexceeded", function(t2) {
        e2.$emit("vdropzone-max-files-exceeded", t2);
      }), this.dropzone.on("processing", function(t2) {
        e2.$emit("vdropzone-processing", t2);
      }), this.dropzone.on("processingmultiple", function(t2) {
        e2.$emit("vdropzone-processing-multiple", t2);
      }), this.dropzone.on("uploadprogress", function(t2, i2, n) {
        e2.$emit("vdropzone-upload-progress", t2, i2, n);
      }), this.dropzone.on("totaluploadprogress", function(t2, i2, n) {
        e2.$emit("vdropzone-total-upload-progress", t2, i2, n);
      }), this.dropzone.on("reset", function() {
        e2.$emit("vdropzone-reset");
      }), this.dropzone.on("queuecomplete", function() {
        e2.$emit("vdropzone-queue-complete");
      }), this.dropzone.on("drop", function(t2) {
        e2.$emit("vdropzone-drop", t2);
      }), this.dropzone.on("dragstart", function(t2) {
        e2.$emit("vdropzone-drag-start", t2);
      }), this.dropzone.on("dragend", function(t2) {
        e2.$emit("vdropzone-drag-end", t2);
      }), this.dropzone.on("dragenter", function(t2) {
        e2.$emit("vdropzone-drag-enter", t2);
      }), this.dropzone.on("dragover", function(t2) {
        e2.$emit("vdropzone-drag-over", t2);
      }), this.dropzone.on("dragleave", function(t2) {
        e2.$emit("vdropzone-drag-leave", t2);
      }), e2.$emit("vdropzone-mounted");
    }, beforeDestroy() {
      this.destroyDropzone && this.dropzone.destroy();
    }, methods: { manuallyAddFile: function(e2, t2) {
      e2.manuallyAdded = true, this.dropzone.emit("addedfile", e2);
      let i2 = false;
      if ((t2.indexOf(".svg") > -1 || t2.indexOf(".png") > -1 || t2.indexOf(".jpg") > -1 || t2.indexOf(".jpeg") > -1 || t2.indexOf(".gif") > -1 || t2.indexOf(".webp") > -1) && (i2 = true), this.dropzone.options.createImageThumbnails && i2 && e2.size <= 1024 * this.dropzone.options.maxThumbnailFilesize * 1024) {
        t2 && this.dropzone.emit("thumbnail", e2, t2);
        for (var n = e2.previewElement.querySelectorAll("[data-dz-thumbnail]"), r = 0; r < n.length; r++)
          n[r].style.width = this.dropzoneSettings.thumbnailWidth + "px", n[r].style.height = this.dropzoneSettings.thumbnailHeight + "px", n[r].style["object-fit"] = "contain";
      }
      this.dropzone.emit("complete", e2), this.dropzone.options.maxFiles && this.dropzone.options.maxFiles--, this.dropzone.files.push(e2), this.$emit("vdropzone-file-added-manually", e2);
    }, setOption: function(e2, t2) {
      this.dropzone.options[e2] = t2;
    }, removeAllFiles: function(e2) {
      this.dropzone.removeAllFiles(e2);
    }, processQueue: function() {
      let e2 = this.dropzone;
      this.isS3 && !this.wasQueueAutoProcess ? this.getQueuedFiles().forEach((e3) => {
        this.getSignedAndUploadToS3(e3);
      }) : this.dropzone.processQueue(), this.dropzone.on("success", function() {
        e2.options.autoProcessQueue = true;
      }), this.dropzone.on("queuecomplete", function() {
        e2.options.autoProcessQueue = false;
      });
    }, init: function() {
      return this.dropzone.init();
    }, destroy: function() {
      return this.dropzone.destroy();
    }, updateTotalUploadProgress: function() {
      return this.dropzone.updateTotalUploadProgress();
    }, getFallbackForm: function() {
      return this.dropzone.getFallbackForm();
    }, getExistingFallback: function() {
      return this.dropzone.getExistingFallback();
    }, setupEventListeners: function() {
      return this.dropzone.setupEventListeners();
    }, removeEventListeners: function() {
      return this.dropzone.removeEventListeners();
    }, disable: function() {
      return this.dropzone.disable();
    }, enable: function() {
      return this.dropzone.enable();
    }, filesize: function(e2) {
      return this.dropzone.filesize(e2);
    }, accept: function(e2, t2) {
      return this.dropzone.accept(e2, t2);
    }, addFile: function(e2) {
      return this.dropzone.addFile(e2);
    }, removeFile: function(e2) {
      this.dropzone.removeFile(e2);
    }, getAcceptedFiles: function() {
      return this.dropzone.getAcceptedFiles();
    }, getRejectedFiles: function() {
      return this.dropzone.getRejectedFiles();
    }, getFilesWithStatus: function() {
      return this.dropzone.getFilesWithStatus();
    }, getQueuedFiles: function() {
      return this.dropzone.getQueuedFiles();
    }, getUploadingFiles: function() {
      return this.dropzone.getUploadingFiles();
    }, getAddedFiles: function() {
      return this.dropzone.getAddedFiles();
    }, getActiveFiles: function() {
      return this.dropzone.getActiveFiles();
    }, getSignedAndUploadToS3(e2) {
      var t2 = i.sendFile(e2, this.awss3, this.isS3OverridesServerPropagation);
      this.isS3OverridesServerPropagation ? t2.then(() => {
        setTimeout(() => this.dropzone.processFile(e2));
      }) : t2.then((t3) => {
        t3.success ? (e2.s3ObjectLocation = t3.message, setTimeout(() => this.dropzone.processFile(e2)), this.$emit("vdropzone-s3-upload-success", t3.message)) : void 0 !== t3.message ? this.$emit("vdropzone-s3-upload-error", t3.message) : this.$emit("vdropzone-s3-upload-error", "Network Error : Could not send request to AWS. (Maybe CORS error)");
      }), t2.catch((e3) => {
        alert(e3);
      });
    }, setAWSSigningURL(e2) {
      this.isS3 && (this.awss3.signingURL = e2);
    } } }, void 0, false, void 0, void 0, void 0);
  });
})(vue2Dropzone$1);
var vue2DropzoneExports = vue2Dropzone$1.exports;
const vue2Dropzone = /* @__PURE__ */ getDefaultExportFromCjs(vue2DropzoneExports);
const vue2Dropzone_min = "";
export {
  vue2Dropzone as v
};
