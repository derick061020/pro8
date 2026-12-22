const itemRemoteSearch = {
  data() {
    return {
      // descarta respuestas viejas si el usuario sigue escribiendo
      item_search_request_id: 0
    };
  },
  methods: {
    itemSearchMinLength() {
      return 3;
    },
    itemSearchParams(input) {
      return {
        input,
        search_by_barcode: this.search_item_by_barcode ? 1 : 0
      };
    },
    afterItemSearch(input) {
      if (typeof this.enabledSearchItemsBarcode === "function")
        this.enabledSearchItemsBarcode(input);
      if (typeof this.enabledSearchItemBySeries === "function")
        this.enabledSearchItemBySeries(input);
    },
    async searchRemoteItems(input) {
      input = input || "";
      if (Object.prototype.hasOwnProperty.call(this.$data, "itemSearchTerm")) {
        this.itemSearchTerm = input;
      }
      if (input.length < this.itemSearchMinLength()) {
        await this.filterItems();
        return;
      }
      const request_id = ++this.item_search_request_id;
      this.loading_search = true;
      try {
        const response = await this.$http.get(`/${this.resource}/search-items/`, {
          params: this.itemSearchParams(input)
        });
        if (request_id !== this.item_search_request_id)
          return;
        this.items = response.data.items;
        this.afterItemSearch(input);
        if (this.items.length == 0) {
          this.filterItems();
        }
      } finally {
        if (request_id === this.item_search_request_id) {
          this.loading_search = false;
        }
      }
    },
    filterItems() {
      this.items = this.all_items;
    }
  }
};
export {
  itemRemoteSearch as i
};
