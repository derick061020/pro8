function ItemOptionDescription(item) {
  let data = "";
  if (item !== void 0 && item.full_description !== void 0) {
    data += item.full_description;
  }
  return data;
}
function ItemSlotTooltip(item) {
  let data = "";
  if (item !== void 0 && item.warehouse_description !== void 0 && item.warehouse_description !== null) {
    data += "Almacen: " + item.warehouse_description + "<br>";
  }
  if (item !== void 0 && item.brand !== void 0 && item.brand !== null && item.brand.length > 0) {
    data += "Marca: " + item.brand + "<br>";
  }
  if (item !== void 0 && item.category !== void 0 && item.category !== null && item.category.length > 0) {
    data += "Categoría: " + item.category + "<br>";
  }
  if (item !== void 0 && item.stock !== void 0 && item.stock !== null) {
    data += "Stock: " + item.stock + "<br>";
  }
  if (item !== void 0 && item.currency_type_symbol !== void 0 && item.currency_type_symbol !== null && item.sale_unit_price !== void 0 && item.sale_unit_price !== null) {
    data += "Precio: " + item.currency_type_symbol + " " + item.sale_unit_price + "<br>";
  }
  if (item !== void 0 && item.lots_group !== void 0 && item.lots_group.length > 0) {
    data += "Lotes: " + item.lots_group.length + " lotes <br>";
  }
  if (item !== void 0 && item.date_of_due !== void 0 && item.date_of_due !== null) {
    data += "Fecha de vencimiento: " + item.date_of_due + "<br>";
  }
  return data;
}
export {
  ItemSlotTooltip as I,
  ItemOptionDescription as a
};
