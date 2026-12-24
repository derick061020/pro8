import { c as calculateRowItem } from "./functions-fb58c2e1.js";
const DISCOUNTABLE_AFFECTATIONS = ["10", "20", "30", "40"];
function pointsDiscountEnabled(configuration) {
  return !!(configuration && configuration.enabled_point_system && Number(configuration.points_discount_points) > 0 && Number(configuration.points_discount_amount) > 0);
}
function earnedPoints(total_pen, configuration) {
  if (!configuration || !configuration.enabled_point_system)
    return 0;
  if (configuration.points_only_checkin)
    return 0;
  const sale_amount = Number(configuration.point_system_sale_amount);
  const quantity = Number(configuration.quantity_of_points);
  if (sale_amount <= 0 || quantity <= 0 || total_pen <= 0)
    return 0;
  return Math.floor(_.round(total_pen / sale_amount * quantity, 6));
}
function pointValue(configuration) {
  const points = Number(configuration.points_discount_points);
  return points > 0 ? Number(configuration.points_discount_amount) / points : 0;
}
function isVariousCustomer(customer) {
  return !customer || String(customer.identity_document_type_id) === "0" && String(customer.number) === "99999999";
}
function isPointsEligibleRow(row) {
  return !!(row && row.item && !row.item.exchanged_for_points && DISCOUNTABLE_AFFECTATIONS.includes(row.affectation_igv_type_id));
}
function rowPointsDiscount(row) {
  if (!row || !row.discounts)
    return 0;
  const factor = row.affectation_igv_type_id === "10" ? 1 + Number(row.percentage_igv || 18) / 100 : 1;
  return _.round(_.sumBy(row.discounts.filter((d) => d.from_points), (d) => {
    return Number(d.amount_without_rounded || d.amount || 0) * factor;
  }), 2);
}
function rowGrossWithoutPoints(row) {
  const total = Number(row.total_without_rounding || row.total || 0);
  return _.round(total + rowPointsDiscount(row), 2);
}
const MIN_ROW_TOTAL = 0.01;
function rowMaxPointsDiscount(row) {
  return Math.max(0, _.round(rowGrossWithoutPoints(row) - MIN_ROW_TOTAL, 2));
}
function rowRedeemedPoints(row) {
  return row && row.item ? Number(row.item.points_redeemed || 0) : 0;
}
function totalRedeemedPoints(items) {
  return _.sumBy(items || [], (row) => rowRedeemedPoints(row));
}
const pointsDiscountFunctions = {
  methods: {
    /**
     * Lleva un monto en soles a la moneda del documento.
     */
    pointsAmountInCurrency(amount_pen) {
      if (this.form.currency_type_id === "PEN")
        return _.round(amount_pen, 2);
      const rate = Number(this.form.exchange_rate_sale) || 1;
      return _.round(amount_pen / rate, 2);
    },
    /**
     * Deja en las filas el descuento que corresponde a `points_by_index` (puntos enteros por
     * índice de fila). Quita el descuento por puntos anterior de todas las filas.
     */
    applyPointsToRows(points_by_index, configuration, percentage_igv) {
      this.form.items = this.form.items.map((row, index) => {
        const points = isPointsEligibleRow(row) ? Math.floor(Number(points_by_index[index] || 0)) : 0;
        const had_points = rowRedeemedPoints(row) > 0 || (row.discounts || []).some((d) => d.from_points);
        if (!points && !had_points)
          return row;
        const discounts = (row.discounts || []).filter((d) => !d.from_points);
        const item = Object.assign({}, row.item, { points_redeemed: null, points_discount: null });
        if (points > 0) {
          const amount_pen = _.round(points * pointValue(configuration), 2);
          const amount = this.pointsAmountInCurrency(amount_pen);
          const net = row.affectation_igv_type_id === "10" ? amount / (1 + percentage_igv) : amount;
          discounts.push({
            discount_type_id: "00",
            discount_type: { id: "00", base: true, active: true, description: "Descuentos que afectan la base imponible del IGV/IVAP" },
            description: "Descuento por puntos",
            percentage: 0,
            factor: 0,
            amount: _.round(net, 2),
            amount_without_rounded: net,
            base: 0,
            is_amount: true,
            use_input_amount: true,
            from_points: true
          });
          item.points_redeemed = points;
          item.points_discount = amount_pen;
        }
        const new_row = calculateRowItem(
          Object.assign({}, row, { item, discounts }),
          this.form.currency_type_id,
          this.form.exchange_rate_sale,
          percentage_igv
        );
        return Object.assign({}, row, new_row);
      });
    },
    /**
     * Reparte `points` entre las filas habilitadas en proporción a su valor, sin pasar del
     * valor de cada fila. Devuelve los puntos por índice.
     */
    distributeGlobalPoints(points, configuration) {
      const by_index = this.form.items.map(() => 0);
      const rows = this.form.items.map((row, index) => ({ index, row, gross: rowGrossWithoutPoints(row) })).filter((r) => isPointsEligibleRow(r.row) && rowMaxPointsDiscount(r.row) > 0);
      if (!rows.length || points <= 0)
        return by_index;
      const value = pointValue(configuration);
      const total_gross = _.sumBy(rows, "gross");
      const max_of = (r) => Math.floor(_.round(rowMaxPointsDiscount(r.row) / this.pointsAmountInCurrency(value), 6));
      let assigned = 0;
      rows.forEach((r) => {
        const share = Math.min(Math.floor(points * r.gross / total_gross), max_of(r));
        by_index[r.index] = share;
        assigned += share;
      });
      let left = points - assigned;
      for (const r of rows) {
        if (left <= 0)
          break;
        const room = max_of(r) - by_index[r.index];
        const add = Math.min(room, left);
        by_index[r.index] += add;
        left -= add;
      }
      return by_index;
    },
    /**
     * Máximo de puntos canjeables: saldo, valor de las filas habilitadas y tope % de la venta.
     */
    maxRedeemablePoints(balance, configuration) {
      const value = this.pointsAmountInCurrency(pointValue(configuration));
      if (value <= 0)
        return 0;
      const eligible_gross = _.sumBy(this.form.items.filter(isPointsEligibleRow), rowMaxPointsDiscount);
      const sale_gross = Number(this.form.total || 0) + _.sumBy(this.form.items, rowPointsDiscount);
      const max_percent = Number(configuration.points_discount_max_percent || 100);
      const max_amount = Math.min(eligible_gross, sale_gross * max_percent / 100);
      return Math.max(0, Math.min(Math.floor(Number(balance || 0)), Math.floor(_.round(max_amount / value, 6))));
    },
    /**
     * Validación antes de guardar (el backend vuelve a validar).
     */
    validatePointsDiscount(balance, configuration) {
      const points = totalRedeemedPoints(this.form.items);
      if (points <= 0)
        return { success: true };
      if (!pointsDiscountEnabled(configuration)) {
        return { success: false, message: "El descuento por puntos no está habilitado" };
      }
      if (points > Number(balance || 0)) {
        return { success: false, message: `El cliente solo tiene ${balance} puntos disponibles` };
      }
      if (points < Number(configuration.points_discount_minimum || 0)) {
        return { success: false, message: `Se necesitan al menos ${configuration.points_discount_minimum} puntos para canjear` };
      }
      const sale_gross = Number(this.form.total || 0) + _.sumBy(this.form.items, rowPointsDiscount);
      const max_percent = Number(configuration.points_discount_max_percent || 100);
      if (max_percent < 100 && _.sumBy(this.form.items, rowPointsDiscount) > _.round(sale_gross * max_percent / 100, 2) + 0.01) {
        return { success: false, message: `El descuento por puntos no puede superar el ${max_percent}% del total` };
      }
      return { success: true };
    }
  }
};
const functions = {
  data() {
    return {
      loading_search_exchange_rate: false,
      loading_search: false,
      percentage_igv: 0.18
    };
  },
  methods: {
    searchExchangeRate() {
      return new Promise((resolve) => {
        this.loading_search_exchange_rate = true;
        this.$http.post(`/services/exchange_rate`, this.form).then((response) => {
          let res = response.data;
          if (res.success) {
            this.data = res.data;
            this.form.buy = res.data[this.form.cur_date].buy;
            this.form.sell = res.data[this.form.cur_date].sell;
            this.$message.success(res.message);
          } else {
            this.$message.error(res.message);
            this.loading_search_exchange_rate = false;
          }
          resolve();
        }).catch((error) => {
          console.log(error.response);
          this.loading_search_exchange_rate = false;
        }).then(() => {
          this.loading_search_exchange_rate = false;
        });
      });
    },
    searchServiceNumber() {
      return new Promise((resolve) => {
        this.loading_search = true;
        let identity_document_type_name = "";
        if (this.form.identity_document_type_id === "6") {
          identity_document_type_name = "ruc";
        }
        if (this.form.identity_document_type_id === "1") {
          identity_document_type_name = "dni";
        }
        this.$http.get(`/services/${identity_document_type_name}/${this.form.number}`).then((response) => {
          console.log(response.data);
          let res = response.data;
          if (res.success) {
            this.form.name = res.data.name;
            this.form.trade_name = res.data.trade_name;
            this.form.address = res.data.address;
            this.form.department_id = res.data.department_id;
            this.form.province_id = res.data.province_id;
            this.form.district_id = res.data.district_id;
            this.form.phone = res.data.phone;
          } else {
            this.$message.error(res.message);
          }
          resolve();
        }).catch((error) => {
          console.log(error.response);
        }).then(() => {
          this.loading_search = false;
        });
      });
    },
    async getPercentageIgv() {
      const igvKey = `${this.form.establishment_id}|${this.form.date_of_issue}`;
      if (this.percentageIgvKey === igvKey) {
        return this.percentageIgvPromise;
      }
      this.percentageIgvKey = igvKey;
      this.percentageIgvPromise = this.$http.post(`/store/get_igv`, {
        "establishment_id": this.form.establishment_id,
        "date": this.form.date_of_issue
      }).then((response) => {
        this.percentage_igv = response.data;
      }).catch((error) => {
        if (this.percentageIgvKey === igvKey) {
          this.percentageIgvKey = null;
        }
        throw error;
      });
      return this.percentageIgvPromise;
    },
    /**
     * Fija el IGV que ya devolvió /tables para el establecimiento y fecha
     * actuales, así getPercentageIgv() no vuelve a pedirlo. Si el servidor
     * lo calculó para otra fecha (p. ej. cerca de medianoche) se ignora.
     */
    setPercentageIgvFromTables(percentage_igv, date = null) {
      if (percentage_igv === void 0 || percentage_igv === null)
        return;
      if (date && date !== this.form.date_of_issue)
        return;
      this.percentage_igv = percentage_igv;
      this.percentageIgvKey = `${this.form.establishment_id}|${this.form.date_of_issue}`;
      this.percentageIgvPromise = Promise.resolve();
    },
    async getPercentageIgvWithParams(establishment_id, date_of_issue) {
      await this.$http.post(`/store/get_igv`, {
        establishment_id,
        date: date_of_issue
      }).then((response) => {
        this.percentage_igv = response.data;
      });
    },
    valueInputSelect(event) {
      const target = event && event.target;
      if (!target)
        return;
      const input = target.tagName === "INPUT" || target.tagName === "TEXTAREA" ? target : target.querySelector && target.querySelector("input");
      if (!input || typeof input.select !== "function")
        return;
      this.$nextTick(() => input.select());
    }
  }
};
const exchangeRate = {
  methods: {
    async searchExchangeRateByDate(exchange_rate_date) {
      let response = await this.$http.get(`/services/exchange/${exchange_rate_date}`);
      return parseFloat(response.data.sale);
    }
  }
};
const serviceNumber = {
  data() {
    return {
      loading_search: false
    };
  },
  methods: {
    filterProvince() {
      this.form.province_id = null;
      this.form.district_id = null;
      this.filterProvinces();
    },
    filterProvinces() {
      this.provinces = this.all_provinces.filter((f) => {
        return f.department_id === this.form.department_id;
      });
    },
    filterDistrict() {
      this.form.district_id = null;
      this.filterDistricts();
    },
    filterDistricts() {
      this.districts = this.all_districts.filter((f) => {
        return f.province_id === this.form.province_id;
      });
    },
    async searchServiceNumberByType() {
      if (this.form.number === "") {
        this.$message.error("Ingresar el número a buscar");
        return;
      }
      let identity_document_type_name = "";
      if (this.form.identity_document_type_id === "6") {
        identity_document_type_name = "ruc";
      }
      if (this.form.identity_document_type_id === "1") {
        identity_document_type_name = "dni";
      }
      this.loading_search = true;
      let response = await this.$http.get(`/services/${identity_document_type_name}/${this.form.number}`);
      if (response.data.success) {
        let data = response.data.data;
        this.form.name = data.name;
        this.form.trade_name = data.trade_name;
        this.form.address = data.address;
        this.form.location_id = data.location_id;
        this.form.phone = data.phone;
      } else {
        this.$message.error(response.data.message);
      }
      this.loading_search = false;
    },
    async searchServiceNumber() {
      if (this.form.number === "") {
        this.$message.error("Ingresar el número a buscar");
        return;
      }
      this.loading_search = true;
      let response = await this.$http.get(`/services/ruc/${this.form.number}`);
      if (response.data.success) {
        let data = response.data.data;
        this.form.name = data.name;
        this.form.trade_name = data.trade_name;
      } else {
        this.$message.error(response.data.message);
      }
      this.loading_search = false;
    }
  }
};
const fnPaymentsFee = {
  data() {
    return {};
  },
  methods: {
    initDataPaymentCondition() {
      this.readonly_date_of_due = false;
      this.form.date_of_due = this.form.date_of_issue;
    },
    calculatePayments() {
      let payment_count = this.form.payments.length;
      let total = this.form.total;
      let payment = 0;
      let amount = _.round(total / payment_count, 2);
      _.forEach(this.form.payments, (row) => {
        payment += amount;
        if (total - payment < 0) {
          amount = _.round(total - payment + amount, 2);
        }
        row.payment = amount;
      });
    },
    clickAddFee() {
      this.form.date_of_due = moment().format("YYYY-MM-DD");
      this.form.fee.push({
        id: null,
        date: moment().format("YYYY-MM-DD"),
        currency_type_id: this.form.currency_type_id,
        amount: 0
      });
      this.calculateFee();
    },
    clickAddFeeNew() {
      let firstCreditPayment = null;
      if (this.creditPaymentMethod.length > 0) {
        firstCreditPayment = this.creditPaymentMethod[0];
      }
      let date = moment(this.form.date_of_issue).add(firstCreditPayment.number_days, "days").format("YYYY-MM-DD");
      this.form.date_of_due = date;
      this.form.fee.push({
        id: null,
        purchase_id: null,
        payment_method_type_id: firstCreditPayment.id,
        date,
        currency_type_id: this.form.currency_type_id,
        amount: 0
      });
      this.calculateFee();
    },
    calculateFee() {
      let fee_count = this.form.fee.length;
      let total = this.form.total;
      let accumulated = 0;
      let amount = _.round(total / fee_count, 2);
      _.forEach(this.form.fee, (row) => {
        accumulated += amount;
        if (total - accumulated < 0) {
          amount = _.round(total - accumulated + amount, 2);
        }
        row.amount = amount;
      });
    },
    clickRemoveFee(index) {
      this.form.fee.splice(index, 1);
      this.calculateFee();
    }
  }
};
const setDefaultSeriesByMultipleDocumentTypes = {
  data() {
    return {};
  },
  methods: {
    generalDisabledSeries() {
      if (this.authUser === void 0)
        return false;
      return this.configuration.restrict_series_selection_seller && this.authUser.type !== "admin";
    },
    generalSetDefaultSerieByDocumentType(document_type_id) {
      if (this.authUser !== void 0) {
        if (this.authUser.multiple_default_document_types) {
          const default_document_type_serie = _.find(this.authUser.default_document_types, { document_type_id });
          if (default_document_type_serie) {
            const exist_serie = _.find(this.series, { id: default_document_type_serie.series_id });
            if (exist_serie)
              this.form.series_id = default_document_type_serie.series_id;
          }
        }
      }
    }
  }
};
const pointSystemFunctions = {
  data() {
    return {
      customer_accumulated_points: 0,
      calculate_customer_accumulated_points: 0,
      total_exchange_points: 0,
      total_points_by_sale: 0
    };
  },
  methods: {
    setTotalPointsBySale(configuration) {
      if (configuration && configuration.enabled_point_system) {
        const rate = this.form.currency_type_id && this.form.currency_type_id !== "PEN" ? Number(this.form.exchange_rate_sale) || 1 : 1;
        this.total_points_by_sale = earnedPoints(this.form.total * rate, configuration);
      }
    },
    recalculateUsedPointsForExchange(row) {
      if (row.item.exchanged_for_points)
        row.item.used_points_for_exchange = this.getUsedPoints(row);
    },
    async setCustomerAccumulatedPoints(customer_id, enabled_point_system) {
      if (enabled_point_system) {
        await this.$http.get(`/persons/accumulated-points/${customer_id}`).then((response) => {
          this.customer_accumulated_points = response.data;
          this.calculate_customer_accumulated_points = response.data;
          this.calculateNewPoints();
        });
      }
    },
    setTotalExchangePoints() {
      this.total_exchange_points = this.getTotalExchangePointsItems();
      this.calculateNewPoints();
    },
    hasPointsAvailable() {
      return this.calculate_customer_accumulated_points >= 0;
    },
    calculateNewPoints() {
      this.calculate_customer_accumulated_points = this.customer_accumulated_points - this.total_exchange_points;
    },
    validateExchangePoints() {
      if (!this.hasPointsAvailable()) {
        return {
          success: false,
          message: `El total de puntos a canjear excede los puntos acumulados: ${this.calculate_customer_accumulated_points} puntos`
        };
      }
      return {
        success: true
      };
    },
    getExchangePointDescription(row) {
      return `¿Desea canjearlo por ${this.getUsedPoints(row)} puntos?`;
    },
    getUsedPoints(row) {
      return _.round(row.item.quantity_of_points * row.quantity, 2);
    },
    getTotalExchangePointsItems() {
      return _.sumBy(this.form.items, (row) => {
        return row.item.exchanged_for_points ? this.getUsedPoints(row) : 0;
      });
    }
  }
};
const operationsForDiscounts = {
  data() {
    return {
      global_discount_types: [],
      global_discount_type: {},
      is_amount: true,
      total_global_discount: 0
    };
  },
  computed: {
    isGlobalDiscountBase() {
      return this.config.global_discount_type_id === "02";
    }
  },
  methods: {
    deleteDiscountGlobal() {
      let discount = _.find(this.form.discounts, { "discount_type_id": this.config.global_discount_type_id });
      let index = this.form.discounts.indexOf(discount);
      if (index > -1) {
        this.form.discounts.splice(index, 1);
        this.form.total_discount = 0;
      }
    },
    discountGlobal(param_percentage_igv = null) {
      this.deleteDiscountGlobal();
      let input_global_discount = parseFloat(this.total_global_discount);
      if (input_global_discount > 0) {
        const percentage_igv = param_percentage_igv ? param_percentage_igv : this.percentage_igv * 100;
        let base = this.isGlobalDiscountBase ? parseFloat(this.form.total_taxed) : parseFloat(this.form.total);
        let amount = 0;
        let factor = 0;
        if (this.is_amount) {
          amount = input_global_discount;
          factor = _.round(amount / base, 5);
        } else {
          factor = _.round(input_global_discount / 100, 5);
          amount = factor * base;
        }
        this.form.total_discount = _.round(amount, 2);
        if (this.isGlobalDiscountBase) {
          this.form.total_taxed = _.round(base - this.form.total_discount, 2);
          this.form.total_value = this.form.total_taxed;
          this.form.total_igv = _.round(this.form.total_taxed * (percentage_igv / 100), 2);
          let total_plastic_bag_taxes = this.form.total_plastic_bag_taxes ? this.form.total_plastic_bag_taxes : 0;
          this.form.total_taxes = _.round(this.form.total_igv + this.form.total_isc + total_plastic_bag_taxes, 2);
          this.form.total = _.round(this.form.total_taxed + this.form.total_taxes, 2);
          this.form.subtotal = this.form.total;
          if (this.form.total <= 0 && this.total_global_discount > 0)
            this.$message.error("El total debe ser mayor a 0, verifique el tipo de descuento asignado (Configuración/Avanzado/Contable)");
        } else {
          this.form.total = _.round(this.form.total - amount, 2);
        }
        this.setGlobalDiscount(factor, _.round(amount, 2), base);
      }
    },
    changeTypeDiscount() {
      this.calculateTotal();
    },
    changeTotalGlobalDiscount() {
      this.calculateTotal();
    },
    setConfigGlobalDiscountType() {
      this.global_discount_type = _.find(this.global_discount_types, { id: this.config.global_discount_type_id }) || _.first(this.global_discount_types) || {};
    },
    setGlobalDiscount(factor, amount, base) {
      this.form.discounts.push({
        discount_type_id: this.global_discount_type.id,
        description: this.global_discount_type.description,
        factor,
        amount,
        base,
        is_amount: this.is_amount
      });
    }
  }
};
const fnRestrictSaleItemsCpe = {
  data() {
    return {};
  },
  computed: {
    fnApplyRestrictSaleItemsCpe() {
      if (this.configuration)
        return this.configuration.restrict_sale_items_cpe;
      return false;
    }
  },
  methods: {
    fnValidateRestrictSaleItemsCpe(form) {
      if (this.fnApplyRestrictSaleItemsCpe) {
        let errors_restricted = 0;
        form.items.forEach((row) => {
          if (this.fnIsRestrictedForSale(row.item, form.document_type_id))
            errors_restricted++;
        });
        if (errors_restricted > 0)
          return this.fnGetObjectResponse(false, "No puede generar el comprobante, tiene productos restringidos.");
      }
      return this.fnGetObjectResponse();
    },
    fnCheckIsInvoice(document_type_id) {
      return ["01", "03"].includes(document_type_id);
    },
    fnIsRestrictedForSale(item, document_type_id) {
      return this.fnApplyRestrictSaleItemsCpe && this.fnCheckIsInvoice(document_type_id) && (item != void 0 && item.restrict_sale_cpe);
    },
    fnGetObjectResponse(success = true, message = null) {
      return {
        success,
        message
      };
    }
  }
};
const fnItemSearchQuickSale = {
  data() {
    return {
      loading_items: false
    };
  },
  computed: {
    showSearchItemsMainForm() {
      return this.configuration && this.configuration.search_items_main_form;
    }
  },
  methods: {
    async changeItemQuickSale(item) {
      this.loading_items = true;
      await this.$refs.form_add_item.addItemQuickSale(item, this.form.operation_type_id).then((res) => {
        this.$message.success("Producto agregado.");
      }).catch((error) => {
        this.$message.error(error.message);
      }).finally(() => {
        this.$refs.item_search_quick_sale.cleanValue();
        this.loading_items = false;
      });
    }
  }
};
export {
  pointsDiscountFunctions as a,
  fnRestrictSaleItemsCpe as b,
  fnItemSearchQuickSale as c,
  pointsDiscountEnabled as d,
  exchangeRate as e,
  functions as f,
  isPointsEligibleRow as g,
  earnedPoints as h,
  isVariousCustomer as i,
  fnPaymentsFee as j,
  setDefaultSeriesByMultipleDocumentTypes as k,
  operationsForDiscounts as o,
  pointSystemFunctions as p,
  rowPointsDiscount as r,
  serviceNumber as s,
  totalRedeemedPoints as t
};
