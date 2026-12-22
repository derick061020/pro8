const DEFAULT_MAIN_PRICE_LABEL = "Precio principal";
function mainPriceLabel(config) {
  const label = config && typeof config.price1_label === "string" ? config.price1_label.trim() : "";
  if (!label || label === "Precio 1")
    return DEFAULT_MAIN_PRICE_LABEL;
  return label;
}
export {
  mainPriceLabel as m
};
