import { f as findMethod, d as destinationForMethod } from "./paymentDestination-94e46bd8.js";
import PersonForm from "./form-b908990b.js";
import { l as locale, _ as _default, h as hooks } from "./index-9013fab9.js";
import { c as commonjsGlobal } from "./index-2203e924.js";
import { c as commonjsRequire } from "./_commonjs-dynamic-modules-58f2b0ec.js";
import { c as calculateRowItem } from "./functions-fb58c2e1.js";
import { f as functions } from "./functions-0f200c6c.js";
import { a as mapState } from "./vuex-5d38ee4a.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { S as SaleNoteOptions } from "./options-60c378da.js";
import "./vue-clipboard-4d1accef.js";
import "./vue.esm-79369350.js";
import "./QrApiTemplate-9f0b1137.js";
import "./WhatsappEvolutionSend-28af4a51.js";
import "./whatsappEvolution-04beb65a.js";
var moment = { exports: {} };
var hasRequiredMoment;
function requireMoment() {
  if (hasRequiredMoment)
    return moment.exports;
  hasRequiredMoment = 1;
  (function(module, exports) {
    (function(global, factory) {
      module.exports = factory();
    })(commonjsGlobal, function() {
      var hookCallback;
      function hooks2() {
        return hookCallback.apply(null, arguments);
      }
      function setHookCallback(callback) {
        hookCallback = callback;
      }
      function isArray(input) {
        return input instanceof Array || Object.prototype.toString.call(input) === "[object Array]";
      }
      function isObject(input) {
        return input != null && Object.prototype.toString.call(input) === "[object Object]";
      }
      function hasOwnProp(a, b) {
        return Object.prototype.hasOwnProperty.call(a, b);
      }
      function isObjectEmpty(obj) {
        if (Object.getOwnPropertyNames) {
          return Object.getOwnPropertyNames(obj).length === 0;
        } else {
          var k;
          for (k in obj) {
            if (hasOwnProp(obj, k)) {
              return false;
            }
          }
          return true;
        }
      }
      function isUndefined(input) {
        return input === void 0;
      }
      function isNumber(input) {
        return typeof input === "number" || Object.prototype.toString.call(input) === "[object Number]";
      }
      function isDate(input) {
        return input instanceof Date || Object.prototype.toString.call(input) === "[object Date]";
      }
      function map(arr, fn) {
        var res = [], i, arrLen = arr.length;
        for (i = 0; i < arrLen; ++i) {
          res.push(fn(arr[i], i));
        }
        return res;
      }
      function extend(a, b) {
        for (var i in b) {
          if (hasOwnProp(b, i)) {
            a[i] = b[i];
          }
        }
        if (hasOwnProp(b, "toString")) {
          a.toString = b.toString;
        }
        if (hasOwnProp(b, "valueOf")) {
          a.valueOf = b.valueOf;
        }
        return a;
      }
      function createUTC(input, format2, locale3, strict) {
        return createLocalOrUTC(input, format2, locale3, strict, true).utc();
      }
      function defaultParsingFlags() {
        return {
          empty: false,
          unusedTokens: [],
          unusedInput: [],
          overflow: -2,
          charsLeftOver: 0,
          nullInput: false,
          invalidEra: null,
          invalidMonth: null,
          invalidFormat: false,
          userInvalidated: false,
          iso: false,
          parsedDateParts: [],
          era: null,
          meridiem: null,
          rfc2822: false,
          weekdayMismatch: false
        };
      }
      function getParsingFlags(m) {
        if (m._pf == null) {
          m._pf = defaultParsingFlags();
        }
        return m._pf;
      }
      var some;
      if (Array.prototype.some) {
        some = Array.prototype.some;
      } else {
        some = function(fun) {
          var t = Object(this), len = t.length >>> 0, i;
          for (i = 0; i < len; i++) {
            if (i in t && fun.call(this, t[i], i, t)) {
              return true;
            }
          }
          return false;
        };
      }
      function isValid(m) {
        var flags = null, parsedParts = false, isNowValid = m._d && !isNaN(m._d.getTime());
        if (isNowValid) {
          flags = getParsingFlags(m);
          parsedParts = some.call(flags.parsedDateParts, function(i) {
            return i != null;
          });
          isNowValid = flags.overflow < 0 && !flags.empty && !flags.invalidEra && !flags.invalidMonth && !flags.invalidWeekday && !flags.weekdayMismatch && !flags.nullInput && !flags.invalidFormat && !flags.userInvalidated && (!flags.meridiem || flags.meridiem && parsedParts);
          if (m._strict) {
            isNowValid = isNowValid && flags.charsLeftOver === 0 && flags.unusedTokens.length === 0 && flags.bigHour === void 0;
          }
        }
        if (Object.isFrozen == null || !Object.isFrozen(m)) {
          m._isValid = isNowValid;
        } else {
          return isNowValid;
        }
        return m._isValid;
      }
      function createInvalid(flags) {
        var m = createUTC(NaN);
        if (flags != null) {
          extend(getParsingFlags(m), flags);
        } else {
          getParsingFlags(m).userInvalidated = true;
        }
        return m;
      }
      var momentProperties = hooks2.momentProperties = [], updateInProgress = false;
      function copyConfig(to2, from2) {
        var i, prop, val, momentPropertiesLen = momentProperties.length;
        if (!isUndefined(from2._isAMomentObject)) {
          to2._isAMomentObject = from2._isAMomentObject;
        }
        if (!isUndefined(from2._i)) {
          to2._i = from2._i;
        }
        if (!isUndefined(from2._f)) {
          to2._f = from2._f;
        }
        if (!isUndefined(from2._l)) {
          to2._l = from2._l;
        }
        if (!isUndefined(from2._strict)) {
          to2._strict = from2._strict;
        }
        if (!isUndefined(from2._tzm)) {
          to2._tzm = from2._tzm;
        }
        if (!isUndefined(from2._isUTC)) {
          to2._isUTC = from2._isUTC;
        }
        if (!isUndefined(from2._offset)) {
          to2._offset = from2._offset;
        }
        if (!isUndefined(from2._pf)) {
          to2._pf = getParsingFlags(from2);
        }
        if (!isUndefined(from2._locale)) {
          to2._locale = from2._locale;
        }
        if (momentPropertiesLen > 0) {
          for (i = 0; i < momentPropertiesLen; i++) {
            prop = momentProperties[i];
            val = from2[prop];
            if (!isUndefined(val)) {
              to2[prop] = val;
            }
          }
        }
        return to2;
      }
      function Moment(config) {
        copyConfig(this, config);
        this._d = new Date(config._d != null ? config._d.getTime() : NaN);
        if (!this.isValid()) {
          this._d = /* @__PURE__ */ new Date(NaN);
        }
        if (updateInProgress === false) {
          updateInProgress = true;
          hooks2.updateOffset(this);
          updateInProgress = false;
        }
      }
      function isMoment(obj) {
        return obj instanceof Moment || obj != null && obj._isAMomentObject != null;
      }
      function warn(msg) {
        if (hooks2.suppressDeprecationWarnings === false && typeof console !== "undefined" && console.warn) {
          console.warn("Deprecation warning: " + msg);
        }
      }
      function deprecate(msg, fn) {
        var firstTime = true;
        return extend(function() {
          if (hooks2.deprecationHandler != null) {
            hooks2.deprecationHandler(null, msg);
          }
          if (firstTime) {
            var args = [], arg, i, key, argLen = arguments.length;
            for (i = 0; i < argLen; i++) {
              arg = "";
              if (typeof arguments[i] === "object") {
                arg += "\n[" + i + "] ";
                for (key in arguments[0]) {
                  if (hasOwnProp(arguments[0], key)) {
                    arg += key + ": " + arguments[0][key] + ", ";
                  }
                }
                arg = arg.slice(0, -2);
              } else {
                arg = arguments[i];
              }
              args.push(arg);
            }
            warn(
              msg + "\nArguments: " + Array.prototype.slice.call(args).join("") + "\n" + new Error().stack
            );
            firstTime = false;
          }
          return fn.apply(this, arguments);
        }, fn);
      }
      var deprecations = {};
      function deprecateSimple(name, msg) {
        if (hooks2.deprecationHandler != null) {
          hooks2.deprecationHandler(name, msg);
        }
        if (!deprecations[name]) {
          warn(msg);
          deprecations[name] = true;
        }
      }
      hooks2.suppressDeprecationWarnings = false;
      hooks2.deprecationHandler = null;
      function isFunction(input) {
        return typeof Function !== "undefined" && input instanceof Function || Object.prototype.toString.call(input) === "[object Function]";
      }
      function set(config) {
        var prop, i;
        for (i in config) {
          if (hasOwnProp(config, i)) {
            prop = config[i];
            if (isFunction(prop)) {
              this[i] = prop;
            } else {
              this["_" + i] = prop;
            }
          }
        }
        this._config = config;
        this._dayOfMonthOrdinalParseLenient = new RegExp(
          (this._dayOfMonthOrdinalParse.source || this._ordinalParse.source) + "|" + /\d{1,2}/.source
        );
      }
      function mergeConfigs(parentConfig, childConfig) {
        var res = extend({}, parentConfig), prop;
        for (prop in childConfig) {
          if (hasOwnProp(childConfig, prop)) {
            if (isObject(parentConfig[prop]) && isObject(childConfig[prop])) {
              res[prop] = {};
              extend(res[prop], parentConfig[prop]);
              extend(res[prop], childConfig[prop]);
            } else if (childConfig[prop] != null) {
              res[prop] = childConfig[prop];
            } else {
              delete res[prop];
            }
          }
        }
        for (prop in parentConfig) {
          if (hasOwnProp(parentConfig, prop) && !hasOwnProp(childConfig, prop) && isObject(parentConfig[prop])) {
            res[prop] = extend({}, res[prop]);
          }
        }
        return res;
      }
      function Locale(config) {
        if (config != null) {
          this.set(config);
        }
      }
      var keys;
      if (Object.keys) {
        keys = Object.keys;
      } else {
        keys = function(obj) {
          var i, res = [];
          for (i in obj) {
            if (hasOwnProp(obj, i)) {
              res.push(i);
            }
          }
          return res;
        };
      }
      var defaultCalendar = {
        sameDay: "[Today at] LT",
        nextDay: "[Tomorrow at] LT",
        nextWeek: "dddd [at] LT",
        lastDay: "[Yesterday at] LT",
        lastWeek: "[Last] dddd [at] LT",
        sameElse: "L"
      };
      function calendar(key, mom, now2) {
        var output = this._calendar[key] || this._calendar["sameElse"];
        return isFunction(output) ? output.call(mom, now2) : output;
      }
      function zeroFill(number, targetLength, forceSign) {
        var absNumber = "" + Math.abs(number), zerosToFill = targetLength - absNumber.length, sign2 = number >= 0;
        return (sign2 ? forceSign ? "+" : "" : "-") + Math.pow(10, Math.max(0, zerosToFill)).toString().substr(1) + absNumber;
      }
      var formattingTokens = /(\[[^\[]*\])|(\\)?([Hh]mm(ss)?|Mo|MM?M?M?|Do|DDDo|DD?D?D?|ddd?d?|do?|w[o|w]?|W[o|W]?|Qo?|N{1,5}|YYYYYY|YYYYY|YYYY|YY|y{2,4}|yo?|gg(ggg?)?|GG(GGG?)?|e|E|a|A|hh?|HH?|kk?|mm?|ss?|S{1,9}|x|X|zz?|ZZ?|.)/g, localFormattingTokens = /(\[[^\[]*\])|(\\)?(LTS|LT|LL?L?L?|l{1,4})/g, formatFunctions = {}, formatTokenFunctions = {};
      function addFormatToken(token2, padded, ordinal2, callback) {
        var func = callback;
        if (typeof callback === "string") {
          func = function() {
            return this[callback]();
          };
        }
        if (token2) {
          formatTokenFunctions[token2] = func;
        }
        if (padded) {
          formatTokenFunctions[padded[0]] = function() {
            return zeroFill(func.apply(this, arguments), padded[1], padded[2]);
          };
        }
        if (ordinal2) {
          formatTokenFunctions[ordinal2] = function() {
            return this.localeData().ordinal(
              func.apply(this, arguments),
              token2
            );
          };
        }
      }
      function removeFormattingTokens(input) {
        if (input.match(/\[[\s\S]/)) {
          return input.replace(/^\[|\]$/g, "");
        }
        return input.replace(/\\/g, "");
      }
      function makeFormatFunction(format2) {
        var array = format2.match(formattingTokens), i, length;
        for (i = 0, length = array.length; i < length; i++) {
          if (formatTokenFunctions[array[i]]) {
            array[i] = formatTokenFunctions[array[i]];
          } else {
            array[i] = removeFormattingTokens(array[i]);
          }
        }
        return function(mom) {
          var output = "", i2;
          for (i2 = 0; i2 < length; i2++) {
            output += isFunction(array[i2]) ? array[i2].call(mom, format2) : array[i2];
          }
          return output;
        };
      }
      function formatMoment(m, format2) {
        if (!m.isValid()) {
          return m.localeData().invalidDate();
        }
        format2 = expandFormat(format2, m.localeData());
        formatFunctions[format2] = formatFunctions[format2] || makeFormatFunction(format2);
        return formatFunctions[format2](m);
      }
      function expandFormat(format2, locale3) {
        var i = 5;
        function replaceLongDateFormatTokens(input) {
          return locale3.longDateFormat(input) || input;
        }
        localFormattingTokens.lastIndex = 0;
        while (i >= 0 && localFormattingTokens.test(format2)) {
          format2 = format2.replace(
            localFormattingTokens,
            replaceLongDateFormatTokens
          );
          localFormattingTokens.lastIndex = 0;
          i -= 1;
        }
        return format2;
      }
      var defaultLongDateFormat = {
        LTS: "h:mm:ss A",
        LT: "h:mm A",
        L: "MM/DD/YYYY",
        LL: "MMMM D, YYYY",
        LLL: "MMMM D, YYYY h:mm A",
        LLLL: "dddd, MMMM D, YYYY h:mm A"
      };
      function longDateFormat(key) {
        var format2 = this._longDateFormat[key], formatUpper = this._longDateFormat[key.toUpperCase()];
        if (format2 || !formatUpper) {
          return format2;
        }
        this._longDateFormat[key] = formatUpper.match(formattingTokens).map(function(tok) {
          if (tok === "MMMM" || tok === "MM" || tok === "DD" || tok === "dddd") {
            return tok.slice(1);
          }
          return tok;
        }).join("");
        return this._longDateFormat[key];
      }
      var defaultInvalidDate = "Invalid date";
      function invalidDate() {
        return this._invalidDate;
      }
      var defaultOrdinal = "%d", defaultDayOfMonthOrdinalParse = /\d{1,2}/;
      function ordinal(number) {
        return this._ordinal.replace("%d", number);
      }
      var defaultRelativeTime = {
        future: "in %s",
        past: "%s ago",
        s: "a few seconds",
        ss: "%d seconds",
        m: "a minute",
        mm: "%d minutes",
        h: "an hour",
        hh: "%d hours",
        d: "a day",
        dd: "%d days",
        w: "a week",
        ww: "%d weeks",
        M: "a month",
        MM: "%d months",
        y: "a year",
        yy: "%d years"
      };
      function relativeTime(number, withoutSuffix, string, isFuture) {
        var output = this._relativeTime[string];
        return isFunction(output) ? output(number, withoutSuffix, string, isFuture) : output.replace(/%d/i, number);
      }
      function pastFuture(diff2, output) {
        var format2 = this._relativeTime[diff2 > 0 ? "future" : "past"];
        return isFunction(format2) ? format2(output) : format2.replace(/%s/i, output);
      }
      var aliases = {
        D: "date",
        dates: "date",
        date: "date",
        d: "day",
        days: "day",
        day: "day",
        e: "weekday",
        weekdays: "weekday",
        weekday: "weekday",
        E: "isoWeekday",
        isoweekdays: "isoWeekday",
        isoweekday: "isoWeekday",
        DDD: "dayOfYear",
        dayofyears: "dayOfYear",
        dayofyear: "dayOfYear",
        h: "hour",
        hours: "hour",
        hour: "hour",
        ms: "millisecond",
        milliseconds: "millisecond",
        millisecond: "millisecond",
        m: "minute",
        minutes: "minute",
        minute: "minute",
        M: "month",
        months: "month",
        month: "month",
        Q: "quarter",
        quarters: "quarter",
        quarter: "quarter",
        s: "second",
        seconds: "second",
        second: "second",
        gg: "weekYear",
        weekyears: "weekYear",
        weekyear: "weekYear",
        GG: "isoWeekYear",
        isoweekyears: "isoWeekYear",
        isoweekyear: "isoWeekYear",
        w: "week",
        weeks: "week",
        week: "week",
        W: "isoWeek",
        isoweeks: "isoWeek",
        isoweek: "isoWeek",
        y: "year",
        years: "year",
        year: "year"
      };
      function normalizeUnits(units) {
        return typeof units === "string" ? aliases[units] || aliases[units.toLowerCase()] : void 0;
      }
      function normalizeObjectUnits(inputObject) {
        var normalizedInput = {}, normalizedProp, prop;
        for (prop in inputObject) {
          if (hasOwnProp(inputObject, prop)) {
            normalizedProp = normalizeUnits(prop);
            if (normalizedProp) {
              normalizedInput[normalizedProp] = inputObject[prop];
            }
          }
        }
        return normalizedInput;
      }
      var priorities = {
        date: 9,
        day: 11,
        weekday: 11,
        isoWeekday: 11,
        dayOfYear: 4,
        hour: 13,
        millisecond: 16,
        minute: 14,
        month: 8,
        quarter: 7,
        second: 15,
        weekYear: 1,
        isoWeekYear: 1,
        week: 5,
        isoWeek: 5,
        year: 1
      };
      function getPrioritizedUnits(unitsObj) {
        var units = [], u;
        for (u in unitsObj) {
          if (hasOwnProp(unitsObj, u)) {
            units.push({ unit: u, priority: priorities[u] });
          }
        }
        units.sort(function(a, b) {
          return a.priority - b.priority;
        });
        return units;
      }
      var match1 = /\d/, match2 = /\d\d/, match3 = /\d{3}/, match4 = /\d{4}/, match6 = /[+-]?\d{6}/, match1to2 = /\d\d?/, match3to4 = /\d\d\d\d?/, match5to6 = /\d\d\d\d\d\d?/, match1to3 = /\d{1,3}/, match1to4 = /\d{1,4}/, match1to6 = /[+-]?\d{1,6}/, matchUnsigned = /\d+/, matchSigned = /[+-]?\d+/, matchOffset = /Z|[+-]\d\d:?\d\d/gi, matchShortOffset = /Z|[+-]\d\d(?::?\d\d)?/gi, matchTimestamp = /[+-]?\d+(\.\d{1,3})?/, matchWord = /[0-9]{0,256}['a-z\u00A0-\u05FF\u0700-\uD7FF\uF900-\uFDCF\uFDF0-\uFF07\uFF10-\uFFEF]{1,256}|[\u0600-\u06FF\/]{1,256}(\s*?[\u0600-\u06FF]{1,256}){1,2}/i, match1to2NoLeadingZero = /^[1-9]\d?/, match1to2HasZero = /^([1-9]\d|\d)/, regexes;
      regexes = {};
      function addRegexToken(token2, regex, strictRegex) {
        regexes[token2] = isFunction(regex) ? regex : function(isStrict, localeData2) {
          return isStrict && strictRegex ? strictRegex : regex;
        };
      }
      function getParseRegexForToken(token2, config) {
        if (!hasOwnProp(regexes, token2)) {
          return new RegExp(unescapeFormat(token2));
        }
        return regexes[token2](config._strict, config._locale);
      }
      function unescapeFormat(s) {
        return regexEscape(
          s.replace("\\", "").replace(
            /\\(\[)|\\(\])|\[([^\]\[]*)\]|\\(.)/g,
            function(matched, p1, p2, p3, p4) {
              return p1 || p2 || p3 || p4;
            }
          )
        );
      }
      function regexEscape(s) {
        return s.replace(/[-\/\\^$*+?.()|[\]{}]/g, "\\$&");
      }
      function absFloor(number) {
        if (number < 0) {
          return Math.ceil(number) || 0;
        } else {
          return Math.floor(number);
        }
      }
      function toInt(argumentForCoercion) {
        var coercedNumber = +argumentForCoercion, value = 0;
        if (coercedNumber !== 0 && isFinite(coercedNumber)) {
          value = absFloor(coercedNumber);
        }
        return value;
      }
      var tokens = {};
      function addParseToken(token2, callback) {
        var i, func = callback, tokenLen;
        if (typeof token2 === "string") {
          token2 = [token2];
        }
        if (isNumber(callback)) {
          func = function(input, array) {
            array[callback] = toInt(input);
          };
        }
        tokenLen = token2.length;
        for (i = 0; i < tokenLen; i++) {
          tokens[token2[i]] = func;
        }
      }
      function addWeekParseToken(token2, callback) {
        addParseToken(token2, function(input, array, config, token3) {
          config._w = config._w || {};
          callback(input, config._w, config, token3);
        });
      }
      function addTimeToArrayFromToken(token2, input, config) {
        if (input != null && hasOwnProp(tokens, token2)) {
          tokens[token2](input, config._a, config, token2);
        }
      }
      function isLeapYear(year) {
        return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
      }
      var YEAR = 0, MONTH = 1, DATE = 2, HOUR = 3, MINUTE = 4, SECOND = 5, MILLISECOND = 6, WEEK = 7, WEEKDAY = 8;
      addFormatToken("Y", 0, 0, function() {
        var y = this.year();
        return y <= 9999 ? zeroFill(y, 4) : "+" + y;
      });
      addFormatToken(0, ["YY", 2], 0, function() {
        return this.year() % 100;
      });
      addFormatToken(0, ["YYYY", 4], 0, "year");
      addFormatToken(0, ["YYYYY", 5], 0, "year");
      addFormatToken(0, ["YYYYYY", 6, true], 0, "year");
      addRegexToken("Y", matchSigned);
      addRegexToken("YY", match1to2, match2);
      addRegexToken("YYYY", match1to4, match4);
      addRegexToken("YYYYY", match1to6, match6);
      addRegexToken("YYYYYY", match1to6, match6);
      addParseToken(["YYYYY", "YYYYYY"], YEAR);
      addParseToken("YYYY", function(input, array) {
        array[YEAR] = input.length === 2 ? hooks2.parseTwoDigitYear(input) : toInt(input);
      });
      addParseToken("YY", function(input, array) {
        array[YEAR] = hooks2.parseTwoDigitYear(input);
      });
      addParseToken("Y", function(input, array) {
        array[YEAR] = parseInt(input, 10);
      });
      function daysInYear(year) {
        return isLeapYear(year) ? 366 : 365;
      }
      hooks2.parseTwoDigitYear = function(input) {
        return toInt(input) + (toInt(input) > 68 ? 1900 : 2e3);
      };
      var getSetYear = makeGetSet("FullYear", true);
      function getIsLeapYear() {
        return isLeapYear(this.year());
      }
      function makeGetSet(unit, keepTime) {
        return function(value) {
          if (value != null) {
            set$1(this, unit, value);
            hooks2.updateOffset(this, keepTime);
            return this;
          } else {
            return get(this, unit);
          }
        };
      }
      function get(mom, unit) {
        if (!mom.isValid()) {
          return NaN;
        }
        var d = mom._d, isUTC = mom._isUTC;
        switch (unit) {
          case "Milliseconds":
            return isUTC ? d.getUTCMilliseconds() : d.getMilliseconds();
          case "Seconds":
            return isUTC ? d.getUTCSeconds() : d.getSeconds();
          case "Minutes":
            return isUTC ? d.getUTCMinutes() : d.getMinutes();
          case "Hours":
            return isUTC ? d.getUTCHours() : d.getHours();
          case "Date":
            return isUTC ? d.getUTCDate() : d.getDate();
          case "Day":
            return isUTC ? d.getUTCDay() : d.getDay();
          case "Month":
            return isUTC ? d.getUTCMonth() : d.getMonth();
          case "FullYear":
            return isUTC ? d.getUTCFullYear() : d.getFullYear();
          default:
            return NaN;
        }
      }
      function set$1(mom, unit, value) {
        var d, isUTC, year, month, date;
        if (!mom.isValid() || isNaN(value)) {
          return;
        }
        d = mom._d;
        isUTC = mom._isUTC;
        switch (unit) {
          case "Milliseconds":
            return void (isUTC ? d.setUTCMilliseconds(value) : d.setMilliseconds(value));
          case "Seconds":
            return void (isUTC ? d.setUTCSeconds(value) : d.setSeconds(value));
          case "Minutes":
            return void (isUTC ? d.setUTCMinutes(value) : d.setMinutes(value));
          case "Hours":
            return void (isUTC ? d.setUTCHours(value) : d.setHours(value));
          case "Date":
            return void (isUTC ? d.setUTCDate(value) : d.setDate(value));
          case "FullYear":
            break;
          default:
            return;
        }
        year = value;
        month = mom.month();
        date = mom.date();
        date = date === 29 && month === 1 && !isLeapYear(year) ? 28 : date;
        void (isUTC ? d.setUTCFullYear(year, month, date) : d.setFullYear(year, month, date));
      }
      function stringGet(units) {
        units = normalizeUnits(units);
        if (isFunction(this[units])) {
          return this[units]();
        }
        return this;
      }
      function stringSet(units, value) {
        if (typeof units === "object") {
          units = normalizeObjectUnits(units);
          var prioritized = getPrioritizedUnits(units), i, prioritizedLen = prioritized.length;
          for (i = 0; i < prioritizedLen; i++) {
            this[prioritized[i].unit](units[prioritized[i].unit]);
          }
        } else {
          units = normalizeUnits(units);
          if (isFunction(this[units])) {
            return this[units](value);
          }
        }
        return this;
      }
      function mod(n, x) {
        return (n % x + x) % x;
      }
      var indexOf;
      if (Array.prototype.indexOf) {
        indexOf = Array.prototype.indexOf;
      } else {
        indexOf = function(o) {
          var i;
          for (i = 0; i < this.length; ++i) {
            if (this[i] === o) {
              return i;
            }
          }
          return -1;
        };
      }
      function daysInMonth(year, month) {
        if (isNaN(year) || isNaN(month)) {
          return NaN;
        }
        var modMonth = mod(month, 12);
        year += (month - modMonth) / 12;
        return modMonth === 1 ? isLeapYear(year) ? 29 : 28 : 31 - modMonth % 7 % 2;
      }
      addFormatToken("M", ["MM", 2], "Mo", function() {
        return this.month() + 1;
      });
      addFormatToken("MMM", 0, 0, function(format2) {
        return this.localeData().monthsShort(this, format2);
      });
      addFormatToken("MMMM", 0, 0, function(format2) {
        return this.localeData().months(this, format2);
      });
      addRegexToken("M", match1to2, match1to2NoLeadingZero);
      addRegexToken("MM", match1to2, match2);
      addRegexToken("MMM", function(isStrict, locale3) {
        return locale3.monthsShortRegex(isStrict);
      });
      addRegexToken("MMMM", function(isStrict, locale3) {
        return locale3.monthsRegex(isStrict);
      });
      addParseToken(["M", "MM"], function(input, array) {
        array[MONTH] = toInt(input) - 1;
      });
      addParseToken(["MMM", "MMMM"], function(input, array, config, token2) {
        var month = config._locale.monthsParse(input, token2, config._strict);
        if (month != null) {
          array[MONTH] = month;
        } else {
          getParsingFlags(config).invalidMonth = input;
        }
      });
      var defaultLocaleMonths = "January_February_March_April_May_June_July_August_September_October_November_December".split(
        "_"
      ), defaultLocaleMonthsShort = "Jan_Feb_Mar_Apr_May_Jun_Jul_Aug_Sep_Oct_Nov_Dec".split("_"), MONTHS_IN_FORMAT = /D[oD]?(\[[^\[\]]*\]|\s)+MMMM?/, defaultMonthsShortRegex = matchWord, defaultMonthsRegex = matchWord;
      function localeMonths(m, format2) {
        if (!m) {
          return isArray(this._months) ? this._months : this._months["standalone"];
        }
        return isArray(this._months) ? this._months[m.month()] : this._months[(this._months.isFormat || MONTHS_IN_FORMAT).test(format2) ? "format" : "standalone"][m.month()];
      }
      function localeMonthsShort(m, format2) {
        if (!m) {
          return isArray(this._monthsShort) ? this._monthsShort : this._monthsShort["standalone"];
        }
        return isArray(this._monthsShort) ? this._monthsShort[m.month()] : this._monthsShort[MONTHS_IN_FORMAT.test(format2) ? "format" : "standalone"][m.month()];
      }
      function handleStrictParse(monthName, format2, strict) {
        var i, ii, mom, llc = monthName.toLocaleLowerCase();
        if (!this._monthsParse) {
          this._monthsParse = [];
          this._longMonthsParse = [];
          this._shortMonthsParse = [];
          for (i = 0; i < 12; ++i) {
            mom = createUTC([2e3, i]);
            this._shortMonthsParse[i] = this.monthsShort(
              mom,
              ""
            ).toLocaleLowerCase();
            this._longMonthsParse[i] = this.months(mom, "").toLocaleLowerCase();
          }
        }
        if (strict) {
          if (format2 === "MMM") {
            ii = indexOf.call(this._shortMonthsParse, llc);
            return ii !== -1 ? ii : null;
          } else {
            ii = indexOf.call(this._longMonthsParse, llc);
            return ii !== -1 ? ii : null;
          }
        } else {
          if (format2 === "MMM") {
            ii = indexOf.call(this._shortMonthsParse, llc);
            if (ii !== -1) {
              return ii;
            }
            ii = indexOf.call(this._longMonthsParse, llc);
            return ii !== -1 ? ii : null;
          } else {
            ii = indexOf.call(this._longMonthsParse, llc);
            if (ii !== -1) {
              return ii;
            }
            ii = indexOf.call(this._shortMonthsParse, llc);
            return ii !== -1 ? ii : null;
          }
        }
      }
      function localeMonthsParse(monthName, format2, strict) {
        var i, mom, regex;
        if (this._monthsParseExact) {
          return handleStrictParse.call(this, monthName, format2, strict);
        }
        if (!this._monthsParse) {
          this._monthsParse = [];
          this._longMonthsParse = [];
          this._shortMonthsParse = [];
        }
        for (i = 0; i < 12; i++) {
          mom = createUTC([2e3, i]);
          if (strict && !this._longMonthsParse[i]) {
            this._longMonthsParse[i] = new RegExp(
              "^" + this.months(mom, "").replace(".", "") + "$",
              "i"
            );
            this._shortMonthsParse[i] = new RegExp(
              "^" + this.monthsShort(mom, "").replace(".", "") + "$",
              "i"
            );
          }
          if (!strict && !this._monthsParse[i]) {
            regex = "^" + this.months(mom, "") + "|^" + this.monthsShort(mom, "");
            this._monthsParse[i] = new RegExp(regex.replace(".", ""), "i");
          }
          if (strict && format2 === "MMMM" && this._longMonthsParse[i].test(monthName)) {
            return i;
          } else if (strict && format2 === "MMM" && this._shortMonthsParse[i].test(monthName)) {
            return i;
          } else if (!strict && this._monthsParse[i].test(monthName)) {
            return i;
          }
        }
      }
      function setMonth(mom, value) {
        if (!mom.isValid()) {
          return mom;
        }
        if (typeof value === "string") {
          if (/^\d+$/.test(value)) {
            value = toInt(value);
          } else {
            value = mom.localeData().monthsParse(value);
            if (!isNumber(value)) {
              return mom;
            }
          }
        }
        var month = value, date = mom.date();
        date = date < 29 ? date : Math.min(date, daysInMonth(mom.year(), month));
        void (mom._isUTC ? mom._d.setUTCMonth(month, date) : mom._d.setMonth(month, date));
        return mom;
      }
      function getSetMonth(value) {
        if (value != null) {
          setMonth(this, value);
          hooks2.updateOffset(this, true);
          return this;
        } else {
          return get(this, "Month");
        }
      }
      function getDaysInMonth() {
        return daysInMonth(this.year(), this.month());
      }
      function monthsShortRegex(isStrict) {
        if (this._monthsParseExact) {
          if (!hasOwnProp(this, "_monthsRegex")) {
            computeMonthsParse.call(this);
          }
          if (isStrict) {
            return this._monthsShortStrictRegex;
          } else {
            return this._monthsShortRegex;
          }
        } else {
          if (!hasOwnProp(this, "_monthsShortRegex")) {
            this._monthsShortRegex = defaultMonthsShortRegex;
          }
          return this._monthsShortStrictRegex && isStrict ? this._monthsShortStrictRegex : this._monthsShortRegex;
        }
      }
      function monthsRegex(isStrict) {
        if (this._monthsParseExact) {
          if (!hasOwnProp(this, "_monthsRegex")) {
            computeMonthsParse.call(this);
          }
          if (isStrict) {
            return this._monthsStrictRegex;
          } else {
            return this._monthsRegex;
          }
        } else {
          if (!hasOwnProp(this, "_monthsRegex")) {
            this._monthsRegex = defaultMonthsRegex;
          }
          return this._monthsStrictRegex && isStrict ? this._monthsStrictRegex : this._monthsRegex;
        }
      }
      function computeMonthsParse() {
        function cmpLenRev(a, b) {
          return b.length - a.length;
        }
        var shortPieces = [], longPieces = [], mixedPieces = [], i, mom, shortP, longP;
        for (i = 0; i < 12; i++) {
          mom = createUTC([2e3, i]);
          shortP = regexEscape(this.monthsShort(mom, ""));
          longP = regexEscape(this.months(mom, ""));
          shortPieces.push(shortP);
          longPieces.push(longP);
          mixedPieces.push(longP);
          mixedPieces.push(shortP);
        }
        shortPieces.sort(cmpLenRev);
        longPieces.sort(cmpLenRev);
        mixedPieces.sort(cmpLenRev);
        this._monthsRegex = new RegExp("^(" + mixedPieces.join("|") + ")", "i");
        this._monthsShortRegex = this._monthsRegex;
        this._monthsStrictRegex = new RegExp(
          "^(" + longPieces.join("|") + ")",
          "i"
        );
        this._monthsShortStrictRegex = new RegExp(
          "^(" + shortPieces.join("|") + ")",
          "i"
        );
      }
      function createDate(y, m, d, h, M, s, ms) {
        var date;
        if (y < 100 && y >= 0) {
          date = new Date(y + 400, m, d, h, M, s, ms);
          if (isFinite(date.getFullYear())) {
            date.setFullYear(y);
          }
        } else {
          date = new Date(y, m, d, h, M, s, ms);
        }
        return date;
      }
      function createUTCDate(y) {
        var date, args;
        if (y < 100 && y >= 0) {
          args = Array.prototype.slice.call(arguments);
          args[0] = y + 400;
          date = new Date(Date.UTC.apply(null, args));
          if (isFinite(date.getUTCFullYear())) {
            date.setUTCFullYear(y);
          }
        } else {
          date = new Date(Date.UTC.apply(null, arguments));
        }
        return date;
      }
      function firstWeekOffset(year, dow, doy) {
        var fwd = 7 + dow - doy, fwdlw = (7 + createUTCDate(year, 0, fwd).getUTCDay() - dow) % 7;
        return -fwdlw + fwd - 1;
      }
      function dayOfYearFromWeeks(year, week, weekday, dow, doy) {
        var localWeekday = (7 + weekday - dow) % 7, weekOffset = firstWeekOffset(year, dow, doy), dayOfYear = 1 + 7 * (week - 1) + localWeekday + weekOffset, resYear, resDayOfYear;
        if (dayOfYear <= 0) {
          resYear = year - 1;
          resDayOfYear = daysInYear(resYear) + dayOfYear;
        } else if (dayOfYear > daysInYear(year)) {
          resYear = year + 1;
          resDayOfYear = dayOfYear - daysInYear(year);
        } else {
          resYear = year;
          resDayOfYear = dayOfYear;
        }
        return {
          year: resYear,
          dayOfYear: resDayOfYear
        };
      }
      function weekOfYear(mom, dow, doy) {
        var weekOffset = firstWeekOffset(mom.year(), dow, doy), week = Math.floor((mom.dayOfYear() - weekOffset - 1) / 7) + 1, resWeek, resYear;
        if (week < 1) {
          resYear = mom.year() - 1;
          resWeek = week + weeksInYear(resYear, dow, doy);
        } else if (week > weeksInYear(mom.year(), dow, doy)) {
          resWeek = week - weeksInYear(mom.year(), dow, doy);
          resYear = mom.year() + 1;
        } else {
          resYear = mom.year();
          resWeek = week;
        }
        return {
          week: resWeek,
          year: resYear
        };
      }
      function weeksInYear(year, dow, doy) {
        var weekOffset = firstWeekOffset(year, dow, doy), weekOffsetNext = firstWeekOffset(year + 1, dow, doy);
        return (daysInYear(year) - weekOffset + weekOffsetNext) / 7;
      }
      addFormatToken("w", ["ww", 2], "wo", "week");
      addFormatToken("W", ["WW", 2], "Wo", "isoWeek");
      addRegexToken("w", match1to2, match1to2NoLeadingZero);
      addRegexToken("ww", match1to2, match2);
      addRegexToken("W", match1to2, match1to2NoLeadingZero);
      addRegexToken("WW", match1to2, match2);
      addWeekParseToken(
        ["w", "ww", "W", "WW"],
        function(input, week, config, token2) {
          week[token2.substr(0, 1)] = toInt(input);
        }
      );
      function localeWeek(mom) {
        return weekOfYear(mom, this._week.dow, this._week.doy).week;
      }
      var defaultLocaleWeek = {
        dow: 0,
        // Sunday is the first day of the week.
        doy: 6
        // The week that contains Jan 6th is the first week of the year.
      };
      function localeFirstDayOfWeek() {
        return this._week.dow;
      }
      function localeFirstDayOfYear() {
        return this._week.doy;
      }
      function getSetWeek(input) {
        var week = this.localeData().week(this);
        return input == null ? week : this.add((input - week) * 7, "d");
      }
      function getSetISOWeek(input) {
        var week = weekOfYear(this, 1, 4).week;
        return input == null ? week : this.add((input - week) * 7, "d");
      }
      addFormatToken("d", 0, "do", "day");
      addFormatToken("dd", 0, 0, function(format2) {
        return this.localeData().weekdaysMin(this, format2);
      });
      addFormatToken("ddd", 0, 0, function(format2) {
        return this.localeData().weekdaysShort(this, format2);
      });
      addFormatToken("dddd", 0, 0, function(format2) {
        return this.localeData().weekdays(this, format2);
      });
      addFormatToken("e", 0, 0, "weekday");
      addFormatToken("E", 0, 0, "isoWeekday");
      addRegexToken("d", match1to2);
      addRegexToken("e", match1to2);
      addRegexToken("E", match1to2);
      addRegexToken("dd", function(isStrict, locale3) {
        return locale3.weekdaysMinRegex(isStrict);
      });
      addRegexToken("ddd", function(isStrict, locale3) {
        return locale3.weekdaysShortRegex(isStrict);
      });
      addRegexToken("dddd", function(isStrict, locale3) {
        return locale3.weekdaysRegex(isStrict);
      });
      addWeekParseToken(["dd", "ddd", "dddd"], function(input, week, config, token2) {
        var weekday = config._locale.weekdaysParse(input, token2, config._strict);
        if (weekday != null) {
          week.d = weekday;
        } else {
          getParsingFlags(config).invalidWeekday = input;
        }
      });
      addWeekParseToken(["d", "e", "E"], function(input, week, config, token2) {
        week[token2] = toInt(input);
      });
      function parseWeekday(input, locale3) {
        if (typeof input !== "string") {
          return input;
        }
        if (!isNaN(input)) {
          return parseInt(input, 10);
        }
        input = locale3.weekdaysParse(input);
        if (typeof input === "number") {
          return input;
        }
        return null;
      }
      function parseIsoWeekday(input, locale3) {
        if (typeof input === "string") {
          return locale3.weekdaysParse(input) % 7 || 7;
        }
        return isNaN(input) ? null : input;
      }
      function shiftWeekdays(ws, n) {
        return ws.slice(n, 7).concat(ws.slice(0, n));
      }
      var defaultLocaleWeekdays = "Sunday_Monday_Tuesday_Wednesday_Thursday_Friday_Saturday".split("_"), defaultLocaleWeekdaysShort = "Sun_Mon_Tue_Wed_Thu_Fri_Sat".split("_"), defaultLocaleWeekdaysMin = "Su_Mo_Tu_We_Th_Fr_Sa".split("_"), defaultWeekdaysRegex = matchWord, defaultWeekdaysShortRegex = matchWord, defaultWeekdaysMinRegex = matchWord;
      function localeWeekdays(m, format2) {
        var weekdays = isArray(this._weekdays) ? this._weekdays : this._weekdays[m && m !== true && this._weekdays.isFormat.test(format2) ? "format" : "standalone"];
        return m === true ? shiftWeekdays(weekdays, this._week.dow) : m ? weekdays[m.day()] : weekdays;
      }
      function localeWeekdaysShort(m) {
        return m === true ? shiftWeekdays(this._weekdaysShort, this._week.dow) : m ? this._weekdaysShort[m.day()] : this._weekdaysShort;
      }
      function localeWeekdaysMin(m) {
        return m === true ? shiftWeekdays(this._weekdaysMin, this._week.dow) : m ? this._weekdaysMin[m.day()] : this._weekdaysMin;
      }
      function handleStrictParse$1(weekdayName, format2, strict) {
        var i, ii, mom, llc = weekdayName.toLocaleLowerCase();
        if (!this._weekdaysParse) {
          this._weekdaysParse = [];
          this._shortWeekdaysParse = [];
          this._minWeekdaysParse = [];
          for (i = 0; i < 7; ++i) {
            mom = createUTC([2e3, 1]).day(i);
            this._minWeekdaysParse[i] = this.weekdaysMin(
              mom,
              ""
            ).toLocaleLowerCase();
            this._shortWeekdaysParse[i] = this.weekdaysShort(
              mom,
              ""
            ).toLocaleLowerCase();
            this._weekdaysParse[i] = this.weekdays(mom, "").toLocaleLowerCase();
          }
        }
        if (strict) {
          if (format2 === "dddd") {
            ii = indexOf.call(this._weekdaysParse, llc);
            return ii !== -1 ? ii : null;
          } else if (format2 === "ddd") {
            ii = indexOf.call(this._shortWeekdaysParse, llc);
            return ii !== -1 ? ii : null;
          } else {
            ii = indexOf.call(this._minWeekdaysParse, llc);
            return ii !== -1 ? ii : null;
          }
        } else {
          if (format2 === "dddd") {
            ii = indexOf.call(this._weekdaysParse, llc);
            if (ii !== -1) {
              return ii;
            }
            ii = indexOf.call(this._shortWeekdaysParse, llc);
            if (ii !== -1) {
              return ii;
            }
            ii = indexOf.call(this._minWeekdaysParse, llc);
            return ii !== -1 ? ii : null;
          } else if (format2 === "ddd") {
            ii = indexOf.call(this._shortWeekdaysParse, llc);
            if (ii !== -1) {
              return ii;
            }
            ii = indexOf.call(this._weekdaysParse, llc);
            if (ii !== -1) {
              return ii;
            }
            ii = indexOf.call(this._minWeekdaysParse, llc);
            return ii !== -1 ? ii : null;
          } else {
            ii = indexOf.call(this._minWeekdaysParse, llc);
            if (ii !== -1) {
              return ii;
            }
            ii = indexOf.call(this._weekdaysParse, llc);
            if (ii !== -1) {
              return ii;
            }
            ii = indexOf.call(this._shortWeekdaysParse, llc);
            return ii !== -1 ? ii : null;
          }
        }
      }
      function localeWeekdaysParse(weekdayName, format2, strict) {
        var i, mom, regex;
        if (this._weekdaysParseExact) {
          return handleStrictParse$1.call(this, weekdayName, format2, strict);
        }
        if (!this._weekdaysParse) {
          this._weekdaysParse = [];
          this._minWeekdaysParse = [];
          this._shortWeekdaysParse = [];
          this._fullWeekdaysParse = [];
        }
        for (i = 0; i < 7; i++) {
          mom = createUTC([2e3, 1]).day(i);
          if (strict && !this._fullWeekdaysParse[i]) {
            this._fullWeekdaysParse[i] = new RegExp(
              "^" + this.weekdays(mom, "").replace(".", "\\.?") + "$",
              "i"
            );
            this._shortWeekdaysParse[i] = new RegExp(
              "^" + this.weekdaysShort(mom, "").replace(".", "\\.?") + "$",
              "i"
            );
            this._minWeekdaysParse[i] = new RegExp(
              "^" + this.weekdaysMin(mom, "").replace(".", "\\.?") + "$",
              "i"
            );
          }
          if (!this._weekdaysParse[i]) {
            regex = "^" + this.weekdays(mom, "") + "|^" + this.weekdaysShort(mom, "") + "|^" + this.weekdaysMin(mom, "");
            this._weekdaysParse[i] = new RegExp(regex.replace(".", ""), "i");
          }
          if (strict && format2 === "dddd" && this._fullWeekdaysParse[i].test(weekdayName)) {
            return i;
          } else if (strict && format2 === "ddd" && this._shortWeekdaysParse[i].test(weekdayName)) {
            return i;
          } else if (strict && format2 === "dd" && this._minWeekdaysParse[i].test(weekdayName)) {
            return i;
          } else if (!strict && this._weekdaysParse[i].test(weekdayName)) {
            return i;
          }
        }
      }
      function getSetDayOfWeek(input) {
        if (!this.isValid()) {
          return input != null ? this : NaN;
        }
        var day = get(this, "Day");
        if (input != null) {
          input = parseWeekday(input, this.localeData());
          return this.add(input - day, "d");
        } else {
          return day;
        }
      }
      function getSetLocaleDayOfWeek(input) {
        if (!this.isValid()) {
          return input != null ? this : NaN;
        }
        var weekday = (this.day() + 7 - this.localeData()._week.dow) % 7;
        return input == null ? weekday : this.add(input - weekday, "d");
      }
      function getSetISODayOfWeek(input) {
        if (!this.isValid()) {
          return input != null ? this : NaN;
        }
        if (input != null) {
          var weekday = parseIsoWeekday(input, this.localeData());
          return this.day(this.day() % 7 ? weekday : weekday - 7);
        } else {
          return this.day() || 7;
        }
      }
      function weekdaysRegex(isStrict) {
        if (this._weekdaysParseExact) {
          if (!hasOwnProp(this, "_weekdaysRegex")) {
            computeWeekdaysParse.call(this);
          }
          if (isStrict) {
            return this._weekdaysStrictRegex;
          } else {
            return this._weekdaysRegex;
          }
        } else {
          if (!hasOwnProp(this, "_weekdaysRegex")) {
            this._weekdaysRegex = defaultWeekdaysRegex;
          }
          return this._weekdaysStrictRegex && isStrict ? this._weekdaysStrictRegex : this._weekdaysRegex;
        }
      }
      function weekdaysShortRegex(isStrict) {
        if (this._weekdaysParseExact) {
          if (!hasOwnProp(this, "_weekdaysRegex")) {
            computeWeekdaysParse.call(this);
          }
          if (isStrict) {
            return this._weekdaysShortStrictRegex;
          } else {
            return this._weekdaysShortRegex;
          }
        } else {
          if (!hasOwnProp(this, "_weekdaysShortRegex")) {
            this._weekdaysShortRegex = defaultWeekdaysShortRegex;
          }
          return this._weekdaysShortStrictRegex && isStrict ? this._weekdaysShortStrictRegex : this._weekdaysShortRegex;
        }
      }
      function weekdaysMinRegex(isStrict) {
        if (this._weekdaysParseExact) {
          if (!hasOwnProp(this, "_weekdaysRegex")) {
            computeWeekdaysParse.call(this);
          }
          if (isStrict) {
            return this._weekdaysMinStrictRegex;
          } else {
            return this._weekdaysMinRegex;
          }
        } else {
          if (!hasOwnProp(this, "_weekdaysMinRegex")) {
            this._weekdaysMinRegex = defaultWeekdaysMinRegex;
          }
          return this._weekdaysMinStrictRegex && isStrict ? this._weekdaysMinStrictRegex : this._weekdaysMinRegex;
        }
      }
      function computeWeekdaysParse() {
        function cmpLenRev(a, b) {
          return b.length - a.length;
        }
        var minPieces = [], shortPieces = [], longPieces = [], mixedPieces = [], i, mom, minp, shortp, longp;
        for (i = 0; i < 7; i++) {
          mom = createUTC([2e3, 1]).day(i);
          minp = regexEscape(this.weekdaysMin(mom, ""));
          shortp = regexEscape(this.weekdaysShort(mom, ""));
          longp = regexEscape(this.weekdays(mom, ""));
          minPieces.push(minp);
          shortPieces.push(shortp);
          longPieces.push(longp);
          mixedPieces.push(minp);
          mixedPieces.push(shortp);
          mixedPieces.push(longp);
        }
        minPieces.sort(cmpLenRev);
        shortPieces.sort(cmpLenRev);
        longPieces.sort(cmpLenRev);
        mixedPieces.sort(cmpLenRev);
        this._weekdaysRegex = new RegExp("^(" + mixedPieces.join("|") + ")", "i");
        this._weekdaysShortRegex = this._weekdaysRegex;
        this._weekdaysMinRegex = this._weekdaysRegex;
        this._weekdaysStrictRegex = new RegExp(
          "^(" + longPieces.join("|") + ")",
          "i"
        );
        this._weekdaysShortStrictRegex = new RegExp(
          "^(" + shortPieces.join("|") + ")",
          "i"
        );
        this._weekdaysMinStrictRegex = new RegExp(
          "^(" + minPieces.join("|") + ")",
          "i"
        );
      }
      function hFormat() {
        return this.hours() % 12 || 12;
      }
      function kFormat() {
        return this.hours() || 24;
      }
      addFormatToken("H", ["HH", 2], 0, "hour");
      addFormatToken("h", ["hh", 2], 0, hFormat);
      addFormatToken("k", ["kk", 2], 0, kFormat);
      addFormatToken("hmm", 0, 0, function() {
        return "" + hFormat.apply(this) + zeroFill(this.minutes(), 2);
      });
      addFormatToken("hmmss", 0, 0, function() {
        return "" + hFormat.apply(this) + zeroFill(this.minutes(), 2) + zeroFill(this.seconds(), 2);
      });
      addFormatToken("Hmm", 0, 0, function() {
        return "" + this.hours() + zeroFill(this.minutes(), 2);
      });
      addFormatToken("Hmmss", 0, 0, function() {
        return "" + this.hours() + zeroFill(this.minutes(), 2) + zeroFill(this.seconds(), 2);
      });
      function meridiem(token2, lowercase) {
        addFormatToken(token2, 0, 0, function() {
          return this.localeData().meridiem(
            this.hours(),
            this.minutes(),
            lowercase
          );
        });
      }
      meridiem("a", true);
      meridiem("A", false);
      function matchMeridiem(isStrict, locale3) {
        return locale3._meridiemParse;
      }
      addRegexToken("a", matchMeridiem);
      addRegexToken("A", matchMeridiem);
      addRegexToken("H", match1to2, match1to2HasZero);
      addRegexToken("h", match1to2, match1to2NoLeadingZero);
      addRegexToken("k", match1to2, match1to2NoLeadingZero);
      addRegexToken("HH", match1to2, match2);
      addRegexToken("hh", match1to2, match2);
      addRegexToken("kk", match1to2, match2);
      addRegexToken("hmm", match3to4);
      addRegexToken("hmmss", match5to6);
      addRegexToken("Hmm", match3to4);
      addRegexToken("Hmmss", match5to6);
      addParseToken(["H", "HH"], HOUR);
      addParseToken(["k", "kk"], function(input, array, config) {
        var kInput = toInt(input);
        array[HOUR] = kInput === 24 ? 0 : kInput;
      });
      addParseToken(["a", "A"], function(input, array, config) {
        config._isPm = config._locale.isPM(input);
        config._meridiem = input;
      });
      addParseToken(["h", "hh"], function(input, array, config) {
        array[HOUR] = toInt(input);
        getParsingFlags(config).bigHour = true;
      });
      addParseToken("hmm", function(input, array, config) {
        var pos = input.length - 2;
        array[HOUR] = toInt(input.substr(0, pos));
        array[MINUTE] = toInt(input.substr(pos));
        getParsingFlags(config).bigHour = true;
      });
      addParseToken("hmmss", function(input, array, config) {
        var pos1 = input.length - 4, pos2 = input.length - 2;
        array[HOUR] = toInt(input.substr(0, pos1));
        array[MINUTE] = toInt(input.substr(pos1, 2));
        array[SECOND] = toInt(input.substr(pos2));
        getParsingFlags(config).bigHour = true;
      });
      addParseToken("Hmm", function(input, array, config) {
        var pos = input.length - 2;
        array[HOUR] = toInt(input.substr(0, pos));
        array[MINUTE] = toInt(input.substr(pos));
      });
      addParseToken("Hmmss", function(input, array, config) {
        var pos1 = input.length - 4, pos2 = input.length - 2;
        array[HOUR] = toInt(input.substr(0, pos1));
        array[MINUTE] = toInt(input.substr(pos1, 2));
        array[SECOND] = toInt(input.substr(pos2));
      });
      function localeIsPM(input) {
        return (input + "").toLowerCase().charAt(0) === "p";
      }
      var defaultLocaleMeridiemParse = /[ap]\.?m?\.?/i, getSetHour = makeGetSet("Hours", true);
      function localeMeridiem(hours2, minutes2, isLower) {
        if (hours2 > 11) {
          return isLower ? "pm" : "PM";
        } else {
          return isLower ? "am" : "AM";
        }
      }
      var baseConfig = {
        calendar: defaultCalendar,
        longDateFormat: defaultLongDateFormat,
        invalidDate: defaultInvalidDate,
        ordinal: defaultOrdinal,
        dayOfMonthOrdinalParse: defaultDayOfMonthOrdinalParse,
        relativeTime: defaultRelativeTime,
        months: defaultLocaleMonths,
        monthsShort: defaultLocaleMonthsShort,
        week: defaultLocaleWeek,
        weekdays: defaultLocaleWeekdays,
        weekdaysMin: defaultLocaleWeekdaysMin,
        weekdaysShort: defaultLocaleWeekdaysShort,
        meridiemParse: defaultLocaleMeridiemParse
      };
      var locales = {}, localeFamilies = {}, globalLocale;
      function commonPrefix(arr1, arr2) {
        var i, minl = Math.min(arr1.length, arr2.length);
        for (i = 0; i < minl; i += 1) {
          if (arr1[i] !== arr2[i]) {
            return i;
          }
        }
        return minl;
      }
      function normalizeLocale(key) {
        return key ? key.toLowerCase().replace("_", "-") : key;
      }
      function chooseLocale(names) {
        var i = 0, j, next, locale3, split;
        while (i < names.length) {
          split = normalizeLocale(names[i]).split("-");
          j = split.length;
          next = normalizeLocale(names[i + 1]);
          next = next ? next.split("-") : null;
          while (j > 0) {
            locale3 = loadLocale(split.slice(0, j).join("-"));
            if (locale3) {
              return locale3;
            }
            if (next && next.length >= j && commonPrefix(split, next) >= j - 1) {
              break;
            }
            j--;
          }
          i++;
        }
        return globalLocale;
      }
      function isLocaleNameSane(name) {
        return !!(name && name.match("^[^/\\\\]*$"));
      }
      function loadLocale(name) {
        var oldLocale = null, aliasedRequire;
        if (locales[name] === void 0 && true && module && module.exports && isLocaleNameSane(name)) {
          try {
            oldLocale = globalLocale._abbr;
            aliasedRequire = commonjsRequire;
            aliasedRequire("./locale/" + name);
            getSetGlobalLocale(oldLocale);
          } catch (e) {
            locales[name] = null;
          }
        }
        return locales[name];
      }
      function getSetGlobalLocale(key, values) {
        var data;
        if (key) {
          if (isUndefined(values)) {
            data = getLocale(key);
          } else {
            data = defineLocale(key, values);
          }
          if (data) {
            globalLocale = data;
          } else {
            if (typeof console !== "undefined" && console.warn) {
              console.warn(
                "Locale " + key + " not found. Did you forget to load it?"
              );
            }
          }
        }
        return globalLocale._abbr;
      }
      function defineLocale(name, config) {
        if (config !== null) {
          var locale3, parentConfig = baseConfig;
          config.abbr = name;
          if (locales[name] != null) {
            deprecateSimple(
              "defineLocaleOverride",
              "use moment.updateLocale(localeName, config) to change an existing locale. moment.defineLocale(localeName, config) should only be used for creating a new locale See http://momentjs.com/guides/#/warnings/define-locale/ for more info."
            );
            parentConfig = locales[name]._config;
          } else if (config.parentLocale != null) {
            if (locales[config.parentLocale] != null) {
              parentConfig = locales[config.parentLocale]._config;
            } else {
              locale3 = loadLocale(config.parentLocale);
              if (locale3 != null) {
                parentConfig = locale3._config;
              } else {
                if (!localeFamilies[config.parentLocale]) {
                  localeFamilies[config.parentLocale] = [];
                }
                localeFamilies[config.parentLocale].push({
                  name,
                  config
                });
                return null;
              }
            }
          }
          locales[name] = new Locale(mergeConfigs(parentConfig, config));
          if (localeFamilies[name]) {
            localeFamilies[name].forEach(function(x) {
              defineLocale(x.name, x.config);
            });
          }
          getSetGlobalLocale(name);
          return locales[name];
        } else {
          delete locales[name];
          return null;
        }
      }
      function updateLocale(name, config) {
        if (config != null) {
          var locale3, tmpLocale, parentConfig = baseConfig;
          if (locales[name] != null && locales[name].parentLocale != null) {
            locales[name].set(mergeConfigs(locales[name]._config, config));
          } else {
            tmpLocale = loadLocale(name);
            if (tmpLocale != null) {
              parentConfig = tmpLocale._config;
            }
            config = mergeConfigs(parentConfig, config);
            if (tmpLocale == null) {
              config.abbr = name;
            }
            locale3 = new Locale(config);
            locale3.parentLocale = locales[name];
            locales[name] = locale3;
          }
          getSetGlobalLocale(name);
        } else {
          if (locales[name] != null) {
            if (locales[name].parentLocale != null) {
              locales[name] = locales[name].parentLocale;
              if (name === getSetGlobalLocale()) {
                getSetGlobalLocale(name);
              }
            } else if (locales[name] != null) {
              delete locales[name];
            }
          }
        }
        return locales[name];
      }
      function getLocale(key) {
        var locale3;
        if (key && key._locale && key._locale._abbr) {
          key = key._locale._abbr;
        }
        if (!key) {
          return globalLocale;
        }
        if (!isArray(key)) {
          locale3 = loadLocale(key);
          if (locale3) {
            return locale3;
          }
          key = [key];
        }
        return chooseLocale(key);
      }
      function listLocales() {
        return keys(locales);
      }
      function checkOverflow(m) {
        var overflow, a = m._a;
        if (a && getParsingFlags(m).overflow === -2) {
          overflow = a[MONTH] < 0 || a[MONTH] > 11 ? MONTH : a[DATE] < 1 || a[DATE] > daysInMonth(a[YEAR], a[MONTH]) ? DATE : a[HOUR] < 0 || a[HOUR] > 24 || a[HOUR] === 24 && (a[MINUTE] !== 0 || a[SECOND] !== 0 || a[MILLISECOND] !== 0) ? HOUR : a[MINUTE] < 0 || a[MINUTE] > 59 ? MINUTE : a[SECOND] < 0 || a[SECOND] > 59 ? SECOND : a[MILLISECOND] < 0 || a[MILLISECOND] > 999 ? MILLISECOND : -1;
          if (getParsingFlags(m)._overflowDayOfYear && (overflow < YEAR || overflow > DATE)) {
            overflow = DATE;
          }
          if (getParsingFlags(m)._overflowWeeks && overflow === -1) {
            overflow = WEEK;
          }
          if (getParsingFlags(m)._overflowWeekday && overflow === -1) {
            overflow = WEEKDAY;
          }
          getParsingFlags(m).overflow = overflow;
        }
        return m;
      }
      var extendedIsoRegex = /^\s*((?:[+-]\d{6}|\d{4})-(?:\d\d-\d\d|W\d\d-\d|W\d\d|\d\d\d|\d\d))(?:(T| )(\d\d(?::\d\d(?::\d\d(?:[.,]\d+)?)?)?)([+-]\d\d(?::?\d\d)?|\s*Z)?)?$/, basicIsoRegex = /^\s*((?:[+-]\d{6}|\d{4})(?:\d\d\d\d|W\d\d\d|W\d\d|\d\d\d|\d\d|))(?:(T| )(\d\d(?:\d\d(?:\d\d(?:[.,]\d+)?)?)?)([+-]\d\d(?::?\d\d)?|\s*Z)?)?$/, tzRegex = /Z|[+-]\d\d(?::?\d\d)?/, isoDates = [
        ["YYYYYY-MM-DD", /[+-]\d{6}-\d\d-\d\d/],
        ["YYYY-MM-DD", /\d{4}-\d\d-\d\d/],
        ["GGGG-[W]WW-E", /\d{4}-W\d\d-\d/],
        ["GGGG-[W]WW", /\d{4}-W\d\d/, false],
        ["YYYY-DDD", /\d{4}-\d{3}/],
        ["YYYY-MM", /\d{4}-\d\d/, false],
        ["YYYYYYMMDD", /[+-]\d{10}/],
        ["YYYYMMDD", /\d{8}/],
        ["GGGG[W]WWE", /\d{4}W\d{3}/],
        ["GGGG[W]WW", /\d{4}W\d{2}/, false],
        ["YYYYDDD", /\d{7}/],
        ["YYYYMM", /\d{6}/, false],
        ["YYYY", /\d{4}/, false]
      ], isoTimes = [
        ["HH:mm:ss.SSSS", /\d\d:\d\d:\d\d\.\d+/],
        ["HH:mm:ss,SSSS", /\d\d:\d\d:\d\d,\d+/],
        ["HH:mm:ss", /\d\d:\d\d:\d\d/],
        ["HH:mm", /\d\d:\d\d/],
        ["HHmmss.SSSS", /\d\d\d\d\d\d\.\d+/],
        ["HHmmss,SSSS", /\d\d\d\d\d\d,\d+/],
        ["HHmmss", /\d\d\d\d\d\d/],
        ["HHmm", /\d\d\d\d/],
        ["HH", /\d\d/]
      ], aspNetJsonRegex = /^\/?Date\((-?\d+)/i, rfc2822 = /^(?:(Mon|Tue|Wed|Thu|Fri|Sat|Sun),?\s)?(\d{1,2})\s(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s(\d{2,4})\s(\d\d):(\d\d)(?::(\d\d))?\s(?:(UT|GMT|[ECMP][SD]T)|([Zz])|([+-]\d{4}))$/, obsOffsets = {
        UT: 0,
        GMT: 0,
        EDT: -4 * 60,
        EST: -5 * 60,
        CDT: -5 * 60,
        CST: -6 * 60,
        MDT: -6 * 60,
        MST: -7 * 60,
        PDT: -7 * 60,
        PST: -8 * 60
      };
      function configFromISO(config) {
        var i, l, string = config._i, match = extendedIsoRegex.exec(string) || basicIsoRegex.exec(string), allowTime, dateFormat, timeFormat, tzFormat, isoDatesLen = isoDates.length, isoTimesLen = isoTimes.length;
        if (match) {
          getParsingFlags(config).iso = true;
          for (i = 0, l = isoDatesLen; i < l; i++) {
            if (isoDates[i][1].exec(match[1])) {
              dateFormat = isoDates[i][0];
              allowTime = isoDates[i][2] !== false;
              break;
            }
          }
          if (dateFormat == null) {
            config._isValid = false;
            return;
          }
          if (match[3]) {
            for (i = 0, l = isoTimesLen; i < l; i++) {
              if (isoTimes[i][1].exec(match[3])) {
                timeFormat = (match[2] || " ") + isoTimes[i][0];
                break;
              }
            }
            if (timeFormat == null) {
              config._isValid = false;
              return;
            }
          }
          if (!allowTime && timeFormat != null) {
            config._isValid = false;
            return;
          }
          if (match[4]) {
            if (tzRegex.exec(match[4])) {
              tzFormat = "Z";
            } else {
              config._isValid = false;
              return;
            }
          }
          config._f = dateFormat + (timeFormat || "") + (tzFormat || "");
          configFromStringAndFormat(config);
        } else {
          config._isValid = false;
        }
      }
      function extractFromRFC2822Strings(yearStr, monthStr, dayStr, hourStr, minuteStr, secondStr) {
        var result = [
          untruncateYear(yearStr),
          defaultLocaleMonthsShort.indexOf(monthStr),
          parseInt(dayStr, 10),
          parseInt(hourStr, 10),
          parseInt(minuteStr, 10)
        ];
        if (secondStr) {
          result.push(parseInt(secondStr, 10));
        }
        return result;
      }
      function untruncateYear(yearStr) {
        var year = parseInt(yearStr, 10);
        if (year <= 49) {
          return 2e3 + year;
        } else if (year <= 999) {
          return 1900 + year;
        }
        return year;
      }
      function preprocessRFC2822(s) {
        return s.replace(/\([^()]*\)|[\n\t]/g, " ").replace(/(\s\s+)/g, " ").replace(/^\s\s*/, "").replace(/\s\s*$/, "");
      }
      function checkWeekday(weekdayStr, parsedInput, config) {
        if (weekdayStr) {
          var weekdayProvided = defaultLocaleWeekdaysShort.indexOf(weekdayStr), weekdayActual = new Date(
            parsedInput[0],
            parsedInput[1],
            parsedInput[2]
          ).getDay();
          if (weekdayProvided !== weekdayActual) {
            getParsingFlags(config).weekdayMismatch = true;
            config._isValid = false;
            return false;
          }
        }
        return true;
      }
      function calculateOffset(obsOffset, militaryOffset, numOffset) {
        if (obsOffset) {
          return obsOffsets[obsOffset];
        } else if (militaryOffset) {
          return 0;
        } else {
          var hm = parseInt(numOffset, 10), m = hm % 100, h = (hm - m) / 100;
          return h * 60 + m;
        }
      }
      function configFromRFC2822(config) {
        var match = rfc2822.exec(preprocessRFC2822(config._i)), parsedArray;
        if (match) {
          parsedArray = extractFromRFC2822Strings(
            match[4],
            match[3],
            match[2],
            match[5],
            match[6],
            match[7]
          );
          if (!checkWeekday(match[1], parsedArray, config)) {
            return;
          }
          config._a = parsedArray;
          config._tzm = calculateOffset(match[8], match[9], match[10]);
          config._d = createUTCDate.apply(null, config._a);
          config._d.setUTCMinutes(config._d.getUTCMinutes() - config._tzm);
          getParsingFlags(config).rfc2822 = true;
        } else {
          config._isValid = false;
        }
      }
      function configFromString(config) {
        var matched = aspNetJsonRegex.exec(config._i);
        if (matched !== null) {
          config._d = /* @__PURE__ */ new Date(+matched[1]);
          return;
        }
        configFromISO(config);
        if (config._isValid === false) {
          delete config._isValid;
        } else {
          return;
        }
        configFromRFC2822(config);
        if (config._isValid === false) {
          delete config._isValid;
        } else {
          return;
        }
        if (config._strict) {
          config._isValid = false;
        } else {
          hooks2.createFromInputFallback(config);
        }
      }
      hooks2.createFromInputFallback = deprecate(
        "value provided is not in a recognized RFC2822 or ISO format. moment construction falls back to js Date(), which is not reliable across all browsers and versions. Non RFC2822/ISO date formats are discouraged. Please refer to http://momentjs.com/guides/#/warnings/js-date/ for more info.",
        function(config) {
          config._d = /* @__PURE__ */ new Date(config._i + (config._useUTC ? " UTC" : ""));
        }
      );
      function defaults(a, b, c) {
        if (a != null) {
          return a;
        }
        if (b != null) {
          return b;
        }
        return c;
      }
      function currentDateArray(config) {
        var nowValue = new Date(hooks2.now());
        if (config._useUTC) {
          return [
            nowValue.getUTCFullYear(),
            nowValue.getUTCMonth(),
            nowValue.getUTCDate()
          ];
        }
        return [nowValue.getFullYear(), nowValue.getMonth(), nowValue.getDate()];
      }
      function configFromArray(config) {
        var i, date, input = [], currentDate, expectedWeekday, yearToUse;
        if (config._d) {
          return;
        }
        currentDate = currentDateArray(config);
        if (config._w && config._a[DATE] == null && config._a[MONTH] == null) {
          dayOfYearFromWeekInfo(config);
        }
        if (config._dayOfYear != null) {
          yearToUse = defaults(config._a[YEAR], currentDate[YEAR]);
          if (config._dayOfYear > daysInYear(yearToUse) || config._dayOfYear === 0) {
            getParsingFlags(config)._overflowDayOfYear = true;
          }
          date = createUTCDate(yearToUse, 0, config._dayOfYear);
          config._a[MONTH] = date.getUTCMonth();
          config._a[DATE] = date.getUTCDate();
        }
        for (i = 0; i < 3 && config._a[i] == null; ++i) {
          config._a[i] = input[i] = currentDate[i];
        }
        for (; i < 7; i++) {
          config._a[i] = input[i] = config._a[i] == null ? i === 2 ? 1 : 0 : config._a[i];
        }
        if (config._a[HOUR] === 24 && config._a[MINUTE] === 0 && config._a[SECOND] === 0 && config._a[MILLISECOND] === 0) {
          config._nextDay = true;
          config._a[HOUR] = 0;
        }
        config._d = (config._useUTC ? createUTCDate : createDate).apply(
          null,
          input
        );
        expectedWeekday = config._useUTC ? config._d.getUTCDay() : config._d.getDay();
        if (config._tzm != null) {
          config._d.setUTCMinutes(config._d.getUTCMinutes() - config._tzm);
        }
        if (config._nextDay) {
          config._a[HOUR] = 24;
        }
        if (config._w && typeof config._w.d !== "undefined" && config._w.d !== expectedWeekday) {
          getParsingFlags(config).weekdayMismatch = true;
        }
      }
      function dayOfYearFromWeekInfo(config) {
        var w, weekYear, week, weekday, dow, doy, temp, weekdayOverflow, curWeek;
        w = config._w;
        if (w.GG != null || w.W != null || w.E != null) {
          dow = 1;
          doy = 4;
          weekYear = defaults(
            w.GG,
            config._a[YEAR],
            weekOfYear(createLocal(), 1, 4).year
          );
          week = defaults(w.W, 1);
          weekday = defaults(w.E, 1);
          if (weekday < 1 || weekday > 7) {
            weekdayOverflow = true;
          }
        } else {
          dow = config._locale._week.dow;
          doy = config._locale._week.doy;
          curWeek = weekOfYear(createLocal(), dow, doy);
          weekYear = defaults(w.gg, config._a[YEAR], curWeek.year);
          week = defaults(w.w, curWeek.week);
          if (w.d != null) {
            weekday = w.d;
            if (weekday < 0 || weekday > 6) {
              weekdayOverflow = true;
            }
          } else if (w.e != null) {
            weekday = w.e + dow;
            if (w.e < 0 || w.e > 6) {
              weekdayOverflow = true;
            }
          } else {
            weekday = dow;
          }
        }
        if (week < 1 || week > weeksInYear(weekYear, dow, doy)) {
          getParsingFlags(config)._overflowWeeks = true;
        } else if (weekdayOverflow != null) {
          getParsingFlags(config)._overflowWeekday = true;
        } else {
          temp = dayOfYearFromWeeks(weekYear, week, weekday, dow, doy);
          config._a[YEAR] = temp.year;
          config._dayOfYear = temp.dayOfYear;
        }
      }
      hooks2.ISO_8601 = function() {
      };
      hooks2.RFC_2822 = function() {
      };
      function configFromStringAndFormat(config) {
        if (config._f === hooks2.ISO_8601) {
          configFromISO(config);
          return;
        }
        if (config._f === hooks2.RFC_2822) {
          configFromRFC2822(config);
          return;
        }
        config._a = [];
        getParsingFlags(config).empty = true;
        var string = "" + config._i, i, parsedInput, tokens2, token2, skipped, stringLength = string.length, totalParsedInputLength = 0, era, tokenLen;
        tokens2 = expandFormat(config._f, config._locale).match(formattingTokens) || [];
        tokenLen = tokens2.length;
        for (i = 0; i < tokenLen; i++) {
          token2 = tokens2[i];
          parsedInput = (string.match(getParseRegexForToken(token2, config)) || [])[0];
          if (parsedInput) {
            skipped = string.substr(0, string.indexOf(parsedInput));
            if (skipped.length > 0) {
              getParsingFlags(config).unusedInput.push(skipped);
            }
            string = string.slice(
              string.indexOf(parsedInput) + parsedInput.length
            );
            totalParsedInputLength += parsedInput.length;
          }
          if (formatTokenFunctions[token2]) {
            if (parsedInput) {
              getParsingFlags(config).empty = false;
            } else {
              getParsingFlags(config).unusedTokens.push(token2);
            }
            addTimeToArrayFromToken(token2, parsedInput, config);
          } else if (config._strict && !parsedInput) {
            getParsingFlags(config).unusedTokens.push(token2);
          }
        }
        getParsingFlags(config).charsLeftOver = stringLength - totalParsedInputLength;
        if (string.length > 0) {
          getParsingFlags(config).unusedInput.push(string);
        }
        if (config._a[HOUR] <= 12 && getParsingFlags(config).bigHour === true && config._a[HOUR] > 0) {
          getParsingFlags(config).bigHour = void 0;
        }
        getParsingFlags(config).parsedDateParts = config._a.slice(0);
        getParsingFlags(config).meridiem = config._meridiem;
        config._a[HOUR] = meridiemFixWrap(
          config._locale,
          config._a[HOUR],
          config._meridiem
        );
        era = getParsingFlags(config).era;
        if (era !== null) {
          config._a[YEAR] = config._locale.erasConvertYear(era, config._a[YEAR]);
        }
        configFromArray(config);
        checkOverflow(config);
      }
      function meridiemFixWrap(locale3, hour, meridiem2) {
        var isPm;
        if (meridiem2 == null) {
          return hour;
        }
        if (locale3.meridiemHour != null) {
          return locale3.meridiemHour(hour, meridiem2);
        } else if (locale3.isPM != null) {
          isPm = locale3.isPM(meridiem2);
          if (isPm && hour < 12) {
            hour += 12;
          }
          if (!isPm && hour === 12) {
            hour = 0;
          }
          return hour;
        } else {
          return hour;
        }
      }
      function configFromStringAndArray(config) {
        var tempConfig, bestMoment, scoreToBeat, i, currentScore, validFormatFound, bestFormatIsValid = false, configfLen = config._f.length;
        if (configfLen === 0) {
          getParsingFlags(config).invalidFormat = true;
          config._d = /* @__PURE__ */ new Date(NaN);
          return;
        }
        for (i = 0; i < configfLen; i++) {
          currentScore = 0;
          validFormatFound = false;
          tempConfig = copyConfig({}, config);
          if (config._useUTC != null) {
            tempConfig._useUTC = config._useUTC;
          }
          tempConfig._f = config._f[i];
          configFromStringAndFormat(tempConfig);
          if (isValid(tempConfig)) {
            validFormatFound = true;
          }
          currentScore += getParsingFlags(tempConfig).charsLeftOver;
          currentScore += getParsingFlags(tempConfig).unusedTokens.length * 10;
          getParsingFlags(tempConfig).score = currentScore;
          if (!bestFormatIsValid) {
            if (scoreToBeat == null || currentScore < scoreToBeat || validFormatFound) {
              scoreToBeat = currentScore;
              bestMoment = tempConfig;
              if (validFormatFound) {
                bestFormatIsValid = true;
              }
            }
          } else {
            if (currentScore < scoreToBeat) {
              scoreToBeat = currentScore;
              bestMoment = tempConfig;
            }
          }
        }
        extend(config, bestMoment || tempConfig);
      }
      function configFromObject(config) {
        if (config._d) {
          return;
        }
        var i = normalizeObjectUnits(config._i), dayOrDate = i.day === void 0 ? i.date : i.day;
        config._a = map(
          [i.year, i.month, dayOrDate, i.hour, i.minute, i.second, i.millisecond],
          function(obj) {
            return obj && parseInt(obj, 10);
          }
        );
        configFromArray(config);
      }
      function createFromConfig(config) {
        var res = new Moment(checkOverflow(prepareConfig(config)));
        if (res._nextDay) {
          res.add(1, "d");
          res._nextDay = void 0;
        }
        return res;
      }
      function prepareConfig(config) {
        var input = config._i, format2 = config._f;
        config._locale = config._locale || getLocale(config._l);
        if (input === null || format2 === void 0 && input === "") {
          return createInvalid({ nullInput: true });
        }
        if (typeof input === "string") {
          config._i = input = config._locale.preparse(input);
        }
        if (isMoment(input)) {
          return new Moment(checkOverflow(input));
        } else if (isDate(input)) {
          config._d = input;
        } else if (isArray(format2)) {
          configFromStringAndArray(config);
        } else if (format2) {
          configFromStringAndFormat(config);
        } else {
          configFromInput(config);
        }
        if (!isValid(config)) {
          config._d = null;
        }
        return config;
      }
      function configFromInput(config) {
        var input = config._i;
        if (isUndefined(input)) {
          config._d = new Date(hooks2.now());
        } else if (isDate(input)) {
          config._d = new Date(input.valueOf());
        } else if (typeof input === "string") {
          configFromString(config);
        } else if (isArray(input)) {
          config._a = map(input.slice(0), function(obj) {
            return parseInt(obj, 10);
          });
          configFromArray(config);
        } else if (isObject(input)) {
          configFromObject(config);
        } else if (isNumber(input)) {
          config._d = new Date(input);
        } else {
          hooks2.createFromInputFallback(config);
        }
      }
      function createLocalOrUTC(input, format2, locale3, strict, isUTC) {
        var c = {};
        if (format2 === true || format2 === false) {
          strict = format2;
          format2 = void 0;
        }
        if (locale3 === true || locale3 === false) {
          strict = locale3;
          locale3 = void 0;
        }
        if (isObject(input) && isObjectEmpty(input) || isArray(input) && input.length === 0) {
          input = void 0;
        }
        c._isAMomentObject = true;
        c._useUTC = c._isUTC = isUTC;
        c._l = locale3;
        c._i = input;
        c._f = format2;
        c._strict = strict;
        return createFromConfig(c);
      }
      function createLocal(input, format2, locale3, strict) {
        return createLocalOrUTC(input, format2, locale3, strict, false);
      }
      var prototypeMin = deprecate(
        "moment().min is deprecated, use moment.max instead. http://momentjs.com/guides/#/warnings/min-max/",
        function() {
          var other = createLocal.apply(null, arguments);
          if (this.isValid() && other.isValid()) {
            return other < this ? this : other;
          } else {
            return createInvalid();
          }
        }
      ), prototypeMax = deprecate(
        "moment().max is deprecated, use moment.min instead. http://momentjs.com/guides/#/warnings/min-max/",
        function() {
          var other = createLocal.apply(null, arguments);
          if (this.isValid() && other.isValid()) {
            return other > this ? this : other;
          } else {
            return createInvalid();
          }
        }
      );
      function pickBy(fn, moments) {
        var res, i;
        if (moments.length === 1 && isArray(moments[0])) {
          moments = moments[0];
        }
        if (!moments.length) {
          return createLocal();
        }
        res = moments[0];
        for (i = 1; i < moments.length; ++i) {
          if (!moments[i].isValid() || moments[i][fn](res)) {
            res = moments[i];
          }
        }
        return res;
      }
      function min() {
        var args = [].slice.call(arguments, 0);
        return pickBy("isBefore", args);
      }
      function max() {
        var args = [].slice.call(arguments, 0);
        return pickBy("isAfter", args);
      }
      var now = function() {
        return Date.now ? Date.now() : +/* @__PURE__ */ new Date();
      };
      var ordering = [
        "year",
        "quarter",
        "month",
        "week",
        "day",
        "hour",
        "minute",
        "second",
        "millisecond"
      ];
      function isDurationValid(m) {
        var key, unitHasDecimal = false, i, orderLen = ordering.length;
        for (key in m) {
          if (hasOwnProp(m, key) && !(indexOf.call(ordering, key) !== -1 && (m[key] == null || !isNaN(m[key])))) {
            return false;
          }
        }
        for (i = 0; i < orderLen; ++i) {
          if (m[ordering[i]]) {
            if (unitHasDecimal) {
              return false;
            }
            if (parseFloat(m[ordering[i]]) !== toInt(m[ordering[i]])) {
              unitHasDecimal = true;
            }
          }
        }
        return true;
      }
      function isValid$1() {
        return this._isValid;
      }
      function createInvalid$1() {
        return createDuration(NaN);
      }
      function Duration(duration) {
        var normalizedInput = normalizeObjectUnits(duration), years2 = normalizedInput.year || 0, quarters = normalizedInput.quarter || 0, months2 = normalizedInput.month || 0, weeks2 = normalizedInput.week || normalizedInput.isoWeek || 0, days2 = normalizedInput.day || 0, hours2 = normalizedInput.hour || 0, minutes2 = normalizedInput.minute || 0, seconds2 = normalizedInput.second || 0, milliseconds2 = normalizedInput.millisecond || 0;
        this._isValid = isDurationValid(normalizedInput);
        this._milliseconds = +milliseconds2 + seconds2 * 1e3 + // 1000
        minutes2 * 6e4 + // 1000 * 60
        hours2 * 1e3 * 60 * 60;
        this._days = +days2 + weeks2 * 7;
        this._months = +months2 + quarters * 3 + years2 * 12;
        this._data = {};
        this._locale = getLocale();
        this._bubble();
      }
      function isDuration(obj) {
        return obj instanceof Duration;
      }
      function absRound(number) {
        if (number < 0) {
          return Math.round(-1 * number) * -1;
        } else {
          return Math.round(number);
        }
      }
      function compareArrays(array1, array2, dontConvert) {
        var len = Math.min(array1.length, array2.length), lengthDiff = Math.abs(array1.length - array2.length), diffs = 0, i;
        for (i = 0; i < len; i++) {
          if (dontConvert && array1[i] !== array2[i] || !dontConvert && toInt(array1[i]) !== toInt(array2[i])) {
            diffs++;
          }
        }
        return diffs + lengthDiff;
      }
      function offset(token2, separator) {
        addFormatToken(token2, 0, 0, function() {
          var offset2 = this.utcOffset(), sign2 = "+";
          if (offset2 < 0) {
            offset2 = -offset2;
            sign2 = "-";
          }
          return sign2 + zeroFill(~~(offset2 / 60), 2) + separator + zeroFill(~~offset2 % 60, 2);
        });
      }
      offset("Z", ":");
      offset("ZZ", "");
      addRegexToken("Z", matchShortOffset);
      addRegexToken("ZZ", matchShortOffset);
      addParseToken(["Z", "ZZ"], function(input, array, config) {
        config._useUTC = true;
        config._tzm = offsetFromString(matchShortOffset, input);
      });
      var chunkOffset = /([\+\-]|\d\d)/gi;
      function offsetFromString(matcher, string) {
        var matches = (string || "").match(matcher), chunk, parts, minutes2;
        if (matches === null) {
          return null;
        }
        chunk = matches[matches.length - 1] || [];
        parts = (chunk + "").match(chunkOffset) || ["-", 0, 0];
        minutes2 = +(parts[1] * 60) + toInt(parts[2]);
        return minutes2 === 0 ? 0 : parts[0] === "+" ? minutes2 : -minutes2;
      }
      function cloneWithOffset(input, model) {
        var res, diff2;
        if (model._isUTC) {
          res = model.clone();
          diff2 = (isMoment(input) || isDate(input) ? input.valueOf() : createLocal(input).valueOf()) - res.valueOf();
          res._d.setTime(res._d.valueOf() + diff2);
          hooks2.updateOffset(res, false);
          return res;
        } else {
          return createLocal(input).local();
        }
      }
      function getDateOffset(m) {
        return -Math.round(m._d.getTimezoneOffset());
      }
      hooks2.updateOffset = function() {
      };
      function getSetOffset(input, keepLocalTime, keepMinutes) {
        var offset2 = this._offset || 0, localAdjust;
        if (!this.isValid()) {
          return input != null ? this : NaN;
        }
        if (input != null) {
          if (typeof input === "string") {
            input = offsetFromString(matchShortOffset, input);
            if (input === null) {
              return this;
            }
          } else if (Math.abs(input) < 16 && !keepMinutes) {
            input = input * 60;
          }
          if (!this._isUTC && keepLocalTime) {
            localAdjust = getDateOffset(this);
          }
          this._offset = input;
          this._isUTC = true;
          if (localAdjust != null) {
            this.add(localAdjust, "m");
          }
          if (offset2 !== input) {
            if (!keepLocalTime || this._changeInProgress) {
              addSubtract(
                this,
                createDuration(input - offset2, "m"),
                1,
                false
              );
            } else if (!this._changeInProgress) {
              this._changeInProgress = true;
              hooks2.updateOffset(this, true);
              this._changeInProgress = null;
            }
          }
          return this;
        } else {
          return this._isUTC ? offset2 : getDateOffset(this);
        }
      }
      function getSetZone(input, keepLocalTime) {
        if (input != null) {
          if (typeof input !== "string") {
            input = -input;
          }
          this.utcOffset(input, keepLocalTime);
          return this;
        } else {
          return -this.utcOffset();
        }
      }
      function setOffsetToUTC(keepLocalTime) {
        return this.utcOffset(0, keepLocalTime);
      }
      function setOffsetToLocal(keepLocalTime) {
        if (this._isUTC) {
          this.utcOffset(0, keepLocalTime);
          this._isUTC = false;
          if (keepLocalTime) {
            this.subtract(getDateOffset(this), "m");
          }
        }
        return this;
      }
      function setOffsetToParsedOffset() {
        if (this._tzm != null) {
          this.utcOffset(this._tzm, false, true);
        } else if (typeof this._i === "string") {
          var tZone = offsetFromString(matchOffset, this._i);
          if (tZone != null) {
            this.utcOffset(tZone);
          } else {
            this.utcOffset(0, true);
          }
        }
        return this;
      }
      function hasAlignedHourOffset(input) {
        if (!this.isValid()) {
          return false;
        }
        input = input ? createLocal(input).utcOffset() : 0;
        return (this.utcOffset() - input) % 60 === 0;
      }
      function isDaylightSavingTime() {
        return this.utcOffset() > this.clone().month(0).utcOffset() || this.utcOffset() > this.clone().month(5).utcOffset();
      }
      function isDaylightSavingTimeShifted() {
        if (!isUndefined(this._isDSTShifted)) {
          return this._isDSTShifted;
        }
        var c = {}, other;
        copyConfig(c, this);
        c = prepareConfig(c);
        if (c._a) {
          other = c._isUTC ? createUTC(c._a) : createLocal(c._a);
          this._isDSTShifted = this.isValid() && compareArrays(c._a, other.toArray()) > 0;
        } else {
          this._isDSTShifted = false;
        }
        return this._isDSTShifted;
      }
      function isLocal() {
        return this.isValid() ? !this._isUTC : false;
      }
      function isUtcOffset() {
        return this.isValid() ? this._isUTC : false;
      }
      function isUtc() {
        return this.isValid() ? this._isUTC && this._offset === 0 : false;
      }
      var aspNetRegex = /^(-|\+)?(?:(\d*)[. ])?(\d+):(\d+)(?::(\d+)(\.\d*)?)?$/, isoRegex = /^(-|\+)?P(?:([-+]?[0-9,.]*)Y)?(?:([-+]?[0-9,.]*)M)?(?:([-+]?[0-9,.]*)W)?(?:([-+]?[0-9,.]*)D)?(?:T(?:([-+]?[0-9,.]*)H)?(?:([-+]?[0-9,.]*)M)?(?:([-+]?[0-9,.]*)S)?)?$/;
      function createDuration(input, key) {
        var duration = input, match = null, sign2, ret, diffRes;
        if (isDuration(input)) {
          duration = {
            ms: input._milliseconds,
            d: input._days,
            M: input._months
          };
        } else if (isNumber(input) || !isNaN(+input)) {
          duration = {};
          if (key) {
            duration[key] = +input;
          } else {
            duration.milliseconds = +input;
          }
        } else if (match = aspNetRegex.exec(input)) {
          sign2 = match[1] === "-" ? -1 : 1;
          duration = {
            y: 0,
            d: toInt(match[DATE]) * sign2,
            h: toInt(match[HOUR]) * sign2,
            m: toInt(match[MINUTE]) * sign2,
            s: toInt(match[SECOND]) * sign2,
            ms: toInt(absRound(match[MILLISECOND] * 1e3)) * sign2
            // the millisecond decimal point is included in the match
          };
        } else if (match = isoRegex.exec(input)) {
          sign2 = match[1] === "-" ? -1 : 1;
          duration = {
            y: parseIso(match[2], sign2),
            M: parseIso(match[3], sign2),
            w: parseIso(match[4], sign2),
            d: parseIso(match[5], sign2),
            h: parseIso(match[6], sign2),
            m: parseIso(match[7], sign2),
            s: parseIso(match[8], sign2)
          };
        } else if (duration == null) {
          duration = {};
        } else if (typeof duration === "object" && ("from" in duration || "to" in duration)) {
          diffRes = momentsDifference(
            createLocal(duration.from),
            createLocal(duration.to)
          );
          duration = {};
          duration.ms = diffRes.milliseconds;
          duration.M = diffRes.months;
        }
        ret = new Duration(duration);
        if (isDuration(input) && hasOwnProp(input, "_locale")) {
          ret._locale = input._locale;
        }
        if (isDuration(input) && hasOwnProp(input, "_isValid")) {
          ret._isValid = input._isValid;
        }
        return ret;
      }
      createDuration.fn = Duration.prototype;
      createDuration.invalid = createInvalid$1;
      function parseIso(inp, sign2) {
        var res = inp && parseFloat(inp.replace(",", "."));
        return (isNaN(res) ? 0 : res) * sign2;
      }
      function positiveMomentsDifference(base, other) {
        var res = {};
        res.months = other.month() - base.month() + (other.year() - base.year()) * 12;
        if (base.clone().add(res.months, "M").isAfter(other)) {
          --res.months;
        }
        res.milliseconds = +other - +base.clone().add(res.months, "M");
        return res;
      }
      function momentsDifference(base, other) {
        var res;
        if (!(base.isValid() && other.isValid())) {
          return { milliseconds: 0, months: 0 };
        }
        other = cloneWithOffset(other, base);
        if (base.isBefore(other)) {
          res = positiveMomentsDifference(base, other);
        } else {
          res = positiveMomentsDifference(other, base);
          res.milliseconds = -res.milliseconds;
          res.months = -res.months;
        }
        return res;
      }
      function createAdder(direction, name) {
        return function(val, period) {
          var dur, tmp;
          if (period !== null && !isNaN(+period)) {
            deprecateSimple(
              name,
              "moment()." + name + "(period, number) is deprecated. Please use moment()." + name + "(number, period). See http://momentjs.com/guides/#/warnings/add-inverted-param/ for more info."
            );
            tmp = val;
            val = period;
            period = tmp;
          }
          dur = createDuration(val, period);
          addSubtract(this, dur, direction);
          return this;
        };
      }
      function addSubtract(mom, duration, isAdding, updateOffset) {
        var milliseconds2 = duration._milliseconds, days2 = absRound(duration._days), months2 = absRound(duration._months);
        if (!mom.isValid()) {
          return;
        }
        updateOffset = updateOffset == null ? true : updateOffset;
        if (months2) {
          setMonth(mom, get(mom, "Month") + months2 * isAdding);
        }
        if (days2) {
          set$1(mom, "Date", get(mom, "Date") + days2 * isAdding);
        }
        if (milliseconds2) {
          mom._d.setTime(mom._d.valueOf() + milliseconds2 * isAdding);
        }
        if (updateOffset) {
          hooks2.updateOffset(mom, days2 || months2);
        }
      }
      var add = createAdder(1, "add"), subtract = createAdder(-1, "subtract");
      function isString(input) {
        return typeof input === "string" || input instanceof String;
      }
      function isMomentInput(input) {
        return isMoment(input) || isDate(input) || isString(input) || isNumber(input) || isNumberOrStringArray(input) || isMomentInputObject(input) || input === null || input === void 0;
      }
      function isMomentInputObject(input) {
        var objectTest = isObject(input) && !isObjectEmpty(input), propertyTest = false, properties = [
          "years",
          "year",
          "y",
          "months",
          "month",
          "M",
          "days",
          "day",
          "d",
          "dates",
          "date",
          "D",
          "hours",
          "hour",
          "h",
          "minutes",
          "minute",
          "m",
          "seconds",
          "second",
          "s",
          "milliseconds",
          "millisecond",
          "ms"
        ], i, property, propertyLen = properties.length;
        for (i = 0; i < propertyLen; i += 1) {
          property = properties[i];
          propertyTest = propertyTest || hasOwnProp(input, property);
        }
        return objectTest && propertyTest;
      }
      function isNumberOrStringArray(input) {
        var arrayTest = isArray(input), dataTypeTest = false;
        if (arrayTest) {
          dataTypeTest = input.filter(function(item) {
            return !isNumber(item) && isString(input);
          }).length === 0;
        }
        return arrayTest && dataTypeTest;
      }
      function isCalendarSpec(input) {
        var objectTest = isObject(input) && !isObjectEmpty(input), propertyTest = false, properties = [
          "sameDay",
          "nextDay",
          "lastDay",
          "nextWeek",
          "lastWeek",
          "sameElse"
        ], i, property;
        for (i = 0; i < properties.length; i += 1) {
          property = properties[i];
          propertyTest = propertyTest || hasOwnProp(input, property);
        }
        return objectTest && propertyTest;
      }
      function getCalendarFormat(myMoment, now2) {
        var diff2 = myMoment.diff(now2, "days", true);
        return diff2 < -6 ? "sameElse" : diff2 < -1 ? "lastWeek" : diff2 < 0 ? "lastDay" : diff2 < 1 ? "sameDay" : diff2 < 2 ? "nextDay" : diff2 < 7 ? "nextWeek" : "sameElse";
      }
      function calendar$1(time, formats) {
        if (arguments.length === 1) {
          if (!arguments[0]) {
            time = void 0;
            formats = void 0;
          } else if (isMomentInput(arguments[0])) {
            time = arguments[0];
            formats = void 0;
          } else if (isCalendarSpec(arguments[0])) {
            formats = arguments[0];
            time = void 0;
          }
        }
        var now2 = time || createLocal(), sod = cloneWithOffset(now2, this).startOf("day"), format2 = hooks2.calendarFormat(this, sod) || "sameElse", output = formats && (isFunction(formats[format2]) ? formats[format2].call(this, now2) : formats[format2]);
        return this.format(
          output || this.localeData().calendar(format2, this, createLocal(now2))
        );
      }
      function clone() {
        return new Moment(this);
      }
      function isAfter(input, units) {
        var localInput = isMoment(input) ? input : createLocal(input);
        if (!(this.isValid() && localInput.isValid())) {
          return false;
        }
        units = normalizeUnits(units) || "millisecond";
        if (units === "millisecond") {
          return this.valueOf() > localInput.valueOf();
        } else {
          return localInput.valueOf() < this.clone().startOf(units).valueOf();
        }
      }
      function isBefore(input, units) {
        var localInput = isMoment(input) ? input : createLocal(input);
        if (!(this.isValid() && localInput.isValid())) {
          return false;
        }
        units = normalizeUnits(units) || "millisecond";
        if (units === "millisecond") {
          return this.valueOf() < localInput.valueOf();
        } else {
          return this.clone().endOf(units).valueOf() < localInput.valueOf();
        }
      }
      function isBetween(from2, to2, units, inclusivity) {
        var localFrom = isMoment(from2) ? from2 : createLocal(from2), localTo = isMoment(to2) ? to2 : createLocal(to2);
        if (!(this.isValid() && localFrom.isValid() && localTo.isValid())) {
          return false;
        }
        inclusivity = inclusivity || "()";
        return (inclusivity[0] === "(" ? this.isAfter(localFrom, units) : !this.isBefore(localFrom, units)) && (inclusivity[1] === ")" ? this.isBefore(localTo, units) : !this.isAfter(localTo, units));
      }
      function isSame(input, units) {
        var localInput = isMoment(input) ? input : createLocal(input), inputMs;
        if (!(this.isValid() && localInput.isValid())) {
          return false;
        }
        units = normalizeUnits(units) || "millisecond";
        if (units === "millisecond") {
          return this.valueOf() === localInput.valueOf();
        } else {
          inputMs = localInput.valueOf();
          return this.clone().startOf(units).valueOf() <= inputMs && inputMs <= this.clone().endOf(units).valueOf();
        }
      }
      function isSameOrAfter(input, units) {
        return this.isSame(input, units) || this.isAfter(input, units);
      }
      function isSameOrBefore(input, units) {
        return this.isSame(input, units) || this.isBefore(input, units);
      }
      function diff(input, units, asFloat) {
        var that, zoneDelta, output;
        if (!this.isValid()) {
          return NaN;
        }
        that = cloneWithOffset(input, this);
        if (!that.isValid()) {
          return NaN;
        }
        zoneDelta = (that.utcOffset() - this.utcOffset()) * 6e4;
        units = normalizeUnits(units);
        switch (units) {
          case "year":
            output = monthDiff(this, that) / 12;
            break;
          case "month":
            output = monthDiff(this, that);
            break;
          case "quarter":
            output = monthDiff(this, that) / 3;
            break;
          case "second":
            output = (this - that) / 1e3;
            break;
          case "minute":
            output = (this - that) / 6e4;
            break;
          case "hour":
            output = (this - that) / 36e5;
            break;
          case "day":
            output = (this - that - zoneDelta) / 864e5;
            break;
          case "week":
            output = (this - that - zoneDelta) / 6048e5;
            break;
          default:
            output = this - that;
        }
        return asFloat ? output : absFloor(output);
      }
      function monthDiff(a, b) {
        if (a.date() < b.date()) {
          return -monthDiff(b, a);
        }
        var wholeMonthDiff = (b.year() - a.year()) * 12 + (b.month() - a.month()), anchor = a.clone().add(wholeMonthDiff, "months"), anchor2, adjust;
        if (b - anchor < 0) {
          anchor2 = a.clone().add(wholeMonthDiff - 1, "months");
          adjust = (b - anchor) / (anchor - anchor2);
        } else {
          anchor2 = a.clone().add(wholeMonthDiff + 1, "months");
          adjust = (b - anchor) / (anchor2 - anchor);
        }
        return -(wholeMonthDiff + adjust) || 0;
      }
      hooks2.defaultFormat = "YYYY-MM-DDTHH:mm:ssZ";
      hooks2.defaultFormatUtc = "YYYY-MM-DDTHH:mm:ss[Z]";
      function toString() {
        return this.clone().locale("en").format("ddd MMM DD YYYY HH:mm:ss [GMT]ZZ");
      }
      function toISOString(keepOffset) {
        if (!this.isValid()) {
          return null;
        }
        var utc = keepOffset !== true, m = utc ? this.clone().utc() : this;
        if (m.year() < 0 || m.year() > 9999) {
          return formatMoment(
            m,
            utc ? "YYYYYY-MM-DD[T]HH:mm:ss.SSS[Z]" : "YYYYYY-MM-DD[T]HH:mm:ss.SSSZ"
          );
        }
        if (isFunction(Date.prototype.toISOString)) {
          if (utc) {
            return this.toDate().toISOString();
          } else {
            return new Date(this.valueOf() + this.utcOffset() * 60 * 1e3).toISOString().replace("Z", formatMoment(m, "Z"));
          }
        }
        return formatMoment(
          m,
          utc ? "YYYY-MM-DD[T]HH:mm:ss.SSS[Z]" : "YYYY-MM-DD[T]HH:mm:ss.SSSZ"
        );
      }
      function inspect() {
        if (!this.isValid()) {
          return "moment.invalid(/* " + this._i + " */)";
        }
        var func = "moment", zone = "", prefix, year, datetime, suffix;
        if (!this.isLocal()) {
          func = this.utcOffset() === 0 ? "moment.utc" : "moment.parseZone";
          zone = "Z";
        }
        prefix = "[" + func + '("]';
        year = 0 <= this.year() && this.year() <= 9999 ? "YYYY" : "YYYYYY";
        datetime = "-MM-DD[T]HH:mm:ss.SSS";
        suffix = zone + '[")]';
        return this.format(prefix + year + datetime + suffix);
      }
      function format(inputString) {
        if (!inputString) {
          inputString = this.isUtc() ? hooks2.defaultFormatUtc : hooks2.defaultFormat;
        }
        var output = formatMoment(this, inputString);
        return this.localeData().postformat(output);
      }
      function from(time, withoutSuffix) {
        if (this.isValid() && (isMoment(time) && time.isValid() || createLocal(time).isValid())) {
          return createDuration({ to: this, from: time }).locale(this.locale()).humanize(!withoutSuffix);
        } else {
          return this.localeData().invalidDate();
        }
      }
      function fromNow(withoutSuffix) {
        return this.from(createLocal(), withoutSuffix);
      }
      function to(time, withoutSuffix) {
        if (this.isValid() && (isMoment(time) && time.isValid() || createLocal(time).isValid())) {
          return createDuration({ from: this, to: time }).locale(this.locale()).humanize(!withoutSuffix);
        } else {
          return this.localeData().invalidDate();
        }
      }
      function toNow(withoutSuffix) {
        return this.to(createLocal(), withoutSuffix);
      }
      function locale2(key) {
        var newLocaleData;
        if (key === void 0) {
          return this._locale._abbr;
        } else {
          newLocaleData = getLocale(key);
          if (newLocaleData != null) {
            this._locale = newLocaleData;
          }
          return this;
        }
      }
      var lang = deprecate(
        "moment().lang() is deprecated. Instead, use moment().localeData() to get the language configuration. Use moment().locale() to change languages.",
        function(key) {
          if (key === void 0) {
            return this.localeData();
          } else {
            return this.locale(key);
          }
        }
      );
      function localeData() {
        return this._locale;
      }
      var MS_PER_SECOND = 1e3, MS_PER_MINUTE = 60 * MS_PER_SECOND, MS_PER_HOUR = 60 * MS_PER_MINUTE, MS_PER_400_YEARS = (365 * 400 + 97) * 24 * MS_PER_HOUR;
      function mod$1(dividend, divisor) {
        return (dividend % divisor + divisor) % divisor;
      }
      function localStartOfDate(y, m, d) {
        if (y < 100 && y >= 0) {
          return new Date(y + 400, m, d) - MS_PER_400_YEARS;
        } else {
          return new Date(y, m, d).valueOf();
        }
      }
      function utcStartOfDate(y, m, d) {
        if (y < 100 && y >= 0) {
          return Date.UTC(y + 400, m, d) - MS_PER_400_YEARS;
        } else {
          return Date.UTC(y, m, d);
        }
      }
      function startOf(units) {
        var time, startOfDate;
        units = normalizeUnits(units);
        if (units === void 0 || units === "millisecond" || !this.isValid()) {
          return this;
        }
        startOfDate = this._isUTC ? utcStartOfDate : localStartOfDate;
        switch (units) {
          case "year":
            time = startOfDate(this.year(), 0, 1);
            break;
          case "quarter":
            time = startOfDate(
              this.year(),
              this.month() - this.month() % 3,
              1
            );
            break;
          case "month":
            time = startOfDate(this.year(), this.month(), 1);
            break;
          case "week":
            time = startOfDate(
              this.year(),
              this.month(),
              this.date() - this.weekday()
            );
            break;
          case "isoWeek":
            time = startOfDate(
              this.year(),
              this.month(),
              this.date() - (this.isoWeekday() - 1)
            );
            break;
          case "day":
          case "date":
            time = startOfDate(this.year(), this.month(), this.date());
            break;
          case "hour":
            time = this._d.valueOf();
            time -= mod$1(
              time + (this._isUTC ? 0 : this.utcOffset() * MS_PER_MINUTE),
              MS_PER_HOUR
            );
            break;
          case "minute":
            time = this._d.valueOf();
            time -= mod$1(time, MS_PER_MINUTE);
            break;
          case "second":
            time = this._d.valueOf();
            time -= mod$1(time, MS_PER_SECOND);
            break;
        }
        this._d.setTime(time);
        hooks2.updateOffset(this, true);
        return this;
      }
      function endOf(units) {
        var time, startOfDate;
        units = normalizeUnits(units);
        if (units === void 0 || units === "millisecond" || !this.isValid()) {
          return this;
        }
        startOfDate = this._isUTC ? utcStartOfDate : localStartOfDate;
        switch (units) {
          case "year":
            time = startOfDate(this.year() + 1, 0, 1) - 1;
            break;
          case "quarter":
            time = startOfDate(
              this.year(),
              this.month() - this.month() % 3 + 3,
              1
            ) - 1;
            break;
          case "month":
            time = startOfDate(this.year(), this.month() + 1, 1) - 1;
            break;
          case "week":
            time = startOfDate(
              this.year(),
              this.month(),
              this.date() - this.weekday() + 7
            ) - 1;
            break;
          case "isoWeek":
            time = startOfDate(
              this.year(),
              this.month(),
              this.date() - (this.isoWeekday() - 1) + 7
            ) - 1;
            break;
          case "day":
          case "date":
            time = startOfDate(this.year(), this.month(), this.date() + 1) - 1;
            break;
          case "hour":
            time = this._d.valueOf();
            time += MS_PER_HOUR - mod$1(
              time + (this._isUTC ? 0 : this.utcOffset() * MS_PER_MINUTE),
              MS_PER_HOUR
            ) - 1;
            break;
          case "minute":
            time = this._d.valueOf();
            time += MS_PER_MINUTE - mod$1(time, MS_PER_MINUTE) - 1;
            break;
          case "second":
            time = this._d.valueOf();
            time += MS_PER_SECOND - mod$1(time, MS_PER_SECOND) - 1;
            break;
        }
        this._d.setTime(time);
        hooks2.updateOffset(this, true);
        return this;
      }
      function valueOf() {
        return this._d.valueOf() - (this._offset || 0) * 6e4;
      }
      function unix() {
        return Math.floor(this.valueOf() / 1e3);
      }
      function toDate() {
        return new Date(this.valueOf());
      }
      function toArray() {
        var m = this;
        return [
          m.year(),
          m.month(),
          m.date(),
          m.hour(),
          m.minute(),
          m.second(),
          m.millisecond()
        ];
      }
      function toObject() {
        var m = this;
        return {
          years: m.year(),
          months: m.month(),
          date: m.date(),
          hours: m.hours(),
          minutes: m.minutes(),
          seconds: m.seconds(),
          milliseconds: m.milliseconds()
        };
      }
      function toJSON() {
        return this.isValid() ? this.toISOString() : null;
      }
      function isValid$2() {
        return isValid(this);
      }
      function parsingFlags() {
        return extend({}, getParsingFlags(this));
      }
      function invalidAt() {
        return getParsingFlags(this).overflow;
      }
      function creationData() {
        return {
          input: this._i,
          format: this._f,
          locale: this._locale,
          isUTC: this._isUTC,
          strict: this._strict
        };
      }
      addFormatToken("N", 0, 0, "eraAbbr");
      addFormatToken("NN", 0, 0, "eraAbbr");
      addFormatToken("NNN", 0, 0, "eraAbbr");
      addFormatToken("NNNN", 0, 0, "eraName");
      addFormatToken("NNNNN", 0, 0, "eraNarrow");
      addFormatToken("y", ["y", 1], "yo", "eraYear");
      addFormatToken("y", ["yy", 2], 0, "eraYear");
      addFormatToken("y", ["yyy", 3], 0, "eraYear");
      addFormatToken("y", ["yyyy", 4], 0, "eraYear");
      addRegexToken("N", matchEraAbbr);
      addRegexToken("NN", matchEraAbbr);
      addRegexToken("NNN", matchEraAbbr);
      addRegexToken("NNNN", matchEraName);
      addRegexToken("NNNNN", matchEraNarrow);
      addParseToken(
        ["N", "NN", "NNN", "NNNN", "NNNNN"],
        function(input, array, config, token2) {
          var era = config._locale.erasParse(input, token2, config._strict);
          if (era) {
            getParsingFlags(config).era = era;
          } else {
            getParsingFlags(config).invalidEra = input;
          }
        }
      );
      addRegexToken("y", matchUnsigned);
      addRegexToken("yy", matchUnsigned);
      addRegexToken("yyy", matchUnsigned);
      addRegexToken("yyyy", matchUnsigned);
      addRegexToken("yo", matchEraYearOrdinal);
      addParseToken(["y", "yy", "yyy", "yyyy"], YEAR);
      addParseToken(["yo"], function(input, array, config, token2) {
        var match;
        if (config._locale._eraYearOrdinalRegex) {
          match = input.match(config._locale._eraYearOrdinalRegex);
        }
        if (config._locale.eraYearOrdinalParse) {
          array[YEAR] = config._locale.eraYearOrdinalParse(input, match);
        } else {
          array[YEAR] = parseInt(input, 10);
        }
      });
      function localeEras(m, format2) {
        var i, l, date, eras = this._eras || getLocale("en")._eras;
        for (i = 0, l = eras.length; i < l; ++i) {
          switch (typeof eras[i].since) {
            case "string":
              date = hooks2(eras[i].since).startOf("day");
              eras[i].since = date.valueOf();
              break;
          }
          switch (typeof eras[i].until) {
            case "undefined":
              eras[i].until = Infinity;
              break;
            case "string":
              date = hooks2(eras[i].until).startOf("day").valueOf();
              eras[i].until = date.valueOf();
              break;
          }
        }
        return eras;
      }
      function localeErasParse(eraName, format2, strict) {
        var i, l, eras = this.eras(), name, abbr, narrow;
        eraName = eraName.toUpperCase();
        for (i = 0, l = eras.length; i < l; ++i) {
          name = eras[i].name.toUpperCase();
          abbr = eras[i].abbr.toUpperCase();
          narrow = eras[i].narrow.toUpperCase();
          if (strict) {
            switch (format2) {
              case "N":
              case "NN":
              case "NNN":
                if (abbr === eraName) {
                  return eras[i];
                }
                break;
              case "NNNN":
                if (name === eraName) {
                  return eras[i];
                }
                break;
              case "NNNNN":
                if (narrow === eraName) {
                  return eras[i];
                }
                break;
            }
          } else if ([name, abbr, narrow].indexOf(eraName) >= 0) {
            return eras[i];
          }
        }
      }
      function localeErasConvertYear(era, year) {
        var dir = era.since <= era.until ? 1 : -1;
        if (year === void 0) {
          return hooks2(era.since).year();
        } else {
          return hooks2(era.since).year() + (year - era.offset) * dir;
        }
      }
      function getEraName() {
        var i, l, val, eras = this.localeData().eras();
        for (i = 0, l = eras.length; i < l; ++i) {
          val = this.clone().startOf("day").valueOf();
          if (eras[i].since <= val && val <= eras[i].until) {
            return eras[i].name;
          }
          if (eras[i].until <= val && val <= eras[i].since) {
            return eras[i].name;
          }
        }
        return "";
      }
      function getEraNarrow() {
        var i, l, val, eras = this.localeData().eras();
        for (i = 0, l = eras.length; i < l; ++i) {
          val = this.clone().startOf("day").valueOf();
          if (eras[i].since <= val && val <= eras[i].until) {
            return eras[i].narrow;
          }
          if (eras[i].until <= val && val <= eras[i].since) {
            return eras[i].narrow;
          }
        }
        return "";
      }
      function getEraAbbr() {
        var i, l, val, eras = this.localeData().eras();
        for (i = 0, l = eras.length; i < l; ++i) {
          val = this.clone().startOf("day").valueOf();
          if (eras[i].since <= val && val <= eras[i].until) {
            return eras[i].abbr;
          }
          if (eras[i].until <= val && val <= eras[i].since) {
            return eras[i].abbr;
          }
        }
        return "";
      }
      function getEraYear() {
        var i, l, dir, val, eras = this.localeData().eras();
        for (i = 0, l = eras.length; i < l; ++i) {
          dir = eras[i].since <= eras[i].until ? 1 : -1;
          val = this.clone().startOf("day").valueOf();
          if (eras[i].since <= val && val <= eras[i].until || eras[i].until <= val && val <= eras[i].since) {
            return (this.year() - hooks2(eras[i].since).year()) * dir + eras[i].offset;
          }
        }
        return this.year();
      }
      function erasNameRegex(isStrict) {
        if (!hasOwnProp(this, "_erasNameRegex")) {
          computeErasParse.call(this);
        }
        return isStrict ? this._erasNameRegex : this._erasRegex;
      }
      function erasAbbrRegex(isStrict) {
        if (!hasOwnProp(this, "_erasAbbrRegex")) {
          computeErasParse.call(this);
        }
        return isStrict ? this._erasAbbrRegex : this._erasRegex;
      }
      function erasNarrowRegex(isStrict) {
        if (!hasOwnProp(this, "_erasNarrowRegex")) {
          computeErasParse.call(this);
        }
        return isStrict ? this._erasNarrowRegex : this._erasRegex;
      }
      function matchEraAbbr(isStrict, locale3) {
        return locale3.erasAbbrRegex(isStrict);
      }
      function matchEraName(isStrict, locale3) {
        return locale3.erasNameRegex(isStrict);
      }
      function matchEraNarrow(isStrict, locale3) {
        return locale3.erasNarrowRegex(isStrict);
      }
      function matchEraYearOrdinal(isStrict, locale3) {
        return locale3._eraYearOrdinalRegex || matchUnsigned;
      }
      function computeErasParse() {
        var abbrPieces = [], namePieces = [], narrowPieces = [], mixedPieces = [], i, l, erasName, erasAbbr, erasNarrow, eras = this.eras();
        for (i = 0, l = eras.length; i < l; ++i) {
          erasName = regexEscape(eras[i].name);
          erasAbbr = regexEscape(eras[i].abbr);
          erasNarrow = regexEscape(eras[i].narrow);
          namePieces.push(erasName);
          abbrPieces.push(erasAbbr);
          narrowPieces.push(erasNarrow);
          mixedPieces.push(erasName);
          mixedPieces.push(erasAbbr);
          mixedPieces.push(erasNarrow);
        }
        this._erasRegex = new RegExp("^(" + mixedPieces.join("|") + ")", "i");
        this._erasNameRegex = new RegExp("^(" + namePieces.join("|") + ")", "i");
        this._erasAbbrRegex = new RegExp("^(" + abbrPieces.join("|") + ")", "i");
        this._erasNarrowRegex = new RegExp(
          "^(" + narrowPieces.join("|") + ")",
          "i"
        );
      }
      addFormatToken(0, ["gg", 2], 0, function() {
        return this.weekYear() % 100;
      });
      addFormatToken(0, ["GG", 2], 0, function() {
        return this.isoWeekYear() % 100;
      });
      function addWeekYearFormatToken(token2, getter) {
        addFormatToken(0, [token2, token2.length], 0, getter);
      }
      addWeekYearFormatToken("gggg", "weekYear");
      addWeekYearFormatToken("ggggg", "weekYear");
      addWeekYearFormatToken("GGGG", "isoWeekYear");
      addWeekYearFormatToken("GGGGG", "isoWeekYear");
      addRegexToken("G", matchSigned);
      addRegexToken("g", matchSigned);
      addRegexToken("GG", match1to2, match2);
      addRegexToken("gg", match1to2, match2);
      addRegexToken("GGGG", match1to4, match4);
      addRegexToken("gggg", match1to4, match4);
      addRegexToken("GGGGG", match1to6, match6);
      addRegexToken("ggggg", match1to6, match6);
      addWeekParseToken(
        ["gggg", "ggggg", "GGGG", "GGGGG"],
        function(input, week, config, token2) {
          week[token2.substr(0, 2)] = toInt(input);
        }
      );
      addWeekParseToken(["gg", "GG"], function(input, week, config, token2) {
        week[token2] = hooks2.parseTwoDigitYear(input);
      });
      function getSetWeekYear(input) {
        return getSetWeekYearHelper.call(
          this,
          input,
          this.week(),
          this.weekday() + this.localeData()._week.dow,
          this.localeData()._week.dow,
          this.localeData()._week.doy
        );
      }
      function getSetISOWeekYear(input) {
        return getSetWeekYearHelper.call(
          this,
          input,
          this.isoWeek(),
          this.isoWeekday(),
          1,
          4
        );
      }
      function getISOWeeksInYear() {
        return weeksInYear(this.year(), 1, 4);
      }
      function getISOWeeksInISOWeekYear() {
        return weeksInYear(this.isoWeekYear(), 1, 4);
      }
      function getWeeksInYear() {
        var weekInfo = this.localeData()._week;
        return weeksInYear(this.year(), weekInfo.dow, weekInfo.doy);
      }
      function getWeeksInWeekYear() {
        var weekInfo = this.localeData()._week;
        return weeksInYear(this.weekYear(), weekInfo.dow, weekInfo.doy);
      }
      function getSetWeekYearHelper(input, week, weekday, dow, doy) {
        var weeksTarget;
        if (input == null) {
          return weekOfYear(this, dow, doy).year;
        } else {
          weeksTarget = weeksInYear(input, dow, doy);
          if (week > weeksTarget) {
            week = weeksTarget;
          }
          return setWeekAll.call(this, input, week, weekday, dow, doy);
        }
      }
      function setWeekAll(weekYear, week, weekday, dow, doy) {
        var dayOfYearData = dayOfYearFromWeeks(weekYear, week, weekday, dow, doy), date = createUTCDate(dayOfYearData.year, 0, dayOfYearData.dayOfYear);
        this.year(date.getUTCFullYear());
        this.month(date.getUTCMonth());
        this.date(date.getUTCDate());
        return this;
      }
      addFormatToken("Q", 0, "Qo", "quarter");
      addRegexToken("Q", match1);
      addParseToken("Q", function(input, array) {
        array[MONTH] = (toInt(input) - 1) * 3;
      });
      function getSetQuarter(input) {
        return input == null ? Math.ceil((this.month() + 1) / 3) : this.month((input - 1) * 3 + this.month() % 3);
      }
      addFormatToken("D", ["DD", 2], "Do", "date");
      addRegexToken("D", match1to2, match1to2NoLeadingZero);
      addRegexToken("DD", match1to2, match2);
      addRegexToken("Do", function(isStrict, locale3) {
        return isStrict ? locale3._dayOfMonthOrdinalParse || locale3._ordinalParse : locale3._dayOfMonthOrdinalParseLenient;
      });
      addParseToken(["D", "DD"], DATE);
      addParseToken("Do", function(input, array) {
        array[DATE] = toInt(input.match(match1to2)[0]);
      });
      var getSetDayOfMonth = makeGetSet("Date", true);
      addFormatToken("DDD", ["DDDD", 3], "DDDo", "dayOfYear");
      addRegexToken("DDD", match1to3);
      addRegexToken("DDDD", match3);
      addParseToken(["DDD", "DDDD"], function(input, array, config) {
        config._dayOfYear = toInt(input);
      });
      function getSetDayOfYear(input) {
        var dayOfYear = Math.round(
          (this.clone().startOf("day") - this.clone().startOf("year")) / 864e5
        ) + 1;
        return input == null ? dayOfYear : this.add(input - dayOfYear, "d");
      }
      addFormatToken("m", ["mm", 2], 0, "minute");
      addRegexToken("m", match1to2, match1to2HasZero);
      addRegexToken("mm", match1to2, match2);
      addParseToken(["m", "mm"], MINUTE);
      var getSetMinute = makeGetSet("Minutes", false);
      addFormatToken("s", ["ss", 2], 0, "second");
      addRegexToken("s", match1to2, match1to2HasZero);
      addRegexToken("ss", match1to2, match2);
      addParseToken(["s", "ss"], SECOND);
      var getSetSecond = makeGetSet("Seconds", false);
      addFormatToken("S", 0, 0, function() {
        return ~~(this.millisecond() / 100);
      });
      addFormatToken(0, ["SS", 2], 0, function() {
        return ~~(this.millisecond() / 10);
      });
      addFormatToken(0, ["SSS", 3], 0, "millisecond");
      addFormatToken(0, ["SSSS", 4], 0, function() {
        return this.millisecond() * 10;
      });
      addFormatToken(0, ["SSSSS", 5], 0, function() {
        return this.millisecond() * 100;
      });
      addFormatToken(0, ["SSSSSS", 6], 0, function() {
        return this.millisecond() * 1e3;
      });
      addFormatToken(0, ["SSSSSSS", 7], 0, function() {
        return this.millisecond() * 1e4;
      });
      addFormatToken(0, ["SSSSSSSS", 8], 0, function() {
        return this.millisecond() * 1e5;
      });
      addFormatToken(0, ["SSSSSSSSS", 9], 0, function() {
        return this.millisecond() * 1e6;
      });
      addRegexToken("S", match1to3, match1);
      addRegexToken("SS", match1to3, match2);
      addRegexToken("SSS", match1to3, match3);
      var token, getSetMillisecond;
      for (token = "SSSS"; token.length <= 9; token += "S") {
        addRegexToken(token, matchUnsigned);
      }
      function parseMs(input, array) {
        array[MILLISECOND] = toInt(("0." + input) * 1e3);
      }
      for (token = "S"; token.length <= 9; token += "S") {
        addParseToken(token, parseMs);
      }
      getSetMillisecond = makeGetSet("Milliseconds", false);
      addFormatToken("z", 0, 0, "zoneAbbr");
      addFormatToken("zz", 0, 0, "zoneName");
      function getZoneAbbr() {
        return this._isUTC ? "UTC" : "";
      }
      function getZoneName() {
        return this._isUTC ? "Coordinated Universal Time" : "";
      }
      var proto = Moment.prototype;
      proto.add = add;
      proto.calendar = calendar$1;
      proto.clone = clone;
      proto.diff = diff;
      proto.endOf = endOf;
      proto.format = format;
      proto.from = from;
      proto.fromNow = fromNow;
      proto.to = to;
      proto.toNow = toNow;
      proto.get = stringGet;
      proto.invalidAt = invalidAt;
      proto.isAfter = isAfter;
      proto.isBefore = isBefore;
      proto.isBetween = isBetween;
      proto.isSame = isSame;
      proto.isSameOrAfter = isSameOrAfter;
      proto.isSameOrBefore = isSameOrBefore;
      proto.isValid = isValid$2;
      proto.lang = lang;
      proto.locale = locale2;
      proto.localeData = localeData;
      proto.max = prototypeMax;
      proto.min = prototypeMin;
      proto.parsingFlags = parsingFlags;
      proto.set = stringSet;
      proto.startOf = startOf;
      proto.subtract = subtract;
      proto.toArray = toArray;
      proto.toObject = toObject;
      proto.toDate = toDate;
      proto.toISOString = toISOString;
      proto.inspect = inspect;
      if (typeof Symbol !== "undefined" && Symbol.for != null) {
        proto[Symbol.for("nodejs.util.inspect.custom")] = function() {
          return "Moment<" + this.format() + ">";
        };
      }
      proto.toJSON = toJSON;
      proto.toString = toString;
      proto.unix = unix;
      proto.valueOf = valueOf;
      proto.creationData = creationData;
      proto.eraName = getEraName;
      proto.eraNarrow = getEraNarrow;
      proto.eraAbbr = getEraAbbr;
      proto.eraYear = getEraYear;
      proto.year = getSetYear;
      proto.isLeapYear = getIsLeapYear;
      proto.weekYear = getSetWeekYear;
      proto.isoWeekYear = getSetISOWeekYear;
      proto.quarter = proto.quarters = getSetQuarter;
      proto.month = getSetMonth;
      proto.daysInMonth = getDaysInMonth;
      proto.week = proto.weeks = getSetWeek;
      proto.isoWeek = proto.isoWeeks = getSetISOWeek;
      proto.weeksInYear = getWeeksInYear;
      proto.weeksInWeekYear = getWeeksInWeekYear;
      proto.isoWeeksInYear = getISOWeeksInYear;
      proto.isoWeeksInISOWeekYear = getISOWeeksInISOWeekYear;
      proto.date = getSetDayOfMonth;
      proto.day = proto.days = getSetDayOfWeek;
      proto.weekday = getSetLocaleDayOfWeek;
      proto.isoWeekday = getSetISODayOfWeek;
      proto.dayOfYear = getSetDayOfYear;
      proto.hour = proto.hours = getSetHour;
      proto.minute = proto.minutes = getSetMinute;
      proto.second = proto.seconds = getSetSecond;
      proto.millisecond = proto.milliseconds = getSetMillisecond;
      proto.utcOffset = getSetOffset;
      proto.utc = setOffsetToUTC;
      proto.local = setOffsetToLocal;
      proto.parseZone = setOffsetToParsedOffset;
      proto.hasAlignedHourOffset = hasAlignedHourOffset;
      proto.isDST = isDaylightSavingTime;
      proto.isLocal = isLocal;
      proto.isUtcOffset = isUtcOffset;
      proto.isUtc = isUtc;
      proto.isUTC = isUtc;
      proto.zoneAbbr = getZoneAbbr;
      proto.zoneName = getZoneName;
      proto.dates = deprecate(
        "dates accessor is deprecated. Use date instead.",
        getSetDayOfMonth
      );
      proto.months = deprecate(
        "months accessor is deprecated. Use month instead",
        getSetMonth
      );
      proto.years = deprecate(
        "years accessor is deprecated. Use year instead",
        getSetYear
      );
      proto.zone = deprecate(
        "moment().zone is deprecated, use moment().utcOffset instead. http://momentjs.com/guides/#/warnings/zone/",
        getSetZone
      );
      proto.isDSTShifted = deprecate(
        "isDSTShifted is deprecated. See http://momentjs.com/guides/#/warnings/dst-shifted/ for more information",
        isDaylightSavingTimeShifted
      );
      function createUnix(input) {
        return createLocal(input * 1e3);
      }
      function createInZone() {
        return createLocal.apply(null, arguments).parseZone();
      }
      function preParsePostFormat(string) {
        return string;
      }
      var proto$1 = Locale.prototype;
      proto$1.calendar = calendar;
      proto$1.longDateFormat = longDateFormat;
      proto$1.invalidDate = invalidDate;
      proto$1.ordinal = ordinal;
      proto$1.preparse = preParsePostFormat;
      proto$1.postformat = preParsePostFormat;
      proto$1.relativeTime = relativeTime;
      proto$1.pastFuture = pastFuture;
      proto$1.set = set;
      proto$1.eras = localeEras;
      proto$1.erasParse = localeErasParse;
      proto$1.erasConvertYear = localeErasConvertYear;
      proto$1.erasAbbrRegex = erasAbbrRegex;
      proto$1.erasNameRegex = erasNameRegex;
      proto$1.erasNarrowRegex = erasNarrowRegex;
      proto$1.months = localeMonths;
      proto$1.monthsShort = localeMonthsShort;
      proto$1.monthsParse = localeMonthsParse;
      proto$1.monthsRegex = monthsRegex;
      proto$1.monthsShortRegex = monthsShortRegex;
      proto$1.week = localeWeek;
      proto$1.firstDayOfYear = localeFirstDayOfYear;
      proto$1.firstDayOfWeek = localeFirstDayOfWeek;
      proto$1.weekdays = localeWeekdays;
      proto$1.weekdaysMin = localeWeekdaysMin;
      proto$1.weekdaysShort = localeWeekdaysShort;
      proto$1.weekdaysParse = localeWeekdaysParse;
      proto$1.weekdaysRegex = weekdaysRegex;
      proto$1.weekdaysShortRegex = weekdaysShortRegex;
      proto$1.weekdaysMinRegex = weekdaysMinRegex;
      proto$1.isPM = localeIsPM;
      proto$1.meridiem = localeMeridiem;
      function get$1(format2, index, field, setter) {
        var locale3 = getLocale(), utc = createUTC().set(setter, index);
        return locale3[field](utc, format2);
      }
      function listMonthsImpl(format2, index, field) {
        if (isNumber(format2)) {
          index = format2;
          format2 = void 0;
        }
        format2 = format2 || "";
        if (index != null) {
          return get$1(format2, index, field, "month");
        }
        var i, out = [];
        for (i = 0; i < 12; i++) {
          out[i] = get$1(format2, i, field, "month");
        }
        return out;
      }
      function listWeekdaysImpl(localeSorted, format2, index, field) {
        if (typeof localeSorted === "boolean") {
          if (isNumber(format2)) {
            index = format2;
            format2 = void 0;
          }
          format2 = format2 || "";
        } else {
          format2 = localeSorted;
          index = format2;
          localeSorted = false;
          if (isNumber(format2)) {
            index = format2;
            format2 = void 0;
          }
          format2 = format2 || "";
        }
        var locale3 = getLocale(), shift = localeSorted ? locale3._week.dow : 0, i, out = [];
        if (index != null) {
          return get$1(format2, (index + shift) % 7, field, "day");
        }
        for (i = 0; i < 7; i++) {
          out[i] = get$1(format2, (i + shift) % 7, field, "day");
        }
        return out;
      }
      function listMonths(format2, index) {
        return listMonthsImpl(format2, index, "months");
      }
      function listMonthsShort(format2, index) {
        return listMonthsImpl(format2, index, "monthsShort");
      }
      function listWeekdays(localeSorted, format2, index) {
        return listWeekdaysImpl(localeSorted, format2, index, "weekdays");
      }
      function listWeekdaysShort(localeSorted, format2, index) {
        return listWeekdaysImpl(localeSorted, format2, index, "weekdaysShort");
      }
      function listWeekdaysMin(localeSorted, format2, index) {
        return listWeekdaysImpl(localeSorted, format2, index, "weekdaysMin");
      }
      getSetGlobalLocale("en", {
        eras: [
          {
            since: "0001-01-01",
            until: Infinity,
            offset: 1,
            name: "Anno Domini",
            narrow: "AD",
            abbr: "AD"
          },
          {
            since: "0000-12-31",
            until: -Infinity,
            offset: 1,
            name: "Before Christ",
            narrow: "BC",
            abbr: "BC"
          }
        ],
        dayOfMonthOrdinalParse: /\d{1,2}(th|st|nd|rd)/,
        ordinal: function(number) {
          var b = number % 10, output = toInt(number % 100 / 10) === 1 ? "th" : b === 1 ? "st" : b === 2 ? "nd" : b === 3 ? "rd" : "th";
          return number + output;
        }
      });
      hooks2.lang = deprecate(
        "moment.lang is deprecated. Use moment.locale instead.",
        getSetGlobalLocale
      );
      hooks2.langData = deprecate(
        "moment.langData is deprecated. Use moment.localeData instead.",
        getLocale
      );
      var mathAbs = Math.abs;
      function abs() {
        var data = this._data;
        this._milliseconds = mathAbs(this._milliseconds);
        this._days = mathAbs(this._days);
        this._months = mathAbs(this._months);
        data.milliseconds = mathAbs(data.milliseconds);
        data.seconds = mathAbs(data.seconds);
        data.minutes = mathAbs(data.minutes);
        data.hours = mathAbs(data.hours);
        data.months = mathAbs(data.months);
        data.years = mathAbs(data.years);
        return this;
      }
      function addSubtract$1(duration, input, value, direction) {
        var other = createDuration(input, value);
        duration._milliseconds += direction * other._milliseconds;
        duration._days += direction * other._days;
        duration._months += direction * other._months;
        return duration._bubble();
      }
      function add$1(input, value) {
        return addSubtract$1(this, input, value, 1);
      }
      function subtract$1(input, value) {
        return addSubtract$1(this, input, value, -1);
      }
      function absCeil(number) {
        if (number < 0) {
          return Math.floor(number);
        } else {
          return Math.ceil(number);
        }
      }
      function bubble() {
        var milliseconds2 = this._milliseconds, days2 = this._days, months2 = this._months, data = this._data, seconds2, minutes2, hours2, years2, monthsFromDays;
        if (!(milliseconds2 >= 0 && days2 >= 0 && months2 >= 0 || milliseconds2 <= 0 && days2 <= 0 && months2 <= 0)) {
          milliseconds2 += absCeil(monthsToDays(months2) + days2) * 864e5;
          days2 = 0;
          months2 = 0;
        }
        data.milliseconds = milliseconds2 % 1e3;
        seconds2 = absFloor(milliseconds2 / 1e3);
        data.seconds = seconds2 % 60;
        minutes2 = absFloor(seconds2 / 60);
        data.minutes = minutes2 % 60;
        hours2 = absFloor(minutes2 / 60);
        data.hours = hours2 % 24;
        days2 += absFloor(hours2 / 24);
        monthsFromDays = absFloor(daysToMonths(days2));
        months2 += monthsFromDays;
        days2 -= absCeil(monthsToDays(monthsFromDays));
        years2 = absFloor(months2 / 12);
        months2 %= 12;
        data.days = days2;
        data.months = months2;
        data.years = years2;
        return this;
      }
      function daysToMonths(days2) {
        return days2 * 4800 / 146097;
      }
      function monthsToDays(months2) {
        return months2 * 146097 / 4800;
      }
      function as(units) {
        if (!this.isValid()) {
          return NaN;
        }
        var days2, months2, milliseconds2 = this._milliseconds;
        units = normalizeUnits(units);
        if (units === "month" || units === "quarter" || units === "year") {
          days2 = this._days + milliseconds2 / 864e5;
          months2 = this._months + daysToMonths(days2);
          switch (units) {
            case "month":
              return months2;
            case "quarter":
              return months2 / 3;
            case "year":
              return months2 / 12;
          }
        } else {
          days2 = this._days + Math.round(monthsToDays(this._months));
          switch (units) {
            case "week":
              return days2 / 7 + milliseconds2 / 6048e5;
            case "day":
              return days2 + milliseconds2 / 864e5;
            case "hour":
              return days2 * 24 + milliseconds2 / 36e5;
            case "minute":
              return days2 * 1440 + milliseconds2 / 6e4;
            case "second":
              return days2 * 86400 + milliseconds2 / 1e3;
            case "millisecond":
              return Math.floor(days2 * 864e5) + milliseconds2;
            default:
              throw new Error("Unknown unit " + units);
          }
        }
      }
      function makeAs(alias) {
        return function() {
          return this.as(alias);
        };
      }
      var asMilliseconds = makeAs("ms"), asSeconds = makeAs("s"), asMinutes = makeAs("m"), asHours = makeAs("h"), asDays = makeAs("d"), asWeeks = makeAs("w"), asMonths = makeAs("M"), asQuarters = makeAs("Q"), asYears = makeAs("y"), valueOf$1 = asMilliseconds;
      function clone$1() {
        return createDuration(this);
      }
      function get$2(units) {
        units = normalizeUnits(units);
        return this.isValid() ? this[units + "s"]() : NaN;
      }
      function makeGetter(name) {
        return function() {
          return this.isValid() ? this._data[name] : NaN;
        };
      }
      var milliseconds = makeGetter("milliseconds"), seconds = makeGetter("seconds"), minutes = makeGetter("minutes"), hours = makeGetter("hours"), days = makeGetter("days"), months = makeGetter("months"), years = makeGetter("years");
      function weeks() {
        return absFloor(this.days() / 7);
      }
      var round = Math.round, thresholds = {
        ss: 44,
        // a few seconds to seconds
        s: 45,
        // seconds to minute
        m: 45,
        // minutes to hour
        h: 22,
        // hours to day
        d: 26,
        // days to month/week
        w: null,
        // weeks to month
        M: 11
        // months to year
      };
      function substituteTimeAgo(string, number, withoutSuffix, isFuture, locale3) {
        return locale3.relativeTime(number || 1, !!withoutSuffix, string, isFuture);
      }
      function relativeTime$1(posNegDuration, withoutSuffix, thresholds2, locale3) {
        var duration = createDuration(posNegDuration).abs(), seconds2 = round(duration.as("s")), minutes2 = round(duration.as("m")), hours2 = round(duration.as("h")), days2 = round(duration.as("d")), months2 = round(duration.as("M")), weeks2 = round(duration.as("w")), years2 = round(duration.as("y")), a = seconds2 <= thresholds2.ss && ["s", seconds2] || seconds2 < thresholds2.s && ["ss", seconds2] || minutes2 <= 1 && ["m"] || minutes2 < thresholds2.m && ["mm", minutes2] || hours2 <= 1 && ["h"] || hours2 < thresholds2.h && ["hh", hours2] || days2 <= 1 && ["d"] || days2 < thresholds2.d && ["dd", days2];
        if (thresholds2.w != null) {
          a = a || weeks2 <= 1 && ["w"] || weeks2 < thresholds2.w && ["ww", weeks2];
        }
        a = a || months2 <= 1 && ["M"] || months2 < thresholds2.M && ["MM", months2] || years2 <= 1 && ["y"] || ["yy", years2];
        a[2] = withoutSuffix;
        a[3] = +posNegDuration > 0;
        a[4] = locale3;
        return substituteTimeAgo.apply(null, a);
      }
      function getSetRelativeTimeRounding(roundingFunction) {
        if (roundingFunction === void 0) {
          return round;
        }
        if (typeof roundingFunction === "function") {
          round = roundingFunction;
          return true;
        }
        return false;
      }
      function getSetRelativeTimeThreshold(threshold, limit) {
        if (thresholds[threshold] === void 0) {
          return false;
        }
        if (limit === void 0) {
          return thresholds[threshold];
        }
        thresholds[threshold] = limit;
        if (threshold === "s") {
          thresholds.ss = limit - 1;
        }
        return true;
      }
      function humanize(argWithSuffix, argThresholds) {
        if (!this.isValid()) {
          return this.localeData().invalidDate();
        }
        var withSuffix = false, th = thresholds, locale3, output;
        if (typeof argWithSuffix === "object") {
          argThresholds = argWithSuffix;
          argWithSuffix = false;
        }
        if (typeof argWithSuffix === "boolean") {
          withSuffix = argWithSuffix;
        }
        if (typeof argThresholds === "object") {
          th = Object.assign({}, thresholds, argThresholds);
          if (argThresholds.s != null && argThresholds.ss == null) {
            th.ss = argThresholds.s - 1;
          }
        }
        locale3 = this.localeData();
        output = relativeTime$1(this, !withSuffix, th, locale3);
        if (withSuffix) {
          output = locale3.pastFuture(+this, output);
        }
        return locale3.postformat(output);
      }
      var abs$1 = Math.abs;
      function sign(x) {
        return (x > 0) - (x < 0) || +x;
      }
      function toISOString$1() {
        if (!this.isValid()) {
          return this.localeData().invalidDate();
        }
        var seconds2 = abs$1(this._milliseconds) / 1e3, days2 = abs$1(this._days), months2 = abs$1(this._months), minutes2, hours2, years2, s, total = this.asSeconds(), totalSign, ymSign, daysSign, hmsSign;
        if (!total) {
          return "P0D";
        }
        minutes2 = absFloor(seconds2 / 60);
        hours2 = absFloor(minutes2 / 60);
        seconds2 %= 60;
        minutes2 %= 60;
        years2 = absFloor(months2 / 12);
        months2 %= 12;
        s = seconds2 ? seconds2.toFixed(3).replace(/\.?0+$/, "") : "";
        totalSign = total < 0 ? "-" : "";
        ymSign = sign(this._months) !== sign(total) ? "-" : "";
        daysSign = sign(this._days) !== sign(total) ? "-" : "";
        hmsSign = sign(this._milliseconds) !== sign(total) ? "-" : "";
        return totalSign + "P" + (years2 ? ymSign + years2 + "Y" : "") + (months2 ? ymSign + months2 + "M" : "") + (days2 ? daysSign + days2 + "D" : "") + (hours2 || minutes2 || seconds2 ? "T" : "") + (hours2 ? hmsSign + hours2 + "H" : "") + (minutes2 ? hmsSign + minutes2 + "M" : "") + (seconds2 ? hmsSign + s + "S" : "");
      }
      var proto$2 = Duration.prototype;
      proto$2.isValid = isValid$1;
      proto$2.abs = abs;
      proto$2.add = add$1;
      proto$2.subtract = subtract$1;
      proto$2.as = as;
      proto$2.asMilliseconds = asMilliseconds;
      proto$2.asSeconds = asSeconds;
      proto$2.asMinutes = asMinutes;
      proto$2.asHours = asHours;
      proto$2.asDays = asDays;
      proto$2.asWeeks = asWeeks;
      proto$2.asMonths = asMonths;
      proto$2.asQuarters = asQuarters;
      proto$2.asYears = asYears;
      proto$2.valueOf = valueOf$1;
      proto$2._bubble = bubble;
      proto$2.clone = clone$1;
      proto$2.get = get$2;
      proto$2.milliseconds = milliseconds;
      proto$2.seconds = seconds;
      proto$2.minutes = minutes;
      proto$2.hours = hours;
      proto$2.days = days;
      proto$2.weeks = weeks;
      proto$2.months = months;
      proto$2.years = years;
      proto$2.humanize = humanize;
      proto$2.toISOString = toISOString$1;
      proto$2.toString = toISOString$1;
      proto$2.toJSON = toISOString$1;
      proto$2.locale = locale2;
      proto$2.localeData = localeData;
      proto$2.toIsoString = deprecate(
        "toIsoString() is deprecated. Please use toISOString() instead (notice the capitals)",
        toISOString$1
      );
      proto$2.lang = lang;
      addFormatToken("X", 0, 0, "unix");
      addFormatToken("x", 0, 0, "valueOf");
      addRegexToken("x", matchSigned);
      addRegexToken("X", matchTimestamp);
      addParseToken("X", function(input, array, config) {
        config._d = new Date(parseFloat(input) * 1e3);
      });
      addParseToken("x", function(input, array, config) {
        config._d = new Date(toInt(input));
      });
      //! moment.js
      hooks2.version = "2.30.1";
      setHookCallback(createLocal);
      hooks2.fn = proto;
      hooks2.min = min;
      hooks2.max = max;
      hooks2.now = now;
      hooks2.utc = createUTC;
      hooks2.unix = createUnix;
      hooks2.months = listMonths;
      hooks2.isDate = isDate;
      hooks2.locale = getSetGlobalLocale;
      hooks2.invalid = createInvalid;
      hooks2.duration = createDuration;
      hooks2.isMoment = isMoment;
      hooks2.weekdays = listWeekdays;
      hooks2.parseZone = createInZone;
      hooks2.localeData = getLocale;
      hooks2.isDuration = isDuration;
      hooks2.monthsShort = listMonthsShort;
      hooks2.weekdaysMin = listWeekdaysMin;
      hooks2.defineLocale = defineLocale;
      hooks2.updateLocale = updateLocale;
      hooks2.locales = listLocales;
      hooks2.weekdaysShort = listWeekdaysShort;
      hooks2.normalizeUnits = normalizeUnits;
      hooks2.relativeTimeRounding = getSetRelativeTimeRounding;
      hooks2.relativeTimeThreshold = getSetRelativeTimeThreshold;
      hooks2.calendarFormat = getCalendarFormat;
      hooks2.prototype = proto;
      hooks2.HTML5_FMT = {
        DATETIME_LOCAL: "YYYY-MM-DDTHH:mm",
        // <input type="datetime-local" />
        DATETIME_LOCAL_SECONDS: "YYYY-MM-DDTHH:mm:ss",
        // <input type="datetime-local" step="1" />
        DATETIME_LOCAL_MS: "YYYY-MM-DDTHH:mm:ss.SSS",
        // <input type="datetime-local" step="0.001" />
        DATE: "YYYY-MM-DD",
        // <input type="date" />
        TIME: "HH:mm",
        // <input type="time" />
        TIME_SECONDS: "HH:mm:ss",
        // <input type="time" step="1" />
        TIME_MS: "HH:mm:ss.SSS",
        // <input type="time" step="0.001" />
        WEEK: "GGGG-[W]WW",
        // <input type="week" />
        MONTH: "YYYY-MM"
        // <input type="month" />
      };
      return hooks2;
    });
  })(moment);
  return moment.exports;
}
(function(module, exports) {
  (function(global, factory) {
    typeof commonjsRequire === "function" ? factory(requireMoment()) : factory(global.moment);
  })(commonjsGlobal, function(moment2) {
    //! moment.js locale configuration
    var monthsShortDot = "ene._feb._mar._abr._may._jun._jul._ago._sep._oct._nov._dic.".split(
      "_"
    ), monthsShort = "ene_feb_mar_abr_may_jun_jul_ago_sep_oct_nov_dic".split("_"), monthsParse = [
      /^ene/i,
      /^feb/i,
      /^mar/i,
      /^abr/i,
      /^may/i,
      /^jun/i,
      /^jul/i,
      /^ago/i,
      /^sep/i,
      /^oct/i,
      /^nov/i,
      /^dic/i
    ], monthsRegex = /^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre|ene\.?|feb\.?|mar\.?|abr\.?|may\.?|jun\.?|jul\.?|ago\.?|sep\.?|oct\.?|nov\.?|dic\.?)/i;
    var es = moment2.defineLocale("es", {
      months: "enero_febrero_marzo_abril_mayo_junio_julio_agosto_septiembre_octubre_noviembre_diciembre".split(
        "_"
      ),
      monthsShort: function(m, format) {
        if (!m) {
          return monthsShortDot;
        } else if (/-MMM-/.test(format)) {
          return monthsShort[m.month()];
        } else {
          return monthsShortDot[m.month()];
        }
      },
      monthsRegex,
      monthsShortRegex: monthsRegex,
      monthsStrictRegex: /^(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)/i,
      monthsShortStrictRegex: /^(ene\.?|feb\.?|mar\.?|abr\.?|may\.?|jun\.?|jul\.?|ago\.?|sep\.?|oct\.?|nov\.?|dic\.?)/i,
      monthsParse,
      longMonthsParse: monthsParse,
      shortMonthsParse: monthsParse,
      weekdays: "domingo_lunes_martes_miércoles_jueves_viernes_sábado".split("_"),
      weekdaysShort: "dom._lun._mar._mié._jue._vie._sáb.".split("_"),
      weekdaysMin: "do_lu_ma_mi_ju_vi_sá".split("_"),
      weekdaysParseExact: true,
      longDateFormat: {
        LT: "H:mm",
        LTS: "H:mm:ss",
        L: "DD/MM/YYYY",
        LL: "D [de] MMMM [de] YYYY",
        LLL: "D [de] MMMM [de] YYYY H:mm",
        LLLL: "dddd, D [de] MMMM [de] YYYY H:mm"
      },
      calendar: {
        sameDay: function() {
          return "[hoy a la" + (this.hours() !== 1 ? "s" : "") + "] LT";
        },
        nextDay: function() {
          return "[mañana a la" + (this.hours() !== 1 ? "s" : "") + "] LT";
        },
        nextWeek: function() {
          return "dddd [a la" + (this.hours() !== 1 ? "s" : "") + "] LT";
        },
        lastDay: function() {
          return "[ayer a la" + (this.hours() !== 1 ? "s" : "") + "] LT";
        },
        lastWeek: function() {
          return "[el] dddd [pasado a la" + (this.hours() !== 1 ? "s" : "") + "] LT";
        },
        sameElse: "L"
      },
      relativeTime: {
        future: "en %s",
        past: "hace %s",
        s: "unos segundos",
        ss: "%d segundos",
        m: "un minuto",
        mm: "%d minutos",
        h: "una hora",
        hh: "%d horas",
        d: "un día",
        dd: "%d días",
        w: "una semana",
        ww: "%d semanas",
        M: "un mes",
        MM: "%d meses",
        y: "un año",
        yy: "%d años"
      },
      dayOfMonthOrdinalParse: /\d{1,2}º/,
      ordinal: "%dº",
      week: {
        dow: 1,
        // Monday is the first day of the week.
        doy: 4
        // The week that contains Jan 4th is the first week of the year.
      },
      invalidDate: "Fecha inválida"
    });
    return es;
  });
})();
const _sfc_main$1 = {
  props: ["showDialog", "persons", "quantity"],
  data() {
    return {
      titleDialog: "Personas en la habitación",
      // Mismos códigos SUNAT que usa el cliente (identity_document_type_id).
      documentTypes: [
        { id: "1", label: "DNI" },
        { id: "7", label: "Pasaporte" },
        { id: "4", label: "Carnet de extranjería" },
        { id: "6", label: "RUC" },
        { id: "0", label: "Otro" }
      ],
      loading: false,
      errors: {},
      form: {},
      loading_search: false
    };
  },
  async created() {
  },
  watch: {
    persons: {
      handler: function(newVal) {
        this.calculatePersonCounts();
      },
      deep: true
    }
  },
  methods: {
    async duplicateDocument(data, index) {
      let duplicates = await _.filter(this.persons, { "number": data });
      if (duplicates.length > 1) {
        this.persons[index].number = "";
      }
    },
    create() {
      if (this.persons.length == 0) {
        this.clickAddPerson();
      }
      this.persons.forEach((p) => {
        this.fixSwapped(p);
        if (!p.identity_document_type_id) {
          this.$set(p, "identity_document_type_id", this.guessDocType(p.number));
        }
      });
    },
    // Si escribieron el nombre en la columna del documento y el
    // documento en la del nombre, se invierten solos.
    fixSwapped(p) {
      const looksLikeDoc = (s) => /^[A-Za-z0-9-]{5,15}$/.test(s) && /\d/.test(s);
      const number = String(p.number || "").trim();
      const name = String(p.name || "").trim();
      if (looksLikeDoc(name) && number && !/\d/.test(number)) {
        p.number = name;
        p.name = number;
      }
    },
    guessDocType(number) {
      const n = String(number || "").trim();
      if (/^\d{8}$/.test(n))
        return "1";
      if (/^\d{11}$/.test(n))
        return "6";
      if (/[A-Za-z]/.test(n) && /\d/.test(n))
        return "7";
      return n ? "0" : "1";
    },
    async validatePersons() {
      let error = 0;
      let noName = 0;
      this.persons.forEach((element) => {
        const number = String(element.number || "").trim();
        if (element.type !== "child" && number === "")
          error++;
        if (String(element.name || "").trim() === "")
          noName++;
      });
      if (error > 0)
        return { success: false, message: "El número de documento es obligatorio para los adultos" };
      if (noName > 0)
        return { success: false, message: "Ingrese el nombre de cada persona" };
      return { success: true };
    },
    calculatePersonCounts() {
      const adults = this.persons.filter((p) => p.type === "adult").length;
      const children = this.persons.filter((p) => p.type === "child").length;
      this.$emit("updatePersonCounts", {
        adults,
        children
      });
    },
    async submit() {
      let val_persons = await this.validatePersons();
      if (!val_persons.success)
        return this.$message.error(val_persons.message);
      this.persons.forEach((p) => {
        this.fixSwapped(p);
        if (!p.identity_document_type_id) {
          this.$set(p, "identity_document_type_id", this.guessDocType(p.number));
        }
      });
      const personsCopy = this.persons.map((p) => ({ ...p }));
      await this.$emit("addRowPerson", personsCopy);
      this.calculatePersonCounts();
      await this.$emit("update:showDialog", false);
    },
    clickAddPerson() {
      this.persons.push({
        identity_document_type_id: "1",
        number: null,
        name: "",
        type: "adult"
      });
      this.calculatePersonCounts();
    },
    close() {
      this.$emit("update:showDialog", false);
    },
    clickCancel(index) {
      this.persons.splice(index, 1);
      this.calculatePersonCounts();
    },
    async clickCancelSubmit() {
      await this.$emit("update:showDialog", false);
    },
    close() {
      this.$emit("update:showDialog", false);
    },
    searchPerson(row, index) {
      const docType = row.identity_document_type_id || this.guessDocType(row.number);
      if (docType === "1" && /^\d{8}$/.test(row.number || "")) {
        this.searchServiceNumberByType("dni", row);
      } else if (docType === "6" && /^\d{11}$/.test(row.number || "")) {
        this.searchServiceNumberByType("ruc", row);
      }
    },
    async searchServiceNumberByType(type, row) {
      this.loading_search = true;
      let response = await this.$http.get(`/service/${type}/${row.number}`);
      if (response.data.success) {
        let data = response.data.data;
        row.name = data.name;
      } else {
        this.$message.error(response.data.message);
      }
      this.loading_search = false;
    }
  }
};
var _sfc_render$1 = function render() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.titleDialog, "width": "65%", "visible": _vm.showDialog, "close-on-click-modal": false, "close-on-press-escape": false, "append-to-body": "", "show-close": false }, on: { "open": _vm.create } }, [_vm.persons ? _c("div", { staticClass: "form-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-lg-12 col-md-12" }, [_c("table", { attrs: { "width": "100%" } }, [_vm.loading_search ? _c("el-button", { attrs: { "slot": "append", "type": "primary", "loading": _vm.loading_search, "icon": "el-icon-search" }, slot: "append" }) : _vm._e(), _c("thead", [_c("tr", { attrs: { "width": "100%" } }, [_c("th", { attrs: { "width": "13%" } }, [_vm._v("Adulto / Niño")]), _c("th", { attrs: { "width": "15%" } }, [_vm._v("Tipo de documento")]), _c("th", [_vm._v("N° documento")]), _c("th", [_vm._v("Apellidos y nombres")]), _c("th", { attrs: { "width": "15%" } }, [_c("a", { staticClass: "text-center font-weight-bold text-info", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddPerson.apply(null, arguments);
  } } }, [_vm._v("[+ Agregar]")])])])]), _c("tbody", _vm._l(_vm.persons, function(row, index) {
    return _c("tr", { key: index, attrs: { "width": "100%" } }, [_c("td", [_c("div", { staticClass: "form-group mb-2 me-2" }, [_c("el-select", { attrs: { "placeholder": "Seleccionar tipo" }, model: { value: row.type, callback: function($$v) {
      _vm.$set(row, "type", $$v);
    }, expression: "row.type" } }, [_c("el-option", { attrs: { "label": "Adulto", "value": "adult" } }), _c("el-option", { attrs: { "label": "Niño", "value": "child" } })], 1)], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-2 me-2" }, [_c("el-select", { attrs: { "placeholder": "Tipo" }, model: { value: row.identity_document_type_id, callback: function($$v) {
      _vm.$set(row, "identity_document_type_id", $$v);
    }, expression: "row.identity_document_type_id" } }, _vm._l(_vm.documentTypes, function(d) {
      return _c("el-option", { key: d.id, attrs: { "label": d.label, "value": d.id } });
    }), 1)], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-2 me-2" }, [_c("el-input", { attrs: { "placeholder": row.type === "child" ? "Opcional para niños" : "Número de documento" }, on: { "change": function($event) {
      return _vm.searchPerson(row, index);
    }, "blur": function($event) {
      return _vm.duplicateDocument(row.number, index);
    } }, model: { value: row.number, callback: function($$v) {
      _vm.$set(row, "number", $$v);
    }, expression: "row.number" } })], 1)]), _c("td", [_c("div", { staticClass: "form-group mb-2 me-2" }, [_c("el-input", { attrs: { "placeholder": "Nombre completo" }, model: { value: row.name, callback: function($$v) {
      _vm.$set(row, "name", $$v);
    }, expression: "row.name" } })], 1)]), _c("td", { staticClass: "series-table-actions text-center" }, [_c("button", { staticClass: "btn waves-effect waves-light btn-xs btn-danger", attrs: { "type": "button" }, on: { "click": function($event) {
      $event.preventDefault();
      return _vm.clickCancel(index);
    } } }, [_c("i", { staticClass: "fa fa-trash" })])]), _c("br")]);
  }), 0)], 1)])])]) : _vm._e(), _c("div", { staticClass: "form-actions text-end pt-2" }, [_c("el-button", { staticClass: "me-2", on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickCancelSubmit();
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.submit } }, [_vm._v("Guardar")])], 1)]);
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
const QuantityPersons = __component__$1.exports;
const Rent_vue_vue_type_style_index_0_lang = "";
locale.use(_default);
hooks.locale("es");
const _sfc_main = {
  components: {
    PersonForm,
    QuantityPersons,
    SaleNoteOptions
  },
  mixins: [
    functions
  ],
  props: {
    room: {
      type: Object,
      required: true,
      default: {}
    },
    affectationIgvTypes: {
      type: Array,
      required: true
    },
    allSeries: {
      type: Array,
      required: true
    },
    reservation: {
      type: Object,
      default: null
    },
    // Horas del ingreso "momentáneo" (Configuración → Hotel); 0 = sin la opción
    momentaryHours: {
      type: Number,
      default: 0
    },
    showEmitButton: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      emitAfterSave: false,
      customers: [],
      customer: {},
      customerId: null,
      customer_barcode: null,
      form: {
        customer: {},
        towels: 1,
        adults: 1,
        children: 0,
        quantity_persons: 1,
        // Debe declararse aquí para que sea reactivo: si se agrega
        // después con this.form.data_persons = [] Vue 2 no observa el
        // array y el push del modal de huéspedes no re-renderiza.
        data_persons: [],
        license_plate: null,
        travel_reason: null,
        reservation_origin: null,
        // Factura a empresa (Junior, 29/12): reemplaza el cuaderno de RUC/monto/celular
        company_invoice: { enabled: false, ruc: "", name: "", address: "", amount: null, phone: "", note: "" },
        notes: null,
        hotel_rate_id: null,
        rate_price: 10,
        duration: 1,
        total_to_pay: 0,
        payment_status: "DEBT",
        input_date: hooks().format("YYYY-MM-DD"),
        input_time: hooks().format("HH:mm"),
        output_date: hooks().add(1, "days").format("YYYY-MM-DD"),
        output_time: "12:00",
        affectation_igv_type_id: "10",
        rental_period_type: "day",
        date_of_issue: hooks().format("YYYY-MM-DD"),
        rental_price: null,
        is_reservation: false,
        // Agregar campo para reservas
        sale_note_id: null,
        rent_payment: {
          payment_method_type_id: null,
          payment_destination_id: null,
          reference: null,
          payment: 0
        }
      },
      rate: null,
      rate_unit_value: 0,
      // Guards de reentrancia: evitan que recalcular la salida dispare el
      // recálculo de la cantidad (y viceversa), lo que rompía el stepper.
      _skipDurationSync: false,
      _skipOutputSync: false,
      advancePaidFromReservation: 0,
      // Adelanto ya abonado en la reserva (check-in)
      // Puntos del cliente para canjear al registrar el ingreso (Junior, 22/12)
      customerPoints: { enabled: false },
      customerHistory: null,
      isMomentary: false,
      loadingCompanyRuc: false,
      pointsRedeem: 0,
      loading: false,
      submitted: false,
      submittedMessage: "",
      showDialogNewPerson: false,
      showDialogAddProduct: false,
      productsDialogReady: false,
      checkinProducts: [],
      editPerson: false,
      showDialogPersons: false,
      search_item_by_barcode: false,
      input_person: {},
      configuration: {},
      errors: {
        customer: {}
      },
      recordItem: null,
      payment_method_types: [],
      payment_destinations: [],
      // Ingreso de madrugada (Configuración → Hotel): {enabled, from, to, checkout}
      dawn_checkin: null,
      // Hora de salida normal y tarifas automáticas (Configuración → Hotel)
      checkout_time: "12:00",
      rate_rules: [],
      seasonNights: [],
      priceTouched: false,
      resource_documents: "sale-notes",
      document: {
        payments: [],
        items: []
      },
      series: [],
      form_cash_document: {},
      showDialogSaleNoteOptions: false,
      customerSearchTerm: ""
    };
  },
  async mounted() {
    console.log("=== MOUNTED - INICIO ===");
    console.log("output_time inicial:", this.form.output_time);
    console.log("rental_period_type inicial:", this.form.rental_period_type);
    await this.onFetchTables();
    console.log("output_time después de onFetchTables:", this.form.output_time);
    this.onUpdateOutputDate();
    console.log("output_time después de onUpdateOutputDate:", this.form.output_time);
    await this.initDocument();
    console.log("output_time después de initDocument:", this.form.output_time);
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("edit_mode") === "true" && urlParams.get("reservation_id")) {
      console.log("Detectado modo edición desde calendario...");
      await this.loadReservationForEdit(urlParams.get("reservation_id"));
    }
    const inputDateParam = urlParams.get("input_date");
    if (inputDateParam && hooks(inputDateParam, "YYYY-MM-DD", true).isValid()) {
      this.form.input_date = inputDateParam;
      if (urlParams.get("is_reservation") === "true") {
        this.form.is_reservation = true;
      }
      const inputTimeParam = urlParams.get("input_time");
      if (inputTimeParam && /^\d{1,2}:\d{2}$/.test(inputTimeParam)) {
        this.form.input_time = inputTimeParam;
      }
      const outputDateParam = urlParams.get("output_date");
      if (outputDateParam && hooks(outputDateParam, "YYYY-MM-DD", true).isValid()) {
        const nights = hooks(outputDateParam, "YYYY-MM-DD").diff(hooks(inputDateParam, "YYYY-MM-DD"), "days");
        if (nights >= 1) {
          this.form.duration = nights;
          this.form.output_date = outputDateParam;
        }
      }
    }
    if (this.reservation) {
      console.log("Cargando datos de reserva...");
      await this.loadReservationData();
      console.log("output_time después de loadReservationData:", this.form.output_time);
    }
    console.log("=== MOUNTED - FIN ===");
    console.log("output_time final:", this.form.output_time);
  },
  async created() {
    this.$eventHub.$on("reloadDataPersons", (customerId) => {
      this.reloadDataCustomers(customerId);
      this.customerSearchTerm = "";
    });
    this.updateDuration();
  },
  computed: {
    isPaid() {
      return this.form.payment_status === "PAID" || this.form.payment_status === "ACCOUNT" || this.form.payment_status === "ADVANCE";
    },
    isAdvance() {
      return this.form.payment_status === "ADVANCE";
    },
    // Total a pagar calculado EN VIVO a partir de la tarifa y la cantidad
    // (noches/horas/meses) o del precio personalizado. Es la única fuente de
    // verdad del monto: al ser un computed, "Total a pagar", el saldo y el
    // "Falta pagar" se actualizan solos al cambiar las noches, sin depender
    // de que algún handler recuerde recalcular form.total_to_pay (que era lo
    // que dejaba el monto pegado en, p. ej., 2 noches = 80 en el adelanto).
    checkinProductsTotal() {
      return _.round(this.checkinProducts.reduce((a, p) => a + (parseFloat(p.total) || 0), 0), 2);
    },
    liveTotal() {
      const rentalPrice = parseFloat(this.form.rental_price);
      if (this.form.rental_price !== null && this.form.rental_price !== "" && !isNaN(rentalPrice)) {
        return rentalPrice;
      }
      const rate = parseFloat(this.form.rate_price) || 0;
      if (this.form.rental_period_type === "hour")
        return rate;
      const duration = parseFloat(this.form.duration) || 0;
      return rate * duration;
    },
    // Saldo pendiente considerando el adelanto ya abonado en la reserva.
    saldoPendiente() {
      const total = this.liveTotal;
      const advance = parseFloat(this.advancePaidFromReservation) || 0;
      return Math.max(0, _.round(total - advance - this.pointsDiscount, 2));
    },
    // Panel de puntos: solo en un ingreso nuevo (no reservas ni edición) con cliente identificado.
    showPointsPanel() {
      const p = this.customerPoints || {};
      return !!(p.enabled && p.identified && p.balance > 0 && this.form.customer_id && !this.isEditMode && !this.form.is_reservation && !this.form.is_checkin_from_reservation && Number(this.rate_unit_value) > 0);
    },
    // Máximo canjeable: saldo del cliente, tope % de la estadía y nunca el 100% del precio.
    maxRedeemPoints() {
      const p = this.customerPoints || {};
      const value = Number(p.point_value) || 0;
      if (!p.enabled || !p.redemption || value <= 0)
        return 0;
      let maxAmount = Math.max(0, this.liveTotal - 0.01);
      const pct = Number(p.max_percent) || 0;
      if (pct > 0 && pct < 100)
        maxAmount = Math.min(maxAmount, this.liveTotal * pct / 100);
      return Math.max(0, Math.min(Math.floor(Number(p.balance) || 0), Math.floor(_.round(maxAmount / value, 6))));
    },
    pointsDiscount() {
      if (!this.showPointsPanel)
        return 0;
      const points = Math.min(parseInt(this.pointsRedeem, 10) || 0, this.maxRedeemPoints);
      const min = Math.max(1, Number(this.customerPoints.minimum) || 0);
      if (points < min)
        return 0;
      return _.round(points * Number(this.customerPoints.point_value), 2);
    },
    ...mapState([
      "config"
    ]),
    getAllowedAffectationIgvTypes: function() {
      return this.affectationIgvTypes.filter((item) => {
        return ["10", "20"].includes(item.id);
      });
    },
    isReservationContext: function() {
      try {
        if (this.form.is_reservation)
          return true;
        if (this.form.is_checkin_from_reservation)
          return true;
        const href = window.location.href || "";
        const search = window.location.search || "";
        const ref = document.referrer || "";
        return href.includes("is_reservation=true") || search.includes("is_reservation=true") || search.includes("source=calendar") || search.includes("source=reception_edit") || search.includes("checkin=true") || ref.includes("reservations/calendar");
      } catch (e) {
        return false;
      }
    },
    isEditMode: function() {
      try {
        const href = window.location.href || "";
        const search = window.location.search || "";
        return search.includes("edit_mode=true") || this.form.is_edit_from_reservation;
      } catch (e) {
        return false;
      }
    },
    canMakePayment: function() {
      if (this.submitted)
        return false;
      if (this.form.sale_note_id != null)
        return false;
      if (this.room.status === "MANTENIMIENTO")
        return false;
      if (this.isReservationContext)
        return true;
      return this.room.status === "DISPONIBLE";
    },
    roomUnavailableMessage: function() {
      if (this.form.sale_note_id != null) {
        return "Esta habitación ya tiene un registro asociado a una nota de venta.";
      }
      if (this.room.status === "MANTENIMIENTO") {
        return "La habitación está en mantenimiento y no puede recibir reservas.";
      }
      if (this.room.status === "LIMPIEZA") {
        return "La habitación está en limpieza. Asigne un limpiador o espere a que se libere.";
      }
      if (this.room.status === "OCUPADO") {
        return "La habitación está ocupada por otra reserva. No es posible registrar un check-in en este momento.";
      }
      return "La habitación no está disponible en este momento.";
    }
  },
  watch: {
    "form.rent_payment.payment_method_type_id"(id) {
      const m = findMethod(this.payment_method_types, id);
      this.form.rent_payment.payment_destination_id = destinationForMethod(m, this.payment_destinations, this.form.rent_payment.payment_destination_id);
    },
    showDialogNewPerson(newVal) {
      if (!newVal) {
        this.editPerson = false;
      }
    },
    "form.adults": {
      handler: function(newVal) {
        this.updateTotalPersons();
      },
      immediate: true
    },
    "form.children": {
      handler: function(newVal) {
        this.updateTotalPersons();
      },
      immediate: true
    },
    "form.input_date": {
      handler: function(newVal, oldVal) {
        if (newVal !== oldVal) {
          this.onUpdateOutputDate();
          if ((this.rate_rules || []).length)
            this.recomputeTotal();
        }
      }
    },
    "form.output_date": {
      handler: function(newVal, oldVal) {
        if (newVal !== oldVal && !this._skipDurationSync) {
          this.updateDuration();
        }
      }
    },
    "form.input_time": {
      handler: function(newVal, oldVal) {
        if (newVal !== oldVal) {
          this.onUpdateOutputDate();
        }
      }
    },
    "form.output_time": {
      handler: function(newVal, oldVal) {
        if (newVal !== oldVal && !this._skipDurationSync) {
          this.updateDuration();
        }
      }
    },
    "form.duration": {
      handler: function(newVal, oldVal) {
        if (newVal === oldVal)
          return;
        if (this.form.input_date && !this._skipOutputSync) {
          this.onUpdateOutputDate();
        }
        this.recomputeTotal();
      }
    },
    // El total mostrado y el saldo se derivan de liveTotal (computed). Este
    // watcher mantiene en sync form.total_to_pay, que es lo que se envía al
    // backend al guardar, y refresca el monto a cobrar por defecto. Así nunca
    // se desincronizan el total visible y el total enviado.
    liveTotal: {
      handler: function(newVal) {
        this.form.total_to_pay = newVal;
        this.setTotalPayment();
      },
      immediate: true
    },
    "form.customer_id": function(id) {
      this.pointsRedeem = 0;
      this.loadCustomerPoints(id);
      this.loadCustomerHistory(id);
    },
    pointsDiscount: function() {
      this.setTotalPayment();
    }
  },
  methods: {
    async loadCustomerHistory(id) {
      this.customerHistory = null;
      if (!id)
        return;
      try {
        const urlRent = new URLSearchParams(window.location.search).get("reservation_id");
        const exclude = this.form.reservation_id || this.reservation && this.reservation.id || urlRent || "";
        const { data } = await this.$http.get(`/hotels/reception/customer-history/${id}`, { params: { exclude } });
        if (this.form.customer_id === id && data && data.success) {
          this.customerHistory = data;
        }
      } catch (e) {
        this.customerHistory = null;
      }
    },
    async loadCustomerPoints(id) {
      this.customerPoints = { enabled: false };
      if (!id)
        return;
      try {
        const { data } = await this.$http.get(`/hotels/reception/points/customer/${id}`);
        if (this.form.customer_id === id && data && data.success) {
          this.customerPoints = data.points || { enabled: false };
        }
      } catch (e) {
        this.customerPoints = { enabled: false };
      }
    },
    fmtPoints(value) {
      const n = Number(value) || 0;
      return Number.isInteger(n) ? n : n.toFixed(2);
    },
    /**
     * El desplegable de clientes muestra `description`. El cliente guardado en
     * la reserva sólo trae name/number, así que sin esto se veía el id ("456")
     * en vez del nombre al hacer el check-in.
     */
    asCustomerOption(customer) {
      if (!customer || customer.description)
        return customer;
      const label = [customer.number, customer.name].filter(Boolean).join(" - ");
      return { ...customer, description: label || String(customer.id) };
    },
    openNewPersonDialog() {
      this.clickNewPerson();
    },
    clickNewPerson() {
      this.editPerson = false;
      this.input_person = {
        ...this.input_person || {},
        identity_document_type_id: this.input_person && this.input_person.number && this.input_person.number.length === 11 ? "6" : "1"
      };
      this.showDialogNewPerson = true;
    },
    clickEditPerson() {
      if (!this.form.customer_id)
        return;
      this.editPerson = true;
      this.showDialogNewPerson = true;
    },
    updateTotalPersons() {
      const adults = parseInt(this.form.adults) || 0;
      const children = parseInt(this.form.children) || 0;
      this.form.quantity_persons = adults + children;
    },
    updateDuration() {
      if (!this.form.input_date || !this.form.output_date)
        return;
      let newDuration;
      if (this.form.rental_period_type === "hour") {
        const checkIn = hooks(`${this.form.input_date} ${this.form.input_time || "12:00"}`, "YYYY-MM-DD HH:mm");
        const checkOut = hooks(`${this.form.output_date} ${this.form.output_time || "12:00"}`, "YYYY-MM-DD HH:mm");
        if (!checkIn.isValid() || !checkOut.isValid())
          return;
        const minutes = checkOut.diff(checkIn, "minutes");
        newDuration = Math.max(1, Math.ceil(minutes / 60));
      } else if (this.form.rental_period_type === "month") {
        const checkIn = hooks(this.form.input_date, "YYYY-MM-DD");
        const checkOut = hooks(this.form.output_date, "YYYY-MM-DD");
        let months = checkOut.diff(checkIn, "months");
        if (checkOut.isAfter(checkIn.clone().add(months, "months"))) {
          months += 1;
        }
        newDuration = Math.max(1, months);
      } else {
        const checkIn = hooks(this.form.input_date, "YYYY-MM-DD").startOf("day");
        const checkOut = hooks(this.form.output_date, "YYYY-MM-DD").startOf("day");
        let days = checkOut.diff(checkIn, "days");
        if (this.isDawnCheckin())
          days += 1;
        newDuration = Math.max(1, days);
      }
      if (this.form.duration !== newDuration) {
        this._skipOutputSync = true;
        this.form.duration = newDuration;
        this.$nextTick(() => {
          this._skipOutputSync = false;
        });
      }
    },
    async loadReservationData() {
      if (!this.reservation)
        return;
      console.log("Cargando datos de reserva:", this.reservation);
      console.log("=== DEBUG RESERVATION CUSTOMER ===");
      console.log("this.reservation:", this.reservation);
      console.log("this.reservation.customer:", this.reservation.customer);
      console.log("typeof this.reservation.customer:", typeof this.reservation.customer);
      if (this.reservation.customer) {
        if (typeof this.reservation.customer === "number" || typeof this.reservation.customer === "object" && !this.reservation.customer.name) {
          const customerId = typeof this.reservation.customer === "number" ? this.reservation.customer : this.reservation.customer.id;
          console.log("=== DETECTADO SOLO ID - Buscando cliente en lista cargada ID:", customerId);
          console.log("Clientes disponibles:", this.customers);
          const existingCustomer = this.customers.find((c) => c.id == customerId);
          if (existingCustomer) {
            console.log("Cliente encontrado en lista cargada:", existingCustomer);
            this.form.customer = existingCustomer;
            this.form.customer_id = existingCustomer.id;
          } else {
            console.log("Cliente no encontrado en lista, cargando desde API...");
            try {
              const response = await this.$http.get(`/persons/search/${customerId}`);
              console.log("Respuesta de API cliente:", response.data);
              console.log("response.data.customers:", response.data.customers);
              if (response.data.customers && response.data.customers.length > 0) {
                const customer = response.data.customers[0];
                console.log("Cliente encontrado:", customer);
                this.form.customer = customer;
                this.form.customer_id = customer.id;
                this.customers.push(this.asCustomerOption(customer));
                console.log("=== FORM ACTUALIZADO ===");
                console.log("this.form.customer:", this.form.customer);
              } else {
                console.log("No se encontró cliente con ID:", customerId);
              }
            } catch (error) {
              console.error("Error al cargar cliente:", error);
            }
          }
        } else {
          console.log("=== USANDO DATOS EXISTENTES ===");
          console.log("this.reservation.customer:", this.reservation.customer);
          this.form.customer = this.reservation.customer;
          this.form.customer_id = this.reservation.customer.id;
          if (!this.customers.find((c) => c.id === this.reservation.customer.id)) {
            this.customers.push(this.asCustomerOption(this.reservation.customer));
          }
          console.log("=== FORM ACTUALIZADO CON DATOS EXISTENTES ===");
          console.log("this.form.customer:", this.form.customer);
        }
      } else {
        console.log("=== NO HAY CUSTOMER EN RESERVATION ===");
      }
      this.form.input_date = this.reservation.input_date;
      this.form.input_time = this.reservation.input_time || "12:00";
      this.form.output_date = this.reservation.output_date;
      this.form.output_time = this.reservation.output_time || "12:00";
      this.updateDuration();
      this.advancePaidFromReservation = parseFloat(this.reservation.advance_paid) || 0;
      if (this.reservation.hotel_rate_id) {
        this.form.hotel_rate_id = this.reservation.hotel_rate_id;
        this.onSelectedRate();
      }
      if (this.reservation.data_persons) {
        this.form.data_persons = this.normalizePersons(this.reservation.data_persons);
      }
      this.form.adults = this.reservation.adults || this.form.adults;
      this.form.children = this.reservation.children || this.form.children;
      this.form.towels = this.reservation.towels || this.form.towels;
      this.form.license_plate = this.reservation.license_plate || "";
      this.form.travel_reason = this.reservation.travel_reason || "";
      this.form.notes = this.reservation.notes || "";
      this.form.is_checkin_from_reservation = true;
      this.form.reservation_id = this.reservation.id;
      this.updateDuration();
      if (this.advancePaidFromReservation > 0 && this.saldoPendiente <= 0) {
        this.form.payment_status = "PAID";
      }
      this.applyRealCheckinTime();
      console.log("Datos de reserva cargados en el formulario");
    },
    /**
     * Al hacer el check-in de una reserva, la entrada pasa a ser la del
     * momento real. La reserva guardaba una hora prevista (14:00, 12:00…)
     * y era esa la que terminaba grabada como hora de entrada real.
     *
     * Si el huésped llega un día posterior al reservado (lo normal: reserva
     * para la noche del 14 y llega el 15 a las 00:20), también se pone la
     * fecha real; antes quedaba "14/10 00:20" y recepción lo corregía a mano
     * en cada ingreso de madrugada.
     *
     * Lo pactado no cambia: la salida y las noches cobradas son las de la
     * reserva (esa noche se ocupó aunque se llegue pasada la medianoche).
     * Recepción puede corregir los campos a mano si hiciera falta.
     */
    applyRealCheckinTime() {
      const reservedOutputDate = this.form.output_date;
      const reservedOutputTime = this.form.output_time;
      const reservedDuration = this.form.duration;
      const isHourly = this.form.rental_period_type === "hour";
      const now = hooks();
      if (this.form.input_date && now.isAfter(hooks(this.form.input_date, "YYYY-MM-DD"), "day")) {
        this.form.input_date = now.format("YYYY-MM-DD");
      }
      this.form.input_time = now.format("HH:mm");
      if (isHourly)
        return;
      setTimeout(() => {
        if (this.form.output_date === reservedOutputDate && this.form.output_time === reservedOutputTime && this.form.duration === reservedDuration) {
          return;
        }
        this._skipDurationSync = true;
        this._skipOutputSync = true;
        this.form.output_date = reservedOutputDate;
        this.form.output_time = reservedOutputTime;
        this.form.duration = reservedDuration;
        setTimeout(() => {
          this._skipDurationSync = false;
          this._skipOutputSync = false;
        });
      });
    },
    async loadReservationForEdit(reservationId) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p;
      try {
        console.log("Cargando reserva para edición ID:", reservationId);
        const response = await this.$http.get(`/hotels/reservations/calendar/${reservationId}/details`);
        const reservationData = (_a = response.data) == null ? void 0 : _a.data;
        if (!reservationData) {
          this.$message.error("No se encontraron datos de la reserva");
          return;
        }
        console.log("Datos de reserva obtenidos:", reservationData);
        if (reservationData.customer) {
          if (typeof reservationData.customer === "number" || typeof reservationData.customer === "object" && !reservationData.customer.name) {
            const customerId = typeof reservationData.customer === "number" ? reservationData.customer : reservationData.customer.id;
            console.log("=== DETECTADO SOLO ID - Buscando cliente en lista cargada ID:", customerId);
            console.log("Clientes disponibles:", this.customers);
            const existingCustomer = this.customers.find((c) => c.id == customerId);
            if (existingCustomer) {
              console.log("Cliente encontrado en lista cargada:", existingCustomer);
              this.form.customer = existingCustomer;
              this.form.customer_id = existingCustomer.id;
            } else {
              console.log("Cliente no encontrado en lista, cargando desde API...");
              try {
                const response2 = await this.$http.get(`/persons/search/${customerId}`);
                console.log("Respuesta de API cliente:", response2.data);
                if (response2.data.customers && response2.data.customers.length > 0) {
                  const customer = response2.data.customers[0];
                  console.log("Cliente encontrado:", customer);
                  this.form.customer = customer;
                  this.form.customer_id = customer.id;
                  this.customers.push(this.asCustomerOption(customer));
                } else {
                  console.log("No se encontró cliente con ID:", customerId);
                }
              } catch (error) {
                console.error("Error al cargar cliente:", error);
              }
            }
          } else {
            console.log("=== USANDO DATOS EXISTENTES ===");
            console.log("reservationData.customer:", reservationData.customer);
            this.form.customer = reservationData.customer;
            this.form.customer_id = reservationData.customer.id;
            if (!this.customers.find((c) => c.id === reservationData.customer.id)) {
              this.customers.push(this.asCustomerOption(reservationData.customer));
            }
          }
        }
        const roomId = ((_b = reservationData.room) == null ? void 0 : _b.id) || reservationData.hotel_room_id;
        if (roomId) {
          this.form.hotel_room_id = roomId;
          console.log("Habitación asignada:", roomId);
        }
        this.form.input_date = ((_c = reservationData.dates) == null ? void 0 : _c.input_date) || reservationData.input_date;
        this.form.input_time = (((_d = reservationData.dates) == null ? void 0 : _d.input_time) || reservationData.input_time || "12:00").slice(0, 5);
        this.form.output_date = ((_e = reservationData.dates) == null ? void 0 : _e.output_date) || reservationData.output_date;
        this.form.output_time = (((_f = reservationData.dates) == null ? void 0 : _f.output_time) || reservationData.output_time || "12:00").slice(0, 5);
        this.updateDuration();
        if (((_g = reservationData.rate) == null ? void 0 : _g.hotel_rate_id) || reservationData.hotel_rate_id) {
          console.log("Cargando tarifa:", ((_h = reservationData.rate) == null ? void 0 : _h.hotel_rate_id) || reservationData.hotel_rate_id);
          console.log("Tarifas disponibles en room.rates:", this.room.rates);
          this.form.hotel_rate_id = ((_i = reservationData.rate) == null ? void 0 : _i.hotel_rate_id) || reservationData.hotel_rate_id;
          this.onSelectedRate();
        }
        var effUnit = parseFloat(((_j = reservationData.rate) == null ? void 0 : _j.unit_price) ?? ((_k = reservationData.rate) == null ? void 0 : _k.rental_price) ?? 0);
        var ratePrice = parseFloat(this.form.rate_price) || 0;
        if (effUnit > 0 && Math.abs(effUnit - ratePrice) > 9e-3) {
          this.form.rate_price = effUnit;
          this.form.rental_price = effUnit * (parseFloat(this.form.duration) || 1);
          this.recomputeTotal();
        }
        if (reservationData.data_persons) {
          this.form.data_persons = this.normalizePersons(reservationData.data_persons);
          this.form.quantity_persons = this.form.data_persons.length || reservationData.quantity_persons || 1;
        }
        this.form.adults = reservationData.adults || 1;
        this.form.children = reservationData.children || 0;
        this.form.towels = reservationData.towels || 1;
        this.form.license_plate = reservationData.license_plate || "";
        this.form.travel_reason = reservationData.travel_reason || "";
        this.form.reservation_origin = reservationData.reservation_origin || null;
        this.setCompanyInvoice(reservationData.company_invoice);
        this.form.notes = reservationData.notes || "";
        this.form.payment_status = ((_l = reservationData.totals) == null ? void 0 : _l.payment_state) === "paid" ? "PAID" : "DEBT";
        this.applyLastPayment(reservationData.last_payment);
        this.form.is_edit_from_reservation = true;
        this.form.reservation_id = reservationId;
        this.form.is_reservation = true;
        this.updateDuration();
        console.log("Reserva cargada para edición exitosamente");
        this.$message.success("Reserva cargada para edición");
      } catch (error) {
        console.error("Error al cargar reserva para edición:", error);
        console.error("Error response:", error.response);
        console.error("Error status:", (_m = error.response) == null ? void 0 : _m.status);
        console.error("Error data:", (_n = error.response) == null ? void 0 : _n.data);
        this.$message.error("Error al cargar los datos de la reserva: " + (((_p = (_o = error.response) == null ? void 0 : _o.data) == null ? void 0 : _p.message) || error.message));
      }
    },
    async updateReservation() {
      var _a, _b, _c, _d;
      try {
        if (!this.form.reservation_id) {
          this.$message.error("No se encontró el ID de la reserva");
          return;
        }
        console.log("=== VALIDACIÓN UPDATE RESERVATION ===");
        console.log("form.customer_id:", this.form.customer_id);
        console.log("form.hotel_room_id:", this.form.hotel_room_id);
        console.log("form.hotel_rate_id:", this.form.hotel_rate_id);
        console.log("form.input_date:", this.form.input_date);
        console.log("form.output_date:", this.form.output_date);
        if (!this.form.customer_id) {
          this.$message.error("Debe seleccionar un cliente");
          return;
        }
        if (!this.form.hotel_room_id || !this.form.hotel_rate_id) {
          console.log("Error - habitación o tarifa faltante");
          console.log("hotel_room_id:", this.form.hotel_room_id);
          console.log("hotel_rate_id:", this.form.hotel_rate_id);
          this.$message.error("Seleccione habitación y tarifa");
          return;
        }
        if (!this.form.input_date || !this.form.output_date) {
          this.$message.error("Seleccione fechas de ingreso y salida");
          return;
        }
        const payload = {
          customer_id: this.form.customer_id,
          customer: { ...this.form.customer },
          hotel_room_id: this.form.hotel_room_id,
          hotel_rate_id: this.form.hotel_rate_id,
          input_date: this.form.input_date,
          input_time: this.form.input_time || "14:00",
          output_date: this.form.output_date,
          output_time: this.form.output_time || "12:00",
          duration: parseInt(this.form.duration, 10) || 1,
          adults: parseInt(this.form.adults, 10) || 0,
          children: parseInt(this.form.children, 10) || 0,
          quantity_persons: Math.max(1, (parseInt(this.form.adults, 10) || 0) + (parseInt(this.form.children, 10) || 0)),
          towels: parseInt(this.form.towels, 10) || 0,
          license_plate: this.form.license_plate || null,
          travel_reason: this.form.travel_reason || null,
          reservation_origin: this.form.reservation_origin || null,
          company_invoice: this.form.company_invoice,
          notes: this.form.notes || null,
          // Precio unitario (por noche) real que se está mostrando. Se
          // envía siempre para que el item de la reserva conserve el
          // precio correcto (incluye el precio propio de la web) y no se
          // sobreescriba con la tarifa base al guardar.
          rental_price: parseFloat(this.form.rate_price) || 0,
          // Estado de pago: sin esto, marcar la reserva como "Pagado"
          // no registraba nada y la barra del calendario conservaba su
          // color (el color se calcula con la deuda real).
          payment_status: this.form.payment_status,
          rent_payment: {
            payment_method_type_id: this.form.rent_payment.payment_method_type_id,
            payment_destination_id: this.form.rent_payment.payment_destination_id,
            reference: this.form.rent_payment.reference,
            payment: parseFloat(this.form.rent_payment.payment) || 0
          }
        };
        const persons = this.normalizePersons(this.form.data_persons).filter((p) => String(p.number || "").trim() || String(p.name || "").trim());
        if (persons.length)
          payload.data_persons = persons;
        console.log("Actualizando reserva con payload:", payload);
        const response = await this.$http.put(`/hotels/reservations/calendar/${this.form.reservation_id}/update`, payload);
        if ((_a = response.data) == null ? void 0 : _a.success) {
          const fromReception = new URLSearchParams(window.location.search).get("source") === "reception_edit";
          this.$message.success(fromReception ? "Datos guardados" : response.data.message || "Reserva actualizada exitosamente");
          setTimeout(() => {
            window.location.href = fromReception ? "/hotels/reception" : "/hotels/reservations/calendar";
          }, fromReception ? 400 : 1500);
        } else {
          this.$message.error(((_b = response.data) == null ? void 0 : _b.message) || "No se pudo actualizar la reserva");
        }
      } catch (error) {
        console.error("Error al actualizar reserva:", error);
        const msg = ((_d = (_c = error == null ? void 0 : error.response) == null ? void 0 : _c.data) == null ? void 0 : _d.message) || "Error al actualizar la reserva";
        this.$message.error(msg);
      } finally {
        this.loading = false;
      }
    },
    openCheckinProducts() {
      if (this.productsDialogReady) {
        this.showDialogAddProduct = true;
        return;
      }
      this.productsDialogReady = true;
      setTimeout(() => {
        this.showDialogAddProduct = true;
      }, 800);
    },
    // Mismo armado que AddProductToRoom.vue (onAddItem) para que el checkout los trate igual.
    onAddCheckinProduct(product) {
      const fields = [
        "affectation_igv_type_id",
        "attributes",
        "charges",
        "discounts",
        "item_id",
        "name_product_pdf",
        "percentage_igv",
        "percentage_isc",
        "percentage_other_taxes",
        "price_type_id",
        "quantity",
        "system_isc_type_id",
        "total",
        "total_base_igv",
        "total_base_isc",
        "total_base_other_taxes",
        "total_charge",
        "total_discount",
        "total_igv",
        "total_isc",
        "total_other_taxes",
        "total_plastic_bag_taxes",
        "total_taxes",
        "total_value",
        "unit_price",
        "unit_value",
        "warehouse_id",
        "input_unit_price_value"
      ];
      const row = { id: null, payment_status: "DEBT", item: product.item, is_registered: false, document: "", is_various_item: product.various_item };
      fields.forEach((f) => {
        row[f] = product[f];
      });
      const i = this.checkinProducts.findIndex((p) => !p.is_various_item && !product.various_item && p.item_id === row.item_id);
      if (i >= 0)
        this.checkinProducts.splice(i, 1, row);
      else
        this.checkinProducts.push(row);
    },
    // Se guardan con el endpoint de "Agregar productos" una vez creada la estadía.
    async saveCheckinProducts(rentId) {
      if (!this.checkinProducts.length || !rentId)
        return true;
      const paid = this.isPaid;
      const products = this.checkinProducts.map((p) => ({
        ...p,
        payment_status: paid ? "PAID" : "DEBT",
        rent_payment: {
          payment_method_type_id: paid ? this.form.rent_payment.payment_method_type_id : null,
          payment_destination_id: paid ? this.form.rent_payment.payment_destination_id : null,
          reference: paid ? this.form.rent_payment.reference || null : null,
          payment: paid ? p.total : 0
        }
      }));
      products.forEach((p) => {
        if (p.item)
          p.item.payment_status = p.payment_status;
      });
      try {
        await this.$http.post(`/hotels/reception/${rentId}/rent/products/store`, { products });
        return true;
      } catch (e) {
        const msg = e.response && e.response.data && e.response.data.message || e.message;
        this.$message({ type: "error", duration: 1e4, message: "La habitación se registró, pero los productos no se guardaron (" + msg + "). Agréguelos desde Recepción → Productos." });
        return false;
      }
    },
    onSubmitAndEmit() {
      this.emitAfterSave = true;
      return this.onSubmit().finally(() => {
        if (!this.submitted)
          this.emitAfterSave = false;
      });
    },
    async onSubmit() {
      var _a, _b, _c;
      if (this.isMomentary && !(this.liveTotal > 0)) {
        this.$message.warning("Momentáneo: elija el precio.");
        return;
      }
      try {
        this.loading = true;
        if (this.isEditMode) {
          console.log("Modo edición detectado, actualizando reserva...");
          await this.updateReservation();
          return;
        }
        const isReservation = window.location.href.includes("is_reservation=true") || window.location.search.includes("is_reservation=true") || document.referrer.includes("reservations/calendar") || this.form.is_checkin_from_reservation;
        console.log("Rent.vue - isReservation detected:", isReservation);
        if (this.form.is_checkin_from_reservation) {
          this.form.is_reservation = false;
          console.log("Convirtiendo reserva en renta normal, reservation_id:", this.form.reservation_id);
        } else {
          this.form.is_reservation = isReservation;
        }
        const response = await this.$http.get(`/documents/search/item/${this.room.item_id}`);
        const payload = {};
        const item = response.data.items[0];
        payload.item = item;
        payload.discounts = [];
        payload.charges = [];
        payload.attributes = [];
        payload.item_unit_types = item.item_unit_types;
        payload.unit_price_value = this.form.rental_period_type === "hour" ? _.round(this.liveTotal / (parseFloat(this.form.duration) || 1), 6) : this.form.rate_price;
        payload.has_igv = item.has_igv;
        payload.has_plastic_bag_taxes = item.has_plastic_bag_taxes;
        payload.affectation_igv_type_id = this.form.affectation_igv_type_id;
        payload.affectation_igv_type = _.find(this.affectationIgvTypes, {
          id: payload.affectation_igv_type_id
        });
        payload.quantity = this.form.duration;
        const unit_price = item.has_igv ? payload.unit_price_value : payload.unit_price_value * (1 + this.percentage_igv);
        payload.input_unit_price_value = payload.unit_price_value;
        payload.unit_price = unit_price;
        payload.item.unit_price = unit_price;
        const currencyTypeIdActive = "PEN";
        const exchangeRateSale = 0;
        const product = calculateRowItem(
          payload,
          currencyTypeIdActive,
          exchangeRateSale,
          this.percentage_igv
        );
        this.form.product = product;
        if (this.isPaid) {
          this.document.items.push(product);
          console.log("PAYMENTS");
          if (!this.isPaid) {
            await this.onGoToInvoice();
          }
        }
        this.form.product.quantity = this.form.duration;
        this.form.points_redeem = this.pointsDiscount > 0 ? parseInt(this.pointsRedeem, 10) || 0 : 0;
        const response_reception = await this.$http.post(`/hotels/reception/${this.room.id}/rent/store`, this.form);
        if (response_reception && response_reception.data && response_reception.data.success === false) {
          this.$message({
            message: response_reception.data.message || "No se pudo registrar la reserva.",
            type: "error",
            duration: 5e3
          });
          return;
        }
        const productsOk = this.form.is_reservation ? true : await this.saveCheckinProducts(response_reception.data.rent_id);
        this.$message({
          message: response_reception.data.message || "Registro guardado correctamente.",
          type: "success"
        });
        if (response_reception.data.points_warning) {
          this.$message({ message: response_reception.data.points_warning, type: "warning", duration: 8e3 });
        }
        this.submitted = true;
        this.submittedMessage = response_reception.data.message || "";
        if (this.form.is_reservation) {
          setTimeout(() => {
            if (!this.isPaid)
              window.location.href = "/hotels/reservations/calendar";
          }, 500);
        } else if (!productsOk) {
          this.submittedMessage = (this.submittedMessage ? this.submittedMessage + " " : "") + "Los productos no se guardaron: agréguelos desde Recepción.";
        } else if (this.emitAfterSave && response_reception.data.rent_id) {
          window.location.href = `/hotels/reception/${response_reception.data.rent_id}/rent/checkout?emit=1`;
        } else {
          this.onToBackPage();
        }
      } catch (error) {
        const status = (_a = error == null ? void 0 : error.response) == null ? void 0 : _a.status;
        const serverMessage = (_c = (_b = error == null ? void 0 : error.response) == null ? void 0 : _b.data) == null ? void 0 : _c.message;
        if ((status === 422 || status === 400) && serverMessage) {
          this.$message({
            message: serverMessage,
            type: "error",
            duration: 5e3
          });
        } else {
          this.axiosError(error);
        }
      } finally {
        this.loading = false;
      }
    },
    onToBackPage() {
      window.location.href = "/hotels/reception";
    },
    onChangeStatusPayment() {
      if (this.form.payment_status === "DEBT") {
        this.form.payment_type = "CASH";
      }
    },
    // Recalcula el monto a pagar a partir de la tarifa y la cantidad
    // (noches/horas/meses). Separado de onUpdateTotalToPay para poder
    // reusarlo desde el watcher de la cantidad sin volver a tocar la salida.
    recomputeTotal() {
      this.applyRateRules();
      if (this.form.rental_period_type === "hour") {
        this.form.total_to_pay = this.liveTotal;
      } else if (this.form.rental_price) {
        this.form.total_to_pay = parseFloat(this.form.rental_price);
        this.form.rate_price = parseFloat(this.form.rental_price) / this.form.duration;
      } else {
        this.form.total_to_pay = this.form.rate_price * this.form.duration;
      }
      this.setTotalPayment();
    },
    onUpdateTotalToPay() {
      this.recomputeTotal();
      this.onUpdateOutputDate();
    },
    // Momentáneo: renta por horas con la cantidad fija de Configuración → Hotel y precio libre.
    setCompanyInvoice(ci) {
      if (typeof ci === "string") {
        try {
          ci = JSON.parse(ci);
        } catch (e) {
          ci = null;
        }
      }
      this.form.company_invoice = ci && ci.ruc ? { enabled: true, ruc: ci.ruc || "", name: ci.name || "", address: "", amount: ci.amount, phone: ci.phone || "", note: ci.note || "" } : { enabled: false, ruc: "", name: "", address: "", amount: null, phone: "", note: "" };
    },
    async searchCompanyRuc() {
      const ruc = String(this.form.company_invoice.ruc || "").replace(/\D/g, "");
      if (ruc.length !== 11) {
        this.$message.warning("El RUC debe tener 11 dígitos.");
        return;
      }
      this.loadingCompanyRuc = true;
      try {
        const { data } = await this.$http.get(`/service/ruc/${ruc}`);
        if (data && data.success && data.data) {
          this.form.company_invoice.name = data.data.name || this.form.company_invoice.name;
          this.form.company_invoice.address = data.data.address || "";
          if (!this.form.company_invoice.phone && data.data.phone)
            this.form.company_invoice.phone = data.data.phone;
        } else {
          this.$message.error(data && data.message || "No se encontró el RUC; escriba la razón social.");
        }
      } catch (e) {
        this.$message.error("No se pudo consultar el RUC; escriba la razón social.");
      } finally {
        this.loadingCompanyRuc = false;
      }
    },
    onMomentaryChange(on) {
      if (on) {
        this.form.rental_period_type = "hour";
        this.form.duration = this.momentaryHours;
        this.form.rental_price = null;
        this.$message({ message: `Momentáneo: ${this.momentaryHours} h por el precio elegido.`, type: "info" });
      } else {
        this.form.rental_period_type = "day";
        this.form.duration = 1;
        this.form.rental_price = null;
      }
      this.onUpdateTotalToPay();
    },
    onRentalPeriodChange(value) {
      if (this.isMomentary && value !== "hour") {
        this.isMomentary = false;
      }
      if (!value) {
        this.form.rental_price = null;
      }
      const messages = {
        hour: "Modo renta por hora activado. La cantidad se interpreta en horas.",
        month: "Modo renta por mes activado. La cantidad se interpreta en meses.",
        day: "Modo renta por día activado. La cantidad se interpreta en días."
      };
      this.$message({
        message: messages[value] || "Modo estándar por día activado.",
        type: "info"
      });
      this.onUpdateTotalToPay();
    },
    setTotalPayment() {
      if (this.form.payment_status === "ADVANCE") {
        const current = parseFloat(this.form.rent_payment.payment) || 0;
        this.form.rent_payment.payment = Math.min(current, this.saldoPendiente);
        return;
      }
      this.form.rent_payment.payment = this.saldoPendiente;
    },
    /**
     * ¿El ingreso cae en el horario de madrugada? (Configuración → Hotel)
     * Por defecto de 00:00 a 04:59: la salida es ese mismo día a las 11:00.
     */
    isDawnCheckin() {
      const d = this.dawn_checkin;
      if (!d || !d.enabled || this.form.rental_period_type !== "day")
        return false;
      const t = String(this.form.input_time || "").slice(0, 5);
      if (!/^\d{2}:\d{2}$/.test(t))
        return false;
      return t >= d.from && t <= d.to;
    },
    onManualRatePrice() {
      this.priceTouched = true;
      this.seasonNights = [];
      this.onUpdateTotalToPay();
    },
    /** Regla que aplica a una noche (la de mayor prioridad; temporada antes que días). */
    rateRuleFor(date) {
      const day = date.day();
      const ymd = date.format("YYYY-MM-DD");
      const categoryId = this.room ? this.room.hotel_category_id || this.room.category && this.room.category.id : null;
      const candidates = (this.rate_rules || []).filter((r) => {
        if (!r.active)
          return false;
        if (r.hotel_category_id && Number(r.hotel_category_id) !== Number(categoryId))
          return false;
        if (r.hotel_rate_id && Number(r.hotel_rate_id) !== Number(this.form.hotel_rate_id))
          return false;
        if (r.type === "season")
          return r.date_from && r.date_to && ymd >= r.date_from && ymd <= r.date_to;
        return (r.weekdays || []).includes(day);
      });
      candidates.sort((a, b) => b.priority - a.priority || (b.type === "season") - (a.type === "season"));
      return candidates[0] || null;
    },
    /**
     * Tarifas automáticas por temporada / días de la semana: el precio por
     * noche sale de la tarifa base de la habitación noche por noche y se usa
     * el promedio como "Precio". No se aplica con precio personalizado, si el
     * precio se escribió a mano, al editar una reserva o en renta por hora/mes.
     */
    applyRateRules() {
      const base = parseFloat(this.rate_unit_value) || 0;
      const eligible = (this.rate_rules || []).length && base > 0 && !this.priceTouched && !this.reservation && !this.isEditMode && (!this.form.rental_period_type || this.form.rental_period_type === "day") && !(this.form.rental_price !== null && this.form.rental_price !== "" && !isNaN(parseFloat(this.form.rental_price)));
      if (!eligible || !this.form.input_date) {
        if (this.seasonNights.length && !this.priceTouched && base > 0) {
          this.form.rate_price = base;
        }
        this.seasonNights = [];
        return;
      }
      const nights = Math.max(1, parseInt(this.form.duration) || 1);
      const days = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
      const list = [];
      let any = false;
      for (let i = 0; i < nights; i++) {
        const date = hooks(this.form.input_date, "YYYY-MM-DD").add(i, "days");
        const rule = this.rateRuleFor(date);
        let price = base;
        if (rule) {
          any = true;
          if (rule.mode === "fixed")
            price = rule.value;
          else if (rule.mode === "amount")
            price = base + rule.value;
          else
            price = base * (1 + rule.value / 100);
        }
        list.push({ label: `${days[date.day()]} ${date.format("DD/MM")}`, price: Math.max(0, _.round(price, 2)), rule: rule ? rule.name : null });
      }
      if (!any) {
        if (this.seasonNights.length)
          this.form.rate_price = base;
        this.seasonNights = [];
        return;
      }
      const total = _.sumBy(list, "price");
      this.form.rate_price = _.round(total / nights, 2);
      this.seasonNights = nights <= 7 ? list : [{ label: `${nights} noches, total`, price: total, rule: null }];
    },
    onUpdateOutputDate() {
      if (!this.form.input_date)
        return;
      const checkIn = hooks(`${this.form.input_date} ${this.form.input_time || "12:00"}`, "YYYY-MM-DD HH:mm");
      if (!checkIn.isValid())
        return;
      const duration = Math.max(1, this.form.duration || 1);
      let checkOut;
      if (this.form.rental_period_type === "hour") {
        checkOut = checkIn.clone().add(duration, "hours");
      } else if (this.form.rental_period_type === "month") {
        checkOut = checkIn.clone().add(duration, "months");
      } else if (this.isDawnCheckin()) {
        checkOut = checkIn.clone().add(duration - 1, "days");
      } else {
        checkOut = checkIn.clone().add(duration, "days");
      }
      this._skipDurationSync = true;
      this.form.output_date = checkOut.format("YYYY-MM-DD");
      this.form.output_time = this.form.rental_period_type === "day" ? this.isDawnCheckin() ? this.dawn_checkin.checkout : this.checkout_time || "12:00" : checkOut.format("HH:mm");
      this.$nextTick(() => {
        this._skipDurationSync = false;
      });
    },
    onSelectedRate() {
      const rate = this.room.rates.filter((r) => r.hotel_rate_id === this.form.hotel_rate_id).reduce((r) => r);
      this.rate = rate.rate;
      this.rate.price = rate.price;
      this.rate_unit_value = rate.price;
      this.form.rate_price = rate.price;
      this.priceTouched = false;
      this.onUpdateTotalToPay();
    },
    /**
     * El desplegable de clientes muestra `description`. El cliente guardado en
     * la reserva sólo trae name/number, así que sin esto se veía el id ("456")
     * en vez del nombre al hacer el check-in.
     */
    asCustomerOption(customer) {
      if (!customer || customer.description)
        return customer;
      const label = [customer.number, customer.name].filter(Boolean).join(" - ");
      return { ...customer, description: label || String(customer.id) };
    },
    clickNewPerson() {
      this.editPerson = false;
      this.input_person = {
        ...this.input_person || {},
        identity_document_type_id: this.input_person && this.input_person.number && this.input_person.number.length === 11 ? "6" : "1"
      };
      this.showDialogNewPerson = true;
    },
    clickEditPerson() {
      if (!this.form.customer_id)
        return;
      this.editPerson = true;
      this.showDialogNewPerson = true;
    },
    async reloadDataCustomers(customerId) {
      const keepPersons = this.editPerson && this.form.customer_id === customerId && this.form.data_persons && this.form.data_persons.length > 0;
      const data_persons = keepPersons ? [...this.form.data_persons] : null;
      await this.$http.get(`/persons/search/${customerId}`).then((response) => {
        this.customers = response.data.customers;
        this.form.customer_id = customerId;
        this.changeCustomer();
        if (data_persons) {
          data_persons[0] = {
            ...data_persons[0],
            number: this.form.customer.number,
            name: this.form.customer.name
          };
          this.form.data_persons = data_persons;
        }
      });
    },
    keyupCustomer() {
      if (this.input_person.number) {
        if (!isNaN(parseInt(this.input_person.number))) {
          this.editPerson = false;
          switch (this.input_person.number.length) {
            case 8:
              this.input_person.identity_document_type_id = "1";
              this.showDialogNewPerson = true;
              break;
            case 11:
              this.input_person.identity_document_type_id = "6";
              this.showDialogNewPerson = true;
              break;
            default:
              this.input_person.identity_document_type_id = "1";
              this.showDialogNewPerson = true;
              break;
          }
        }
      }
    },
    async onFetchTables() {
      this.loading = true;
      await this.$http.get("/hotels/reception/tables").then((response) => {
        this.dawn_checkin = response.data.dawn_checkin || null;
        this.checkout_time = response.data.checkout_time || "12:00";
        this.rate_rules = response.data.rate_rules || [];
        if (!this.reservation && !this.isEditMode) {
          this.$nextTick(() => {
            this.onUpdateOutputDate();
            this.recomputeTotal();
          });
        }
        this.customers = response.data.customers;
        this.configuration = response.data.configuration;
        this.productsDialogReady = true;
        this.payment_method_types = response.data.payment_method_types;
        this.payment_destinations = response.data.payment_destinations;
        this.setDefaultDataPayments();
        this.setAffectationIgvType();
      }).finally(() => {
        this.loading = false;
      });
      this.form.establishment_id = this.room.establishment_id;
      this.series = _.filter(this.allSeries, {
        document_type_id: "80"
      });
      await this.getPercentageIgv();
    },
    applyLastPayment(last) {
      if (!last)
        return;
      const sameId = (a, b) => String(a) === String(b);
      const method = (this.payment_method_types || []).find((o) => sameId(o.id, last.payment_method_type_id));
      if (method) {
        this.form.rent_payment.payment_method_type_id = method.id;
      }
      const destination = (this.payment_destinations || []).find((o) => sameId(o.id, last.payment_destination_id));
      if (destination) {
        this.form.rent_payment.payment_destination_id = destination.id;
      }
    },
    setDefaultDataPayments() {
      this.form.rent_payment.payment_method_type_id = this.payment_method_types.length > 0 ? this.payment_method_types[0].id : null;
      this.form.rent_payment.payment_destination_id = this.payment_destinations.length > 0 ? this.payment_destinations[0].id : null;
    },
    setAffectationIgvType() {
      let affectation_igv_type = _.find(this.getAllowedAffectationIgvTypes, { id: this.configuration.affectation_igv_type_id });
      this.form.affectation_igv_type_id = affectation_igv_type ? affectation_igv_type.id : "10";
    },
    onCustomerDropdownOpen(visible) {
      if (visible && (!this.customers || this.customers.length === 0)) {
        this.searchRemoteCustomers("");
      }
    },
    searchRemoteCustomers(input) {
      this.customerSearchTerm = input;
      this.loading = true;
      const params = {
        "input": input || "",
        "search_by_barcode": this.search_item_by_barcode ? 1 : 0
      };
      this.$http.get(`/hotels/reception/tables/customers`, { params }).then((response) => {
        this.customers = response.data.customers;
        this.input_person.number = null;
        if (this.customers.length == 0 && input && input.length > 0) {
          this.input_person.number = input;
        }
      }).finally(() => {
        this.loading = false;
      });
      if (!input || input.length === 0) {
        this.input_person.number = null;
      }
    },
    changeCustomer() {
      this.customerSearchTerm = "";
      this.customer = this.customers.filter((c) => c.id === this.form.customer_id).reduce((c) => c);
      this.form.customer = { ...this.customer };
      this.form.data_persons = [];
      this.form.data_persons.push({
        identity_document_type_id: this.form.customer.identity_document_type_id ? String(this.form.customer.identity_document_type_id) : void 0,
        number: this.form.customer.number,
        name: this.form.customer.name,
        type: "adult"
      });
    },
    onGetStatus(status) {
      if (status === "DISPONIBLE") {
        return "text-success";
      }
      if (status === "OCUPADO") {
        return "text-danger";
      }
      if (status === "MANTENIMIENTO") {
        return "text-warning";
      }
      if (status === "LIMPIEZA") {
        return "text-info";
      }
    },
    clickAddPerson() {
      this.showDialogPersons = true;
    },
    // data_persons puede llegar como objeto {0:…,1:…} (accessor del modelo).
    normalizePersons(persons) {
      if (!persons)
        return [];
      const list = Array.isArray(persons) ? persons : Object.values(persons);
      return list.filter((p) => p && typeof p === "object").map((p) => ({ ...p }));
    },
    addRowPerson(persons) {
      this.form.data_persons = Array.isArray(persons) ? [...persons] : [];
      this.form.quantity_persons = this.form.data_persons.length;
      const adults = this.form.data_persons.filter((p) => p.type === "adult").length;
      const children = this.form.data_persons.filter((p) => p.type === "child").length;
      this.form.adults = adults;
      this.form.children = children;
      this.$forceUpdate();
    },
    updatePersonCounts(counts) {
      this.form.adults = counts.adults;
      this.form.children = counts.children;
      this.updateTotalPersons();
    },
    initDocument() {
      this.document = {
        customer_id: null,
        customer: null,
        document_type_id: "80",
        series_id: this.series.length > 0 ? this.series[0].id : null,
        prefix: "NV",
        establishment_id: this.room.establishment_id,
        number: "#",
        date_of_issue: hooks().format("YYYY-MM-DD"),
        time_of_issue: hooks().format("HH:mm:ss"),
        currency_type_id: "PEN",
        purchase_order: null,
        exchange_rate_sale: 0,
        total_prepayment: 0,
        total_charge: 0,
        total_discount: 0,
        total_exportation: 0,
        total_free: 0,
        total_taxed: 0,
        total_unaffected: 0,
        total_exonerated: 0,
        total_igv: 0,
        total_base_isc: 0,
        total_isc: 0,
        total_base_other_taxes: 0,
        total_other_taxes: 0,
        total_taxes: 0,
        total_value: 0,
        total: 0,
        subtotal: 0,
        operation_type_id: "0101",
        date_of_due: hooks().format("YYYY-MM-DD"),
        delivery_date: hooks().format("YYYY-MM-DD"),
        items: [],
        charges: [],
        discounts: [],
        attributes: [],
        guides: [],
        additional_information: null,
        actions: {
          format_pdf: "a4"
        },
        dispatch_id: null,
        dispatch: null,
        is_receivable: false,
        payments: [],
        hotel: {},
        hotel_data_persons: [],
        source_module: "HOTEL",
        hotel_rent_id: null
      };
    },
    async onGoToInvoice() {
      try {
        await this.onUpdateItemsWithExtras();
        await this.onCalculateTotals();
        await this.setDataPayments();
        let validate_payment_destination = this.validatePaymentDestination();
        if (validate_payment_destination.error_by_item > 0) {
          return this.$message.error("El destino del pago es obligatorio");
        }
        this.document.customer_id = this.form.customer_id;
        this.document.customer = this.form.customer;
        this.document.hotel_data_persons = this.form.data_persons;
        this.loading = true;
        const response = await this.$http.post(`/${this.resource_documents}`, this.document);
        if (response.data.success) {
          this.form.sale_note_id = response.data.data.id;
          this.successGoToInvoice();
          this.$emit("update:showDialog", false);
          this.saveCashDocument();
        } else {
          this.$message.error(response.data.message);
        }
      } catch (error) {
        console.error("Error en onGoToInvoice:", error);
        if (error.response) {
          this.errors = error.response.data;
        } else {
          this.$message.error(error.response.data.message || "Error inesperado");
        }
      } finally {
        this.loading = false;
      }
    },
    async onUpdateItemsWithExtras() {
      try {
        if (!this.document.items || !Array.isArray(this.document.items)) {
          throw new Error("document.items no está definido o no es un array");
        }
        this.document.items = this.document.items.map((it) => {
          if (!it.item) {
            throw new Error("Elemento en items no tiene la propiedad 'item'");
          }
          let timeUnit = "noche(s)";
          if (this.form.rental_period_type === "hour") {
            timeUnit = "hora(s)";
          } else if (this.form.rental_period_type === "month") {
            timeUnit = "mes(es)";
          }
          const name = `${it.item.description} x ${this.form.duration} ${timeUnit}`;
          it.item.description = name;
          it.item.full_description = name;
          it.name_product_pdf = name;
          it.item.name_product_pdf = name;
          it.quantity = 1;
          const newTotal = parseFloat(this.form.total_to_pay);
          it.input_unit_price_value = newTotal;
          it.item.unit_price = newTotal;
          it.unit_value = newTotal;
          const newItem = calculateRowItem(it, "PEN", 3, this.percentage_igv);
          return newItem;
        });
      } catch (error) {
        this.axiosError(error);
        throw error;
      }
    },
    saveCashDocument() {
      this.$http.post(`/cash/cash_document`, this.form_cash_document).then((response) => {
        if (!response.data.success) {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.axiosError(error);
      });
    },
    onCalculateTotals() {
      let total_exportation = 0;
      let total_taxed = 0;
      let total_exonerated = 0;
      let total_unaffected = 0;
      let total_free = 0;
      let total_igv = 0;
      let total_value = 0;
      let total = 0;
      let total_plastic_bag_taxes = 0;
      let total_discount = 0;
      let total_charge = 0;
      this.document.items.forEach((row) => {
        total_discount += parseFloat(row.total_discount);
        total_charge += parseFloat(row.total_charge);
        if (row.affectation_igv_type_id === "10") {
          total_taxed += parseFloat(row.total_value);
        }
        if (row.affectation_igv_type_id === "20") {
          total_exonerated += parseFloat(row.total_value);
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) < 0) {
          total_free += parseFloat(row.total_value);
        }
        if (["10", "20", "30", "40"].indexOf(row.affectation_igv_type_id) > -1) {
          total_igv += parseFloat(row.total_igv);
          total += parseFloat(row.total);
        }
        total_value += parseFloat(row.total_value);
        total_plastic_bag_taxes += parseFloat(row.total_plastic_bag_taxes);
        if (["13", "14", "15"].includes(row.affectation_igv_type_id)) {
          let unit_value = row.total_value / row.quantity / (1 + this.percentage_igv / 100);
          let total_value_partial = unit_value * row.quantity;
          row.total_taxes = row.total_value - total_value_partial;
          row.total_igv = row.total_value - total_value_partial;
          row.total_base_igv = total_value_partial;
          total_value -= row.total_value;
        }
      });
      this.document.total_exportation = _.round(total_exportation, 2);
      this.document.total_taxed = _.round(total_taxed, 2);
      this.document.total_exonerated = _.round(total_exonerated, 2);
      this.document.total_unaffected = _.round(total_unaffected, 2);
      this.document.total_free = _.round(total_free, 2);
      this.document.total_igv = _.round(total_igv, 2);
      this.document.total_value = _.round(total_value, 2);
      this.document.total_taxes = _.round(total_igv, 2);
      this.document.total_plastic_bag_taxes = _.round(
        total_plastic_bag_taxes,
        2
      );
      this.document.total = _.round(
        total + this.document.total_plastic_bag_taxes,
        2
      );
      this.document.subtotal = _.round(
        this.document.total,
        2
      );
    },
    validatePaymentDestination() {
      let error_by_item = 0;
      this.document.payments.forEach((item) => {
        if (item.payment_destination_id == null)
          error_by_item++;
      });
      return {
        error_by_item
      };
    },
    successGoToInvoice() {
      this.initFormCashDocument();
      this.form_cash_document.sale_note_id = this.form.sale_note_id;
      this.showDialogSaleNoteOptions = true;
    },
    initFormCashDocument() {
      this.form_cash_document = {
        document_id: null,
        sale_note_id: null
      };
    },
    async setDataPayments() {
      this.document.payments.push({
        id: null,
        document_id: null,
        date_of_payment: this.form.date_of_issue,
        payment_method_type_id: this.form.rent_payment.payment_method_type_id,
        payment_destination_id: this.form.rent_payment.payment_destination_id,
        reference: this.form.rent_payment.reference,
        payment: this.document.total
      });
    }
  }
};
var _sfc_render = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-skyscraper", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])])]), _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("CHECK-IN (Asignar habitación"), _vm.room && _vm.room.name ? [_vm._v(" " + _vm._s(_vm.room.name))] : _vm._e(), _vm._v(")")], 2)])])]), _c("div", { staticClass: "card mb-0 tab-content-default row-new" }, [_c("div", { staticClass: "card-body invoice p-3" }, [_vm.canMakePayment ? [_c("div", { staticClass: "row rent-layout" }, [_c("div", { staticClass: "col-12 col-lg-6" }, [_c("div", { staticClass: "card rent-head-card" }, [_c("div", { staticClass: "card-body p-4" }, [_c("h4", { staticClass: "my-0 rent-sec-title" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("g", { attrs: { "transform": "scale(-1 1) translate(-24 0)" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M13 12v.01" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h6m4 10.5v7.5" } }), _c("path", { attrs: { "d": "M21 7h-7m3 -3l-3 3l3 3" } })])]), _vm._v(" Entrada · Datos de habitación ")]), _c("div", { staticClass: "row rent-room-info" }, [_c("div", { staticClass: "col-4" }, [_c("small", [_vm._v("Número")]), _c("b", [_vm._v(_vm._s(_vm.room.name))])]), _c("div", { staticClass: "col-4" }, [_c("small", [_vm._v("Categoría")]), _c("b", [_vm._v(_vm._s((_vm.room.category || {}).description || ""))])]), _c("div", { staticClass: "col-4" }, [_c("small", [_vm._v("Estado")]), _c("b", { class: _vm.onGetStatus(_vm.room.status) }, [_vm._v(_vm._s(_vm.room.status))])]), _vm.room.description ? _c("div", { staticClass: "col-12 mt-2" }, [_c("small", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.room.description))])]) : _vm._e()])])])]), _c("div", { staticClass: "col-12 col-lg-6" }, [_c("div", { staticClass: "card rent-head-card" }, [_c("div", { staticClass: "card-body p-4" }, [_c("p", { staticClass: "m-0" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coins", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z" } }), _c("path", { attrs: { "d": "M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4" } }), _c("path", { attrs: { "d": "M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z" } }), _c("path", { attrs: { "d": "M3 6v10c0 .888 .772 1.45 2 2" } }), _c("path", { attrs: { "d": "M3 11c0 .888 .772 1.45 2 2" } })]), _vm._v(" "), _c("b", { staticClass: "text-xs" }, [_vm._v(" Tarifas disponibles")]), _vm._v(" "), _c("span", { staticClass: "text-muted" }, [_vm._v("(Seleccione una tarifa para esta habitación)")])]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-6 form-group", class: { "has-danger": _vm.errors.hotel_rate_id } }, [_c("label", { staticClass: "control-label", attrs: { "for": "rate" } }, [_vm._v("Tarifa")]), _c("el-select", { on: { "change": _vm.onSelectedRate }, model: { value: _vm.form.hotel_rate_id, callback: function($$v) {
    _vm.$set(_vm.form, "hotel_rate_id", $$v);
  }, expression: "form.hotel_rate_id" } }, _vm._l(_vm.room.rates, function(option) {
    return _c("el-option", { key: option.hotel_rate_id, attrs: { "value": option.hotel_rate_id, "label": option.rate.description } });
  }), 1), _vm.errors.hotel_rate_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.hotel_rate_id[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12 col-md-6 form-group", class: { "has-danger": _vm.errors.affectation_igv_type_id } }, [_c("label", { staticClass: "control-label", attrs: { "for": "rate" } }, [_vm._v("Tipo de afectación")]), _c("el-select", { model: { value: _vm.form.affectation_igv_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "affectation_igv_type_id", $$v);
  }, expression: "form.affectation_igv_type_id" } }, _vm._l(_vm.getAllowedAffectationIgvTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors.affectation_igv_type_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.affectation_igv_type_id[0]) } }) : _vm._e()], 1), _c("h3", { staticClass: "col-12 text-center m-0 rate-display" }, [Number(_vm.rate_unit_value) > 0 ? [_c("span", { staticClass: "text-muted text-xs" }, [_vm._v("Tarifa de alojamiento: ")]), _vm._v(" "), _c("b", [_vm._v("S/ " + _vm._s(Number(_vm.rate_unit_value).toFixed(2)))]), _vm._v(" "), _c("span", { staticClass: "text-muted text-xs" }, [_vm._v("por noche")])] : [_c("span", { staticClass: "text-muted text-xs" }, [_vm._v("Seleccione una tarifa")])]], 2)])])])]), _c("div", { staticClass: "col-12 col-xl-8" }, [_c("div", { staticClass: "card" }, [_c("div", { staticClass: "card-body p-4" }, [_c("div", { staticClass: "rent-sec-head" }, [_c("h4", { staticClass: "my-0 rent-sec-title" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h3.5" } }), _c("path", { attrs: { "d": "M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39z" } })]), _vm._v(" Datos del cliente y huéspedes")]), _c("el-button", { staticClass: "rent-family-btn", attrs: { "size": "small", "plain": "", "type": "success" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickAddPerson.apply(null, arguments);
  } } }, [_c("i", { staticClass: "el-icon-plus" }), _vm._v(" Registrar Familiares "), _c("span", { directives: [{ name: "show", rawName: "v-show", value: _vm.form.customer_id, expression: "form.customer_id" }], staticClass: "rent-family-badge" }, [_vm._v(_vm._s(_vm.form.quantity_persons))])])], 1), _vm.errors.quantity_persons ? _c("small", { staticClass: "form-control-feedback d-block", domProps: { "textContent": _vm._s(_vm.errors.quantity_persons[0]) } }) : _vm._e(), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-12 col-md-6 position-relative", class: { "has-danger": _vm.errors.customer_id } }, [_c("label", { staticClass: "control-label font-weight-bold text-info" }, [_vm._v(" Cliente ")]), _c("el-select", { staticClass: "border-left rounded-left border-info", attrs: { "filterable": "", "remote": "", "popper-class": "el-select-customers", "placeholder": "Haga clic o escriba para buscar", "remote-method": _vm.searchRemoteCustomers, "loading": _vm.loading }, on: { "change": _vm.changeCustomer, "visible-change": _vm.onCustomerDropdownOpen }, model: { value: _vm.form.customer_id, callback: function($$v) {
    _vm.$set(_vm.form, "customer_id", $$v);
  }, expression: "form.customer_id" } }, [_vm._l(_vm.customers, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), _c("template", { slot: "empty" }, [_vm.loading_search ? _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" Cargando... ")]) : _c("p", { staticClass: "el-select-dropdown__empty" }, [_vm._v(" No se encontraron resultados ")]), !_vm.loading_search ? _c("div", { staticClass: "el-select-dropdown__item new-option", on: { "click": function($event) {
    $event.stopPropagation();
    return _vm.openNewPersonDialog.apply(null, arguments);
  } } }, [_c("span", [_vm._v(_vm._s(_vm.customerSearchTerm ? `Crear cliente "${_vm.customerSearchTerm}"` : "Crear cliente"))])]) : _vm._e()])], 2), _vm.form.customer_id ? [_c("span", { staticClass: "btn-add-new btn-edit-person btn-add-new-invoice", attrs: { "title": "Editar cliente" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickEditPerson.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h3.5" } }), _c("path", { attrs: { "d": "M18.42 15.61a2.1 2.1 0 0 1 2.97 2.97l-3.39 3.42h-3v-3l3.42 -3.39" } })])])] : _vm._e(), _c("span", { staticClass: "btn-add-new btn-add-new-invoice", attrs: { "title": "Agregar nuevo cliente" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickNewPerson.apply(null, arguments);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })])]), _c("el-checkbox", { staticClass: "d-none", attrs: { "disabled": _vm.recordItem != null }, model: { value: _vm.search_item_by_barcode, callback: function($$v) {
    _vm.search_item_by_barcode = $$v;
  }, expression: "search_item_by_barcode" } }, [_vm._v("Buscar por código de barras ")]), _vm.errors.customer_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.customer_id[0]) } }) : _vm._e()], 2), _c("div", { staticClass: "form-group col-12 col-md-3", class: { "has-danger": _vm.errors["customer.address"] } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Dirección (Opcional)")]), _c("el-input", { model: { value: _vm.form.customer.address, callback: function($$v) {
    _vm.$set(_vm.form.customer, "address", $$v);
  }, expression: "form.customer.address" } }), _vm.errors["customer.address"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["customer.address"][0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-12 col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Celular (WhatsApp)")]), _c("el-input", { attrs: { "placeholder": "999 111 222", "maxlength": "20" }, on: { "input": function($event) {
    return _vm.$set(_vm.form.customer, "telephone", $event);
  } }, model: { value: _vm.form.customer.telephone, callback: function($$v) {
    _vm.$set(_vm.form.customer, "telephone", $$v);
  }, expression: "form.customer.telephone" } })], 1), _vm.form.customer && _vm.form.customer.observation ? _c("div", { staticClass: "form-group col-12" }, [_c("div", { staticClass: "alert alert-danger mb-2 py-2", staticStyle: { "font-size": "0.85em" } }, [_vm._m(0), _c("p", { staticClass: "mb-0 mt-1" }, [_vm._v(_vm._s(_vm.form.customer.observation))])])]) : _vm._e()]), _c("div", { staticClass: "row d-none" }, [_c("div", { staticClass: "form-group col-12 col-md-4", class: { "has-danger": _vm.errors.adults } }, [_c("label", { staticClass: "control-label", attrs: { "for": "adults" } }, [_vm._v("Adultos")]), _c("el-input", { attrs: { "type": "number", "min": "1", "placeholder": "Número de adultos" }, model: { value: _vm.form.adults, callback: function($$v) {
    _vm.$set(_vm.form, "adults", $$v);
  }, expression: "form.adults" } }), _vm.errors.adults ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.adults[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-12 col-md-4", class: { "has-danger": _vm.errors.children } }, [_c("label", { staticClass: "control-label", attrs: { "for": "children" } }, [_vm._v("Niños")]), _c("el-input", { attrs: { "type": "number", "min": "0", "placeholder": "Número de niños" }, model: { value: _vm.form.children, callback: function($$v) {
    _vm.$set(_vm.form, "children", $$v);
  }, expression: "form.children" } }), _vm.errors.children ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.children[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-12 col-md-4", class: { "has-danger": _vm.errors.quantity_persons } }, [_c("label", { staticClass: "control-label", attrs: { "for": "quantity_persons" } }, [_vm._v("Total de personas")]), _c("el-input", { attrs: { "type": "number", "min": "1", "readonly": "", "placeholder": "Total de huéspedes" }, model: { value: _vm.form.quantity_persons, callback: function($$v) {
    _vm.$set(_vm.form, "quantity_persons", $$v);
  }, expression: "form.quantity_persons" } }), _vm.errors.quantity_persons ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.quantity_persons[0]) } }) : _vm._e()], 1)]), _vm.customerHistory ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 form-group" }, [_c("div", { staticClass: "rent-frequent mt-0", class: _vm.customerHistory.visits > 0 ? "is-frequent" : "is-new" }, [_vm.customerHistory.visits > 0 ? [_c("b", [_c("i", { staticClass: "el-icon-star-on" }), _vm._v(" " + _vm._s(_vm.customerHistory.visits >= 3 ? "Cliente frecuente" : "Ya se hospedó antes"))]), _vm._v(" · " + _vm._s(_vm.customerHistory.visits) + " " + _vm._s(_vm.customerHistory.visits === 1 ? "visita" : "visitas") + " "), _vm.customerHistory.nights ? _c("span", [_vm._v(" · " + _vm._s(_vm.customerHistory.nights) + " " + _vm._s(_vm.customerHistory.nights === 1 ? "noche" : "noches"))]) : _vm._e(), _vm._v(" · gastó S/ " + _vm._s(Number(_vm.customerHistory.spent).toFixed(2)) + " "), _vm.customerPoints && _vm.customerPoints.enabled ? _c("span", [_vm._v(" · " + _vm._s(_vm.fmtPoints(_vm.customerPoints.balance)) + " puntos")]) : _vm._e(), _c("br"), _c("small", [_vm._v("Última vez: " + _vm._s(_vm.customerHistory.last_visit)), _vm.customerHistory.last_room ? _c("span", [_vm._v(" (hab. " + _vm._s(_vm.customerHistory.last_room) + ")")]) : _vm._e(), _vm.customerHistory.top_room && _vm.customerHistory.visits > 1 ? _c("span", [_vm._v(" · Su habitación habitual: " + _vm._s(_vm.customerHistory.top_room))]) : _vm._e()])] : [_c("i", { staticClass: "el-icon-user" }), _vm._v(" Cliente nuevo: primera vez que se hospeda. ")]], 2)])]) : _vm._e(), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "form-group col-6 col-md-3", class: { "has-danger": _vm.errors.travel_reason } }, [_c("label", { staticClass: "control-label", attrs: { "for": "travel_reason" } }, [_vm._v("Motivo de viaje")]), _c("el-select", { attrs: { "placeholder": "Seleccione motivo", "clearable": "" }, model: { value: _vm.form.travel_reason, callback: function($$v) {
    _vm.$set(_vm.form, "travel_reason", $$v);
  }, expression: "form.travel_reason" } }, [_c("el-option", { attrs: { "label": "Visita", "value": "visita" } }), _c("el-option", { attrs: { "label": "Trabajo", "value": "trabajo" } }), _c("el-option", { attrs: { "label": "Estudio", "value": "estudio" } }), _c("el-option", { attrs: { "label": "Religión", "value": "religion" } }), _c("el-option", { attrs: { "label": "Salud", "value": "salud" } }), _c("el-option", { attrs: { "label": "Compras", "value": "compras" } }), _c("el-option", { attrs: { "label": "Otros", "value": "otros" } })], 1), _vm.errors.travel_reason ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.travel_reason[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-6 col-md-3", class: { "has-danger": _vm.errors.license_plate } }, [_c("label", { staticClass: "control-label", attrs: { "for": "license_plate" } }, [_vm._v("Matrícula del vehículo")]), _c("el-input", { staticClass: "input-plate", attrs: { "placeholder": "Ej: ABC-123" }, on: { "input": (v) => _vm.form.license_plate = (v || "").toUpperCase() }, model: { value: _vm.form.license_plate, callback: function($$v) {
    _vm.$set(_vm.form, "license_plate", $$v);
  }, expression: "form.license_plate" } }), _vm.errors.license_plate ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.license_plate[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "form-group col-6 col-md-3", class: { "has-danger": _vm.errors.towels } }, [_c("label", { staticClass: "control-label", attrs: { "for": "towels" } }, [_vm._v("Toallas")]), _c("el-input-number", { staticClass: "w-100", attrs: { "controls-position": "right", "min": 0, "step": 1, "precision": 0 }, model: { value: _vm.form.towels, callback: function($$v) {
    _vm.$set(_vm.form, "towels", $$v);
  }, expression: "form.towels" } }), _vm.errors.towels ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.towels[0]) } }) : _vm._e()], 1), _vm.isReservationContext ? _c("div", { staticClass: "form-group col-6 col-md-3", class: { "has-danger": _vm.errors.reservation_origin } }, [_c("label", { staticClass: "control-label", attrs: { "for": "reservation_origin" } }, [_vm._v("Origen de la reserva")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "¿Por qué medio se reservó?", "clearable": "" }, model: { value: _vm.form.reservation_origin, callback: function($$v) {
    _vm.$set(_vm.form, "reservation_origin", $$v);
  }, expression: "form.reservation_origin" } }, [_c("el-option", { attrs: { "label": "WhatsApp", "value": "whatsapp" } }), _c("el-option", { attrs: { "label": "Correo", "value": "correo" } }), _c("el-option", { attrs: { "label": "Celular", "value": "celular" } }), _c("el-option", { attrs: { "label": "Presencial", "value": "presencial" } })], 1), _vm.errors.reservation_origin ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.reservation_origin[0]) } }) : _vm._e()], 1) : _vm._e(), _c("div", { staticClass: "form-group col-6 col-md-3" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Comprobante")]), _c("el-checkbox", { staticClass: "rent-company-check", model: { value: _vm.form.company_invoice.enabled, callback: function($$v) {
    _vm.$set(_vm.form.company_invoice, "enabled", $$v);
  }, expression: "form.company_invoice.enabled" } }, [_vm._v(" Factura a empresa (RUC) ")])], 1)]), _c("div", { staticClass: "row" }, [_vm.form.company_invoice.enabled ? _c("div", { staticClass: "col-12 mb-1" }, [_c("small", { staticClass: "text-muted" }, [_vm._v("Queda anotada en la estadía y al dar salida la empresa sale como cliente del comprobante.")])]) : _vm._e(), _vm.form.company_invoice.enabled ? _c("div", { staticClass: "col-12 mb-2" }, [_c("div", { staticClass: "row rent-company-box" }, [_c("div", { staticClass: "col-12 col-md-4 form-group mb-2" }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("RUC")]), _c("el-input", { attrs: { "maxlength": "11", "placeholder": "20xxxxxxxxx" }, nativeOn: { "keyup": function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    return _vm.searchCompanyRuc.apply(null, arguments);
  } }, model: { value: _vm.form.company_invoice.ruc, callback: function($$v) {
    _vm.$set(_vm.form.company_invoice, "ruc", $$v);
  }, expression: "form.company_invoice.ruc" } }, [_c("el-button", { attrs: { "slot": "append", "icon": "el-icon-search", "loading": _vm.loadingCompanyRuc }, on: { "click": _vm.searchCompanyRuc }, slot: "append" })], 1)], 1), _c("div", { staticClass: "col-12 col-md-8 form-group mb-2" }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Razón social")]), _c("el-input", { attrs: { "placeholder": "Se llena al buscar el RUC" }, model: { value: _vm.form.company_invoice.name, callback: function($$v) {
    _vm.$set(_vm.form.company_invoice, "name", $$v);
  }, expression: "form.company_invoice.name" } })], 1), _c("div", { staticClass: "col-6 col-md-3 form-group mb-2" }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Monto S/")]), _c("el-input", { attrs: { "type": "number", "min": "0", "step": "0.01" }, model: { value: _vm.form.company_invoice.amount, callback: function($$v) {
    _vm.$set(_vm.form.company_invoice, "amount", $$v);
  }, expression: "form.company_invoice.amount" } })], 1), _c("div", { staticClass: "col-6 col-md-3 form-group mb-2" }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Celular")]), _c("el-input", { attrs: { "maxlength": "20" }, model: { value: _vm.form.company_invoice.phone, callback: function($$v) {
    _vm.$set(_vm.form.company_invoice, "phone", $$v);
  }, expression: "form.company_invoice.phone" } })], 1), _c("div", { staticClass: "col-12 col-md-6 form-group mb-2" }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Observación")]), _c("el-input", { attrs: { "placeholder": "Ej.: lunes a viernes" }, model: { value: _vm.form.company_invoice.note, callback: function($$v) {
    _vm.$set(_vm.form.company_invoice, "note", $$v);
  }, expression: "form.company_invoice.note" } })], 1)])]) : _vm._e()])])]), Number(_vm.rate_unit_value) > 0 ? _c("div", { staticClass: "card my-0" }, [_c("div", { staticClass: "card-body p-4" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 rent-sec-head" }, [_c("h4", { staticClass: "my-0 rent-sec-title" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-door-enter", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("g", { attrs: { "transform": "scale(-1 1) translate(-24 0)" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M13 12v.01" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h6m4 10.5v7.5" } }), _c("path", { attrs: { "d": "M21 7h-7m3 -3l-3 3l3 3" } })])]), _vm._v(" Estadía")]), _c("div", { staticClass: "rent-sec-tools" }, [_c("span", { staticClass: "text-muted small" }, [_vm._v("Tipo de renta")]), _c("el-select", { staticStyle: { "width": "150px" }, attrs: { "placeholder": "Seleccionar", "size": "small", "clearable": "" }, on: { "change": _vm.onRentalPeriodChange }, model: { value: _vm.form.rental_period_type, callback: function($$v) {
    _vm.$set(_vm.form, "rental_period_type", $$v);
  }, expression: "form.rental_period_type" } }, [_c("el-option", { attrs: { "label": "Por Día", "value": "day" } }), _c("el-option", { attrs: { "label": "Por Hora", "value": "hour" } }), _c("el-option", { attrs: { "label": "Por Mes", "value": "month" } }), _c("el-option", { attrs: { "label": "Estándar (por día)", "value": "" } })], 1), _vm.momentaryHours > 0 && !_vm.isEditMode && !_vm.form.is_reservation && !_vm.form.is_checkin_from_reservation ? _c("el-checkbox", { on: { "change": _vm.onMomentaryChange }, model: { value: _vm.isMomentary, callback: function($$v) {
    _vm.isMomentary = $$v;
  }, expression: "isMomentary" } }, [_vm._v(" Momentáneo (" + _vm._s(_vm.momentaryHours) + " " + _vm._s(_vm.momentaryHours === 1 ? "hora" : "horas") + ") ")]) : _vm._e()], 1)]), _c("div", { staticClass: "col-6 col-md-3 form-group", class: { "has-danger": _vm.errors.input_date } }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Fecha de entrada")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "placeholder": "Seleccione una fecha" }, model: { value: _vm.form.input_date, callback: function($$v) {
    _vm.$set(_vm.form, "input_date", $$v);
  }, expression: "form.input_date" } }), _vm.errors.input_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.input_date[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-6 col-md-3 form-group", class: { "has-danger": _vm.errors.input_time } }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Hora de entrada")]), _c("el-time-picker", { attrs: { "format": "HH:mm", "value-format": "HH:mm", "placeholder": "Seleccione hora", "picker-options": { format: "HH:mm" } }, model: { value: _vm.form.input_time, callback: function($$v) {
    _vm.$set(_vm.form, "input_time", $$v);
  }, expression: "form.input_time" } }), _vm.errors.input_time ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.input_time[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-6 col-md-3 form-group", class: { "has-danger": _vm.errors.output_date } }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Fecha de salida")]), _c("el-date-picker", { attrs: { "type": "date", "placeholder": "Seleccione una fecha", "value-format": "yyyy-MM-dd" }, model: { value: _vm.form.output_date, callback: function($$v) {
    _vm.$set(_vm.form, "output_date", $$v);
  }, expression: "form.output_date" } }), _vm.errors.output_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.output_date[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-6 col-md-3 form-group", class: { "has-danger": _vm.errors.output_time } }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Hora de salida")]), _c("el-time-picker", { attrs: { "format": "HH:mm", "value-format": "HH:mm", "placeholder": "Seleccione hora", "picker-options": { format: "HH:mm" } }, model: { value: _vm.form.output_time, callback: function($$v) {
    _vm.$set(_vm.form, "output_time", $$v);
  }, expression: "form.output_time" } }), _vm.errors.output_time ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.output_time[0]) } }) : _vm._e()], 1), _vm.isMomentary ? _c("div", { staticClass: "col-12 mt-n2 mb-2" }, [_c("small", { staticClass: "text-muted" }, [_vm._v("La salida es a las " + _vm._s(_vm.momentaryHours) + ' h del ingreso. Se cobra el "Precio" elegido por las ' + _vm._s(_vm.momentaryHours) + " horas.")])]) : _vm._e()]), !_vm.isEditMode && (!_vm.isReservationContext || _vm.form.is_checkin_from_reservation) ? _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 rent-sec-head mt-2" }, [_vm._m(1), _c("el-button", { attrs: { "size": "small", "type": "primary", "plain": "", "icon": "el-icon-plus" }, on: { "click": _vm.openCheckinProducts } }, [_vm._v("Agregar producto")])], 1), _vm.checkinProducts.length ? _c("div", { staticClass: "col-12 mb-2" }, [_c("table", { staticClass: "table table-sm rent-products-table mb-1" }, [_vm._m(2), _c("tbody", _vm._l(_vm.checkinProducts, function(p, i) {
    return _c("tr", { key: i }, [_c("td", [_vm._v(_vm._s(p.item && (p.item.description || p.item.name) || p.name_product_pdf || "Producto"))]), _c("td", { staticClass: "text-center" }, [_vm._v(_vm._s(Number(p.quantity)))]), _c("td", { staticClass: "text-right" }, [_vm._v("S/ " + _vm._s(Number(p.unit_price).toFixed(2)))]), _c("td", { staticClass: "text-right" }, [_c("b", [_vm._v("S/ " + _vm._s(Number(p.total).toFixed(2)))])]), _c("td", { staticClass: "text-center" }, [_c("el-button", { attrs: { "type": "danger", "icon": "el-icon-delete", "size": "mini", "circle": "" }, on: { "click": function($event) {
      return _vm.checkinProducts.splice(i, 1);
    } } })], 1)]);
  }), 0)]), _c("small", { staticClass: "text-muted" }, [_vm._v("Se cobran con el mismo estado y método de pago de la habitación (Opciones de pago).")])]) : _c("div", { staticClass: "col-12 mb-2" }, [_c("small", { staticClass: "text-muted" }, [_vm._v("Gaseosas, agua, snacks… se cargan a la habitación desde el ingreso y suman al total a pagar.")])])]) : _vm._e()])]) : _vm._e(), _c("br"), Number(_vm.rate_unit_value) > 0 ? _c("div", { staticClass: "card my-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("h4", { staticClass: "col-12 my-0" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-edit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1" } }), _c("path", { attrs: { "d": "M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z" } }), _c("path", { attrs: { "d": "M16 5l3 3" } })]), _vm._v(" Información adicional")]), _c("div", { staticClass: "form-group col-12", class: { "has-danger": _vm.errors.notes } }, [_c("label", { staticClass: "control-label mt-0", attrs: { "for": "notes" } }, [_vm._v("Notas")]), _c("el-input", { model: { value: _vm.form.notes, callback: function($$v) {
    _vm.$set(_vm.form, "notes", $$v);
  }, expression: "form.notes" } }), _vm.errors.notes ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.notes[0]) } }) : _vm._e()], 1)])])]) : _vm._e()]), _c("div", { staticClass: "col-12 col-xl-4" }, [_c("div", { staticClass: "card rent-summary" }, [_c("div", { staticClass: "card-body p-4" }, [_c("h4", { staticClass: "my-0 rent-sec-title" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-coins", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z" } }), _c("path", { attrs: { "d": "M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4" } }), _c("path", { attrs: { "d": "M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z" } }), _c("path", { attrs: { "d": "M3 6v10c0 .888 .772 1.45 2 2" } }), _c("path", { attrs: { "d": "M3 11c0 .888 .772 1.45 2 2" } })]), _vm._v(" Tarifa final y resumen")]), Number(_vm.rate_unit_value) > 0 ? _c("div", { staticClass: "row" }, [_vm.rate ? _c("div", { staticClass: "col-6 form-group", class: { "has-danger": _vm.errors.rate_price } }, [_c("label", { staticClass: "control-label m-0", attrs: { "for": "rate" } }, [_vm._v("Precio")]), _c("el-input-number", { attrs: { "controls-position": "right", "min": 0 }, on: { "change": _vm.onManualRatePrice }, model: { value: _vm.form.rate_price, callback: function($$v) {
    _vm.$set(_vm.form, "rate_price", $$v);
  }, expression: "form.rate_price" } }), _vm.seasonNights.length ? _c("small", { staticClass: "d-block text-success", staticStyle: { "line-height": "1.2" } }, [_c("i", { staticClass: "el-icon-date" }), _vm._v(" Tarifa automática: "), _vm._l(_vm.seasonNights, function(n, i) {
    return _c("span", { key: i }, [_vm._v(_vm._s(i ? " · " : "") + _vm._s(n.label) + " S/ " + _vm._s(n.price.toFixed(2))), n.rule ? [_vm._v(" (" + _vm._s(n.rule) + ")")] : _vm._e()], 2);
  })], 2) : _vm._e(), _vm.errors.rate_price ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.rate_price[0]) } }) : _vm._e()], 1) : _vm._e(), _vm.rate ? _c("div", { staticClass: "col-6 form-group", class: { "has-danger": _vm.errors.duration } }, [_c("label", { staticClass: "control-label m-0", attrs: { "for": "rate" } }, [_vm._v(" " + _vm._s(_vm.form.rental_period_type === "hour" ? "Cant. horas" : _vm.form.rental_period_type === "month" ? "Cant. meses" : "Cant. noches") + " ")]), _c("el-input-number", { attrs: { "controls-position": "right", "disabled": _vm.isMomentary, "min": 1, "step": _vm.form.rental_period_type === "hour" ? 1 : 1 }, on: { "change": _vm.onUpdateTotalToPay }, model: { value: _vm.form.duration, callback: function($$v) {
    _vm.$set(_vm.form, "duration", $$v);
  }, expression: "form.duration" } }), _vm.errors.duration ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.duration[0]) } }) : _vm._e()], 1) : _vm._e(), _vm.form.rental_period_type ? _c("div", { staticClass: "col-12 form-group" }, [_c("label", { staticClass: "control-label m-0" }, [_vm._v("Precio Personalizado")]), _c("el-input", { attrs: { "placeholder": "0.00", "type": "number", "step": "0.01", "min": "0" }, on: { "change": _vm.onUpdateTotalToPay }, model: { value: _vm.form.rental_price, callback: function($$v) {
    _vm.$set(_vm.form, "rental_price", $$v);
  }, expression: "form.rental_price" } }, [_c("template", { slot: "prepend" }, [_vm._v("S/")])], 2)], 1) : _vm._e(), _c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "row rent-summary-pay" }, [_c("h4", { staticClass: "col-12 my-0 rent-sec-title rent-pay-title" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash-register", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M21 15h-2.5c-.398 0 -.779 .158 -1.061 .439c-.281 .281 -.439 .663 -.439 1.061c0 .398 .158 .779 .439 1.061c.281 .281 .663 .439 1.061 .439h1c.398 0 .779 .158 1.061 .439c.281 .281 .439 .663 .439 1.061c0 .398 -.158 .779 -.439 1.061c-.281 .281 -.663 .439 -1.061 .439h-2.5" } }), _c("path", { attrs: { "d": "M19 21v1m0 -8v1" } }), _c("path", { attrs: { "d": "M13 21h-7c-.53 0 -1.039 -.211 -1.414 -.586c-.375 -.375 -.586 -.884 -.586 -1.414v-10c0 -.53 .211 -1.039 .586 -1.414c.375 -.375 .884 -.586 1.414 -.586h2m12 3.12v-1.12c0 -.53 -.211 -1.039 -.586 -1.414c-.375 -.375 -.884 -.586 -1.414 -.586h-2" } }), _c("path", { attrs: { "d": "M16 10v-6c0 -.53 -.211 -1.039 -.586 -1.414c-.375 -.375 -.884 -.586 -1.414 -.586h-4c-.53 0 -1.039 .211 -1.414 .586c-.375 .375 -.586 .884 -.586 1.414v6m8 0h-8m8 0h1m-9 0h-1" } }), _c("path", { attrs: { "d": "M8 14v.01" } }), _c("path", { attrs: { "d": "M8 17v.01" } }), _c("path", { attrs: { "d": "M12 13.99v.01" } }), _c("path", { attrs: { "d": "M12 17v.01" } })]), _vm._v(" Opciones de pago")]), _c("div", { staticClass: "col-6 form-group mb-2", class: { "has-danger": _vm.errors.payment_status } }, [_c("label", { staticClass: "control-label mt-0" }, [_vm._v("Estado de pago")]), _c("el-select", { on: { "change": _vm.onChangeStatusPayment }, model: { value: _vm.form.payment_status, callback: function($$v) {
    _vm.$set(_vm.form, "payment_status", $$v);
  }, expression: "form.payment_status" } }, [_c("el-option", { attrs: { "value": "PAID", "label": "Pagado" } }), _c("el-option", { attrs: { "value": "ADVANCE", "label": "Adelanto de pago" } }), _c("el-option", { attrs: { "value": "DEBT", "label": "Falta pagar" } })], 1), _vm.errors.payment_status ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.payment_status[0]) } }) : _vm._e()], 1), _vm.isAdvance ? _c("div", { staticClass: "col-6 form-group mb-2" }, [_c("label", { staticClass: "control-label mt-0" }, [_vm._v(_vm._s(_vm.form.is_checkin_from_reservation ? "Monto por pagar" : "Monto del adelanto"))]), _c("el-input", { attrs: { "type": "number", "step": "0.01", "min": "0.01", "max": _vm.saldoPendiente, "placeholder": "0.00" }, model: { value: _vm.form.rent_payment.payment, callback: function($$v) {
    _vm.$set(_vm.form.rent_payment, "payment", $$v);
  }, expression: "form.rent_payment.payment" } }, [_c("template", { slot: "prepend" }, [_vm._v("S/")])], 2), _c("small", { staticClass: "text-muted" }, [_vm._v(" Falta pagar: S/ " + _vm._s(Math.max(0, _vm.saldoPendiente - (parseFloat(_vm.form.rent_payment.payment) || 0)).toFixed(2)) + " ")])], 1) : _vm._e(), _vm.isPaid ? [_c("div", { staticClass: "col-6 form-group mb-2" }, [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.series_id } }, [_c("label", { staticClass: "control-label mt-0" }, [_vm._v("Serie")]), _c("el-select", { model: { value: _vm.document.series_id, callback: function($$v) {
    _vm.$set(_vm.document, "series_id", $$v);
  }, expression: "document.series_id" } }, _vm._l(_vm.series, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.number, "value": option.id } });
  }), 1), _vm.errors.series_id ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.series_id[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "col-6 form-group mb-2", class: { "has-danger": _vm.errors["rent_payment.payment_method_type_id"] } }, [_c("label", { staticClass: "control-label mt-0", attrs: { "for": "rate" } }, [_vm._v("Método de pago")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.rent_payment.payment_method_type_id, callback: function($$v) {
    _vm.$set(_vm.form.rent_payment, "payment_method_type_id", $$v);
  }, expression: "form.rent_payment.payment_method_type_id" } }, _vm._l(_vm.payment_method_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color || "#64748b" } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
  }), 1), _vm.errors["rent_payment.payment_method_type_id"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["rent_payment.payment_method_type_id"][0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-6 form-group mb-2", class: { "has-danger": _vm.errors["rent_payment.payment_destination_id"] } }, [_c("label", { staticClass: "control-label mt-0", attrs: { "for": "rate" } }, [_vm._v("Destino")]), _c("el-select", { attrs: { "filterable": "" }, model: { value: _vm.form.rent_payment.payment_destination_id, callback: function($$v) {
    _vm.$set(_vm.form.rent_payment, "payment_destination_id", $$v);
  }, expression: "form.rent_payment.payment_destination_id" } }, _vm._l(_vm.payment_destinations, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } });
  }), 1), _vm.errors["rent_payment.payment_destination_id"] ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors["rent_payment.payment_destination_id"][0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-6 form-group mb-2" }, [_c("label", { staticClass: "control-label mt-0", attrs: { "for": "rate" } }, [_vm._v("Referencia")]), _c("el-input", { model: { value: _vm.form.rent_payment.reference, callback: function($$v) {
    _vm.$set(_vm.form.rent_payment, "reference", $$v);
  }, expression: "form.rent_payment.reference" } })], 1)] : _vm._e()], 2)]), !(Number(_vm.form.rental_price) > 0) && Number(_vm.form.rate_price) > 0 ? _c("div", { staticClass: "col-12 rent-calc" }, [_vm._v(" " + _vm._s(_vm.form.duration) + " " + _vm._s(_vm.form.rental_period_type === "hour" ? _vm.form.duration == 1 ? "hora" : "horas" : _vm.form.rental_period_type === "month" ? _vm.form.duration == 1 ? "mes" : "meses" : _vm.form.duration == 1 ? "noche" : "noches") + " × S/ " + _vm._s(Number(_vm.form.rate_price).toFixed(2)) + " = "), _c("b", [_vm._v("S/ " + _vm._s(_vm.liveTotal.toFixed(2)))])]) : _vm._e(), _c("div", { staticClass: "col-12 form-group" }, [_c("div", { staticClass: "rent-total-box" }, [_c("small", [_vm._v("Total a pagar")]), _c("b", [_vm._v("S/ " + _vm._s((_vm.liveTotal + _vm.checkinProductsTotal).toFixed(2)))]), _vm.checkinProductsTotal > 0 ? _c("div", { staticClass: "rent-total-extra" }, [_vm._v(" Habitación S/ " + _vm._s(_vm.liveTotal.toFixed(2)) + " · Productos S/ " + _vm._s(_vm.checkinProductsTotal.toFixed(2)) + " ")]) : _vm._e(), _vm.advancePaidFromReservation > 0 ? _c("div", { staticClass: "rent-total-extra" }, [_vm._v(" Adelanto de la reserva: - S/ " + _vm._s(_vm.advancePaidFromReservation.toFixed(2)) + " · "), _c("b", [_vm._v("Saldo a cobrar: S/ " + _vm._s(_vm.saldoPendiente.toFixed(2)))])]) : _vm._e(), _vm.pointsDiscount > 0 ? _c("div", { staticClass: "rent-total-extra" }, [_vm._v(" Canje de " + _vm._s(_vm.pointsRedeem) + " puntos: - S/ " + _vm._s(_vm.pointsDiscount.toFixed(2)) + " · "), _c("b", [_vm._v("A cobrar: S/ " + _vm._s(_vm.saldoPendiente.toFixed(2)))])]) : _vm._e()])]), _vm.showPointsPanel ? _c("div", { staticClass: "col-12 form-group mb-2" }, [_c("div", { staticClass: "rent-points-card" }, [_c("div", { staticClass: "rent-points-top" }, [_c("span", [_c("i", { staticClass: "el-icon-star-on" }), _vm._v(" "), _c("b", [_vm._v(_vm._s(_vm.fmtPoints(_vm.customerPoints.balance)) + " puntos")])]), _c("span", { staticClass: "text-muted" }, [_vm._v("valen S/ " + _vm._s((_vm.customerPoints.balance * _vm.customerPoints.point_value).toFixed(2)))])]), _vm.customerPoints.redemption && _vm.maxRedeemPoints >= Math.max(1, _vm.customerPoints.minimum) ? [_c("div", { staticClass: "rent-points-row" }, [_c("span", [_vm._v("Canjear")]), _c("el-input-number", { staticStyle: { "width": "110px" }, attrs: { "size": "small", "min": 0, "max": _vm.maxRedeemPoints, "step": 1, "precision": 0, "controls-position": "right" }, model: { value: _vm.pointsRedeem, callback: function($$v) {
    _vm.pointsRedeem = $$v;
  }, expression: "pointsRedeem" } }), _c("span", { staticClass: "ml-auto" }, [_vm._v("Descuento "), _c("b", [_vm._v("S/ " + _vm._s(_vm.pointsDiscount.toFixed(2)))])])], 1), _c("small", { staticClass: "text-muted d-block", attrs: { "title": 'Se descuenta del precio de la habitación y sale como "Descuento por puntos" en la boleta o factura.' } }, [_vm.customerPoints.minimum > 1 ? [_vm._v("Mínimo " + _vm._s(_vm.customerPoints.minimum) + " puntos. ")] : _vm._e(), _vm.customerPoints.max_percent > 0 && _vm.customerPoints.max_percent < 100 ? [_vm._v("Tope " + _vm._s(_vm.customerPoints.max_percent) + "% de la estadía.")] : _vm._e()], 2)] : _vm.customerPoints.redemption ? _c("small", { staticClass: "text-muted d-block" }, [_vm._v("Necesita al menos " + _vm._s(Math.max(1, _vm.customerPoints.minimum)) + " puntos para canjear.")]) : _vm._e()], 2)]) : _vm._e(), _c("div", [_c("div", { staticClass: "form-group", class: { "has-danger": _vm.errors.lot_code } }, [_vm.errors.lot_code ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.lot_code[0]) } }) : _vm._e()])])]) : _c("p", { staticClass: "text-muted my-3" }, [_vm._v("Seleccione una tarifa para ver el total.")]), _c("div", { staticClass: "rent-summary-actions" }, [_vm.showEmitButton && Number(_vm.rate_unit_value) > 0 && !_vm.isEditMode && !_vm.form.is_reservation ? _c("el-button", { staticClass: "btn btn-success w-100 m-0", attrs: { "type": "success", "loading": _vm.loading, "disabled": _vm.loading, "title": "Registra el ingreso y abre la pantalla para emitir la boleta o factura (el huésped sigue alojado)" }, on: { "click": _vm.onSubmitAndEmit } }, [_vm._v(" Guardar y emitir comprobante ")]) : _vm._e(), Number(_vm.rate_unit_value) > 0 ? _c("el-button", { staticClass: "btn btn-primary w-100 m-0", attrs: { "type": "primary", "loading": _vm.loading, "disabled": _vm.loading }, on: { "click": _vm.onSubmit } }, [_vm.isEditMode ? _c("span", [_vm._v("Guardar cambios")]) : _c("span", [_vm._v("Guardar y registrar Check-in")])]) : _vm._e(), _c("el-button", { staticClass: "btn btn-default w-100 m-0", on: { "click": _vm.onToBackPage } }, [_vm._v("Cancelar")])], 1)])])])])] : _vm.submitted ? [_c("div", { staticClass: "card text-center" }, [_c("div", [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-rosette-discount-check text-success", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "96", "height": "96", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 7.2a2.2 2.2 0 0 1 2.2 -2.2h1a2.2 2.2 0 0 0 1.55 -.64l.7 -.7a2.2 2.2 0 0 1 3.12 0l.7 .7c.412 .41 .97 .64 1.55 .64h1a2.2 2.2 0 0 1 2.2 2.2v1c0 .58 .23 1.138 .64 1.55l.7 .7a2.2 2.2 0 0 1 0 3.12l-.7 .7a2.2 2.2 0 0 0 -.64 1.55v1a2.2 2.2 0 0 1 -2.2 2.2h-1a2.2 2.2 0 0 0 -1.55 .64l-.7 .7a2.2 2.2 0 0 1 -3.12 0l-.7 -.7a2.2 2.2 0 0 0 -1.55 -.64h-1a2.2 2.2 0 0 1 -2.2 -2.2v-1a2.2 2.2 0 0 0 -.64 -1.55l-.7 -.7a2.2 2.2 0 0 1 0 -3.12l.7 -.7a2.2 2.2 0 0 0 .64 -1.55v-1" } }), _c("path", { attrs: { "d": "M9 12l2 2l4 -4" } })]), _c("h2", [_vm._v("Registro exitoso en " + _vm._s(_vm.room.name))]), _vm.submittedMessage ? _c("p", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.submittedMessage))]) : _vm._e(), _c("el-button", { staticClass: "btn btn-primary mt-4", attrs: { "type": "primary" }, on: { "click": _vm.onToBackPage } }, [_c("span", { staticClass: "ms-2" }, [_vm._v("Volver a recepción")])])], 1)])] : [_c("div", { staticClass: "card text-center" }, [_c("div", { staticClass: "p-4" }, [_c("svg", { staticClass: "text-warning", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "96", "height": "96", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M12 9v4" } }), _c("path", { attrs: { "d": "M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" } }), _c("path", { attrs: { "d": "M12 16h.01" } })]), _c("h2", { staticClass: "mt-3" }, [_vm._v("Habitación no disponible")]), _c("p", { staticClass: "text-muted mb-1" }, [_c("strong", [_vm._v(_vm._s(_vm.room.name))]), _vm._v(" — Estado actual: "), _c("em", [_vm._v(_vm._s(_vm.room.status))])]), _c("p", { staticClass: "text-muted" }, [_vm._v(_vm._s(_vm.roomUnavailableMessage))]), _c("el-button", { staticClass: "btn btn-primary mt-3", attrs: { "type": "primary" }, on: { "click": _vm.onToBackPage } }, [_c("span", { staticClass: "ms-2" }, [_vm._v("Volver")])])], 1)])]], 2)]), _vm.productsDialogReady ? _c("tenant-documents-items-list", { attrs: { "configuration": _vm.configuration, "editNameProduct": _vm.configuration.edit_name_product, "exchange-rate-sale": 0, "isEditItemNote": false, "recordItem": null, "showDialog": _vm.showDialogAddProduct, "typeUser": "admin", "percentageIgv": _vm.percentage_igv, "currency-type-id-active": "PEN", "operation-type-id": "0101" }, on: { "update:showDialog": function($event) {
    _vm.showDialogAddProduct = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogAddProduct = $event;
  }, "add": _vm.onAddCheckinProduct } }) : _vm._e(), _c("person-form", { attrs: { "showDialog": _vm.showDialogNewPerson, "type": "customers", "external": true, "input_person": _vm.input_person, "document_type_id": _vm.form.document_type_id, "recordId": _vm.editPerson ? _vm.form.customer_id : null }, on: { "update:showDialog": function($event) {
    _vm.showDialogNewPerson = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogNewPerson = $event;
  } } }), _c("quantity-persons", { attrs: { "persons": _vm.form.data_persons, "showDialog": _vm.showDialogPersons, "quantity": _vm.form.quantity_persons }, on: { "update:showDialog": function($event) {
    _vm.showDialogPersons = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogPersons = $event;
  }, "addRowPerson": _vm.addRowPerson, "updatePersonCounts": _vm.updatePersonCounts } }), _c("sale-note-options", { attrs: { "configuration": _vm.config, "recordId": _vm.form.sale_note_id, "showClose": true, "showDialog": _vm.showDialogSaleNoteOptions }, on: { "update:showDialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  }, "update:show-dialog": function($event) {
    _vm.showDialogSaleNoteOptions = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", { staticClass: "d-flex align-items-center" }, [_c("i", { staticClass: "fa fa-exclamation-triangle mr-2" }), _c("strong", [_vm._v("Observaciones:")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("h4", { staticClass: "my-0 rent-sec-title" }, [_c("i", { staticClass: "el-icon-shopping-cart-2" }), _vm._v(" Productos "), _c("small", { staticClass: "text-muted font-weight-normal" }, [_vm._v("(opcional)")])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("thead", [_c("tr", [_c("th", [_vm._v("Producto")]), _c("th", { staticClass: "text-center", attrs: { "width": "90" } }, [_vm._v("Cant.")]), _c("th", { staticClass: "text-right", attrs: { "width": "110" } }, [_vm._v("P. unit.")]), _c("th", { staticClass: "text-right", attrs: { "width": "110" } }, [_vm._v("Total")]), _c("th", { attrs: { "width": "40" } })])]);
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
const Rent = __component__.exports;
export {
  Rent as default
};
