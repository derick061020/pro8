const checkPermissionEditPrices = {
  computed: {},
  methods: {
    hasPermissionEditItemPrices(permission_edit_item_prices) {
      if (permission_edit_item_prices != null && permission_edit_item_prices != void 0) {
        return permission_edit_item_prices;
      }
      return true;
    }
  }
};
export {
  checkPermissionEditPrices as c
};
