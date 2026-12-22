import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
const supportedModifiers = ["altKey", "metaKey", "ctrlKey", "shiftKey"];
const _sfc_main = {
  props: {
    keyEvent: {
      type: String,
      default: "keyup"
    },
    // Only for single key code:
    keyCode: {
      type: Number,
      default: null
    },
    modifiers: {
      type: Array,
      // ['shiftKey', 'ctrlKey', 'altKey', 'metaKey']
      default: () => []
    },
    preventDefault: {
      type: Boolean
    },
    // Only for multiple key codes:
    multipleKeys: {
      type: Array,
      default: () => []
    }
  },
  data: () => ({
    keyListeners: []
  }),
  mounted() {
    this.setupListeners();
  },
  destroyed() {
    for (const { expectedEvent, listener } of this.keyListeners) {
      window.removeEventListener(expectedEvent, listener);
    }
  },
  methods: {
    /** Initial Setup of the listeners */
    /** ****************************** */
    setupListeners() {
      const expectedEvent = {
        keyEvent: this.keyEvent,
        // If single:
        keyCode: this.keyCode,
        preventDefault: this.preventDefault,
        modifiers: this.modifiers,
        // If multiple:
        multipleKeys: this.multipleKeys
      };
      this.addEventListener(expectedEvent);
    },
    addEventListener(expectedEvent) {
      let listener = this.eventHandler(expectedEvent);
      window.addEventListener(expectedEvent.keyEvent, listener);
      this.keyListeners.push({ expectedEvent, listener });
    },
    /** Handling per keypress event */
    /** *************************** */
    eventHandler(expectedEvent) {
      return (event) => {
        const emitResponse = (emitEvent, message) => {
          this.$emit(emitEvent, {
            event,
            expectedEvent,
            message
          });
        };
        emitResponse("any", "Any key was pressed.");
        const inMultipleKeysMode = expectedEvent.multipleKeys.length > 0;
        const inAnyKeyMode = !expectedEvent.keyCode && !inMultipleKeysMode;
        if (inAnyKeyMode) {
          emitResponse("success", "Any key was pressed.");
          return;
        }
        let expectedInputs = [expectedEvent];
        if (inMultipleKeysMode) {
          expectedInputs = expectedEvent.multipleKeys;
        }
        for (const expectedInput of expectedInputs) {
          const correctKeyPressed = expectedInput.keyCode === event.keyCode;
          if (!correctKeyPressed)
            continue;
          let hasModifiers = expectedInput.modifiers.length > 0;
          if (hasModifiers) {
            const modifiersPressed = supportedModifiers.every(
              (x) => event[x] == (expectedInput.modifiers.indexOf(x) !== -1)
            );
            if (!modifiersPressed)
              continue;
          }
          if (expectedEvent.preventDefault) {
            event.preventDefault();
          }
          emitResponse("success", "Correct key(s) pressed.");
          return;
        }
        emitResponse("wrong", "Wrong key(s) pressed.");
      };
    }
  },
  render: () => null
};
const _sfc_render = null;
const _sfc_staticRenderFns = null;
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
const Keypress = __component__.exports;
export {
  Keypress as K
};
