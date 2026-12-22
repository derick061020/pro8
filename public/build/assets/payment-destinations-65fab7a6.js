const CASH_DESTINATION_ID = "cash";
const SIDES = {
  income: {
    method_use: "use_for_income",
    allowed_type: "allowed_destination_type",
    fixed_account: "default_destination_id",
    account_use: "receives_income"
  },
  expense: {
    method_use: "use_for_expense",
    // La misma cuenta que al cobrar.
    allowed_type: "allowed_destination_type",
    fixed_account: "default_destination_id",
    account_use: "allows_payments"
  }
};
function accountsFor(accounts, method, side, currency) {
  const { allowed_type, account_use } = SIDES[side];
  const list = accounts || [];
  if (!method)
    return list;
  if (method.goes_to_cash_drawer) {
    return list.filter((account) => account.id === CASH_DESTINATION_ID);
  }
  const options = list.filter((account) => {
    if (account.id === CASH_DESTINATION_ID)
      return false;
    if (account[account_use] === false)
      return false;
    if (currency && account.currency_type_id && account.currency_type_id !== currency)
      return false;
    return true;
  });
  return method[allowed_type] ? options.filter((account) => account.type === method[allowed_type]) : options;
}
function methodsFor(methods, side, accounts, currency) {
  const key = SIDES[side].method_use;
  return (methods || []).filter((method) => {
    if (method.is_payment_medium === false || method.is_credit)
      return false;
    const enabled = method[key] !== void 0 ? method[key] !== false : side === "income";
    if (!enabled)
      return false;
    if (!Array.isArray(accounts) || method.goes_to_cash_drawer)
      return true;
    return accountsFor(accounts, method, side, currency).length > 0;
  });
}
function defaultAccountFor(accounts, method, side, currency) {
  const options = accountsFor(accounts, method, side, currency);
  const fixed = method && method[SIDES[side].fixed_account];
  if (fixed) {
    const preferred = options.find((account) => account.id === fixed);
    if (preferred)
      return preferred.id;
  }
  return options.length === 1 ? options[0].id : null;
}
function isValid(account_id, accounts, method, side, currency) {
  if (!method || account_id === null || account_id === void 0 || account_id === "")
    return true;
  return accountsFor(accounts, method, side, currency).some((account) => account.id === account_id);
}
function isLocked(method, side) {
  return !!(method && method[SIDES[side].fixed_account]);
}
function afterMethodChange(current_id, accounts, method, chosen_by_user, side, currency) {
  if (isLocked(method, side)) {
    return defaultAccountFor(accounts, method, side, currency);
  }
  if (chosen_by_user && isValid(current_id, accounts, method, side, currency)) {
    return current_id;
  }
  return defaultAccountFor(accounts, method, side, currency);
}
const collectableMethods = (methods, accounts, currency) => methodsFor(methods, "income", accounts, currency);
const destinationsFor = (destinations, method, currency) => accountsFor(destinations, method, "income", currency);
const defaultDestinationFor = (destinations, method, currency) => defaultAccountFor(destinations, method, "income", currency);
const destinationIsLocked = (method) => isLocked(method, "income");
const destinationAfterMethodChange = (id, destinations, method, chosen, currency) => afterMethodChange(id, destinations, method, chosen, "income", currency);
const payableMethods = (methods, accounts, currency) => methodsFor(methods, "expense", accounts, currency);
const originsFor = (origins, method, currency) => accountsFor(origins, method, "expense", currency);
const defaultOriginFor = (origins, method, currency) => defaultAccountFor(origins, method, "expense", currency);
const originIsLocked = (method) => isLocked(method, "expense");
const originAfterMethodChange = (id, origins, method, chosen, currency) => afterMethodChange(id, origins, method, chosen, "expense", currency);
export {
  destinationsFor as a,
  destinationAfterMethodChange as b,
  collectableMethods as c,
  destinationIsLocked as d,
  defaultDestinationFor as e,
  originIsLocked as f,
  originAfterMethodChange as g,
  defaultOriginFor as h,
  originsFor as o,
  payableMethods as p
};
