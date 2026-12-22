function defaultCurrencyTypeId(currencyTypes, config) {
  const list = currencyTypes || [];
  const configured = config ? config.currency_type_id : null;
  if (configured && list.some((c) => c.id === configured))
    return configured;
  return list.length > 0 ? list[0].id : null;
}
export {
  defaultCurrencyTypeId as d
};
