import { h as hooks } from "./index-9013fab9.js";
import { n as normalizeComponent } from "./_plugin-vue2_normalizer-9c6b8b3d.js";
import { M as ModalRoomRates } from "./RoomRates-76aba324.js";
import "./index-2203e924.js";
import "./vue.esm-79369350.js";
const ExtendTimeRoom_vue_vue_type_style_index_0_scoped_ef18819a_lang = "";
const _sfc_main$6 = {
  props: ["room", "visible"],
  data() {
    return {
      form: {
        output_date: moment().format("YYYY-MM-DD"),
        output_time: moment().format("HH:mm:ss"),
        duration: 1,
        price_per_day: 0,
        include_payment: false,
        payment_amount: 0,
        payment_method_type_id: null,
        payment_reference: ""
      },
      showDialog: false,
      title: "Extender Estadía",
      errors: {},
      loading: false,
      item: {},
      item_debt: {},
      selectedRateId: null,
      selectedRate: null,
      savedPayments: [],
      // Total de la extensión. Editable: el usuario puede sobrescribirlo y el
      // precio por período se deriva (total / duración). Ya no es computed.
      extensionTotal: 0,
      // Métodos de pago traídos de la API (igual que Rent.vue), no hardcodeados.
      payment_method_types: []
    };
  },
  computed: {
    periodType() {
      var _a, _b;
      return ((_b = (_a = this.room) == null ? void 0 : _a.rent) == null ? void 0 : _b.rental_period_type) || "day";
    },
    periodUnitLabel() {
      if (this.periodType === "hour")
        return "horas";
      if (this.periodType === "month")
        return "meses";
      return "noches";
    },
    periodSingularLabel() {
      if (this.periodType === "hour")
        return "hora";
      if (this.periodType === "month")
        return "mes";
      return "día";
    },
    extensionTotalNumber() {
      return parseFloat(this.extensionTotal) || 0;
    },
    selectedCatalogRateId() {
      var _a;
      if (!this.selectedRateId || this.selectedRateId === "current")
        return null;
      const rate = (((_a = this.room) == null ? void 0 : _a.rates) || []).find((r) => r.id === this.selectedRateId) || this.selectedRate;
      const catalogId = rate && (rate.hotel_rate_id || rate.rate && rate.rate.id);
      return catalogId ? parseInt(catalogId, 10) : null;
    },
    totalConsumption() {
      var _a, _b;
      const previo = this.getCurrentRoomCons();
      const arrears = parseFloat((_b = (_a = this.room) == null ? void 0 : _a.rent) == null ? void 0 : _b.arrears) || 0;
      return previo + this.extensionTotalNumber + arrears;
    },
    savedPaymentsTotal() {
      return (this.savedPayments || []).reduce((total, payment) => {
        return total + (parseFloat(payment.amount) || 0);
      }, 0);
    },
    totalPaid() {
      const currentPayment = this.form.include_payment ? parseFloat(this.form.payment_amount) || 0 : 0;
      return this.savedPaymentsTotal + currentPayment;
    },
    totalToPay() {
      return this.totalConsumption - this.totalPaid;
    },
    finalRateAfterExtension() {
      const consumed = parseFloat(this.getCurrentRoomCons()) || 0;
      const ext = this.extensionTotalNumber;
      const paid = parseFloat(this.savedPaymentsTotal) || 0;
      return Math.max(0, consumed + ext - paid);
    },
    outputDatePickerOptions() {
      var _a, _b;
      const inputDate = (_b = (_a = this.room) == null ? void 0 : _a.rent) == null ? void 0 : _b.input_date;
      return {
        disabledDate: (date) => {
          if (!inputDate)
            return false;
          const start = moment(inputDate, "YYYY-MM-DD").startOf("day");
          return moment(date).isBefore(start, "day");
        }
      };
    }
  },
  methods: {
    // Item de habitación VIGENTE del alquiler: el último cargo HAB registrado
    // (la extensión más reciente si la hay, si no la estadía original).
    //
    // Antes se buscaba el primer item cuya descripción contuviera
    // "habitación/room/alojamiento", con fallback al primer item de la lista:
    // eso siempre devolvía la estadía ORIGINAL, así que tras extender con otro
    // precio la siguiente extensión volvía a proponer la tarifa del check-in.
    getCurrentRoomItem() {
      const items = this.room && this.room.rent && this.room.rent.items || [];
      if (!Array.isArray(items) || !items.length)
        return null;
      const habItems = items.filter((it) => it && it.type === "HAB" && it.item);
      const pool = habItems.length ? habItems : items.filter(
        (it) => it && it.item && it.item.description && (it.item.description.toLowerCase().includes("habitación") || it.item.description.toLowerCase().includes("room") || it.item.description.toLowerCase().includes("alojamiento") || it.item.description.toLowerCase().includes("extensión"))
      );
      const list = pool.length ? pool : items;
      return list.reduce((latest, it) => {
        if (!latest)
          return it;
        return (parseInt(it.id, 10) || 0) >= (parseInt(latest.id, 10) || 0) ? it : latest;
      }, null);
    },
    // El canje de puntos rebaja el precio del cargo del ingreso (40 → 35). La
    // extensión no debe heredar ese descuento: solo se canjea una vez.
    withoutPointsDiscount(item, price) {
      const rent = this.room && this.room.rent || {};
      const discount = parseFloat(rent.points_discount) || 0;
      if (discount <= 0 || !item)
        return price;
      const habs = (rent.items || []).filter((it) => it && it.type === "HAB");
      const first = habs.reduce((a, it) => !a || (parseInt(it.id, 10) || 0) < (parseInt(a.id, 10) || 0) ? it : a, null);
      if (!first || first.id !== item.id)
        return price;
      const qty = parseFloat((item.item || {}).quantity) || parseFloat(item.quantity) || 1;
      return _.round(price + discount / qty, 2);
    },
    getCurrentRoomPrice() {
      var _a, _b, _c;
      const mainItem = this.getCurrentRoomItem();
      if (mainItem && mainItem.item) {
        const price = parseFloat(mainItem.item.unit_price) || parseFloat(mainItem.item.unit_value) || 0;
        if (price > 0)
          return this.withoutPointsDiscount(mainItem, price);
      }
      return parseFloat((_a = this.room.rent) == null ? void 0 : _a.rental_price) || parseFloat((_b = this.room.rent) == null ? void 0 : _b.unit_price) || parseFloat((_c = this.room.rent) == null ? void 0 : _c.price_per_day) || 0;
    },
    getCurrentRoomDebt() {
      if (!this.room || !this.room.rent || !this.room.rent.items) {
        console.log("No hay room, rent o items, retornando 0");
        return 0;
      }
      console.log("Items disponibles:", this.room.rent.items);
      const debtItems = this.room.rent.items.filter((item) => item && item.payment_status === "DEBT");
      console.log("Items con deuda:", debtItems);
      const total = debtItems.reduce((sum, item) => {
        var _a;
        const itemTotal = parseFloat((_a = item.item) == null ? void 0 : _a.total) || 0;
        console.log(`Item ${item.id}: payment_status=${item.payment_status}, total=${itemTotal}`);
        return sum + itemTotal;
      }, 0);
      console.log("Deuda total calculada:", total);
      return total;
    },
    getCurrentRoomCons() {
      if (!this.room || !this.room.rent || !Array.isArray(this.room.rent.items)) {
        return 0;
      }
      return this.room.rent.items.filter((item) => item && item.type !== "PAY").reduce((sum, item) => {
        var _a;
        return sum + (parseFloat((_a = item.item) == null ? void 0 : _a.total) || 0);
      }, 0);
    },
    initForm() {
      this.form = {
        output_date: moment().format("YYYY-MM-DD"),
        output_time: moment().format("HH:mm:ss"),
        duration: 1,
        price_per_day: 0,
        include_payment: false,
        payment_amount: 0,
        payment_method_type_id: this.payment_method_types.length ? this.payment_method_types[0].id : null,
        payment_reference: "",
        item: {}
      };
      this.item = {};
      this.extensionTotal = 0;
      this.selectedRateId = null;
      this.selectedRate = null;
    },
    onRateChange(rateId) {
      if (rateId === "current") {
        this.selectedRateId = "current";
        this.selectedRate = null;
      } else {
        const rate = this.room.rates.find((r) => r.id === rateId);
        if (rate) {
          this.selectedRateId = rate.id;
          this.selectedRate = rate;
          this.form.price_per_day = parseFloat(rate.price);
        }
      }
      this.recalcExtensionTotal();
      this.updateItemWithNewPrice();
    },
    getRateLabel(rate) {
      if (!rate)
        return "Tarifa";
      return rate.rate && rate.rate.description || rate.description || rate.name || this.getRateTypeLabel(rate.type) || "Tarifa";
    },
    getRateTypeLabel(type) {
      const types = {
        "hourly": "Por Hora",
        "daily": "Diaria",
        "weekly": "Semanal",
        "monthly": "Mensual",
        "standard": "Estándar",
        "weekend": "Fin de Semana",
        "holiday": "Festivo"
      };
      return types[type] || type;
    },
    closeDialog() {
      this.initForm();
      this.$emit("onRefresh");
      this.$emit("update:visible", false);
    },
    async create() {
      var _a, _b;
      console.log("=== CREATE EXTENSION ===");
      console.log("Método create() llamado correctamente");
      console.log("Room completo:", this.room);
      console.log("Rent data:", this.room.rent);
      await this.getPaymentMethods();
      this.form = {
        output_date: ((_a = this.room.rent) == null ? void 0 : _a.output_date) || moment().format("YYYY-MM-DD"),
        output_time: ((_b = this.room.rent) == null ? void 0 : _b.output_time) || moment().format("HH:mm:ss"),
        duration: 1,
        // Días adicionales (no total)
        price_per_day: 0,
        include_payment: false,
        payment_amount: 0,
        payment_method_type_id: this.payment_method_types.length ? this.payment_method_types[0].id : null,
        payment_reference: ""
      };
      this.setDefaultRate();
      await this.getItem();
      if (this.item && this.item.item) {
        this.form.price_per_day = this.withoutPointsDiscount(this.item, parseFloat(this.item.item.unit_price) || 0);
      } else if (this.room.rent && this.room.rent.price_per_day) {
        this.form.price_per_day = parseFloat(this.room.rent.price_per_day) || 0;
      }
      this.updateDuration();
      await this.loadExistingPayments();
      console.log("Extensión inicializada correctamente");
      console.log("========================");
    },
    setDefaultRate() {
      if (this.room.rent && this.room.rates) {
        const currentRateType = this.room.rent.rate_type;
        const currentPrice = parseFloat(this.getCurrentRoomPrice());
        console.log("Buscando tarifa actual:", { rateType: currentRateType, price: currentPrice });
        const matchingRate = this.room.rates.find((rate) => {
          const ratePrice = parseFloat(rate.price);
          const rateType = rate.type;
          if (rateType === currentRateType && Math.abs(ratePrice - currentPrice) < 0.01) {
            console.log("Tarifa encontrada por tipo y precio:", rate);
            return true;
          }
          if (!currentRateType && Math.abs(ratePrice - currentPrice) < 0.01) {
            console.log("Tarifa encontrada por precio:", rate);
            return true;
          }
          return false;
        });
        if (matchingRate) {
          this.selectedRateId = matchingRate.id;
          this.selectedRate = matchingRate;
          console.log("Tarifa seleccionada por defecto:", matchingRate);
        } else {
          this.selectedRateId = "current";
          this.selectedRate = null;
          console.log("Usando precio actual por defecto");
        }
      } else {
        this.selectedRateId = "current";
        this.selectedRate = null;
      }
    },
    updateDuration() {
      const period = this.periodType;
      const currentOutputDateTime = moment(
        `${this.room.rent.output_date} ${this.room.rent.output_time || "12:00"}`,
        "YYYY-MM-DD HH:mm"
      );
      const additional = this.form.duration || 0;
      const unit = period === "hour" ? "hours" : period === "month" ? "months" : "days";
      const newDateTime = currentOutputDateTime.clone().add(additional, unit);
      this.form.output_date = newDateTime.format("YYYY-MM-DD");
      this.form.output_time = newDateTime.format("HH:mm");
      this.recalcExtensionTotal();
      this.updateItemWithNewDuration();
    },
    onOutputDateChange(value) {
      if (!value)
        return;
      const period = this.periodType;
      const currentOut = moment(
        `${this.room.rent.output_date} ${this.room.rent.output_time || "12:00"}`,
        "YYYY-MM-DD HH:mm"
      );
      const newOut = moment(
        `${value} ${this.form.output_time || this.room.rent.output_time || "12:00"}`,
        "YYYY-MM-DD HH:mm"
      );
      let additional = period === "hour" ? Math.round(newOut.diff(currentOut, "hours", true)) : Math.ceil(newOut.diff(currentOut, "days", true));
      if (!Number.isFinite(additional) || additional < 0)
        additional = 0;
      this.form.duration = additional;
      this.recalcExtensionTotal();
      this.updateItemWithNewDuration();
    },
    updateItemWithNewDuration() {
      var _a;
      const currentDuration = ((_a = this.room.rent) == null ? void 0 : _a.duration) || 0;
      const additionalDays = this.form.duration || 0;
      const totalDuration = currentDuration + additionalDays;
      console.log("Actualizando item con duración total:", totalDuration);
      if (this.form.item && this.form.item.item) {
        const unitPrice = parseFloat(this.form.price_per_day) || 0;
        const total = totalDuration * unitPrice;
        this.form.item.item.quantity = totalDuration;
        this.form.item.item.total = total;
        this.form.item.item.unit_price = unitPrice;
        console.log("Item actualizado:", {
          quantity: this.form.item.item.quantity,
          unit_price: this.form.item.item.unit_price,
          total: this.form.item.item.total
        });
      }
    },
    calculateTotal() {
      this.recalcExtensionTotal();
      this.updateItemWithNewPrice();
    },
    recalcExtensionTotal() {
      this.extensionTotal = _.round(
        (parseFloat(this.form.price_per_day) || 0) * Math.max(0, this.form.duration || 0),
        2
      );
    },
    onExtensionTotalChange(value) {
      const total = parseFloat(value) || 0;
      const dur = Math.max(1, this.form.duration || 1);
      this.form.price_per_day = _.round(total / dur, 4);
      this.selectedRateId = "current";
      this.selectedRate = null;
      this.updateItemWithNewPrice();
      if (this.form.include_payment) {
        this.form.payment_amount = total;
      }
    },
    updateItemWithNewPrice() {
      var _a;
      const currentDuration = ((_a = this.room.rent) == null ? void 0 : _a.duration) || 0;
      const additionalDays = this.form.duration || 0;
      const totalDuration = currentDuration + additionalDays;
      console.log("Actualizando item con nuevo precio:", this.form.price_per_day);
      if (this.form.item && this.form.item.item) {
        const unitPrice = parseFloat(this.form.price_per_day) || 0;
        const total = totalDuration * unitPrice;
        this.form.item.item.unit_price = unitPrice;
        this.form.item.item.total = total;
        console.log("Item actualizado con nuevo precio:", {
          quantity: this.form.item.item.quantity,
          unit_price: this.form.item.item.unit_price,
          total: this.form.item.item.total
        });
      }
    },
    onIncludePaymentChange(value) {
      if (value) {
        this.form.payment_amount = this.extensionTotalNumber;
      } else {
        this.form.payment_amount = 0;
        this.form.payment_method_type_id = this.payment_method_types.length ? this.payment_method_types[0].id : null;
        this.form.payment_reference = "";
      }
    },
    getItem() {
      var _a;
      console.log("Obteniendo item para rent ID:", (_a = this.room.rent) == null ? void 0 : _a.id);
      if (this.room && this.room.rent && this.room.rent.items) {
        console.log("Usando room.rent.items directamente");
        console.log("Items:", this.room.rent.items);
        const mainItem = this.getCurrentRoomItem();
        if (mainItem && mainItem.item) {
          const precio = this.getCurrentRoomPrice();
          console.log("Precio encontrado en room.rent.items:", precio);
          console.log("Item usado:", mainItem);
          this.form.price_per_day = precio;
          const clone = JSON.parse(JSON.stringify(mainItem));
          this.item = clone;
          this.item_debt = clone;
          this.form.item = clone;
          console.log("Item configurado para envío:", this.form.item);
          return;
        }
      }
      if (this.room && this.room.rent && this.room.rent.id) {
        this.$http.get(`/hotels/reception/${this.room.rent.id}/rent/get-item`).then((response) => {
          console.log("Respuesta completa de API:", response.data);
          console.log("Item data:", response.data.data.item);
          console.log("Item_debt data:", response.data.data.item_debt);
          this.item = response.data.data.item;
          this.item_debt = response.data.data.item_debt;
          let precio = 0;
          if (this.item && this.item.item && this.item.item.unit_price) {
            precio = parseFloat(this.item.item.unit_price);
            console.log("Precio encontrado en item.item.unit_price:", precio);
          } else if (this.item_debt && this.item_debt.item && this.item_debt.item.unit_price) {
            precio = parseFloat(this.item_debt.item.unit_price);
            console.log("Precio encontrado en item_debt.item.unit_price:", precio);
          } else if (this.room.rent && this.room.rent.unit_price) {
            precio = parseFloat(this.room.rent.unit_price);
            console.log("Precio encontrado en room.rent.unit_price:", precio);
          } else if (this.room.rent && this.room.rent.price_per_day) {
            precio = parseFloat(this.room.rent.price_per_day);
            console.log("Precio encontrado en room.rent.price_per_day:", precio);
          }
          this.form.price_per_day = precio;
          console.log("Precio final establecido:", this.form.price_per_day);
          if (this.item_debt && this.item_debt.payment_status == "DEBT") {
            this.changeJsonItem();
          } else {
            this.addJsonItem();
          }
          console.log("Item final configurado:", this.form.item);
        }).catch((error) => {
          console.error("Error obteniendo item:", error);
        });
      }
    },
    changeJsonItem() {
      var _a;
      const currentDuration = ((_a = this.room.rent) == null ? void 0 : _a.duration) || 0;
      const additionalDays = this.form.duration || 0;
      const totalDuration = currentDuration + additionalDays;
      console.log("Duración actual:", currentDuration);
      console.log("Días adicionales:", additionalDays);
      console.log("Duración total:", totalDuration);
      if (!this.item_debt || !this.item_debt.item) {
        console.error("item_debt o item_debt.item es null");
        return;
      }
      let percentage_igv = this.item_debt.item.percentage_igv;
      let unit_price = this.item_debt.item.unit_price;
      let total = totalDuration * unit_price;
      let total_base_igv = total / (1 + percentage_igv / 100);
      let total_igv = total - total_base_igv;
      this.item_debt.item.quantity = totalDuration;
      this.item_debt.item.unit_value = _.round(unit_price, 2);
      this.item_debt.item.input_unit_price_value = _.round(unit_price, 2);
      this.item_debt.item.total = _.round(total, 2);
      this.item_debt.item.total_base_igv = _.round(total_base_igv, 2);
      this.item_debt.item.total_value = _.round(total_base_igv, 2);
      this.item_debt.item.total_taxes = _.round(total_igv, 2);
      this.item_debt.item.total_igv = _.round(total_igv, 2);
      this.item_debt.item.total_value_without_rounding = total_base_igv;
      this.item_debt.item.total_base_igv_without_rounding = total_base_igv;
      this.item_debt.item.total_igv_without_rounding = total_igv;
      this.item_debt.item.total_taxes_without_rounding = total_igv;
      this.item_debt.item.total_without_rounding = total;
      this.form.item = this.item_debt;
      console.log("Total calculado:", total);
      console.log("Cantidad final:", this.item_debt.item.quantity);
    },
    addJsonItem() {
      var _a;
      const currentDuration = ((_a = this.room.rent) == null ? void 0 : _a.duration) || 0;
      const additionalDays = this.form.duration || 0;
      let totalDuration = currentDuration + additionalDays;
      console.log("Duración actual:", currentDuration);
      console.log("Días adicionales:", additionalDays);
      console.log("Duración total:", totalDuration);
      if (!this.item || !this.item.item) {
        console.error("item o item.item es null");
        return;
      }
      let percentage_igv = this.item.item.percentage_igv;
      let unit_price = this.item.item.unit_price;
      let total = totalDuration * unit_price;
      let total_base_igv = total / (1 + percentage_igv / 100);
      let total_igv = total - total_base_igv;
      this.item.item.quantity = totalDuration;
      this.item.item.unit_value = _.round(unit_price, 2);
      this.item.item.input_unit_price_value = _.round(unit_price, 2);
      this.item.item.total = _.round(total, 2);
      this.item.item.total_base_igv = _.round(total_base_igv, 2);
      this.item.item.total_value = _.round(total_base_igv, 2);
      this.item.item.total_taxes = _.round(total_igv, 2);
      this.item.item.total_igv = _.round(total_igv, 2);
      this.item.item.total_value_without_rounding = total_base_igv;
      this.item.item.total_base_igv_without_rounding = total_base_igv;
      this.item.item.total_igv_without_rounding = total_igv;
      this.item.item.total_taxes_without_rounding = total_igv;
      this.item.item.total_without_rounding = total;
      this.form.item = this.item;
      console.log("Total calculado:", total);
      console.log("Cantidad final:", this.item.item.quantity);
    },
    onSubmit() {
      var _a;
      this.loading = true;
      if (!this.form.item) {
        console.error("No hay item configurado para enviar");
        this.$message.error("Error: No se ha configurado el item correctamente");
        this.loading = false;
        return;
      }
      const currentDuration = ((_a = this.room.rent) == null ? void 0 : _a.duration) || 0;
      const additionalDays = this.form.duration || 0;
      const totalDuration = currentDuration + additionalDays;
      if (this.form.item && this.form.item.item) {
        this.form.item.item.unit_price = parseFloat(this.form.price_per_day) || 0;
      }
      const formData = {
        ...this.form,
        duration: totalDuration,
        // Enviar duración total, no solo adicionales
        // Total de la extensión (editable). El backend lo usa como monto exacto
        // de la extensión en lugar de recomputar unit_price × cantidad.
        extension_total: this.extensionTotalNumber,
        // Tarifa elegida del catálogo (si se eligió una): pasa a ser la tarifa
        // vigente del alquiler junto con el precio de esta extensión.
        hotel_rate_id: this.selectedCatalogRateId
      };
      console.log("Duración actual:", currentDuration);
      console.log("Días adicionales:", additionalDays);
      console.log("Duración total a enviar:", totalDuration);
      console.log("Enviando formulario:", formData);
      console.log("Item a enviar:", formData.item);
      this.$http.post(`/hotels/reception/${this.room.rent.id}/rent/extend-time`, formData).then((response) => {
        this.$message.success(response.data.message);
        this.closeDialog();
      }).catch((error) => {
        console.error("Error en onSubmit:", error);
        this.axiosError(error);
      }).finally(() => this.loading = false);
    },
    async getPaymentMethods() {
      try {
        const response = await this.$http.get("/hotels/reception/tables");
        this.payment_method_types = response.data.payment_method_types || [];
      } catch (error) {
        console.error("Error al cargar métodos de pago:", error);
        this.payment_method_types = [];
      }
    },
    getPaymentMethodFromId(methodId) {
      const methodMap = {
        "01": "cash",
        "02": "credit_card",
        "03": "debit_card",
        "04": "transfer",
        "05": "yape_plin"
      };
      return methodMap[methodId] || "cash";
    },
    async loadExistingPayments() {
      var _a;
      console.log("=== CARGANDO PAGOS EXISTENTES ===");
      this.savedPayments = [];
      if (!this.room || !this.room.rent || !this.room.rent.id) {
        console.log("No hay rent.id, abortando carga de pagos");
        return;
      }
      try {
        const response = await this.$http.get(
          `/hotels/reception/${this.room.rent.id}/rent/checkout-data`
        );
        console.log("Respuesta checkout-data:", response.data);
        if (!response.data || !response.data.success) {
          console.warn("checkout-data devolvió success=false");
          return;
        }
        const payments = (_a = response.data.data) == null ? void 0 : _a.payments;
        if (!Array.isArray(payments)) {
          console.log("No hay array de pagos en la respuesta");
          return;
        }
        this.savedPayments = payments.map((payment) => ({
          id: payment.id,
          amount: parseFloat(payment.payment) || 0,
          method: this.getPaymentMethodFromId(payment.payment_method_type_id),
          reference: payment.reference || null,
          created_at: payment.date_of_payment
        }));
        console.log("savedPayments cargados:", this.savedPayments);
        console.log("Total pagado:", this.savedPaymentsTotal);
      } catch (error) {
        console.error("Error al cargar pagos existentes:", error);
        this.savedPayments = [];
      }
    }
  }
};
var _sfc_render$6 = function render() {
  var _a, _b, _c2, _d, _e, _f, _g, _h;
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.visible, "width": "60%" }, on: { "close": _vm.closeDialog, "open": _vm.create } }, [_c("form", { attrs: { "autocomplete": "off" }, on: { "submit": function($event) {
    $event.preventDefault();
    return _vm.onSubmit.apply(null, arguments);
  } } }, [_c("div", { staticClass: "form-body" }, [_vm.room ? _c("div", { staticClass: "alert alert-info mb-4" }, [_c("h6", { staticClass: "mb-2" }, [_c("i", { staticClass: "el-icon-info" }), _vm._v(" Características Actuales de la Habitación ")]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-6" }, [_c("strong", [_vm._v("Habitación:")]), _vm._v(" " + _vm._s(_vm.room.description || _vm.room.name || "N/A")), _c("br"), _c("strong", [_vm._v("Tipo:")]), _vm._v(" " + _vm._s(((_a = _vm.room.category) == null ? void 0 : _a.description) || _vm.room.room_type || "N/A")), _c("br"), _c("strong", [_vm._v("Tarifa actual:")]), _vm._v(" " + _vm._s(_vm.getRateTypeLabel((_b = _vm.room.rent) == null ? void 0 : _b.rate_type) || "Estándar")), _c("br"), _c("strong", [_vm._v("Precio por noche:")]), _vm._v(" S/ " + _vm._s(_vm.getCurrentRoomPrice().toFixed(2)) + " ")]), _c("div", { staticClass: "col-md-6" }, [_c("strong", [_vm._v("Entrada:")]), _vm._v(" " + _vm._s(((_c2 = _vm.room.rent) == null ? void 0 : _c2.input_date) || "N/A") + " " + _vm._s(((_d = _vm.room.rent) == null ? void 0 : _d.input_time) || "")), _c("br"), _c("strong", [_vm._v("Salida actual:")]), _vm._v(" " + _vm._s(((_e = _vm.room.rent) == null ? void 0 : _e.output_date) || "N/A") + " " + _vm._s(((_f = _vm.room.rent) == null ? void 0 : _f.output_time) || "")), _c("br"), _c("strong", [_vm._v("Noches actuales:")]), _vm._v(" " + _vm._s(((_g = _vm.room.rent) == null ? void 0 : _g.duration) || 0)), _c("br"), _c("strong", [_vm._v("Total actual:")]), _vm._v(" S/ " + _vm._s((_vm.getCurrentRoomPrice() * (((_h = _vm.room.rent) == null ? void 0 : _h.duration) || 0)).toFixed(2)) + " ")])])]) : _vm._e(), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-4 form-group", class: { "has-danger": _vm.errors.duration } }, [_c("label", { staticClass: "control-label", attrs: { "for": "duration" } }, [_vm._v("Cant. " + _vm._s(_vm.periodUnitLabel))]), _c("el-input-number", { staticStyle: { "width": "100%" }, attrs: { "controls-position": "right", "min": 0 }, on: { "change": _vm.updateDuration }, model: { value: _vm.form.duration, callback: function($$v) {
    _vm.$set(_vm.form, "duration", $$v);
  }, expression: "form.duration" } }), _vm.errors.duration ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.duration[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12 col-md-4 form-group", class: { "has-danger": _vm.errors.output_date } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha de salida")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Seleccione una fecha", "value-format": "yyyy-MM-dd", "format": "dd-MM-yyyy", "picker-options": _vm.outputDatePickerOptions }, on: { "change": _vm.onOutputDateChange }, model: { value: _vm.form.output_date, callback: function($$v) {
    _vm.$set(_vm.form, "output_date", $$v);
  }, expression: "form.output_date" } }), _vm.errors.output_date ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.output_date[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12 col-md-4 form-group", class: { "has-danger": _vm.errors.output_time } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Hora de salida")]), _c("el-input", { attrs: { "placeholder": "HH:MM" }, model: { value: _vm.form.output_time, callback: function($$v) {
    _vm.$set(_vm.form, "output_time", $$v);
  }, expression: "form.output_time" } }), _vm.errors.output_time ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.output_time[0]) } }) : _vm._e()], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12 col-md-4 form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Tarifa")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccionar tarifa" }, on: { "change": _vm.onRateChange }, model: { value: _vm.selectedRateId, callback: function($$v) {
    _vm.selectedRateId = $$v;
  }, expression: "selectedRateId" } }, [_c("el-option", { attrs: { "label": "Precio actual", "value": "current" } }), _vm._l(_vm.room.rates || [], function(rate) {
    return _c("el-option", { key: rate.id, attrs: { "label": `${_vm.getRateLabel(rate)} - S/ ${parseFloat(rate.price || 0).toFixed(2)}`, "value": rate.id } });
  })], 2)], 1), _c("div", { staticClass: "col-12 col-md-4 form-group", class: { "has-danger": _vm.errors.price_per_day } }, [_c("label", { staticClass: "control-label" }, [_vm._v("Precio por " + _vm._s(_vm.periodSingularLabel))]), _c("el-input", { attrs: { "type": "number", "placeholder": "0.00", "readonly": _vm.selectedRateId && _vm.selectedRateId !== "current" }, on: { "input": _vm.calculateTotal }, model: { value: _vm.form.price_per_day, callback: function($$v) {
    _vm.$set(_vm.form, "price_per_day", $$v);
  }, expression: "form.price_per_day" } }, [_c("template", { slot: "prepend" }, [_vm._v("S/")])], 2), _vm.errors.price_per_day ? _c("small", { staticClass: "form-control-feedback", domProps: { "textContent": _vm._s(_vm.errors.price_per_day[0]) } }) : _vm._e()], 1), _c("div", { staticClass: "col-12 col-md-4 form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Total extensión")]), _c("el-input", { attrs: { "type": "number", "placeholder": "0.00" }, on: { "input": _vm.onExtensionTotalChange }, model: { value: _vm.extensionTotal, callback: function($$v) {
    _vm.extensionTotal = $$v;
  }, expression: "extensionTotal" } }, [_c("template", { slot: "prepend" }, [_vm._v("S/")])], 2)], 1)]), _c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "alert alert-warning mb-2 d-flex justify-content-between align-items-center" }, [_c("div", [_c("strong", [_vm._v("Tarifa final tras la extensión:")]), _c("small", { staticClass: "d-block text-muted" }, [_vm._v(" Consumo previo (S/ " + _vm._s(_vm.getCurrentRoomCons().toFixed(2)) + ") + extensión (S/ " + _vm._s(_vm.extensionTotalNumber.toFixed(2)) + ") − pagado (S/ " + _vm._s(_vm.savedPaymentsTotal.toFixed(2)) + ") ")])]), _c("h4", { staticClass: "m-0 text-danger" }, [_vm._v(" S/ " + _vm._s(_vm.finalRateAfterExtension.toFixed(2)) + " ")])])])]), _c("div", { staticClass: "row mt-4" }, [_c("div", { staticClass: "col-12" }, [_c("div", { staticClass: "form-group" }, [_c("el-checkbox", { on: { "change": _vm.onIncludePaymentChange }, model: { value: _vm.form.include_payment, callback: function($$v) {
    _vm.$set(_vm.form, "include_payment", $$v);
  }, expression: "form.include_payment" } }, [_vm._v(" Incluir pago por extensión ")])], 1)]), _vm.form.include_payment ? [_c("div", { staticClass: "col-12 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Monto a pagar")]), _c("el-input", { attrs: { "type": "number", "placeholder": "0.00" }, model: { value: _vm.form.payment_amount, callback: function($$v) {
    _vm.$set(_vm.form, "payment_amount", $$v);
  }, expression: "form.payment_amount" } }, [_c("template", { slot: "prepend" }, [_vm._v("S/")])], 2)], 1)]), _c("div", { staticClass: "col-12 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Método de pago")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "filterable": "", "placeholder": "Seleccione método" }, model: { value: _vm.form.payment_method_type_id, callback: function($$v) {
    _vm.$set(_vm.form, "payment_method_type_id", $$v);
  }, expression: "form.payment_method_type_id" } }, _vm._l(_vm.payment_method_types, function(option) {
    return _c("el-option", { key: option.id, attrs: { "value": option.id, "label": option.description } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color || "#64748b" } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
  }), 1)], 1)]), _c("div", { staticClass: "col-12 col-md-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Referencia")]), _c("el-input", { attrs: { "placeholder": "Opcional" }, model: { value: _vm.form.payment_reference, callback: function($$v) {
    _vm.$set(_vm.form, "payment_reference", $$v);
  }, expression: "form.payment_reference" } })], 1)])] : _vm._e(), _vm.form.include_payment ? _c("div", { staticClass: "col-12" }, [_c("hr"), _c("h5", { staticClass: "mb-3" }, [_c("i", { staticClass: "el-icon-money" }), _vm._v(" Resumen de Pago ")]), _c("div", { staticClass: "table-responsive" }, [_c("table", { staticClass: "table table-bordered table-sm" }, [_c("tbody", [_c("tr", { staticClass: "table-active" }, [_c("td", { attrs: { "width": "60%" } }, [_c("strong", [_vm._v("Total Consumo:")])]), _c("td", { staticClass: "text-right", attrs: { "width": "40%" } }, [_c("strong", [_vm._v("S/ " + _vm._s(_vm.totalConsumption.toFixed(2)))])])]), _c("tr", [_c("td", [_c("strong", [_vm._v("Total Pagado:")])]), _c("td", { staticClass: "text-right text-success" }, [_c("strong", [_vm._v("S/ " + _vm._s(_vm.totalPaid.toFixed(2)))])])]), _c("tr", { staticClass: "table-danger" }, [_c("td", [_c("strong", [_vm._v("Total a Pagar:")])]), _c("td", { staticClass: "text-right text-danger" }, [_c("strong", [_vm._v("S/ " + _vm._s(_vm.totalToPay.toFixed(2)))])])])])])])]) : _vm._e()], 2), _c("div", { staticClass: "alert alert-info mt-3" }, [_c("strong", [_vm._v("Información:")]), _vm._v(" Al extender la estadía, se generarán cargos adicionales según el precio por día configurado. ")]), _c("div", { staticClass: "d-flex justify-content-end text-center ml-auto" }, [_c("div", { staticClass: "mx-1" }, [_c("el-button", { staticClass: "btn-block second-buton btn", staticStyle: { "min-width": "78px" }, on: { "click": _vm.closeDialog } }, [_vm._v("Cancelar")])], 1), _c("div", { staticClass: "mx-1" }, [_c("el-button", { staticClass: "btn-block btn", staticStyle: { "min-width": "78px" }, attrs: { "native-type": "submit", "type": "primary", "disabled": _vm.loading } }, [_vm._v("Guardar")])], 1)])])])])], 1);
};
var _sfc_staticRenderFns$6 = [];
var __component__$6 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$6,
  _sfc_render$6,
  _sfc_staticRenderFns$6,
  false,
  null,
  "ef18819a",
  null,
  null
);
const ExtendTimeRoom = __component__$6.exports;
const _sfc_main$5 = {
  props: [
    "showDialog",
    "userType",
    "establishmentId"
  ],
  data() {
    return {
      title: "Reporte recepción",
      resource: "hotels",
      search: {
        d_start: moment().startOf("month").format("YYYY-MM-DD"),
        d_end: moment().endOf("month").format("YYYY-MM-DD")
      },
      user: "seller",
      establishments: {},
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = moment(time).format("YYYY-MM-DD");
          return this.search.d_start > time;
        }
      },
      errors: {}
    };
  },
  methods: {
    clickClose() {
      this.$emit("update:showDialog", false);
    },
    downloadReport() {
      if (this.search.d_end && this.search.d_start && this.search.establishment_id) {
        window.open(`/${this.resource}/reception/report/${this.search.d_start}/${this.search.d_end}/${this.search.establishment_id}`, "_blank");
      } else {
        this.$message.error("Debe completar el formulario para generar un reporte");
      }
    },
    created() {
      this.user = this.userType;
      this.$http.get("/establishments/records").then((response) => {
        this.establishments = response.data.data;
      });
      this.search.establishment_id = this.establishmentId;
    }
  }
};
var _sfc_render$5 = function render2() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.showDialog }, on: { "close": _vm.clickClose, "open": _vm.created } }, [_c("div", {}, [_c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-lg-4 col-md-4 pb-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha inicio ")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, model: { value: _vm.search.d_start, callback: function($$v) {
    _vm.$set(_vm.search, "d_start", $$v);
  }, expression: "search.d_start" } })], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4 pb-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha término")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd", "picker-options": _vm.pickerOptionsDates }, model: { value: _vm.search.d_end, callback: function($$v) {
    _vm.$set(_vm.search, "d_end", $$v);
  }, expression: "search.d_end" } })], 1)]), _vm.user === "admin" ? _c("div", { staticClass: "col-lg-4 col-md-4 pb-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "establishment" } }, [_vm._v("Sucursal")]), _c("el-select", { class: { "is-invalid": _vm.errors.establishment_id }, attrs: { "type": "text", "id": "establishment" }, model: { value: _vm.search.establishment_id, callback: function($$v) {
    _vm.$set(_vm.search, "establishment_id", $$v);
  }, expression: "search.establishment_id" } }, _vm._l(_vm.establishments, function(item) {
    return _c("el-option", { key: item.id, attrs: { "value": item.id, "label": item.description } }, [_vm._v(" " + _vm._s(item.description) + " ")]);
  }), 1)], 1)]) : _vm._e(), _c("div", { staticClass: "col-lg-2 col-md-2 pb-4" }, [_c("div", { staticClass: "form-group", staticStyle: { "padding": "2.5%" } }, [_c("br")])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "type": "warning" }, on: { "click": _vm.clickClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.downloadReport } }, [_vm._v("Descargar")])], 1)]);
};
var _sfc_staticRenderFns$5 = [];
var __component__$5 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$5,
  _sfc_render$5,
  _sfc_staticRenderFns$5,
  false,
  null,
  null,
  null,
  null
);
const ReceptionExport = __component__$5.exports;
const _sfc_main$4 = {
  props: [
    "showDialog",
    "userType",
    "establishmentId"
  ],
  data() {
    return {
      title: "Reporte limpieza",
      resource: "hotels",
      search: {
        d_start: moment().startOf("month").format("YYYY-MM-DD"),
        d_end: moment().endOf("month").format("YYYY-MM-DD")
      },
      user: "seller",
      establishments: {},
      pickerOptionsDates: {
        disabledDate: (time) => {
          time = moment(time).format("YYYY-MM-DD");
          return this.search.d_start > time;
        }
      },
      errors: {}
    };
  },
  methods: {
    clickClose() {
      this.$emit("update:showDialog", false);
    },
    downloadReport() {
      if (this.search.d_end && this.search.d_start && this.search.establishment_id) {
        window.open(`/${this.resource}/reception/cleaning-report/${this.search.d_start}/${this.search.d_end}/${this.search.establishment_id}`, "_blank");
      } else {
        this.$message.error("Debe completar el formulario para generar un reporte");
      }
    },
    created() {
      this.user = this.userType;
      this.$http.get("/establishments/records").then((response) => {
        this.establishments = response.data.data;
      });
      this.search.establishment_id = this.establishmentId;
    }
  }
};
var _sfc_render$4 = function render3() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.title, "visible": _vm.showDialog }, on: { "close": _vm.clickClose, "open": _vm.created } }, [_c("div", {}, [_c("div", { staticClass: "row mt-2" }, [_c("div", { staticClass: "col-lg-4 col-md-4 pb-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha inicio ")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd" }, model: { value: _vm.search.d_start, callback: function($$v) {
    _vm.$set(_vm.search, "d_start", $$v);
  }, expression: "search.d_start" } })], 1)]), _c("div", { staticClass: "col-lg-4 col-md-4 pb-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Fecha término")]), _c("el-date-picker", { staticStyle: { "width": "100%" }, attrs: { "type": "date", "placeholder": "Buscar", "value-format": "yyyy-MM-dd", "picker-options": _vm.pickerOptionsDates }, model: { value: _vm.search.d_end, callback: function($$v) {
    _vm.$set(_vm.search, "d_end", $$v);
  }, expression: "search.d_end" } })], 1)]), _vm.user === "admin" ? _c("div", { staticClass: "col-lg-4 col-md-4 pb-4" }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label", attrs: { "for": "establishment" } }, [_vm._v("Sucursal")]), _c("el-select", { class: { "is-invalid": _vm.errors.establishment_id }, attrs: { "type": "text", "id": "establishment" }, model: { value: _vm.search.establishment_id, callback: function($$v) {
    _vm.$set(_vm.search, "establishment_id", $$v);
  }, expression: "search.establishment_id" } }, _vm._l(_vm.establishments, function(item) {
    return _c("el-option", { key: item.id, attrs: { "value": item.id, "label": item.description } }, [_vm._v(" " + _vm._s(item.description) + " ")]);
  }), 1)], 1)]) : _vm._e(), _c("div", { staticClass: "col-lg-2 col-md-2 pb-4" }, [_c("div", { staticClass: "form-group", staticStyle: { "padding": "2.5%" } }, [_c("br")])])])]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "type": "warning" }, on: { "click": _vm.clickClose } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary" }, on: { "click": _vm.downloadReport } }, [_vm._v("Descargar")])], 1)]);
};
var _sfc_staticRenderFns$4 = [];
var __component__$4 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$4,
  _sfc_render$4,
  _sfc_staticRenderFns$4,
  false,
  null,
  null,
  null,
  null
);
const CleaningExport = __component__$4.exports;
const RoomCountdown_vue_vue_type_style_index_0_scoped_ba85ef50_lang = "";
const WARNING_MS = 2 * 36e5;
const FULL_RING_MS = 24 * 36e5;
function parseDateTime(date, time, fallbackTime) {
  if (!date)
    return null;
  const d = String(date).substring(0, 10).split("-");
  const t = String(time || fallbackTime).split(":");
  if (d.length < 3 || t.length < 2)
    return null;
  const result = new Date(
    parseInt(d[0], 10),
    parseInt(d[1], 10) - 1,
    parseInt(d[2], 10),
    parseInt(t[0], 10),
    parseInt(t[1], 10),
    0,
    0
  );
  return isNaN(result.getTime()) ? null : result;
}
const _sfc_main$3 = {
  name: "RoomCountdown",
  props: {
    rent: {
      type: Object,
      default: null
    }
  },
  data() {
    return {
      tr: null,
      radius: 21,
      _timer: null
    };
  },
  computed: {
    circumference() {
      return 2 * Math.PI * this.radius;
    },
    dashOffset() {
      const fraction = this.tr ? this.tr.fraction : 0;
      return this.circumference * (1 - fraction);
    },
    tooltip() {
      if (!this.tr)
        return "";
      const out = this.rent ? `${this.rent.output_date} ${String(this.rent.output_time).slice(0, 5)}` : "";
      return this.tr.state === "expired" ? `Salida vencida (${out})` : `Quedan ${this.tr.full} · salida ${out}`;
    }
  },
  watch: {
    // Si cambia la salida (p. ej. tras una extensión), recalcular.
    "rent.output_date"() {
      this.tick();
    },
    "rent.output_time"() {
      this.tick();
    }
  },
  mounted() {
    this.tick();
    this._timer = setInterval(this.tick, 1e3);
  },
  beforeDestroy() {
    if (this._timer)
      clearInterval(this._timer);
  },
  methods: {
    tick() {
      const r = this.rent;
      const outputAt = r && r.output_time ? parseDateTime(r.output_date, r.output_time) : null;
      if (!outputAt) {
        this.tr = null;
        return;
      }
      const now = /* @__PURE__ */ new Date();
      const diff = outputAt - now;
      if (diff <= 0) {
        const late = -diff;
        const lateDays = Math.floor(late / 864e5);
        const lateHours = Math.floor(late / 36e5);
        const lateMinutes = Math.floor(late / 6e4);
        const label2 = lateDays >= 1 ? `+${lateDays}d` : lateHours >= 1 ? `+${lateHours}h` : `+${lateMinutes}min`;
        this.tr = { state: "expired", fraction: 1, value: "SALIDA", label: label2, full: "" };
        return;
      }
      const fraction = Math.min(1, Math.max(0.02, diff / FULL_RING_MS));
      const days = Math.floor(diff / 864e5);
      const hours = Math.floor(diff % 864e5 / 36e5);
      const minutes = Math.floor(diff % 36e5 / 6e4);
      let value;
      let label;
      if (days >= 1) {
        value = `${days}d`;
        label = `${hours}h`;
      } else if (hours >= 1) {
        value = `${hours}h`;
        label = `${minutes}min`;
      } else {
        value = String(Math.max(1, minutes));
        label = "min";
      }
      const parts = [];
      if (days)
        parts.push(`${days} ${days === 1 ? "día" : "días"}`);
      if (hours)
        parts.push(`${hours} h`);
      parts.push(`${minutes} min`);
      this.tr = {
        state: diff <= WARNING_MS ? "warning" : "ok",
        fraction,
        value,
        label,
        full: parts.join(" ")
      };
    }
  }
};
var _sfc_render$3 = function render4() {
  var _vm = this, _c = _vm._self._c;
  return _vm.tr ? _c("div", { staticClass: "room-ring-wrap", attrs: { "title": _vm.tooltip } }, [_c("div", { staticClass: "room-ring-caption", class: { "is-hidden": _vm.tr.state === "expired" } }, [_vm._v("Termina en:")]), _c("div", { staticClass: "room-ring", class: ["room-ring--" + _vm.tr.state] }, [_c("svg", { staticClass: "room-ring__svg", attrs: { "viewBox": "0 0 48 48", "aria-hidden": "true" } }, [_c("circle", { staticClass: "room-ring__track", attrs: { "cx": "24", "cy": "24", "r": _vm.radius } }), _c("circle", { staticClass: "room-ring__arc", attrs: { "cx": "24", "cy": "24", "r": _vm.radius, "stroke-dasharray": _vm.circumference, "stroke-dashoffset": _vm.dashOffset } })]), _c("div", { staticClass: "room-ring__text" }, [_c("span", { staticClass: "room-ring__value" }, [_vm._v(_vm._s(_vm.tr.value))]), _c("span", { staticClass: "room-ring__label" }, [_vm._v(_vm._s(_vm.tr.label))])])])]) : _vm._e();
};
var _sfc_staticRenderFns$3 = [];
var __component__$3 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$3,
  _sfc_render$3,
  _sfc_staticRenderFns$3,
  false,
  null,
  "ba85ef50",
  null,
  null
);
const RoomCountdown = __component__$3.exports;
const ReceptionExtras_vue_vue_type_style_index_0_lang = "";
const _sfc_main$2 = {
  name: "ReceptionExtras",
  data() {
    return {
      cashAlerts: [],
      establishments: [],
      establishmentId: null,
      debtors: {
        visible: false,
        loading: false,
        status: "in_house",
        date_start: hooks().startOf("year").format("YYYY-MM-DD"),
        date_end: hooks().format("YYYY-MM-DD"),
        rows: [],
        totals: null
      },
      guestBook: { visible: false, month: hooks().format("YYYY-MM") },
      occupancy: {
        visible: false,
        loading: false,
        data: null,
        date_start: hooks().startOf("month").format("YYYY-MM-DD"),
        date_end: hooks().format("YYYY-MM-DD")
      }
    };
  },
  created() {
    this.$http.get("/hotels/reception/cash-alert").then(({ data }) => {
      this.cashAlerts = data && data.items || [];
    }).catch(() => {
    });
  },
  methods: {
    ageText(c) {
      if (c.days >= 1)
        return `${c.days} día${c.days === 1 ? "" : "s"}`;
      return `${c.hours} horas`;
    },
    loadEstablishments() {
      if (this.establishments.length)
        return Promise.resolve();
      return this.$http.get("/hotels/settings/general").then(({ data }) => {
        this.establishments = data.is_admin ? data.establishments || [] : [];
      }).catch(() => {
      });
    },
    params(extra = {}) {
      const p = { ...extra };
      if (this.establishmentId)
        p.establishment_id = this.establishmentId;
      return p;
    },
    openDebtors() {
      this.debtors.visible = true;
      this.loadEstablishments().then(() => this.loadDebtors());
    },
    debtorsParams() {
      return this.params({ status: this.debtors.status, date_start: this.debtors.date_start, date_end: this.debtors.date_end });
    },
    loadDebtors() {
      this.debtors.loading = true;
      this.$http.get("/hotels/reception/debtors", { params: this.debtorsParams() }).then(({ data }) => {
        this.debtors.rows = data.rows || [];
        this.debtors.totals = data.totals || null;
      }).catch(() => {
        this.$message.error("No se pudo cargar el reporte de deudores");
      }).finally(() => {
        this.debtors.loading = false;
      });
    },
    openDebtorsFile(format) {
      const q = new URLSearchParams(this.debtorsParams({}));
      q.set("format", format);
      window.open(`/hotels/reception/debtors?${q.toString()}`, "_blank");
    },
    openOccupancy() {
      this.occupancy.visible = true;
      this.loadEstablishments().then(() => this.loadOccupancy());
    },
    occupancyParams(extra = {}) {
      return this.params({ date_start: this.occupancy.date_start, date_end: this.occupancy.date_end, ...extra });
    },
    loadOccupancy() {
      this.occupancy.loading = true;
      this.$http.get("/hotels/reception/occupancy", { params: this.occupancyParams() }).then(({ data }) => {
        this.occupancy.data = data;
      }).catch(() => {
        this.$message.error("No se pudo cargar la estadística de ocupación");
      }).finally(() => {
        this.occupancy.loading = false;
      });
    },
    openOccupancyFile(format) {
      const q = new URLSearchParams(this.occupancyParams({ format }));
      window.open(`/hotels/reception/occupancy?${q.toString()}`, "_blank");
    },
    openGuestBookDialog() {
      this.guestBook.visible = true;
      this.loadEstablishments();
    },
    openGuestBook(format) {
      const q = new URLSearchParams(this.params({ month: this.guestBook.month, format }));
      window.open(`/hotels/reception/guest-book?${q.toString()}`, "_blank");
    }
  }
};
var _sfc_render$2 = function render5() {
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_vm._l(_vm.cashAlerts, function(c) {
    return _c("el-alert", { key: c.id, staticClass: "mb-2 rx-cash-alert", attrs: { "type": c.is_mine ? "warning" : "info", "show-icon": "", "closable": true } }, [_c("template", { slot: "title" }, [c.is_mine ? _c("span", [_vm._v("Su caja está abierta desde el "), _c("b", [_vm._v(_vm._s(c.opened_at))]), _vm._v(" (" + _vm._s(_vm.ageText(c)) + ").")]) : _c("span", [_vm._v("La caja de "), _c("b", [_vm._v(_vm._s(c.user))]), _vm._v(" está abierta desde el "), _c("b", [_vm._v(_vm._s(c.opened_at))]), _vm._v(" (" + _vm._s(_vm.ageText(c)) + ").")]), _vm._v(" Ciérrela al terminar el turno para que los reportes de caja cuadren. "), _c("a", { staticClass: "ms-1", attrs: { "href": "/cash" } }, [_vm._v("Ir a Caja")])])], 2);
  }), _c("el-dialog", { attrs: { "title": "Reporte de deudores", "visible": _vm.debtors.visible, "width": "980px", "custom-class": "rx-dialog", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.debtors, "visible", $event);
  } } }, [_c("div", { staticClass: "rx-filters mb-2" }, [_c("el-radio-group", { attrs: { "size": "small" }, on: { "change": _vm.loadDebtors }, model: { value: _vm.debtors.status, callback: function($$v) {
    _vm.$set(_vm.debtors, "status", $$v);
  }, expression: "debtors.status" } }, [_c("el-radio-button", { attrs: { "label": "in_house" } }, [_vm._v("En curso")]), _c("el-radio-button", { attrs: { "label": "finished" } }, [_vm._v("Finalizadas")]), _c("el-radio-button", { attrs: { "label": "all" } }, [_vm._v("Todas")])], 1), _vm.debtors.status !== "in_house" ? [_c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "size": "small", "clearable": false, "placeholder": "Desde" }, on: { "change": _vm.loadDebtors }, model: { value: _vm.debtors.date_start, callback: function($$v) {
    _vm.$set(_vm.debtors, "date_start", $$v);
  }, expression: "debtors.date_start" } }), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "size": "small", "clearable": false, "placeholder": "Hasta" }, on: { "change": _vm.loadDebtors }, model: { value: _vm.debtors.date_end, callback: function($$v) {
    _vm.$set(_vm.debtors, "date_end", $$v);
  }, expression: "debtors.date_end" } })] : _vm._e(), _vm.establishments.length > 1 ? _c("el-select", { staticStyle: { "width": "200px" }, attrs: { "size": "small", "placeholder": "Sucursal" }, on: { "change": _vm.loadDebtors }, model: { value: _vm.establishmentId, callback: function($$v) {
    _vm.establishmentId = $$v;
  }, expression: "establishmentId" } }, _vm._l(_vm.establishments, function(e) {
    return _c("el-option", { key: e.id, attrs: { "value": e.id, "label": e.description } });
  }), 1) : _vm._e()], 2), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.debtors.loading, expression: "debtors.loading" }] }, [_c("el-table", { attrs: { "data": _vm.debtors.rows, "size": "mini", "border": "", "max-height": "420", "empty-text": "No hay estadías con deuda" } }, [_c("el-table-column", { attrs: { "prop": "room", "label": "Hab.", "width": "65" } }), _c("el-table-column", { attrs: { "label": "Huésped", "min-width": "180" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.customer)), _c("div", { staticClass: "text-muted small" }, [_vm._v(_vm._s(row.number)), row.phone ? _c("span", [_vm._v(" · " + _vm._s(row.phone))]) : _vm._e()])];
  } }]) }), _c("el-table-column", { attrs: { "prop": "input", "label": "Ingreso", "width": "130" } }), _c("el-table-column", { attrs: { "label": "Estado", "width": "90" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": row.in_house ? "" : "info" } }, [_vm._v(_vm._s(row.in_house ? "En curso" : "Finalizada"))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Importe", "width": "85", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.total.toFixed(2)))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Pagado", "width": "85", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.paid.toFixed(2)))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Debe", "width": "85", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("b", { staticClass: "text-danger" }, [_vm._v(_vm._s(row.debt.toFixed(2)))])];
  } }]) })], 1), _vm.debtors.totals ? _c("div", { staticClass: "mt-2 text-end" }, [_vm._v(" " + _vm._s(_vm.debtors.totals.count) + " estadía(s) con deuda · Importe S/ " + _vm._s(_vm.debtors.totals.total.toFixed(2)) + " · Pagado S/ " + _vm._s(_vm.debtors.totals.paid.toFixed(2)) + " · "), _c("b", { staticClass: "text-danger" }, [_vm._v("Deuda S/ " + _vm._s(_vm.debtors.totals.debt.toFixed(2)))])]) : _vm._e()], 1), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.debtors.visible = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "size": "small", "icon": "el-icon-document" }, on: { "click": function($event) {
    return _vm.openDebtorsFile("xlsx");
  } } }, [_vm._v("Excel")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "icon": "el-icon-printer" }, on: { "click": function($event) {
    return _vm.openDebtorsFile("pdf");
  } } }, [_vm._v("Previsualizar PDF")])], 1)]), _c("el-dialog", { attrs: { "title": "Libro de huéspedes", "visible": _vm.guestBook.visible, "width": "440px", "custom-class": "rx-dialog", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.guestBook, "visible", $event);
  } } }, [_c("p", { staticClass: "text-muted" }, [_vm._v("Todos los huéspedes (titulares y acompañantes) que ingresaron en el mes, con su documento, procedencia, motivo de viaje, habitación y salida.")]), _c("label", { staticClass: "d-block" }, [_vm._v("Mes")]), _c("el-date-picker", { staticClass: "mb-2", staticStyle: { "width": "100%" }, attrs: { "type": "month", "value-format": "yyyy-MM", "format": "MMMM yyyy", "clearable": false }, model: { value: _vm.guestBook.month, callback: function($$v) {
    _vm.$set(_vm.guestBook, "month", $$v);
  }, expression: "guestBook.month" } }), _vm.establishments.length > 1 ? [_c("label", { staticClass: "d-block" }, [_vm._v("Sucursal")]), _c("el-select", { staticStyle: { "width": "100%" }, model: { value: _vm.establishmentId, callback: function($$v) {
    _vm.establishmentId = $$v;
  }, expression: "establishmentId" } }, _vm._l(_vm.establishments, function(e) {
    return _c("el-option", { key: e.id, attrs: { "value": e.id, "label": e.description } });
  }), 1)] : _vm._e(), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.guestBook.visible = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "size": "small", "icon": "el-icon-document" }, on: { "click": function($event) {
    return _vm.openGuestBook("xlsx");
  } } }, [_vm._v("Excel")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "icon": "el-icon-printer" }, on: { "click": function($event) {
    return _vm.openGuestBook("pdf");
  } } }, [_vm._v("Previsualizar PDF")])], 1)], 2), _c("el-dialog", { attrs: { "title": "Estadística de ocupación", "visible": _vm.occupancy.visible, "width": "900px", "custom-class": "rx-dialog", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.occupancy, "visible", $event);
  } } }, [_c("div", { staticClass: "rx-filters mb-2" }, [_c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "size": "small", "clearable": false, "placeholder": "Desde" }, on: { "change": _vm.loadOccupancy }, model: { value: _vm.occupancy.date_start, callback: function($$v) {
    _vm.$set(_vm.occupancy, "date_start", $$v);
  }, expression: "occupancy.date_start" } }), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "size": "small", "clearable": false, "placeholder": "Hasta" }, on: { "change": _vm.loadOccupancy }, model: { value: _vm.occupancy.date_end, callback: function($$v) {
    _vm.$set(_vm.occupancy, "date_end", $$v);
  }, expression: "occupancy.date_end" } }), _vm.establishments.length > 1 ? _c("el-select", { staticStyle: { "width": "200px" }, attrs: { "size": "small", "placeholder": "Sucursal" }, on: { "change": _vm.loadOccupancy }, model: { value: _vm.establishmentId, callback: function($$v) {
    _vm.establishmentId = $$v;
  }, expression: "establishmentId" } }, _vm._l(_vm.establishments, function(e) {
    return _c("el-option", { key: e.id, attrs: { "value": e.id, "label": e.description } });
  }), 1) : _vm._e()], 1), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.occupancy.loading, expression: "occupancy.loading" }] }, [_vm.occupancy.data ? _c("div", { staticClass: "rx-kpis mb-2" }, [_c("div", [_c("small", [_vm._v("Ocupación promedio")]), _c("b", [_vm._v(_vm._s(_vm.occupancy.data.totals.percent) + "%")])]), _c("div", [_c("small", [_vm._v("Hab. ocupadas por día")]), _c("b", [_vm._v(_vm._s(_vm.occupancy.data.totals.avg_rooms) + " de " + _vm._s(_vm.occupancy.data.total_rooms))])]), _c("div", [_c("small", [_vm._v("Mejor día")]), _c("b", [_vm._v(_vm._s(_vm.occupancy.data.totals.best))])]), _c("div", [_c("small", [_vm._v("Boletas / Facturas")]), _c("b", [_vm._v(_vm._s(_vm.occupancy.data.totals.boletas) + " / " + _vm._s(_vm.occupancy.data.totals.facturas))])]), _c("div", [_c("small", [_vm._v("Monto")]), _c("b", [_vm._v("S/ " + _vm._s(_vm.occupancy.data.totals.amount.toFixed(2)))])])]) : _vm._e(), _c("el-table", { attrs: { "data": _vm.occupancy.data ? _vm.occupancy.data.rows : [], "size": "mini", "border": "", "max-height": "380", "empty-text": "Sin datos" } }, [_c("el-table-column", { attrs: { "label": "Fecha", "width": "120" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.weekday) + " " + _vm._s(row.date))];
  } }]) }), _c("el-table-column", { attrs: { "prop": "occupied", "label": "Ocupadas", "width": "85", "align": "center" } }), _c("el-table-column", { attrs: { "prop": "free", "label": "Libres", "width": "70", "align": "center" } }), _c("el-table-column", { attrs: { "label": "Ocupación", "min-width": "200" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("div", { staticClass: "rx-bar" }, [_c("span", { style: { width: row.percent + "%", background: row.percent >= 70 ? "#16a34a" : row.percent >= 40 ? "#2563eb" : "#f59e0b" } })]), _c("small", [_vm._v(_vm._s(row.percent) + "%")])];
  } }]) }), _c("el-table-column", { attrs: { "prop": "boletas", "label": "Boletas", "width": "75", "align": "center" } }), _c("el-table-column", { attrs: { "prop": "facturas", "label": "Facturas", "width": "75", "align": "center" } }), _c("el-table-column", { attrs: { "label": "Monto S/", "width": "95", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.amount.toFixed(2)))];
  } }]) })], 1), _c("small", { staticClass: "text-muted d-block mt-1" }, [_vm._v("Cuenta las habitaciones con boleta o factura emitida ese día (incluye las emitidas desde una nota de venta del hotel). Anuladas no cuentan.")])], 1), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.occupancy.visible = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "size": "small", "icon": "el-icon-document" }, on: { "click": function($event) {
    return _vm.openOccupancyFile("xlsx");
  } } }, [_vm._v("Excel")]), _c("el-button", { attrs: { "size": "small", "type": "primary", "icon": "el-icon-printer" }, on: { "click": function($event) {
    return _vm.openOccupancyFile("pdf");
  } } }, [_vm._v("Previsualizar PDF")])], 1)])], 2);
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
const ReceptionExtras = __component__$2.exports;
const RegistrationCard_vue_vue_type_style_index_0_scoped_c9eba912_lang = "";
const _sfc_main$1 = {
  name: "RegistrationCard",
  props: {
    visible: { type: Boolean, default: false },
    rentId: { type: [Number, String], default: null }
  },
  data() {
    return {
      loading: false,
      saving: false,
      card: null,
      signed: false,
      signedAt: null,
      resigning: false,
      drawing: false,
      hasInk: false,
      last: null
    };
  },
  methods: {
    async onOpened() {
      this.card = null;
      this.signed = false;
      this.resigning = false;
      this.hasInk = false;
      if (!this.rentId)
        return;
      this.loading = true;
      try {
        const { data } = await this.$http.get(`/hotels/reception/${this.rentId}/registration-card`);
        this.card = data.card || null;
        this.signed = !!data.signed;
        this.signedAt = data.signed_at;
      } catch (e) {
        this.$message.error("No se pudo cargar la ficha de registro.");
      } finally {
        this.loading = false;
      }
      this.$nextTick(this.setupCanvas);
    },
    startResign() {
      this.resigning = true;
      this.hasInk = false;
      this.$nextTick(this.setupCanvas);
    },
    setupCanvas() {
      const canvas = this.$refs.canvas;
      if (!canvas)
        return;
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const width = canvas.offsetWidth || 560;
      const height = canvas.offsetHeight || 200;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineWidth = 2.4;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#111827";
      ctx.clearRect(0, 0, width, height);
      this.hasInk = false;
    },
    point(e) {
      const rect = this.$refs.canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    },
    onDown(e) {
      if (!this.$refs.canvas)
        return;
      e.preventDefault();
      try {
        this.$refs.canvas.setPointerCapture(e.pointerId);
      } catch (err) {
      }
      this.drawing = true;
      this.last = this.point(e);
      const ctx = this.$refs.canvas.getContext("2d");
      ctx.beginPath();
      ctx.arc(this.last.x, this.last.y, 1.1, 0, Math.PI * 2);
      ctx.fillStyle = "#111827";
      ctx.fill();
      this.hasInk = true;
    },
    onMove(e) {
      if (!this.drawing)
        return;
      e.preventDefault();
      const p = this.point(e);
      const ctx = this.$refs.canvas.getContext("2d");
      ctx.beginPath();
      ctx.moveTo(this.last.x, this.last.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      this.last = p;
    },
    onUp() {
      this.drawing = false;
    },
    clearPad() {
      this.setupCanvas();
    },
    async save() {
      if (!this.hasInk || !this.$refs.canvas)
        return;
      this.saving = true;
      try {
        const signature = this.$refs.canvas.toDataURL("image/png");
        const { data } = await this.$http.post(`/hotels/reception/${this.rentId}/registration-card/sign`, { signature });
        if (data && data.success) {
          this.$message.success("Firma guardada en la ficha de registro.");
          await this.onOpened();
        } else {
          this.$message.error(data && data.message || "No se pudo guardar la firma.");
        }
      } catch (e) {
        this.$message.error(e.response && e.response.data && e.response.data.message || "No se pudo guardar la firma.");
      } finally {
        this.saving = false;
      }
    },
    openPdf() {
      window.open(`/hotels/reception/${this.rentId}/registration-card/pdf`, "_blank");
    }
  }
};
var _sfc_render$1 = function render6() {
  var _vm = this, _c = _vm._self._c;
  return _c("el-dialog", { attrs: { "title": _vm.card ? `Ficha de registro - Habitación ${_vm.card.room}` : "Ficha de registro", "visible": _vm.visible, "width": "640px", "top": "4vh", "append-to-body": "", "close-on-click-modal": false, "custom-class": "registration-card-dialog" }, on: { "close": function($event) {
    return _vm.$emit("update:visible", false);
  }, "opened": _vm.onOpened } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loading, expression: "loading" }] }, [_vm.card ? [_c("table", { staticClass: "rc-table" }, [_c("tr", [_c("td", { staticClass: "rc-label" }, [_vm._v("Huésped")]), _c("td", [_c("b", [_vm._v(_vm._s(_vm.card.name))])])]), _c("tr", [_c("td", { staticClass: "rc-label" }, [_vm._v(_vm._s(_vm.card.doc))]), _c("td", [_vm._v(_vm._s(_vm.card.number || "-")), _vm.card.nationality ? _c("span", [_vm._v(" · " + _vm._s(_vm.card.nationality))]) : _vm._e()])]), _vm.card.phone || _vm.card.address ? _c("tr", [_c("td", { staticClass: "rc-label" }, [_vm._v("Contacto")]), _c("td", [_vm._v(_vm._s([_vm.card.phone, _vm.card.address].filter(Boolean).join(" · ")))])]) : _vm._e(), _c("tr", [_c("td", { staticClass: "rc-label" }, [_vm._v("Estadía")]), _c("td", [_vm._v(_vm._s(_vm.card.input) + " → " + _vm._s(_vm.card.output) + " (" + _vm._s(_vm.card.duration) + ")")])]), _vm.card.companions && _vm.card.companions.length ? _c("tr", [_c("td", { staticClass: "rc-label" }, [_vm._v("Acompañantes")]), _c("td", [_vm._v(_vm._s(_vm.card.companions.map((g) => g.name).join(", ")))])]) : _vm._e()]), _c("p", { staticClass: "rc-terms" }, [_vm._v(" Declaro que los datos son verdaderos y me comprometo a respetar el reglamento del hotel, la hora de salida y a responder por los daños ocasionados durante mi estadía. ")]), _vm.signed && !_vm.resigning ? _c("div", { staticClass: "rc-signed" }, [_c("i", { staticClass: "el-icon-success" }), _vm._v(" Ya firmó el " + _vm._s(_vm.signedAt) + ". "), _c("el-button", { attrs: { "size": "mini", "type": "text" }, on: { "click": _vm.startResign } }, [_vm._v("Volver a firmar")])], 1) : [_c("div", { staticClass: "rc-pad-title" }, [_vm._v("Firma del huésped (con el dedo o el mouse)")]), _c("div", { ref: "wrap", staticClass: "rc-pad-wrap" }, [_c("canvas", { ref: "canvas", staticClass: "rc-pad", on: { "pointerdown": _vm.onDown, "pointermove": _vm.onMove, "pointerup": _vm.onUp, "pointerleave": _vm.onUp, "pointercancel": _vm.onUp } }), !_vm.hasInk ? _c("span", { staticClass: "rc-pad-hint" }, [_vm._v("Firme aquí")]) : _vm._e()])]] : !_vm.loading ? _c("div", { staticClass: "text-muted" }, [_vm._v("No se pudo cargar la ficha.")]) : _vm._e()], 2), _c("span", { attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    return _vm.$emit("update:visible", false);
  } } }, [_vm._v("Cerrar")]), !_vm.signed || _vm.resigning ? _c("el-button", { attrs: { "icon": "el-icon-delete", "disabled": !_vm.hasInk }, on: { "click": _vm.clearPad } }, [_vm._v("Limpiar")]) : _vm._e(), _c("el-button", { attrs: { "type": "info", "plain": "", "icon": "el-icon-printer", "disabled": !_vm.card }, on: { "click": _vm.openPdf } }, [_vm._v("Ver PDF")]), !_vm.signed || _vm.resigning ? _c("el-button", { attrs: { "type": "primary", "icon": "el-icon-edit", "loading": _vm.saving, "disabled": !_vm.hasInk }, on: { "click": _vm.save } }, [_vm._v("Guardar firma")]) : _vm._e()], 1)]);
};
var _sfc_staticRenderFns$1 = [];
var __component__$1 = /* @__PURE__ */ normalizeComponent(
  _sfc_main$1,
  _sfc_render$1,
  _sfc_staticRenderFns$1,
  false,
  null,
  "c9eba912",
  null,
  null
);
const RegistrationCard = __component__$1.exports;
const Reception_vue_vue_type_style_index_0_lang = "";
const Reception_vue_vue_type_style_index_1_scoped_68f6e84c_lang = "";
const _sfc_main = {
  components: {
    RegistrationCard,
    ModalRoomRates,
    ExtendTimeRoom,
    ReceptionExport,
    CleaningExport,
    RoomCountdown,
    ReceptionExtras
  },
  props: {
    roomStatus: {
      type: Array,
      required: true
    },
    floors: {
      type: Array,
      required: true
    },
    rooms: {
      type: Array,
      required: true,
      default: []
    },
    userType: {
      type: String,
      required: true
    },
    establishmentId: {
      type: Number,
      required: true
    },
    establishments: {
      type: Array,
      required: true
    }
  },
  data() {
    return {
      hotel_floor_id: "",
      hotel_name_room: null,
      hotel_status_room: null,
      loading: false,
      items: [],
      room: null,
      openModalRoomRates: false,
      roomToExtend: {},
      openDialogExtendTimeRoom: false,
      showExportDialog: false,
      showCleaningExportDialog: false,
      occupied: { visible: false, loading: false, mode: "current", since: "", has_cash: true, by_dates: false, date_start: null, date_end: null, rows: [], totals: null },
      showOccupiedOptionsModal: false,
      showRegistrationCard: false,
      registrationRentId: null,
      selectedRoom: null,
      showObservationsModal: false,
      observationsText: "",
      loadingObservations: false,
      // Hilo de observaciones: cada mensaje con su autor y su fecha.
      observationNotes: [],
      sendingObservation: false,
      editingNoteId: null,
      editingNoteBody: "",
      savingEdit: false,
      currentUserName: "",
      // Modal: lista de reservas vigentes
      showReservationsListModal: false,
      reservationsListRoom: null,
      timeRemaining: {},
      countdownInterval: null,
      showChangeRoomModal: false,
      availableRooms: [],
      selectedNewRoom: null,
      loadingChangeRoom: false,
      availableRates: [],
      selectedNewRate: null,
      showCleanerModal: false,
      // Checklist de la limpieza. Cada sección tiene SUS artículos: los
      // consumibles se reponen ("se puso") y la ropa de cama y baño se
      // sustituye ("se cambió"). Copia de la constante CHECKLIST del
      // modelo HotelCleaningChecklistItem: si cambia allí, cambia aquí.
      checklistPlan: [
        {
          key: "placed",
          label: "Se puso",
          items: [
            { key: "toilet_paper", label: "Papel higiénico" },
            { key: "soap", label: "Jabón" },
            { key: "sheets", label: "Sábanas" }
          ]
        },
        {
          key: "changed",
          label: "Se cambió",
          items: [
            { key: "towels", label: "Toallas" },
            { key: "duvets", label: "Edredones" },
            { key: "pillows", label: "Cojines" }
          ]
        }
      ],
      plannedChecklist: [],
      showFinalizeCleanModal: false,
      finalizeCleanRoom: null,
      finalizeCleaning: null,
      checklist: [],
      loadingChecklist: false,
      loadingFinalizeClean: false,
      cleaners: [],
      reassignMode: false,
      selectedCleaner: null,
      cleaningNotes: "",
      loadingCleaners: false,
      loadingStartCleaning: false,
      showAdvancePaymentModal: false,
      loadingAdvancePayment: false,
      // Métodos de pago y cajas reales (misma API que Checkout.vue).
      paymentMethodTypes: [],
      paymentDestinations: [],
      // Mismo formulario/estructura que el modal de pagos de Checkout.vue.
      paymentForm: {
        received: 0,
        change: 0,
        payment_method_type_id: null,
        payment_destination_id: null,
        reference: ""
      },
      observationsRefreshInterval: null
    };
  },
  computed: {
    occupiedTitle() {
      if (this.occupied.mode === "cash")
        return "Habitaciones ocupadas desde la apertura de caja";
      if (this.occupied.mode === "dates")
        return "Habitaciones ocupadas por fecha";
      return "Habitaciones ocupadas";
    },
    /** Tareas planificadas del checklist de completado. */
    checklistPlannedCount() {
      return this.checklist.reduce(
        (n, sec) => n + sec.items.filter((i) => i.planned).length,
        0
      );
    },
    checklistDoneCount() {
      return this.checklist.reduce(
        (n, sec) => n + sec.items.filter((i) => i.planned && i.done).length,
        0
      );
    },
    checklistPendingCount() {
      return this.checklistPlannedCount - this.checklistDoneCount;
    },
    checklistProgress() {
      if (!this.checklistPlannedCount)
        return 100;
      return Math.round(100 * this.checklistDoneCount / this.checklistPlannedCount);
    },
    canManageCleaning() {
      return this.userType === "admin" || this.userType === "limpiador";
    },
    canManageRooms() {
      return this.userType === "admin" || this.userType === "recepcion";
    },
    currentRoomDebt() {
      if (!this.selectedRoom || !this.selectedRoom.rent)
        return 0;
      return this.getRoomDebt(this.selectedRoom);
    },
    canSaveAdvancePayment() {
      return parseFloat(this.paymentForm.received) > 0 && !!this.paymentForm.payment_method_type_id && !!this.paymentForm.payment_destination_id && !this.loadingAdvancePayment;
    },
    getRoomDebt() {
      return (room) => {
        if (!room.rent)
          return 0;
        if (room.rent.total_debt !== void 0 && room.rent.total_debt !== null) {
          return parseFloat(room.rent.total_debt) || 0;
        }
        if (!Array.isArray(room.rent.items))
          return 0;
        const totalItems = room.rent.items.filter((i) => i.type !== "PAY").reduce((sum, i) => {
          var _a;
          return sum + (parseFloat((_a = i.item) == null ? void 0 : _a.total) || 0);
        }, 0);
        const savedPayments = Array.isArray(room.rent.saved_payments) ? room.rent.saved_payments : [];
        const netPayments = savedPayments.reduce((sum, p) => sum + (parseFloat(p.payment) || 0), 0);
        const arrears = parseFloat(room.rent.arrears) || 0;
        return totalItems - netPayments + arrears;
      };
    },
    getFormattedDebt() {
      return (room) => {
        const debt = this.getRoomDebt(room);
        return `S/ ${debt.toFixed(2)}`;
      };
    },
    statusCounts() {
      const counts = {
        DISPONIBLE: 0,
        OCUPADO: 0,
        LIMPIEZA: 0,
        MANTENIMIENTO: 0,
        RESERVADA: 0,
        total: 0
      };
      const source = Array.isArray(this.items) ? this.items : [];
      source.forEach((r) => {
        counts.total++;
        if (r.is_active_reservation) {
          counts.RESERVADA++;
          return;
        }
        const st = r.status || "DISPONIBLE";
        if (counts[st] !== void 0)
          counts[st]++;
      });
      return counts;
    },
    statusOptions() {
      const colors = {
        DISPONIBLE: "#22c55e",
        OCUPADO: "#ef4444",
        LIMPIEZA: "#06b6d4",
        MANTENIMIENTO: "#f59e0b",
        RESERVADA: "#0ea5e9"
      };
      const counts = this.statusCounts;
      const options = [
        { value: "", label: "Todos", color: "#9ca3af", count: counts.total }
      ];
      (this.roomStatus || []).forEach((st) => {
        options.push({
          value: st,
          label: st,
          color: colors[st] || "#9ca3af",
          count: counts[st] || 0
        });
      });
      options.push({
        value: "RESERVADA",
        label: "RESERVADA",
        color: colors.RESERVADA,
        count: counts.RESERVADA || 0
      });
      return options;
    },
    filteredItems() {
      const source = Array.isArray(this.items) ? this.items : [];
      const st = this.hotel_status_room;
      let result;
      if (!st) {
        result = source.slice();
      } else if (st === "RESERVADA") {
        result = source.filter((r) => !!r.is_active_reservation);
      } else {
        result = source.filter((r) => !r.is_active_reservation && r.status === st);
      }
      return result.sort(
        (a, b) => String(a.name ?? "").localeCompare(String(b.name ?? ""), void 0, {
          numeric: true,
          sensitivity: "base"
        })
      );
    },
    changePreview() {
      var _a, _b;
      if (!((_a = this.selectedRoom) == null ? void 0 : _a.rent) || !this.selectedNewRate)
        return null;
      const rent = this.selectedRoom.rent;
      const inputAt = /* @__PURE__ */ new Date(`${rent.input_date}T${(rent.input_time || "14:00").slice(0, 5)}:00`);
      const outputAt = /* @__PURE__ */ new Date(`${rent.output_date}T${(rent.output_time || "12:00").slice(0, 5)}:00`);
      const now = /* @__PURE__ */ new Date();
      if (isNaN(inputAt) || isNaN(outputAt))
        return null;
      const period = rent.rental_period_type || "day";
      const unit = period === "hour" ? "hora(s)" : period === "month" ? "mes(es)" : "noche(s)";
      const duration = Math.max(1, parseInt(rent.duration, 10) || 1);
      let elapsed;
      if (period === "hour") {
        elapsed = Math.floor(Math.max(0, (now - inputAt) / 36e5));
      } else if (period === "month") {
        elapsed = Math.floor(Math.max(0, (now - inputAt) / (30 * 864e5)));
      } else {
        const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
        elapsed = Math.max(0, Math.round(
          (startOfDay(now) - startOfDay(inputAt)) / 864e5
        ));
      }
      const consumed = Math.max(0, Math.min(elapsed, duration - 1));
      const remaining = Math.max(1, duration - consumed);
      const items = Array.isArray(rent.items) ? rent.items : [];
      const habItems = items.filter((it) => it && it.type === "HAB");
      const latestHab = habItems.reduce((latest, it) => {
        if (!latest)
          return it;
        return (parseInt(it.id, 10) || 0) >= (parseInt(latest.id, 10) || 0) ? it : latest;
      }, null);
      const oldUnit = parseFloat((_b = latestHab == null ? void 0 : latestHab.item) == null ? void 0 : _b.unit_price) || parseFloat(rent.rental_price) || 0;
      const newUnit = parseFloat(this.getSelectedRatePrice()) || 0;
      const invoiced = habItems.length > 0 && habItems.every(
        (it) => it.document_id != null || it.sale_note_id != null
      );
      const diff = (newUnit - oldUnit) * remaining;
      const charge = invoiced ? Math.max(0, diff) : diff;
      return {
        consumed,
        remaining,
        unit,
        invoiced,
        consumedTotal: oldUnit * consumed,
        remainingTotal: newUnit * remaining,
        diff,
        charge
      };
    }
  },
  mounted() {
    this.items = this.rooms;
    this.initializeCountdown();
    this.fetchPaymentTables();
    this.observationsRefreshInterval = setInterval(() => {
      if (!this.loading && !this.showObservationsModal && !this.showOccupiedOptionsModal && !this.showChangeRoomModal && !this.showCleanerModal && !this.showAdvancePaymentModal) {
        this.searchRooms();
      }
    }, 3e4);
  },
  beforeDestroy() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
    }
    if (this.observationsRefreshInterval) {
      clearInterval(this.observationsRefreshInterval);
    }
  },
  /*
  watch: {
      showCleanerModal(v) {
          if (!v) this.reassignMode = false;
      },
      // Si el navegador mete el usuario (correo) en el buscador, se borra: si no, se
      // ocultaban todas las habitaciones (Junior 30/12).
      hotel_name_room(v) {
          if (v && String(v).includes('@')) {
              this.hotel_name_room = '';
              this.searchRooms();
          }
      },
      'paymentForm.payment_method_type_id'(id) {
          // Efectivo → caja; Yape/Plin/transferencia → su cuenta (reglas de pro9)
          const m = findMethod(this.paymentMethodTypes, id)
          this.paymentForm.payment_destination_id = destinationForMethod(m, this.paymentDestinations, this.paymentForm.payment_destination_id)
      },
      hotel_floor_id() {
          this.onFilterByStatus();
      },
  },
  */
  methods: {
    // La tarjeta muestra el círculo de cuenta regresiva (misma condición
    // que el bloque del huésped + datos que necesita <room-countdown>).
    // Chip-contador de reservas vigentes; se oculta si la habitación ya
    // muestra "Reservada" y solo existe esa reserva (sería redundante).
    showsReservationsChip(ro) {
      return ro.reservations_count > 0 && !(ro.is_active_reservation && ro.reservations_count === 1);
    },
    showsRing(ro) {
      return !!(ro && ro.rent && ro.rent.output_date && ro.rent.output_time && (ro.status === "OCUPADO" || ro.is_active_reservation && ro.status === "DISPONIBLE"));
    },
    onAssignCleaner(room) {
      this.selectedRoom = room;
      this.selectedCleaner = null;
      this.cleaningNotes = "";
      this.resetPlannedChecklist();
      this.showCleanerModal = true;
      this.loadCleaners();
    },
    getCleanerModalTitle() {
      if (!this.selectedRoom)
        return "Seleccionar Limpiador";
      if (this.reassignMode)
        return `Cambiar encargada — Hab. ${this.selectedRoom.name}`;
      const isPendingCleaning = this.selectedRoom.status === "LIMPIEZA" && !this.selectedRoom.has_cleaner_assigned;
      return isPendingCleaning ? "Asignar Limpiador para Checkout" : "Iniciar Limpieza Rápida";
    },
    /**
     * Abre el checklist antes de dar la limpieza por terminada. Sustituye
     * al confirm de sí/no: ahora la encargada marca qué hizo y cada casilla
     * guarda su hora.
     */
    async onFinalizeClean(room) {
      this.finalizeCleanRoom = room;
      this.finalizeCleaning = null;
      this.checklist = [];
      this.showFinalizeCleanModal = true;
      this.loadingChecklist = true;
      try {
        const { data } = await this.$http.get("/hotels/reception/active-cleanings");
        const cleaning = (data.cleanings || []).find((c) => c.hotel_room_id == room.id);
        if (!cleaning) {
          this.loadingChecklist = false;
          return;
        }
        this.finalizeCleaning = cleaning;
        const res = await this.$http.get(`/hotels/reception/cleaning/${cleaning.id}/checklist`);
        this.checklist = res.data.checklist || [];
      } catch (e) {
        this.$message.error("No se pudo cargar el checklist de la limpieza");
      } finally {
        this.loadingChecklist = false;
      }
    },
    /**
     * Marca o desmarca una tarea. Se guarda al instante para que quede la
     * hora real en que se hizo, no la del botón final.
     */
    async toggleChecklistItem(item, done) {
      var _a, _b;
      if (!this.finalizeCleaning)
        return;
      const previous = item.done;
      item.done = done;
      try {
        const { data } = await this.$http.put(
          `/hotels/reception/cleaning/${this.finalizeCleaning.id}/checklist/${item.id}`,
          { done }
        );
        this.checklist = data.checklist || this.checklist;
      } catch (e) {
        item.done = previous;
        this.$message.error(
          ((_b = (_a = e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "No se pudo guardar la tarea"
        );
      }
    },
    confirmFinalizeClean() {
      const room = this.finalizeCleanRoom;
      if (!room)
        return;
      this.loadingFinalizeClean = true;
      this.showFinalizeCleanModal = false;
      this.loading = true;
      this.$http.get(`/hotels/reception/active-cleanings`).then((response) => {
        if (response.data.success) {
          const cleaning = response.data.cleanings.find((c) => c.hotel_room_id == room.id);
          if (cleaning) {
            return this.$http.post(`/hotels/reception/complete-cleaning/${cleaning.id}`);
          } else {
            return this.$http.post(`/hotels/rooms/${room.id}/change-status`, {
              status: "DISPONIBLE"
            });
          }
        }
      }).then((response) => {
        if (response.data.success && response.data.cleaning) {
          this.$http.get(`/hotels/reception/rooms/${room.id}`).then((roomResponse) => {
            if (roomResponse.data.success) {
              const updatedRoom = roomResponse.data.room;
              this.items = this.items.map((r) => {
                if (r.id === room.id) {
                  return {
                    ...r,
                    status: updatedRoom.status,
                    has_cleaner_assigned: false
                  };
                }
                return r;
              });
            }
          }).catch(() => {
            room.has_cleaner_assigned = false;
            this.items = this.items.map((r) => {
              if (r.id === room.id) {
                return room;
              }
              return r;
            });
          });
        }
        this.$message({
          type: "success",
          message: response.data.message || "Limpieza completada exitosamente"
        });
      }).catch((error) => {
        console.error("Error al finalizar limpieza:", error);
        this.$message({
          type: "error",
          message: "Error al finalizar la limpieza"
        });
      }).finally(() => {
        this.loading = false;
        this.loadingFinalizeClean = false;
      });
    },
    onGoToCheckout(room) {
      window.location.href = `/hotels/reception/${room.rent.id}/rent/checkout`;
    },
    // Misma pantalla que "Editar" en el calendario: ahí se agregan los
    // acompañantes (Huéspedes registrados) del alquiler en curso.
    onRegistrationCard(room) {
      if (!room || !room.rent)
        return;
      this.registrationRentId = room.rent.id;
      this.showOccupiedOptionsModal = false;
      this.showRegistrationCard = true;
    },
    onEditGuests(room) {
      if (!room || !room.rent)
        return;
      const params = new URLSearchParams({
        reservation_id: String(room.rent.id),
        edit_mode: "true",
        source: "reception_edit",
        t: String(Date.now())
      });
      window.location.href = `/hotels/reception/${room.id}/rent?${params.toString()}`;
    },
    onGoToHistory(room) {
      window.location.href = `/hotels/reception/${room.rent.id}/rent/checkout?show_history=1`;
    },
    onGoToAddProducts(room) {
      window.location.href = `/hotels/reception/${room.rent.id}/rent/products`;
    },
    onDeleteRate(rateId) {
      this.room.rates = this.room.rates.filter((r) => r.id !== rateId);
    },
    onAddRoomRate(rate) {
      this.room.rates.push(rate);
    },
    onCheckIn(room) {
      if (!room.rent || !room.rent.id) {
        this.$message.error("No se encontró la información de la reserva");
        return;
      }
      window.location.href = `/hotels/reception/${room.id}/rent?checkin=true&reservation_id=${room.rent.id}`;
    },
    onToRent(room) {
      if (room.rates.length > 0) {
        window.location.href = `/hotels/reception/${room.id}/rent`;
      } else {
        this.room = room;
        this.openModalRoomRates = true;
      }
    },
    searchRooms() {
      this.loading = true;
      let form = {
        hotel_name_room: this.hotel_name_room,
        hotel_floor_id: this.hotel_floor_id
      };
      this.$http.post("/hotels/reception/search", form).then((response) => {
        this.items = response.data.rooms;
        this.syncHeldRoomRefs();
        this.$http.get("/hotels/reception/active-cleanings").then((cleaningResponse) => {
          if (cleaningResponse.data.success) {
            const activeCleanings = cleaningResponse.data.cleanings;
            this.items = this.items.map((room) => {
              if (room.status === "LIMPIEZA") {
                const cleaning = activeCleanings.find((c) => c.hotel_room_id == room.id);
                room.has_cleaner_assigned = cleaning && cleaning.user_id !== null;
                room.cleaner_name = cleaning ? cleaning.cleaner_name : null;
              } else {
                room.has_cleaner_assigned = false;
                room.cleaner_name = null;
              }
              return room;
            });
          }
        }).catch((error) => {
          console.error("Error al cargar limpiezas activas:", error);
          this.items = this.items.map((room) => ({
            ...room,
            has_cleaner_assigned: false
          }));
        }).finally(() => {
          this.updateCountdown();
        });
      }).finally(() => {
        this.loading = false;
      });
    },
    onFilterByStatus(status = "") {
      this.hotel_status_room = status === "" || status == null ? null : status;
    },
    /**
     * ¿El registro es de la jornada de hoy?
     *
     * La jornada va de las 05:00 a las 23:59 del día en curso. Un ingreso
     * de madrugada (p. ej. 01:00 con salida al mediodía) NO cuenta como
     * ingreso del día: pertenece al turno de la noche anterior y se queda
     * con el rojo normal.
     */
    isOccupiedToday(ro) {
      if (!ro.rent || !ro.rent.input_date)
        return false;
      const fecha = String(ro.rent.input_date).substring(0, 10);
      const hora = String(ro.rent.input_time || "00:00").substring(0, 5);
      const ingreso = hooks(`${fecha} ${hora}`, "YYYY-MM-DD HH:mm");
      if (!ingreso.isValid())
        return false;
      const inicioJornada = hooks().startOf("day").add(5, "hours");
      const finJornada = hooks().endOf("day");
      return ingreso.isSameOrAfter(inicioJornada) && ingreso.isSameOrBefore(finJornada);
    },
    onGetColorStatus(ro) {
      const status = ro.status;
      if (ro.is_active_reservation) {
        return "has-reservation";
      }
      if (status === "DISPONIBLE" && ro.reservations_count > 0 && Array.isArray(ro.upcoming_reservations)) {
        const today = /* @__PURE__ */ new Date();
        const todayStr = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
        const hasTodayReservation = ro.upcoming_reservations.some(
          (r) => r.input_date === todayStr && !r.is_current
        );
        if (hasTodayReservation) {
          return "available reserved-today";
        }
      }
      if (status === "DISPONIBLE") {
        return "available";
      } else if (status === "MANTENIMIENTO") {
        return "maintenance";
      } else if (status === "OCUPADO") {
        if (this.timeRemaining[ro.id] && this.timeRemaining[ro.id].days === 0 && this.timeRemaining[ro.id].hours === 0 && this.timeRemaining[ro.id].minutes === 0 && this.timeRemaining[ro.id].seconds === 0) {
          return "occupied-last occupied";
        }
        if (this.timeRemaining[ro.id] && this.timeRemaining[ro.id].totalMs > 0 && this.timeRemaining[ro.id].totalMs <= 36e5) {
          return "occupied-soon occupied";
        }
        if (ro.rent && ro.rent.rental_period_type === "month") {
          return "occupied-monthly";
        }
        return this.isOccupiedToday(ro) ? "occupied occupied-today" : "occupied";
      } else if (status === "LIMPIEZA") {
        return "cleaning";
      }
      return "";
    },
    ShowDialogExtendTimeRoom(room) {
      this.roomToExtend = room;
      if (this.roomToExtend) {
        this.openDialogExtendTimeRoom = true;
      }
    },
    syncHeldRoomRefs() {
      const findFresh = (ref) => {
        if (!ref || !ref.id)
          return ref;
        return this.items.find((r) => r.id === ref.id) || ref;
      };
      this.roomToExtend = findFresh(this.roomToExtend);
      this.selectedRoom = findFresh(this.selectedRoom);
    },
    onRefresh() {
      this.searchRooms();
    },
    clickExport() {
      this.showExportDialog = true;
    },
    openOccupiedSummary() {
      this.occupied.visible = true;
      this.occupied.mode = "current";
      this.loadOccupiedSummary("current");
    },
    previewOccupiedPdf() {
      const params = new URLSearchParams({ mode: this.occupied.mode });
      if (this.occupied.mode === "dates" && this.occupied.date_start) {
        params.set("date_start", this.occupied.date_start);
        params.set("date_end", this.occupied.date_end || this.occupied.date_start);
      }
      window.open(`/hotels/reception/occupied-summary/pdf?${params.toString()}`, "_blank");
    },
    loadOccupiedSummary(mode) {
      this.occupied.loading = true;
      const params = { mode };
      if (mode === "dates" && this.occupied.date_start) {
        params.date_start = this.occupied.date_start;
        params.date_end = this.occupied.date_end || this.occupied.date_start;
      }
      this.$http.get("/hotels/reception/occupied-summary", { params }).then(({ data }) => {
        this.occupied.since = data.since;
        this.occupied.has_cash = data.has_cash;
        this.occupied.by_dates = !!data.by_dates;
        this.occupied.mode = data.mode || mode;
        this.occupied.date_start = data.date_start;
        this.occupied.date_end = data.date_end;
        this.occupied.rows = data.rows || [];
        this.occupied.totals = data.totals || null;
      }).catch(() => {
        this.$message.error("No se pudo cargar la lista de ocupadas");
      }).finally(() => {
        this.occupied.loading = false;
      });
    },
    clickExportCleaning() {
      this.showCleaningExportDialog = true;
    },
    clickChangeEstablishment(establishment_id) {
      this.loading = true;
      const payload = {
        establishment_id
      };
      this.$http.post(`/hotels/reception/change-user-establishment`, payload).then((response) => {
        this.$message({
          type: "success",
          message: response.data.message
        });
        location.reload();
      }).finally(() => this.loading = false);
    },
    formatDate(dateString) {
      if (!dateString)
        return "";
      const [year, month, day] = dateString.split("-");
      return `${day}/${month}`;
    },
    // Fecha de entrada/salida de la estadía en formato d/m/aaaa (14/9/2026)
    // "Sale hoy" (verde), "Sale mañana", "Sale el jueves" (esta semana); si ya pasó o
    // falta más de una semana, la fecha (Junior 31/12).
    stayOut(rent) {
      const raw = String(rent && rent.output_date || "").split("T")[0].split(" ")[0];
      const [y, m, d] = raw.split("-").map((n) => parseInt(n, 10));
      if (!y || !m || !d)
        return { kind: "date", text: "Salida: " + this.formatStayDate(raw) };
      const out = new Date(y, m - 1, d);
      const now = /* @__PURE__ */ new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const days = Math.round((out - today) / 864e5);
      const hour = rent.output_time ? " " + String(rent.output_time).slice(0, 5) : "";
      if (days === 0)
        return { kind: "today", text: "Sale hoy" + hour };
      if (days === 1)
        return { kind: "tomorrow", text: "Sale mañana" + hour };
      if (days > 1 && days < 7) {
        const names = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
        return { kind: "week", text: "Sale el " + names[out.getDay()] };
      }
      if (days < 0)
        return { kind: "past", text: "Salida: " + this.formatStayDate(raw) };
      return { kind: "date", text: "Salida: " + this.formatStayDate(raw) };
    },
    formatStayDate(dateString) {
      if (!dateString)
        return "—";
      const [year, month, day] = String(dateString).split("T")[0].split(" ")[0].split("-");
      if (!year || !month || !day)
        return dateString;
      return `${parseInt(day, 10)}/${parseInt(month, 10)}/${year}`;
    },
    showOccupiedModal(room) {
      this.selectedRoom = room;
      this.showOccupiedOptionsModal = true;
    },
    showOccupiedModalWithDebug(room) {
      console.log("=== CLICK BOTÓN OCUPADO ===");
      console.log("Room:", room);
      console.log("Deuda calculada:", this.getRoomDebt(room));
      console.log("Deuda formateada:", this.getFormattedDebt(room));
      this.selectedRoom = room;
      this.showOccupiedOptionsModal = true;
    },
    onQuickClean(room) {
      this.selectedRoom = room;
      this.selectedCleaner = null;
      this.cleaningNotes = "";
      this.resetPlannedChecklist();
      this.showCleanerModal = true;
      this.loadCleaners();
    },
    onViewEditObservations(room) {
      this.selectedRoom = room;
      this.observationsText = "";
      this.observationNotes = [];
      this.cancelEditObservation();
      this.showObservationsModal = true;
      this.loadObservationNotes();
    },
    async loadObservationNotes() {
      var _a, _b, _c, _d;
      if (!((_b = (_a = this.selectedRoom) == null ? void 0 : _a.rent) == null ? void 0 : _b.id))
        return;
      this.loadingObservations = true;
      try {
        const { data } = await this.$http.get(
          `/hotels/reception/${this.selectedRoom.rent.id}/observations/notes`
        );
        this.observationNotes = data.notes || [];
        this.currentUserName = data.current_user || "";
      } catch (e) {
        this.$message({
          type: "error",
          message: ((_d = (_c = e.response) == null ? void 0 : _c.data) == null ? void 0 : _d.message) || "No se pudo cargar el historial de observaciones"
        });
      } finally {
        this.loadingObservations = false;
      }
    },
    async addObservation() {
      var _a, _b;
      const body = this.observationsText.trim();
      if (!body || this.sendingObservation)
        return;
      this.sendingObservation = true;
      try {
        const { data } = await this.$http.post(
          `/hotels/reception/${this.selectedRoom.rent.id}/observations/notes`,
          { body }
        );
        this.observationNotes = data.notes || [];
        this.observationsText = "";
        if (this.selectedRoom.rent) {
          this.selectedRoom.rent.notes = data.notes_field || null;
        }
      } catch (e) {
        this.$message({
          type: "error",
          message: ((_b = (_a = e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "No se pudo guardar la observación"
        });
      } finally {
        this.sendingObservation = false;
      }
    },
    startEditObservation(note) {
      this.editingNoteId = note.id;
      this.editingNoteBody = note.body;
    },
    cancelEditObservation() {
      this.editingNoteId = null;
      this.editingNoteBody = "";
    },
    async saveEditObservation(note) {
      var _a, _b;
      const body = this.editingNoteBody.trim();
      if (!body || this.savingEdit)
        return;
      if (body === note.body) {
        this.cancelEditObservation();
        return;
      }
      this.savingEdit = true;
      try {
        const { data } = await this.$http.put(
          `/hotels/reception/${this.selectedRoom.rent.id}/observations/notes/${note.id}`,
          { body }
        );
        this.observationNotes = data.notes || [];
        if (this.selectedRoom.rent) {
          this.selectedRoom.rent.notes = data.notes_field || null;
        }
        this.cancelEditObservation();
      } catch (e) {
        this.$message.error(
          ((_b = (_a = e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "No se pudo editar la observación"
        );
      } finally {
        this.savingEdit = false;
      }
    },
    async removeObservation(note) {
      var _a, _b;
      try {
        await this.$confirm("¿Eliminar esta observación?", "Confirmar", {
          confirmButtonText: "Eliminar",
          cancelButtonText: "Cancelar",
          type: "warning"
        });
      } catch (e) {
        return;
      }
      try {
        const { data } = await this.$http.delete(
          `/hotels/reception/${this.selectedRoom.rent.id}/observations/notes/${note.id}`
        );
        this.observationNotes = data.notes || [];
        if (this.selectedRoom.rent) {
          this.selectedRoom.rent.notes = data.notes_field || null;
        }
      } catch (e) {
        this.$message({
          type: "error",
          message: ((_b = (_a = e.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "No se pudo eliminar la observación"
        });
      }
    },
    /** Iniciales para el avatar del mensaje. */
    initials(name) {
      const parts = (name || "?").trim().split(/\s+/).slice(0, 2);
      return parts.map((p) => p.charAt(0).toUpperCase()).join("") || "?";
    },
    /**
     * Antigüedad en lenguaje natural: "ahora mismo", "hace 5 min",
     * "hace 3 h", "ayer", "hace 12 días"... La fecha y hora exactas van
     * aparte, entre paréntesis, para no tener que pasar el ratón por encima.
     */
    relativeTime(value) {
      if (!value)
        return "";
      const date = hooks(value, "YYYY-MM-DD HH:mm:ss");
      if (!date.isValid())
        return value;
      const minutes = hooks().diff(date, "minutes");
      if (minutes < 1)
        return "ahora mismo";
      if (minutes < 60)
        return `hace ${minutes} min`;
      const hours = hooks().diff(date, "hours");
      if (hours < 24)
        return `hace ${hours} h`;
      const days = hooks().diff(date, "days");
      if (days === 1)
        return "ayer";
      if (days < 30)
        return `hace ${days} días`;
      const months = hooks().diff(date, "months");
      if (months < 12)
        return `hace ${months} ${months === 1 ? "mes" : "meses"}`;
      const years = hooks().diff(date, "years");
      return `hace ${years} ${years === 1 ? "año" : "años"}`;
    },
    /** Fecha y hora exactas: "26/09/2026 17:14". */
    exactDateTime(value) {
      if (!value)
        return "";
      const date = hooks(value, "YYYY-MM-DD HH:mm:ss");
      return date.isValid() ? date.format("DD/MM/YYYY HH:mm") : value;
    },
    initializeCountdown() {
      this.updateCountdown();
      this.countdownInterval = setInterval(() => {
        this.updateCountdown();
      }, 2e4);
    },
    updateCountdown() {
      const now = /* @__PURE__ */ new Date();
      this.items.forEach((room) => {
        if ((room.status === "OCUPADO" || room.has_reservation) && room.rent && room.rent.output_date && room.rent.output_time) {
          const dateParts = room.rent.output_date.split("-");
          const year = parseInt(dateParts[0]);
          const month = parseInt(dateParts[1]) - 1;
          const day = parseInt(dateParts[2]);
          const timeParts = room.rent.output_time.split(":");
          const hours = parseInt(timeParts[0]);
          const minutes = parseInt(timeParts[1]);
          const outputDate = new Date(year, month, day, hours, minutes, 0, 0);
          const difference = outputDate - now;
          if (difference > 0) {
            const days = Math.floor(difference / (1e3 * 60 * 60 * 24));
            const hours2 = Math.floor(difference % (1e3 * 60 * 60 * 24) / (1e3 * 60 * 60));
            const minutes2 = Math.floor(difference % (1e3 * 60 * 60) / (1e3 * 60));
            const seconds = Math.floor(difference % (1e3 * 60) / 1e3);
            this.$set(this.timeRemaining, room.id, {
              days,
              hours: hours2,
              minutes: minutes2,
              seconds,
              isExpired: false,
              totalMs: difference
            });
          } else {
            this.$set(this.timeRemaining, room.id, {
              days: 0,
              hours: 0,
              minutes: 0,
              seconds: 0,
              isExpired: true,
              totalMs: 0
            });
          }
        }
      });
    },
    formatTimeRemaining(timeData) {
      if (!timeData)
        return "";
      if (timeData.isExpired) {
        return "Vencido";
      }
      if (timeData.days > 0) {
        return `Salida en ${timeData.days} ${timeData.days === 1 ? "día" : "días"}`;
      } else if (timeData.hours > 0) {
        return `Salida en ${timeData.hours} ${timeData.hours === 1 ? "hora" : "horas"}`;
      } else if (timeData.minutes > 0) {
        return `Salida en ${timeData.minutes} ${timeData.minutes === 1 ? "minuto" : "minutos"}`;
      } else if (timeData.seconds > 0) {
        return `Salida en ${timeData.seconds} ${timeData.seconds === 1 ? "segundo" : "segundos"}`;
      } else {
        return "Ahora";
      }
    },
    getTravelReasonLabel(reason) {
      const reasons = {
        "visita": "Visita",
        "trabajo": "Trabajo",
        "estudio": "Estudio",
        "religion": "Religión",
        "salud": "Salud",
        "compras": "Compras",
        "otros": "Otros"
      };
      return reasons[reason] || reason;
    },
    onChangeRoom(room) {
      this.selectedRoom = room;
      this.selectedNewRoom = null;
      this.availableRooms = [];
      this.showChangeRoomModal = true;
      this.loadAvailableRooms();
    },
    onOpenReservationsList(room) {
      this.reservationsListRoom = room;
      this.showReservationsListModal = true;
    },
    onGoToReservationFromList(reservation) {
      if (!reservation)
        return;
      const date = reservation.input_date || "";
      window.location.href = `/hotels/reservations/calendar${date ? `?date=${date}` : ""}`;
    },
    onGoToCalendarFromList() {
      window.location.href = "/hotels/reservations/calendar";
    },
    loadAvailableRooms() {
      this.loadingChangeRoom = true;
      this.$http.get("/hotels/reception/available-rooms").then((response) => {
        this.availableRooms = response.data.rooms || [];
      }).catch((error) => {
        var _a, _b;
        this.$message({
          type: "error",
          message: ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al cargar habitaciones disponibles"
        });
      }).finally(() => {
        this.loadingChangeRoom = false;
      });
    },
    onNewRoomSelected(roomId) {
      this.selectedNewRate = null;
      this.availableRates = [];
      if (!roomId)
        return;
      this.$http.get(`/hotels/rooms/${roomId}/rates`).then((response) => {
        this.availableRates = response.data.room_rates.map((roomRate) => ({
          id: roomRate.rate.id,
          description: roomRate.rate.description,
          price: roomRate.price
        }));
        console.log("Tarifas cargadas:", this.availableRates);
      }).catch((error) => {
        console.error("Error al cargar tarifas:", error);
        this.$message.error("Error al cargar las tarifas de la habitación");
      });
    },
    onRateChanged(rateId) {
      console.log("Tarifa cambiada:", rateId);
    },
    getSelectedRateDescription() {
      const rate = this.availableRates.find((r) => r.id === this.selectedNewRate);
      return rate ? rate.description : "";
    },
    getSelectedRatePrice() {
      const rate = this.availableRates.find((r) => r.id === this.selectedNewRate);
      return rate ? rate.price : 0;
    },
    confirmRoomChange() {
      if (!this.selectedRoom || !this.selectedRoom.rent) {
        this.$message.error("No se encontró la información del alquiler");
        return;
      }
      if (!this.selectedNewRoom) {
        this.$message.error("Debe seleccionar una nueva habitación");
        return;
      }
      if (!this.selectedNewRate) {
        this.$message.error("Debe seleccionar la tarifa para la nueva habitación");
        return;
      }
      const newRoom = this.availableRooms.find((room) => room.id === this.selectedNewRoom);
      const rateInfo = this.getSelectedRateDescription();
      const ratePrice = this.getSelectedRatePrice();
      let confirmMessage = `¿Está seguro de cambiar de ${this.selectedRoom.name} a ${newRoom == null ? void 0 : newRoom.name}?`;
      confirmMessage += `

Tarifa: ${rateInfo} (S/ ${ratePrice})`;
      if (this.changePreview) {
        confirmMessage += `
Consumido: ${this.changePreview.consumed} ${this.changePreview.unit}`;
        confirmMessage += `
Restante: ${this.changePreview.remaining} ${this.changePreview.unit}`;
      }
      this.$confirm(confirmMessage, "Confirmar cambio", {
        confirmButtonText: "Si, cambiar",
        cancelButtonText: "Cancelar",
        type: "warning"
      }).then(() => {
        this.loadingChangeRoom = true;
        const now = /* @__PURE__ */ new Date();
        const pad = (n) => String(n).padStart(2, "0");
        const payload = {
          new_room_id: this.selectedNewRoom,
          new_rate_id: this.selectedNewRate,
          change_date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
          change_time: `${pad(now.getHours())}:${pad(now.getMinutes())}`
        };
        this.$http.post(`/hotels/reception/${this.selectedRoom.rent.id}/change-room`, payload).then((response) => {
          if (response.data.success) {
            this.$message.success(response.data.message);
            this.showChangeRoomModal = false;
            this.searchRooms();
            this.$emit("refresh");
          } else {
            this.$message.error(response.data.message);
          }
        }).catch((error) => {
          var _a, _b;
          const msg = ((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al cambiar de habitación";
          this.$message.error(msg);
        }).finally(() => {
          this.loadingChangeRoom = false;
        });
      }).catch(() => {
      });
    },
    loadCleaners() {
      this.loadingCleaners = true;
      this.$http.get("/hotels/reception/cleaners").then((response) => {
        if (response.data.success) {
          this.cleaners = response.data.cleaners;
        }
      }).catch((error) => {
        this.$message.error("Error al cargar limpiadores");
      }).finally(() => {
        this.loadingCleaners = false;
      });
    },
    /** Todas las casillas marcadas: es el valor por defecto al asignar. */
    resetPlannedChecklist() {
      this.plannedChecklist = this.checklistPlan.flatMap(
        (sec) => sec.items.map((it) => `${sec.key}:${it.key}`)
      );
    },
    sectionKeys(sec) {
      return sec.items.map((it) => `${sec.key}:${it.key}`);
    },
    isSectionAllChecked(sec) {
      return this.sectionKeys(sec).every((k) => this.plannedChecklist.includes(k));
    },
    isSectionIndeterminate(sec) {
      const n = this.sectionKeys(sec).filter((k) => this.plannedChecklist.includes(k)).length;
      return n > 0 && n < sec.items.length;
    },
    toggleSection(sec, checked) {
      const keys = this.sectionKeys(sec);
      this.plannedChecklist = checked ? Array.from(/* @__PURE__ */ new Set([...this.plannedChecklist, ...keys])) : this.plannedChecklist.filter((k) => !keys.includes(k));
    },
    /** Cambiar la encargada de una limpieza en curso (se asignó a otra por error). */
    onReassignCleaner(room) {
      this.selectedRoom = room;
      this.reassignMode = true;
      this.selectedCleaner = null;
      this.cleaningNotes = "";
      this.showCleanerModal = true;
      this.loadCleaners();
    },
    confirmStartCleaning() {
      if (!this.selectedCleaner) {
        this.$message.warning("Por favor seleccione un limpiador");
        return;
      }
      if (this.reassignMode) {
        this.loadingStartCleaning = true;
        this.$http.post("/hotels/reception/reassign-cleaner", {
          room_id: this.selectedRoom.id,
          cleaner_id: this.selectedCleaner
        }).then(({ data }) => {
          if (data.success) {
            this.$message.success(data.message);
            this.showCleanerModal = false;
            this.searchRooms();
          } else {
            this.$message.error(data.message);
          }
        }).catch((error) => {
          this.$message.error(error.response && error.response.data && error.response.data.message || "No se pudo cambiar la encargada");
        }).finally(() => {
          this.loadingStartCleaning = false;
        });
        return;
      }
      this.loadingStartCleaning = true;
      const isPendingCleaning = this.selectedRoom.status === "LIMPIEZA" && !this.selectedRoom.has_cleaner_assigned;
      const endpoint = isPendingCleaning ? "/hotels/reception/assign-cleaner-start" : "/hotels/reception/start-cleaning";
      this.$http.post(endpoint, {
        room_id: this.selectedRoom.id,
        cleaner_id: this.selectedCleaner,
        notes: this.cleaningNotes || (isPendingCleaning ? "Limpieza asignada desde checkout" : "Limpieza rápida"),
        checklist: this.plannedChecklist
      }).then((response) => {
        if (response.data.success) {
          this.$message.success(response.data.message);
          this.showCleanerModal = false;
          if (isPendingCleaning) {
            this.selectedRoom.has_cleaner_assigned = true;
            this.items = this.items.map((r) => {
              if (r.id === this.selectedRoom.id) {
                return { ...r, has_cleaner_assigned: true };
              }
              return r;
            });
          } else {
            this.searchRooms();
          }
          this.$emit("refresh");
        } else {
          this.$message.error(response.data.message);
        }
      }).catch((error) => {
        this.$message.error("Error al iniciar la limpieza");
      }).finally(() => {
        this.loadingStartCleaning = false;
      });
    },
    async fetchPaymentTables() {
      try {
        const { data } = await this.$http.get("/hotels/reception/tables");
        this.paymentMethodTypes = data.payment_method_types || [];
        this.paymentDestinations = data.payment_destinations || [];
      } catch (error) {
        this.paymentMethodTypes = [];
        this.paymentDestinations = [];
      }
    },
    getDefaultPaymentValues() {
      const method = this.paymentMethodTypes && this.paymentMethodTypes.length ? this.paymentMethodTypes[0].id : null;
      let destination = null;
      if (this.paymentDestinations && this.paymentDestinations.length) {
        const cash = _.find(this.paymentDestinations, { id: "cash" });
        destination = cash ? cash.id : this.paymentDestinations[0].id;
      }
      return { method, destination };
    },
    clearPaymentForm() {
      const { method, destination } = this.getDefaultPaymentValues();
      this.paymentForm = {
        received: 0,
        change: 0,
        payment_method_type_id: method,
        payment_destination_id: destination,
        reference: ""
      };
    },
    calculateChange() {
      const received = parseFloat(this.paymentForm.received) || 0;
      const totalDebt = parseFloat(this.currentRoomDebt) || 0;
      this.paymentForm.change = received - totalDebt;
    },
    getPaymentSummaryClass() {
      const change = parseFloat(this.paymentForm.change) || 0;
      return change >= 0 ? "payment-success" : "payment-warning";
    },
    getPaymentMessage() {
      const change = parseFloat(this.paymentForm.change) || 0;
      if (change > 0)
        return "Vuelto";
      if (change < 0)
        return "Falta dinero";
      return "Pago exacto";
    },
    async onAdvancePayment(room) {
      this.selectedRoom = room;
      if (!this.paymentMethodTypes.length || !this.paymentDestinations.length) {
        await this.fetchPaymentTables();
      }
      this.clearPaymentForm();
      this.calculateChange();
      this.showOccupiedOptionsModal = false;
      this.showAdvancePaymentModal = true;
    },
    async confirmAdvancePayment() {
      var _a, _b;
      if (!this.selectedRoom || !this.selectedRoom.rent) {
        this.$message.error("No se encontró información de la habitación");
        return;
      }
      const receivedAmount = parseFloat(this.paymentForm.received) || 0;
      if (receivedAmount <= 0) {
        this.$message.warning("Ingrese un monto mayor a cero");
        return;
      }
      try {
        this.loadingAdvancePayment = true;
        const payload = {
          hotel_rent_id: this.selectedRoom.rent.id,
          amount: receivedAmount,
          // monto completo recibido
          payment_method_type_id: this.paymentForm.payment_method_type_id,
          payment_destination_id: this.paymentForm.payment_destination_id,
          reference: this.paymentForm.reference,
          received: this.paymentForm.received,
          change: this.paymentForm.change
        };
        const response = await this.$http.post(
          `/hotels/reception/${this.selectedRoom.rent.id}/rent/save-payment`,
          payload
        );
        if (response.data.success) {
          this.$message.success(response.data.message || "Pago guardado correctamente");
          this.showAdvancePaymentModal = false;
          this.clearPaymentForm();
          this.searchRooms();
        } else {
          this.$message.error(response.data.message || "No se pudo registrar el pago");
        }
      } catch (error) {
        this.$message.error(((_b = (_a = error.response) == null ? void 0 : _a.data) == null ? void 0 : _b.message) || "Error al registrar el pago");
      } finally {
        this.loadingAdvancePayment = false;
      }
    },
    onDeleteRecord(room) {
      this.$confirm(`¿Está seguro de eliminar el registro de la habitación ${room.name}? Esta acción no se puede deshacer.`, "Atención", {
        confirmButtonText: "Si, eliminar",
        cancelButtonText: "No, cancelar",
        type: "warning"
      }).then(() => {
        var _a;
        this.loading = true;
        this.$http.delete(`/hotels/rooms/${(_a = room.rent) == null ? void 0 : _a.id}/delete-record`).then((response) => {
          this.$message({
            type: "success",
            message: response.data.message || "Registro eliminado exitosamente"
          });
          this.showOccupiedOptionsModal = false;
          this.searchRooms();
        }).catch((error) => {
          var _a2, _b;
          this.$message({
            type: "error",
            message: ((_b = (_a2 = error.response) == null ? void 0 : _a2.data) == null ? void 0 : _b.message) || "Error al eliminar el registro"
          });
        }).finally(() => {
          this.loading = false;
        });
      }).catch(() => {
      });
    }
  }
};
var _sfc_render = function render7() {
  var _a, _b, _c2, _d, _e, _f, _g;
  var _vm = this, _c = _vm._self._c;
  return _c("div", [_c("div", { staticClass: "page-header pe-0" }, [_c("h2", [_c("a", { attrs: { "href": "/hotels/reception" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-building-skyscraper", staticStyle: { "margin-top": "-5px" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M5 21v-14l8 -4v18" } }), _c("path", { attrs: { "d": "M19 21v-10l-6 -4" } }), _c("path", { attrs: { "d": "M9 9l0 .01" } }), _c("path", { attrs: { "d": "M9 12l0 .01" } }), _c("path", { attrs: { "d": "M9 15l0 .01" } }), _c("path", { attrs: { "d": "M9 18l0 .01" } })])])]), _vm._m(0), _c("div", { staticClass: "right-wrapper pull-right" }, [_c("div", { staticClass: "btn-group flex-wrap dropdown" }, [_vm._m(1), _c("div", { staticClass: "dropdown-menu", staticStyle: { "position": "absolute", "will-change": "transform", "top": "0px", "left": "0px", "transform": "translate3d(0px, 42px, 0px)" }, attrs: { "role": "menu", "x-placement": "bottom-start" } }, [_c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickExport();
  } } }, [_vm._v("Reporte recepción")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.clickExportCleaning();
  } } }, [_vm._v("Reporte limpieza")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.openOccupiedSummary();
  } } }, [_vm._v("Habitaciones ocupadas")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.$refs.extras.openDebtors();
  } } }, [_vm._v("Reporte de deudores")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.$refs.extras.openGuestBookDialog();
  } } }, [_vm._v("Libro de huéspedes")]), _c("a", { staticClass: "dropdown-item text-1", attrs: { "href": "#" }, on: { "click": function($event) {
    $event.preventDefault();
    return _vm.$refs.extras.openOccupancy();
  } } }, [_vm._v("Estadística de ocupación")])])])])]), _c("ReceptionExtras", { ref: "extras" }), _c("div", { staticClass: "card tab-content-default row-new mb-0" }, [_c("div", { staticClass: "card-body" }, [_c("div", { staticClass: "row" }, [_c("div", { staticClass: "col-md-3 col-sm-12 pb-2" }, [_c("el-select", { attrs: { "disabled": _vm.loading, "clearable": "", "placeholder": "Ubicación" }, on: { "change": _vm.searchRooms }, model: { value: _vm.hotel_floor_id, callback: function($$v) {
    _vm.hotel_floor_id = $$v;
  }, expression: "hotel_floor_id" } }, _vm._l(_vm.floors, function(f) {
    return _c("el-option", { key: f.id, attrs: { "label": f.description, "value": f.id } });
  }), 1)], 1), _c("div", { staticClass: "col-md-4 col-sm-12 pb-2" }, [_c("el-input", { staticStyle: { "width": "100%" }, attrs: { "clearable": "", "autocomplete": "off", "name": "room-search", "placeholder": "Buscar habitación", "prefix-icon": "el-icon-search" }, on: { "input": _vm.searchRooms }, model: { value: _vm.hotel_name_room, callback: function($$v) {
    _vm.hotel_name_room = $$v;
  }, expression: "hotel_name_room" } })], 1), _c("div", { staticClass: "col-md-3 col-sm-12 pb-2 text-end ms-auto" }, [_c("el-select", { class: ["status-select", "status-select-" + (_vm.hotel_status_room || "all")], staticStyle: { "width": "100%" }, attrs: { "disabled": _vm.loading, "clearable": "", "placeholder": "Estado", "popper-class": "status-select-dropdown" }, on: { "change": _vm.onFilterByStatus, "clear": function($event) {
    return _vm.onFilterByStatus("");
  } }, model: { value: _vm.hotel_status_room, callback: function($$v) {
    _vm.hotel_status_room = $$v;
  }, expression: "hotel_status_room" } }, _vm._l(_vm.statusOptions, function(opt) {
    return _c("el-option", { key: opt.value, attrs: { "label": `${opt.label} (${opt.count})`, "value": opt.value } }, [_c("span", { staticClass: "status-opt-dot", style: { background: opt.color } }), _c("span", { staticClass: "status-opt-label" }, [_vm._v(_vm._s(opt.label))]), _c("span", { staticClass: "status-count-badge" }, [_vm._v(_vm._s(opt.count))])]);
  }), 1)], 1)]), _c("div", { staticClass: "room-container mt-3" }, _vm._l(_vm.filteredItems, function(ro) {
    var _a2, _b2;
    return _c("div", { key: ro.id, staticClass: "card hotel-rooms m-0" }, [_c("el-card", { staticClass: "room-el-card", class: _vm.onGetColorStatus(ro), attrs: { "shadow": "never" } }, [_vm.showsReservationsChip(ro) && !_vm.showsRing(ro) ? _c("div", { staticClass: "reservations-count-chip", class: { "chip-on-reserved": ro.is_active_reservation }, style: !ro.has_reservation || ro.status !== "DISPONIBLE" ? "margin-top:40px;" : "", attrs: { "title": `${ro.reservations_count} reserva${ro.reservations_count === 1 ? "" : "s"} vigente${ro.reservations_count === 1 ? "" : "s"} — clic para ver detalle` }, on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.onOpenReservationsList(ro);
    } } }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("rect", { attrs: { "x": "3", "y": "4", "width": "18", "height": "18", "rx": "2", "ry": "2" } }), _c("line", { attrs: { "x1": "16", "y1": "2", "x2": "16", "y2": "6" } }), _c("line", { attrs: { "x1": "8", "y1": "2", "x2": "8", "y2": "6" } }), _c("line", { attrs: { "x1": "3", "y1": "10", "x2": "21", "y2": "10" } })]), _c("span", { staticClass: "reservations-count-num", staticStyle: { "color": "black!important" } }, [_vm._v(_vm._s(ro.reservations_count))])]) : _vm._e(), _c("div", { staticClass: "card-rent" }, [_c("span", { staticClass: "text-muted", staticStyle: { "text-transform": "uppercase" } }, [_vm._v(_vm._s((_a2 = ro.category) == null ? void 0 : _a2.description))]), _c("h2", { staticClass: "mt-0" }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-door", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "32", "height": "32", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 12v.01" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M6 21v-16a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v16" } })]), _c("b", [_vm._v(_vm._s(ro.name))])]), ro.description ? _c("p", { staticClass: "description" }, [_vm._v(_vm._s(ro.description))]) : _vm._e(), ro.status === "LIMPIEZA" ? [ro.rent && ro.rent.customer ? _c("div", { staticClass: "cleaning-with-guest" }, [_c("p", { staticClass: "mb-1" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "18", "height": "18", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" } })]), _c("strong", [_vm._v(_vm._s(ro.rent.customer.name))]), _c("span", { staticClass: "badge badge-warning ml-2", staticStyle: { "margin-left": "6px" } }, [_vm._v("Limpieza rápida")])])]) : _vm._e(), _vm.canManageCleaning && !ro.has_cleaner_assigned ? _c("el-button", { staticClass: "btn btn-block btn-info w-100", attrs: { "disabled": _vm.loading, "loading": _vm.loading, "title": "Asignar limpiador" }, on: { "click": function($event) {
      return _vm.onAssignCleaner(ro);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } })]), _vm._v(" Asignar Limpiador ")]) : _vm.canManageCleaning && ro.has_cleaner_assigned ? _c("el-button", { staticClass: "btn btn-block btn-info w-100", attrs: { "disabled": _vm.loading, "loading": _vm.loading, "title": "Finalizar limpieza" }, on: { "click": function($event) {
      return _vm.onFinalizeClean(ro);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-spray", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 10m0 2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M6 10v-4a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v4" } }), _c("path", { attrs: { "d": "M15 7h.01" } }), _c("path", { attrs: { "d": "M18 9h.01" } }), _c("path", { attrs: { "d": "M18 5h.01" } }), _c("path", { attrs: { "d": "M21 3h.01" } }), _c("path", { attrs: { "d": "M21 7h.01" } }), _c("path", { attrs: { "d": "M21 11h.01" } }), _c("path", { attrs: { "d": "M10 7h1" } })]), _vm._v(" Finalizar limpieza ")]) : _vm._e(), ro.has_cleaner_assigned && ro.cleaner_name && _vm.userType !== "limpiador" ? _c("div", { staticClass: "cleaner-who" }, [_vm._v(" Limpia: "), _c("strong", [_vm._v(_vm._s(ro.cleaner_name))]), _vm.userType === "admin" ? _c("a", { staticClass: "cleaner-who__change", attrs: { "href": "#" }, on: { "click": function($event) {
      $event.preventDefault();
      $event.stopPropagation();
      return _vm.onReassignCleaner(ro);
    } } }, [_vm._v("Cambiar")]) : _vm._e()]) : !ro.has_cleaner_assigned ? _c("div", { staticClass: "text-center cleaner-waiting" }, [_c("small", [_vm._v("Esperando asignación de limpiador...")])]) : _vm._e()] : _vm._e(), ro.status === "MANTENIMIENTO" ? [_c("h4", { staticClass: "text-center mb-0", staticStyle: { "color": "#ff1500 !important" } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-tool", staticStyle: { "color": "#ff1500 !important" }, attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 10h3v-3l-3.5 -3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1 -3 3l-6 -6a6 6 0 0 1 -8 -8l3.5 3.5" } })]), _c("b", { staticStyle: { "color": "#ff1500 !important" } }, [_vm._v("En mantenimiento:")])]), _c("p", { staticClass: "text-center" }, [_vm._v("Debe cambiar el estado a "), _c("b", [_vm._v("Disponible")]), _vm._v(" en el módulo Habitaciones.")])] : _vm._e(), ro.status === "OCUPADO" || ro.is_active_reservation && ro.status === "DISPONIBLE" ? [_c("div", [_c("p", [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" } })]), _c("span", {}, [_vm._v(_vm._s(ro.rent.customer.name))]), ro.rent.customer.person_type && ro.rent.customer.person_type_id ? _c("span", { staticClass: "customer-type-badge ml-2", staticStyle: { "height": "100%", "margin-left": "10px" } }, [_vm._v(" " + _vm._s((_b2 = ro.rent.customer.person_type) == null ? void 0 : _b2.description) + " ")]) : _vm._e()]), _c("div", { staticClass: "room-top-right-elements" }, [_vm.showsReservationsChip(ro) && _vm.showsRing(ro) ? _c("div", { staticClass: "reservations-count-chip chip-inline", attrs: { "title": `${ro.reservations_count} reserva${ro.reservations_count === 1 ? "" : "s"} vigente${ro.reservations_count === 1 ? "" : "s"} — clic para ver detalle` }, on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.onOpenReservationsList(ro);
    } } }, [_c("svg", { attrs: { "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("rect", { attrs: { "x": "3", "y": "4", "width": "18", "height": "18", "rx": "2", "ry": "2" } }), _c("line", { attrs: { "x1": "16", "y1": "2", "x2": "16", "y2": "6" } }), _c("line", { attrs: { "x1": "8", "y1": "2", "x2": "8", "y2": "6" } }), _c("line", { attrs: { "x1": "3", "y1": "10", "x2": "21", "y2": "10" } })]), _c("span", { staticClass: "reservations-count-num", staticStyle: { "color": "black!important" } }, [_vm._v(_vm._s(ro.reservations_count))])]) : _vm._e(), ro.rent ? _c("room-countdown", { attrs: { "rent": ro.rent } }) : _vm._e(), ro.rent && ro.rent.notes ? _c("button", { staticClass: "observations-indicator", attrs: { "type": "button", "title": "Ver observaciones" }, on: { "click": function($event) {
      $event.stopPropagation();
      return _vm.onViewEditObservations(ro);
    } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "16", "height": "16", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("circle", { attrs: { "cx": "12", "cy": "12", "r": "10" } }), _c("path", { attrs: { "d": "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" } }), _c("line", { attrs: { "x1": "12", "y1": "17", "x2": "12.01", "y2": "17" } })])]) : _vm._e()], 1)]), ro.rent && (ro.rent.output_date || ro.rent.license_plate) ? _c("div", { staticClass: "stay-dates-row" }, [ro.rent.license_plate ? _c("span", { staticClass: "license-plate-display" }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "15", "height": "15", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("circle", { attrs: { "cx": "7", "cy": "17", "r": "2" } }), _c("circle", { attrs: { "cx": "17", "cy": "17", "r": "2" } }), _c("path", { attrs: { "d": "M5 17h-2v-6l2 -5h9l4 5h1a2 2 0 0 1 2 2v4h-2m-4 0h-6m-6 -6h15m-6 0v-5" } })]), _vm._v(" " + _vm._s(String(ro.rent.license_plate).toUpperCase()) + " ")]) : _vm._e(), ro.rent.output_date ? _c("span", { class: ["stay-date", "stay-out", "stay-out--" + _vm.stayOut(ro.rent).kind], attrs: { "title": "Salida: " + _vm.formatStayDate(ro.rent.output_date) + (ro.rent.output_time ? " " + String(ro.rent.output_time).slice(0, 5) : "") } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "14", "height": "14", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" } }), _c("path", { attrs: { "d": "M16 3v4" } }), _c("path", { attrs: { "d": "M8 3v4" } }), _c("path", { attrs: { "d": "M4 11h16" } })]), _c("b", [_vm._v(_vm._s(_vm.stayOut(ro.rent).text))])]) : _vm._e()]) : _vm._e(), _c("div", { staticClass: "row", staticStyle: { "margin-right": "0px", "margin-left": "0px", "margin-top": "auto" } }, [_c("div", { class: ["col-12", "room-actions-right", {
      "has-debt": (ro.status !== "DISPONIBLE" || ro.is_active_reservation) && _vm.getRoomDebt(ro) > 0
    }], staticStyle: { "padding-left": "0px", "padding-right": "0px", "position": "relative" } }, [(ro.status !== "DISPONIBLE" || ro.is_active_reservation) && _vm.getRoomDebt(ro) > 0 ? _c("span", { staticClass: "debt-indicator-btn", staticStyle: { "background": "#ffffff !important", "border": "2px solid #dc2626 !important", "color": "#dc2626 !important" } }, [_c("svg", { staticClass: "debt-wallet-icon", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "20", "height": "20", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M17 8v-3a1 1 0 0 0 -1 -1h-10a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1 -1 1h-12a2 2 0 0 1 -2 -2v-12" } }), _c("path", { attrs: { "d": "M20 12v4h-4a2 2 0 0 1 0 -4h4" } })]), _c("span", { staticClass: "debt-text", staticStyle: { "color": "#dc2626 !important" } }, [_vm._v("Debe: " + _vm._s(_vm.getFormattedDebt(ro)))])]) : _vm._e(), ro.is_active_reservation ? _c("button", { staticClass: "btn btn-block btn-success px-0 py-2 w-100", staticStyle: { "color": "black !important" }, attrs: { "title": "Hacer check-in" }, on: { "click": function($event) {
      return _vm.onCheckIn(ro);
    } } }, [_vm._v("Reservado "), _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-user-check", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M6 21v-2a4 4 0 0 1 4 -4h4" } }), _c("path", { attrs: { "d": "M15 19l2 2l4 -4" } })])]) : _c("button", { class: [
      "btn btn-block px-0 py-2 w-100",
      ro.rent && ro.rent.rental_period_type === "month" ? "btn-secondary" : "btn-danger"
    ], style: ro.rent && ro.rent.rental_period_type === "month" ? "background-color: white !important; color: #6c757d !important; border: 1px solid #6c757d !important;" : "background-color: white !important; color: black !important; border-color: white !important;", attrs: { "title": "Opciones de habitación ocupada" }, on: { "click": function($event) {
      return _vm.showOccupiedModalWithDebug(ro);
    } } }, [_vm._v("Ocupado "), _c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-door-exit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M13 12v.01" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h7.5m2.5 10.5v7.5" } }), _c("path", { attrs: { "d": "M14 7h7m-3 -3l3 3l-3 3" } })])]), _c("button", { staticClass: "btn btn-products-room py-2", attrs: { "title": "Agregar productos", "data-toggle": "tooltip" }, on: { "click": function($event) {
      return _vm.onGoToAddProducts(ro);
    } } }, [_c("svg", { attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "22", "height": "22", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 21l18 0" } }), _c("path", { attrs: { "d": "M3 7v1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1m0 1a3 3 0 0 0 6 0v-1h-18l2 -4h14l2 4" } }), _c("path", { attrs: { "d": "M5 21l0 -10.15" } }), _c("path", { attrs: { "d": "M19 21l0 -10.15" } }), _c("path", { attrs: { "d": "M9 21v-4a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v4" } })])])])])] : _vm._e(), ro.status === "DISPONIBLE" && !ro.is_active_reservation && _vm.canManageRooms ? _c("el-button", { staticClass: "btn btn-block btn-success w-100", staticStyle: { "margin-top": "27px" }, on: { "click": function($event) {
      return _vm.onToRent(ro);
    } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-door-enter", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("g", { attrs: { "transform": "scale(-1 1) translate(-24 0)" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M13 12v.01" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h6m4 10.5v7.5" } }), _c("path", { attrs: { "d": "M21 7h-7m3 -3l-3 3l3 3" } })])]), ro.status === "DISPONIBLE" ? _c("span", [_vm._v("Disponible")]) : ro.status === "OCUPADO" && ro.has_reservation ? _c("span", [_vm._v("Reservar (Checkout futuro)")]) : _vm._e()]) : _vm._e()], 2)])], 1);
  }), 0)])]), _c("ModalRoomRates", { attrs: { "room": _vm.room, "visible": _vm.openModalRoomRates }, on: { "update:visible": function($event) {
    _vm.openModalRoomRates = $event;
  }, "onAddRoomRate": _vm.onAddRoomRate, "onDeleteRate": _vm.onDeleteRate } }), _c("ExtendTimeRoom", { attrs: { "room": _vm.roomToExtend, "visible": _vm.openDialogExtendTimeRoom }, on: { "update:visible": function($event) {
    _vm.openDialogExtendTimeRoom = $event;
  }, "onRefresh": _vm.onRefresh } }), _c("el-dialog", { attrs: { "title": _vm.occupiedTitle, "visible": _vm.occupied.visible, "width": "960px", "custom-class": "occupied-summary-dialog", "append-to-body": "" }, on: { "update:visible": function($event) {
    return _vm.$set(_vm.occupied, "visible", $event);
  } } }, [_c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.occupied.loading, expression: "occupied.loading" }] }, [_c("div", { staticClass: "occupied-toolbar mb-2" }, [_c("el-radio-group", { attrs: { "size": "small" }, on: { "change": function($event) {
    return _vm.loadOccupiedSummary(_vm.occupied.mode);
  } }, model: { value: _vm.occupied.mode, callback: function($$v) {
    _vm.$set(_vm.occupied, "mode", $$v);
  }, expression: "occupied.mode" } }, [_c("el-radio-button", { attrs: { "label": "current" } }, [_vm._v("Ocupadas ahora")]), _c("el-radio-button", { attrs: { "label": "cash" } }, [_vm._v("Desde apertura de caja")]), _c("el-radio-button", { attrs: { "label": "dates" } }, [_vm._v("Por fechas")])], 1), _c("el-button", { attrs: { "size": "small", "type": "primary", "icon": "el-icon-printer" }, on: { "click": _vm.previewOccupiedPdf } }, [_vm._v("Previsualizar PDF")])], 1), _vm.occupied.mode === "dates" ? _c("div", { staticClass: "occupied-dates mb-2" }, [_c("div", [_c("label", { staticClass: "small text-muted d-block mb-0" }, [_vm._v("Fecha inicio")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": false, "size": "small", "placeholder": "Fecha inicio" }, on: { "change": function($event) {
    return _vm.loadOccupiedSummary("dates");
  } }, model: { value: _vm.occupied.date_start, callback: function($$v) {
    _vm.$set(_vm.occupied, "date_start", $$v);
  }, expression: "occupied.date_start" } })], 1), _c("div", [_c("label", { staticClass: "small text-muted d-block mb-0" }, [_vm._v("Fecha término")]), _c("el-date-picker", { attrs: { "type": "date", "value-format": "yyyy-MM-dd", "format": "dd/MM/yyyy", "clearable": false, "size": "small", "placeholder": "Fecha término" }, on: { "change": function($event) {
    return _vm.loadOccupiedSummary("dates");
  } }, model: { value: _vm.occupied.date_end, callback: function($$v) {
    _vm.$set(_vm.occupied, "date_end", $$v);
  }, expression: "occupied.date_end" } })], 1)]) : _vm._e(), _c("p", { staticClass: "mb-2 text-muted" }, [_vm.occupied.mode === "current" ? [_vm._v("Todas las habitaciones ocupadas en este momento, entren el día que entren (pagadas y con deuda).")] : _vm.occupied.mode === "dates" ? [_vm._v("Ingresos del " + _vm._s(_vm.occupied.since))] : [_vm._v("Desde " + _vm._s(_vm.occupied.since)), !_vm.occupied.has_cash ? _c("span", [_vm._v(" (no tiene caja abierta: se muestra el día de hoy)")]) : _vm._e()]], 2), _c("el-table", { attrs: { "data": _vm.occupied.rows, "size": "mini", "border": "", "max-height": "460", "empty-text": _vm.occupied.mode === "current" ? "No hay habitaciones ocupadas" : "Sin habitaciones en este periodo" } }, [_c("el-table-column", { attrs: { "prop": "room", "label": "Hab.", "width": "70" } }), _c("el-table-column", { attrs: { "label": "Huésped", "min-width": "180" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.customer)), _c("div", { staticClass: "text-muted small" }, [_vm._v(_vm._s(row.number))])];
  } }]) }), _c("el-table-column", { attrs: { "prop": "input", "label": "Ingreso", "width": "125" } }), _c("el-table-column", { attrs: { "label": "Días", "width": "60", "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.days_in === 0 ? "Hoy" : row.days_in))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Estado", "width": "95" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": row.in_house ? "" : "info" } }, [_vm._v(_vm._s(row.in_house ? "En curso" : "Salió"))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "Importe", "width": "85", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.total.toFixed(2)))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Pagado", "width": "85", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_vm._v(_vm._s(row.paid.toFixed(2)))];
  } }]) }), _c("el-table-column", { attrs: { "label": "Debe", "width": "80", "align": "right" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("b", { class: row.debt > 0 ? "text-danger" : "" }, [_vm._v(_vm._s(row.debt.toFixed(2)))])];
  } }]) }), _c("el-table-column", { attrs: { "label": "", "width": "90", "align": "center" }, scopedSlots: _vm._u([{ key: "default", fn: function({ row }) {
    return [_c("el-tag", { attrs: { "size": "mini", "type": row.is_paid ? "success" : "danger", "effect": "dark" } }, [_vm._v(_vm._s(row.is_paid ? "Pagado" : "Debe"))])];
  } }]) })], 1), _vm.occupied.totals ? _c("div", { staticClass: "mt-2 text-end" }, [_vm._v(" " + _vm._s(_vm.occupied.totals.rooms) + " habitación(es) · " + _vm._s(_vm.occupied.totals.paid_rooms) + " pagadas · Importe S/ " + _vm._s(_vm.occupied.totals.total.toFixed(2)) + " · Pagado S/ " + _vm._s(_vm.occupied.totals.paid.toFixed(2)) + " · "), _c("b", { staticClass: "text-danger" }, [_vm._v("Debe S/ " + _vm._s(_vm.occupied.totals.debt.toFixed(2)))])]) : _vm._e()], 1)]), _c("reception-export", { attrs: { "showDialog": _vm.showExportDialog, "user-type": _vm.userType, "establishment-id": _vm.establishmentId }, on: { "update:showDialog": function($event) {
    _vm.showExportDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showExportDialog = $event;
  } } }), _c("cleaning-export", { attrs: { "showDialog": _vm.showCleaningExportDialog, "user-type": _vm.userType, "establishment-id": _vm.establishmentId }, on: { "update:showDialog": function($event) {
    _vm.showCleaningExportDialog = $event;
  }, "update:show-dialog": function($event) {
    _vm.showCleaningExportDialog = $event;
  } } }), _c("el-dialog", { attrs: { "title": _vm.selectedRoom ? `Opciones - Habitación ${_vm.selectedRoom.name}` : "Opciones de habitación ocupada", "visible": _vm.showOccupiedOptionsModal, "width": "600px", "close-on-click-modal": false }, on: { "update:visible": function($event) {
    _vm.showOccupiedOptionsModal = $event;
  } } }, [_c("div", { staticClass: "occupied-options-grid" }, [_c("button", { staticClass: "btn btn-primary occupied-option-btn", on: { "click": function($event) {
    return _vm.onGoToCheckout(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-door-exit", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M13 12v.01" } }), _c("path", { attrs: { "d": "M3 21h18" } }), _c("path", { attrs: { "d": "M5 21v-16a2 2 0 0 1 2 -2h7.5m2.5 10.5v7.5" } }), _c("path", { attrs: { "d": "M14 7h7m-3 -3l3 3l-3 3" } })]), _vm._v(" Checkout ")]), _vm.canManageRooms ? _c("button", { staticClass: "btn btn-info occupied-option-btn", on: { "click": function($event) {
    return _vm.onQuickClean(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-spray", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 10m0 2a2 2 0 0 1 2 -2h4a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2z" } }), _c("path", { attrs: { "d": "M6 10v-4a1 1 0 0 1 1 -1h2a1 1 0 0 1 1 1v4" } }), _c("path", { attrs: { "d": "M15 7h.01" } }), _c("path", { attrs: { "d": "M18 9h.01" } }), _c("path", { attrs: { "d": "M18 5h.01" } }), _c("path", { attrs: { "d": "M21 3h.01" } }), _c("path", { attrs: { "d": "M21 7h.01" } }), _c("path", { attrs: { "d": "M21 11h.01" } }), _c("path", { attrs: { "d": "M10 7h1" } })]), _vm._v(" Limpieza rápida ")]) : _vm._e(), _vm.canManageRooms ? _c("button", { staticClass: "btn btn-warning occupied-option-btn", on: { "click": function($event) {
    return _vm.ShowDialogExtendTimeRoom(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-clock", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0" } }), _c("path", { attrs: { "d": "M12 7v5l3 3" } })]), _vm._v(" Extender estadía ")]) : _vm._e(), _vm.canManageRooms ? _c("button", { staticClass: "btn btn-secondary occupied-option-btn", on: { "click": function($event) {
    return _vm.onViewEditObservations(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-file-text", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M14 3v4a1 1 0 0 0 1 1h4" } }), _c("path", { attrs: { "d": "M17 21h-10a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2h7l5 5v11a2 2 0 0 1 -2 2z" } }), _c("path", { attrs: { "d": "M9 9l1 0" } }), _c("path", { attrs: { "d": "M9 13l6 0" } }), _c("path", { attrs: { "d": "M9 17l6 0" } })]), _vm._v(" Ver/editar observaciones ")]) : _vm._e(), _vm.canManageRooms ? _c("button", { staticClass: "btn btn-success occupied-option-btn", on: { "click": function($event) {
    return _vm.onChangeRoom(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-arrows-exchange", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M7 10h10l-3 -3m0 6l3 3" } }), _c("path", { attrs: { "d": "M17 14h-10l3 3m0 -6l-3 -3" } })]), _vm._v(" Cambiar de habitación ")]) : _vm._e(), _vm.canManageRooms ? _c("button", { staticClass: "btn btn-primary occupied-option-btn", on: { "click": function($event) {
    return _vm.onAdvancePayment(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-cash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("rect", { attrs: { "x": "7", "y": "9", "width": "14", "height": "10", "rx": "2" } }), _c("circle", { attrs: { "cx": "14", "cy": "14", "r": "2" } }), _c("path", { attrs: { "d": "M17 9v-2a2 2 0 0 0 -2 -2h-10a2 2 0 0 0 -2 2v6a2 2 0 0 0 2 2h2" } })]), _vm._v(" Adelanto de pago ")]) : _vm._e(), _vm.canManageRooms && _vm.selectedRoom && _vm.selectedRoom.rent ? _c("button", { staticClass: "btn btn-info occupied-option-btn", on: { "click": function($event) {
    return _vm.onEditGuests(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-users-plus", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M5 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" } }), _c("path", { attrs: { "d": "M3 21v-2a4 4 0 0 1 4 -4h4c.96 0 1.84 .338 2.53 .901" } }), _c("path", { attrs: { "d": "M16 3.13a4 4 0 0 1 0 7.75" } }), _c("path", { attrs: { "d": "M16 19h6" } }), _c("path", { attrs: { "d": "M19 16v6" } })]), _vm._v(" Editar / agregar familiares ")]) : _vm._e(), _vm.selectedRoom && _vm.selectedRoom.rent ? _c("button", { staticClass: "btn btn-dark occupied-option-btn", on: { "click": function($event) {
    return _vm.onRegistrationCard(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-signature", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M3 17c3.333 -3.333 5 -6 5 -8c0 -3 -1 -3 -2 -3s-2.032 1.085 -2 3c.034 2.048 1.658 4.877 2.5 6c1.5 2 2.5 2.5 3.5 1l2 -3c.333 2.667 1.333 4 3 4c.53 0 2.639 -2 3 -2c.517 0 1.517 .667 3 2" } })]), _vm._v(" Ficha de registro (firma) ")]) : _vm._e(), _vm.canManageRooms ? _c("button", { staticClass: "btn btn-danger occupied-option-btn", on: { "click": function($event) {
    return _vm.onDeleteRecord(_vm.selectedRoom);
  } } }, [_c("svg", { staticClass: "icon icon-tabler icons-tabler-outline icon-tabler-trash", attrs: { "xmlns": "http://www.w3.org/2000/svg", "width": "24", "height": "24", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "stroke": "none", "d": "M0 0h24v24H0z", "fill": "none" } }), _c("path", { attrs: { "d": "M4 7l16 0" } }), _c("path", { attrs: { "d": "M10 11l0 6" } }), _c("path", { attrs: { "d": "M14 11l0 6" } }), _c("path", { attrs: { "d": "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" } }), _c("path", { attrs: { "d": "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" } })]), _vm._v(" Eliminar registro ")]) : _vm._e()])]), _c("el-dialog", { attrs: { "title": "Cambiar de habitación", "visible": _vm.showChangeRoomModal, "width": "500px", "close-on-click-modal": false }, on: { "update:visible": function($event) {
    _vm.showChangeRoomModal = $event;
  } } }, [_c("div", { staticClass: "change-room-container" }, [_c("div", { staticClass: "current-room-info" }, [_c("h4", [_vm._v("Habitación actual:")]), _c("div", { staticClass: "room-details" }, [_c("strong", [_vm._v(_vm._s((_a = _vm.selectedRoom) == null ? void 0 : _a.name))]), _vm._v(" - " + _vm._s((_c2 = (_b = _vm.selectedRoom) == null ? void 0 : _b.category) == null ? void 0 : _c2.description) + " ")]), _c("div", { staticClass: "customer-info" }, [_c("small", [_vm._v("Cliente: " + _vm._s((_f = (_e = (_d = _vm.selectedRoom) == null ? void 0 : _d.rent) == null ? void 0 : _e.customer) == null ? void 0 : _f.name))])])]), _c("div", { staticClass: "new-room-selection" }, [_c("h4", [_vm._v("Seleccionar nueva habitación:")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Buscar habitación disponible...", "filterable": "", "clearable": "", "loading": _vm.loadingChangeRoom }, on: { "change": _vm.onNewRoomSelected }, model: { value: _vm.selectedNewRoom, callback: function($$v) {
    _vm.selectedNewRoom = $$v;
  }, expression: "selectedNewRoom" } }, _vm._l(_vm.availableRooms, function(room) {
    var _a2, _b2;
    return _c("el-option", { key: room.id, attrs: { "label": `${room.name} - ${((_a2 = room.category) == null ? void 0 : _a2.description) || ""}`, "value": room.id } }, [_c("div", { staticClass: "room-option" }, [_c("span", { staticClass: "room-name" }, [_vm._v(_vm._s(room.name))]), _c("span", { staticClass: "room-category" }, [_vm._v(_vm._s(((_b2 = room.category) == null ? void 0 : _b2.description) || ""))])])]);
  }), 1), _vm.selectedNewRoom ? _c("div", { staticClass: "rate-selection" }, [_c("h4", [_vm._v("Seleccionar tarifa:")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccionar tarifa..." }, on: { "change": _vm.onRateChanged }, model: { value: _vm.selectedNewRate, callback: function($$v) {
    _vm.selectedNewRate = $$v;
  }, expression: "selectedNewRate" } }, _vm._l(_vm.availableRates, function(rate) {
    return _c("el-option", { key: rate.id, attrs: { "label": `${rate.description} - S/ ${rate.price}`, "value": rate.id } }, [_c("div", { staticClass: "rate-option" }, [_c("span", { staticClass: "rate-name" }, [_vm._v(_vm._s(rate.description))]), _c("span", { staticClass: "rate-price" }, [_vm._v("S/ " + _vm._s(rate.price))])])]);
  }), 1), _vm.selectedNewRate ? _c("div", { staticClass: "rate-preview" }, [_c("small", [_c("strong", [_vm._v("Tarifa seleccionada:")]), _vm._v(" " + _vm._s(_vm.getSelectedRateDescription())), _c("br"), _c("strong", [_vm._v("Precio:")]), _vm._v(" S/ " + _vm._s(_vm.getSelectedRatePrice()) + " ")])]) : _vm._e()], 1) : _vm._e(), _vm.changePreview ? _c("div", { staticClass: "change-room-preview" }, [_c("div", { staticClass: "preview-row" }, [_c("span", [_vm._v("Consumido en " + _vm._s((_g = _vm.selectedRoom) == null ? void 0 : _g.name) + ":")]), _c("strong", [_vm._v(_vm._s(_vm.changePreview.consumed) + " " + _vm._s(_vm.changePreview.unit) + " · S/ " + _vm._s(_vm.changePreview.consumedTotal.toFixed(2)))])]), _c("div", { staticClass: "preview-row" }, [_c("span", [_vm._v("Restante en nueva habitación:")]), _c("strong", [_vm._v(_vm._s(_vm.changePreview.remaining) + " " + _vm._s(_vm.changePreview.unit) + " · S/ " + _vm._s(_vm.changePreview.remainingTotal.toFixed(2)))])]), _c("div", { staticClass: "preview-row preview-diff", class: _vm.changePreview.charge >= 0 ? "is-up" : "is-down" }, [_c("span", [_vm._v(_vm._s(_vm.changePreview.invoiced ? "Se cobrará (diferencia de tarifa):" : "Diferencia de precio (restante):"))]), _c("strong", [_vm._v("S/ " + _vm._s(_vm.changePreview.charge.toFixed(2)))])]), _vm.changePreview.invoiced ? _c("div", { staticClass: "preview-note" }, [_c("i", { staticClass: "fa fa-info-circle" }), _vm._v(" La estadía ya tiene comprobante: las " + _vm._s(_vm.changePreview.remaining) + " " + _vm._s(_vm.changePreview.unit) + " restantes ya están facturadas y no se vuelven a cobrar. "), _vm.changePreview.diff < 0 ? [_vm._v("La nueva tarifa es menor; si corresponde devolver la diferencia, emita una nota de crédito.")] : _vm._e()], 2) : _vm._e()]) : _vm._e()], 1)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.showChangeRoomModal = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loadingChangeRoom, "disabled": !_vm.selectedNewRoom || !_vm.selectedNewRate }, on: { "click": _vm.confirmRoomChange } }, [_vm._v(" Cambiar habitación ")])], 1)]), _c("el-dialog", { attrs: { "title": _vm.getCleanerModalTitle(), "visible": _vm.showCleanerModal, "width": "400px" }, on: { "update:visible": function($event) {
    _vm.showCleanerModal = $event;
  }, "close": function($event) {
    _vm.showCleanerModal = false;
  } } }, [_c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Seleccionar Limpiador")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccione un limpiador", "loading": _vm.loadingCleaners }, model: { value: _vm.selectedCleaner, callback: function($$v) {
    _vm.selectedCleaner = $$v;
  }, expression: "selectedCleaner" } }, _vm._l(_vm.cleaners, function(cleaner) {
    return _c("el-option", { key: cleaner.id, attrs: { "label": cleaner.name, "value": cleaner.id } }, [_c("span", [_vm._v(_vm._s(cleaner.name))]), _c("span", { staticStyle: { "float": "right", "color": "#8492a6", "font-size": "13px" } }, [_vm._v(_vm._s(cleaner.email))])]);
  }), 1)], 1), !_vm.reassignMode ? _c("div", { staticClass: "form-group" }, [_c("label", { staticClass: "control-label" }, [_vm._v("Notas (opcional)")]), _c("el-input", { attrs: { "type": "textarea", "placeholder": "Notas sobre la limpieza...", "rows": 3 }, model: { value: _vm.cleaningNotes, callback: function($$v) {
    _vm.cleaningNotes = $$v;
  }, expression: "cleaningNotes" } })], 1) : _vm._e(), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.showCleanerModal = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loadingStartCleaning, "disabled": !_vm.selectedCleaner }, on: { "click": _vm.confirmStartCleaning } }, [_vm._v(" " + _vm._s(_vm.reassignMode ? "Cambiar encargada" : "Iniciar Limpieza") + " ")])], 1)]), _c("el-dialog", { attrs: { "visible": _vm.showFinalizeCleanModal, "width": "560px", "close-on-click-modal": false, "append-to-body": "", "custom-class": "clk-dialog" }, on: { "update:visible": function($event) {
    _vm.showFinalizeCleanModal = $event;
  } } }, [_c("template", { slot: "title" }, [_c("div", { staticClass: "clk-title" }, [_c("span", { staticClass: "clk-title-main" }, [_vm._v("Completar limpieza")]), _vm.finalizeCleanRoom ? _c("span", { staticClass: "clk-title-room" }, [_vm._v(" Habitación " + _vm._s(_vm.finalizeCleanRoom.name) + " ")]) : _vm._e()])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingChecklist, expression: "loadingChecklist" }], staticClass: "clk-body" }, [_c("div", { staticClass: "clk-progress" }, [_c("div", { staticClass: "clk-progress-bar" }, [_c("div", { staticClass: "clk-progress-fill", style: { width: _vm.checklistProgress + "%" } })]), _c("span", { staticClass: "clk-progress-text" }, [_vm._v(" " + _vm._s(_vm.checklistDoneCount) + " de " + _vm._s(_vm.checklistPlannedCount) + " tareas ")])]), _c("div", { staticClass: "clk-sections" }, _vm._l(_vm.checklist, function(sec) {
    return _c("div", { key: sec.section, staticClass: "clk-section" }, [_c("div", { staticClass: "clk-section-head" }, [_vm._v(_vm._s(sec.label))]), _c("div", { staticClass: "clk-rows" }, [_vm._l(sec.items.filter((i) => i.planned), function(it) {
      return _c("label", { key: it.id, staticClass: "clk-row", class: { "clk-row-done": it.done } }, [_c("el-checkbox", { attrs: { "value": it.done }, on: { "change": function($event) {
        return _vm.toggleChecklistItem(it, $event);
      } } }, [_vm._v(_vm._s(it.label))]), it.done && it.done_time ? _c("span", { staticClass: "clk-row-time" }, [_vm._v(" " + _vm._s(it.done_time) + " "), it.done_by ? [_vm._v("· " + _vm._s(it.done_by))] : _vm._e()], 2) : _vm._e()], 1);
    }), !sec.items.filter((i) => i.planned).length ? _c("p", { staticClass: "clk-none" }, [_vm._v(" Sin tareas en esta sección. ")]) : _vm._e()], 2)]);
  }), 0), _vm.checklistPendingCount > 0 ? _c("p", { staticClass: "clk-warning" }, [_vm._v(" Quedan " + _vm._s(_vm.checklistPendingCount) + " " + _vm._s(_vm.checklistPendingCount === 1 ? "tarea pendiente" : "tareas pendientes") + ". Puedes completar igual si no hacían falta. ")]) : _vm._e()]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.showFinalizeCleanModal = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "primary", "loading": _vm.loadingFinalizeClean }, on: { "click": _vm.confirmFinalizeClean } }, [_vm._v("Completar limpieza")])], 1)], 2), _c("el-dialog", { attrs: { "visible": _vm.showObservationsModal, "width": "620px", "close-on-click-modal": false, "custom-class": "obs-dialog", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.showObservationsModal = $event;
  } } }, [_c("template", { slot: "title" }, [_c("div", { staticClass: "obs-title" }, [_c("span", { staticClass: "obs-title-main" }, [_vm._v("Observaciones")]), _vm.selectedRoom ? _c("span", { staticClass: "obs-title-room" }, [_vm._v(" Habitación " + _vm._s(_vm.selectedRoom.name) + " "), _vm.selectedRoom.rent && _vm.selectedRoom.rent.customer ? [_vm._v(" · " + _vm._s(_vm.selectedRoom.rent.customer.name) + " ")] : _vm._e()], 2) : _vm._e()])]), _c("div", { directives: [{ name: "loading", rawName: "v-loading", value: _vm.loadingObservations, expression: "loadingObservations" }], staticClass: "obs-body" }, [_c("div", { staticClass: "obs-composer" }, [_c("div", { staticClass: "obs-avatar obs-avatar-me" }, [_vm._v(_vm._s(_vm.initials(_vm.currentUserName)))]), _c("div", { staticClass: "obs-composer-main" }, [_c("el-input", { attrs: { "type": "textarea", "rows": 3, "resize": "none", "placeholder": "Escribe una observación..." }, nativeOn: { "keydown": [function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    if (!$event.ctrlKey)
      return null;
    return _vm.addObservation.apply(null, arguments);
  }, function($event) {
    if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
      return null;
    if (!$event.metaKey)
      return null;
    return _vm.addObservation.apply(null, arguments);
  }] }, model: { value: _vm.observationsText, callback: function($$v) {
    _vm.observationsText = $$v;
  }, expression: "observationsText" } }), _c("div", { staticClass: "obs-composer-actions" }, [_c("span", { staticClass: "obs-hint" }, [_vm._v("Ctrl + Enter para enviar")]), _c("el-button", { attrs: { "type": "primary", "size": "small", "loading": _vm.sendingObservation, "disabled": !_vm.observationsText.trim() }, on: { "click": _vm.addObservation } }, [_vm._v("Enviar")])], 1)], 1)]), _vm.observationNotes.length ? _c("div", { staticClass: "obs-thread-title" }, [_vm._v(" Historial · " + _vm._s(_vm.observationNotes.length) + " " + _vm._s(_vm.observationNotes.length === 1 ? "observación" : "observaciones") + " ")]) : _vm._e(), _c("div", { staticClass: "obs-thread" }, [_vm._l(_vm.observationNotes, function(note) {
    return _c("div", { key: note.id, staticClass: "obs-note" }, [_c("div", { staticClass: "obs-avatar", class: { "obs-avatar-me": note.mine } }, [_vm._v(" " + _vm._s(_vm.initials(note.author)) + " ")]), _c("div", { staticClass: "obs-note-main" }, [_c("div", { staticClass: "obs-note-head" }, [_c("span", { staticClass: "obs-note-author" }, [_vm._v(_vm._s(note.author))]), _c("span", { staticClass: "obs-note-date" }, [_vm._v(" " + _vm._s(_vm.relativeTime(note.created_at)) + " "), _c("span", { staticClass: "obs-note-exact" }, [_vm._v("(" + _vm._s(_vm.exactDateTime(note.created_at)) + ")")]), note.edited ? _c("span", { staticClass: "obs-note-edited", attrs: { "title": "Editada el " + _vm.exactDateTime(note.edited_at) } }, [_vm._v("· editada")]) : _vm._e()]), _vm.editingNoteId !== note.id ? _c("span", { staticClass: "obs-note-actions" }, [note.can_edit ? _c("button", { staticClass: "obs-note-act", attrs: { "title": "Editar observación" }, on: { "click": function($event) {
      return _vm.startEditObservation(note);
    } } }, [_c("svg", { attrs: { "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M12 20h9" } }), _c("path", { attrs: { "d": "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" } })])]) : _vm._e(), note.can_delete ? _c("button", { staticClass: "obs-note-act obs-note-del", attrs: { "title": "Eliminar observación" }, on: { "click": function($event) {
      return _vm.removeObservation(note);
    } } }, [_c("svg", { attrs: { "width": "13", "height": "13", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "2", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M3 6h18" } }), _c("path", { attrs: { "d": "M19 6l-.9 12.1a2 2 0 0 1-2 1.9H7.9a2 2 0 0 1-2-1.9L5 6" } }), _c("path", { attrs: { "d": "M10 11v6" } }), _c("path", { attrs: { "d": "M14 11v6" } })])]) : _vm._e()]) : _vm._e()]), _vm.editingNoteId === note.id ? _c("div", { staticClass: "obs-note-edit" }, [_c("el-input", { attrs: { "type": "textarea", "rows": 3, "resize": "none" }, nativeOn: { "keydown": [function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      if (!$event.ctrlKey)
        return null;
      return _vm.saveEditObservation(note);
    }, function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "enter", 13, $event.key, "Enter"))
        return null;
      if (!$event.metaKey)
        return null;
      return _vm.saveEditObservation(note);
    }, function($event) {
      if (!$event.type.indexOf("key") && _vm._k($event.keyCode, "esc", 27, $event.key, ["Esc", "Escape"]))
        return null;
      return _vm.cancelEditObservation.apply(null, arguments);
    }] }, model: { value: _vm.editingNoteBody, callback: function($$v) {
      _vm.editingNoteBody = $$v;
    }, expression: "editingNoteBody" } }), _c("div", { staticClass: "obs-note-edit-actions" }, [_c("el-button", { attrs: { "size": "mini" }, on: { "click": _vm.cancelEditObservation } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "size": "mini", "type": "primary", "loading": _vm.savingEdit, "disabled": !_vm.editingNoteBody.trim() }, on: { "click": function($event) {
      return _vm.saveEditObservation(note);
    } } }, [_vm._v("Guardar")])], 1)], 1) : _c("div", { staticClass: "obs-note-body" }, [_vm._v(_vm._s(note.body))])])]);
  }), !_vm.observationNotes.length && !_vm.loadingObservations ? _c("div", { staticClass: "obs-empty" }, [_c("svg", { attrs: { "width": "34", "height": "34", "viewBox": "0 0 24 24", "fill": "none", "stroke": "currentColor", "stroke-width": "1.5", "stroke-linecap": "round", "stroke-linejoin": "round" } }, [_c("path", { attrs: { "d": "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" } })]), _c("p", [_vm._v("Todavía no hay observaciones en esta habitación.")])]) : _vm._e()], 2)]), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { on: { "click": function($event) {
    _vm.showObservationsModal = false;
  } } }, [_vm._v("Cerrar")])], 1)], 2), _c("el-dialog", { attrs: { "visible": _vm.showReservationsListModal, "width": "640px", "close-on-click-modal": true, "append-to-body": "", "custom-class": "reservations-list-dialog" }, on: { "update:visible": function($event) {
    _vm.showReservationsListModal = $event;
  } } }, [_c("template", { slot: "title" }, [_c("div", [_c("span", { staticStyle: { "font-weight": "600" } }, [_vm._v("Reservas vigentes")]), _vm.reservationsListRoom ? _c("span", { staticStyle: { "color": "#6b7280", "margin-left": "8px" } }, [_vm._v("— " + _vm._s(_vm.reservationsListRoom.name))]) : _vm._e()])]), !_vm.reservationsListRoom || !_vm.reservationsListRoom.upcoming_reservations || !_vm.reservationsListRoom.upcoming_reservations.length ? _c("div", { staticClass: "reservations-empty" }, [_vm._v(" No hay reservas vigentes para esta habitación. ")]) : _c("ul", { staticClass: "reservations-list" }, _vm._l(_vm.reservationsListRoom.upcoming_reservations, function(r) {
    return _c("li", { key: r.id, staticClass: "reservations-list-item", class: { "is-current": r.is_current } }, [_c("div", { staticClass: "rli-left" }, [_c("div", { staticClass: "rli-customer" }, [_vm._v(_vm._s(r.customer_name))]), _c("div", { staticClass: "rli-dates" }, [_c("span", [_vm._v(_vm._s(r.input_date) + " " + _vm._s((r.input_time || "").slice(0, 5)))]), _c("span", { staticClass: "rli-arrow" }, [_vm._v("→")]), _c("span", [_vm._v(_vm._s(r.output_date) + " " + _vm._s((r.output_time || "").slice(0, 5)))])]), _c("div", { staticClass: "rli-meta" }, [r.duration ? _c("span", [_vm._v(_vm._s(r.duration) + " " + _vm._s(r.duration === 1 ? "noche" : "noches"))]) : _vm._e(), r.license_plate ? _c("span", { staticClass: "rli-plate" }, [_vm._v(_vm._s(r.license_plate))]) : _vm._e(), r.notes ? _c("span", { staticClass: "rli-notes", attrs: { "title": r.notes } }, [_vm._v("📝")]) : _vm._e()])]), _c("div", { staticClass: "rli-right" }, [r.is_current ? _c("span", { staticClass: "rli-tag tag-current" }, [_vm._v("En curso")]) : r.is_future ? _c("span", { staticClass: "rli-tag tag-future" }, [_vm._v("Próxima")]) : _c("span", { staticClass: "rli-tag tag-other" }, [_vm._v(_vm._s(r.status))]), _c("el-button", { attrs: { "size": "mini", "plain": "" }, on: { "click": function($event) {
      return _vm.onGoToReservationFromList(r);
    } } }, [_vm._v("Abrir")])], 1)]);
  }), 0), _c("span", { staticClass: "dialog-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "size": "small" }, on: { "click": function($event) {
    _vm.showReservationsListModal = false;
  } } }, [_vm._v("Cerrar")]), _c("el-button", { attrs: { "size": "small", "type": "primary" }, on: { "click": _vm.onGoToCalendarFromList } }, [_vm._v("Ir al calendario")])], 1)], 2), _c("el-dialog", { attrs: { "title": _vm.currentRoomDebt > 0 ? "Registrar pago" : "Agregar adelanto de pago", "visible": _vm.showAdvancePaymentModal, "width": "420px", "close-on-click-modal": false, "close-on-press-escape": false, "custom-class": "payment-dialog", "append-to-body": "" }, on: { "update:visible": function($event) {
    _vm.showAdvancePaymentModal = $event;
  } } }, [_vm.selectedRoom && _vm.selectedRoom.rent ? _c("div", { staticClass: "pay-modal" }, [_c("div", { staticClass: "pay-debt" }, [_c("span", { staticClass: "pay-debt__label" }, [_vm._v(_vm._s(_vm.currentRoomDebt > 0 ? "Deuda pendiente" : "Sin deuda"))]), _c("span", { staticClass: "pay-debt__amount", class: { "is-zero": _vm.currentRoomDebt <= 0 } }, [_vm._v(" S/ " + _vm._s(Math.max(_vm.currentRoomDebt, 0).toFixed(2)) + " ")])]), _c("div", { staticClass: "pay-field" }, [_c("label", [_vm._v("Monto recibido")]), _c("el-input", { attrs: { "type": "number", "step": "0.01", "min": "0", "placeholder": "0.00", "size": "medium" }, on: { "input": _vm.calculateChange }, model: { value: _vm.paymentForm.received, callback: function($$v) {
    _vm.$set(_vm.paymentForm, "received", $$v);
  }, expression: "paymentForm.received" } }, [_c("template", { slot: "prepend" }, [_vm._v("S/")])], 2)], 1), _c("div", { staticClass: "pay-grid" }, [_c("div", { staticClass: "pay-field" }, [_c("label", [_vm._v("Método de pago")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccionar", "size": "medium" }, model: { value: _vm.paymentForm.payment_method_type_id, callback: function($$v) {
    _vm.$set(_vm.paymentForm, "payment_method_type_id", $$v);
  }, expression: "paymentForm.payment_method_type_id" } }, _vm._l(_vm.paymentMethodTypes, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } }, [_c("span", { staticClass: "pm-badge" }, [option.logo_url ? _c("img", { staticClass: "pm-badge__logo", attrs: { "src": option.logo_url, "alt": "" } }) : _c("span", { staticClass: "pm-badge__monogram", style: { backgroundColor: option.monogram_color || "#64748b" } }, [_vm._v(_vm._s(option.initials))]), _c("span", [_vm._v(_vm._s(option.description))])])]);
  }), 1)], 1), _c("div", { staticClass: "pay-field" }, [_c("label", [_vm._v("Destino (caja)")]), _c("el-select", { staticStyle: { "width": "100%" }, attrs: { "placeholder": "Seleccionar", "size": "medium" }, model: { value: _vm.paymentForm.payment_destination_id, callback: function($$v) {
    _vm.$set(_vm.paymentForm, "payment_destination_id", $$v);
  }, expression: "paymentForm.payment_destination_id" } }, _vm._l(_vm.paymentDestinations, function(option) {
    return _c("el-option", { key: option.id, attrs: { "label": option.description, "value": option.id } });
  }), 1)], 1)]), _c("div", { staticClass: "pay-field" }, [_c("label", [_vm._v("Referencia "), _c("span", { staticClass: "pay-optional" }, [_vm._v("(opcional)")])]), _c("el-input", { attrs: { "placeholder": "N° de operación, últimos 4 dígitos…", "size": "medium" }, model: { value: _vm.paymentForm.reference, callback: function($$v) {
    _vm.$set(_vm.paymentForm, "reference", $$v);
  }, expression: "paymentForm.reference" } })], 1), _vm.paymentForm.received > 0 ? _c("div", { staticClass: "pay-change", class: _vm.getPaymentSummaryClass() }, [_c("span", { staticClass: "pay-change__label" }, [_vm._v(_vm._s(_vm.getPaymentMessage()))]), _c("span", { staticClass: "pay-change__amount" }, [_vm._v("S/ " + _vm._s(Math.abs(_vm.paymentForm.change).toFixed(2)))])]) : _vm._e()]) : _vm._e(), _c("div", { staticClass: "pay-footer", attrs: { "slot": "footer" }, slot: "footer" }, [_c("el-button", { attrs: { "size": "small", "plain": "" }, on: { "click": function($event) {
    _vm.showAdvancePaymentModal = false;
  } } }, [_vm._v("Cancelar")]), _c("el-button", { attrs: { "type": "success", "disabled": !_vm.canSaveAdvancePayment, "loading": _vm.loadingAdvancePayment, "size": "small", "icon": "el-icon-check" }, on: { "click": _vm.confirmAdvancePayment } }, [_vm._v("Guardar pago")])], 1)]), _c("registration-card", { attrs: { "visible": _vm.showRegistrationCard, "rent-id": _vm.registrationRentId }, on: { "update:visible": function($event) {
    _vm.showRegistrationCard = $event;
  } } })], 1);
};
var _sfc_staticRenderFns = [function() {
  var _vm = this, _c = _vm._self._c;
  return _c("ol", { staticClass: "breadcrumbs" }, [_c("li", { staticClass: "active" }, [_c("span", [_vm._v("Vista general recepción")])])]);
}, function() {
  var _vm = this, _c = _vm._self._c;
  return _c("button", { staticClass: "btn btn-custom btn-sm mt-2 me-2 dropdown-toggle", attrs: { "aria-expanded": "false", "data-bs-toggle": "dropdown", "type": "button" } }, [_c("i", { staticClass: "fa fa-download" }), _vm._v(" Exportar "), _c("span", { staticClass: "caret" })]);
}];
var __component__ = /* @__PURE__ */ normalizeComponent(
  _sfc_main,
  _sfc_render,
  _sfc_staticRenderFns,
  false,
  null,
  "68f6e84c",
  null,
  null
);
const Reception = __component__.exports;
export {
  Reception as default
};
