function destinationForMethod(method, destinations, current = null) {
  const list = Array.isArray(destinations) ? destinations : [];
  if (!method || !list.length)
    return current;
  const find = (id) => list.find((d) => String(d.id) === String(id));
  if (method.goes_to_cash_drawer === void 0)
    return current;
  if (method.goes_to_cash_drawer) {
    return find("cash") ? "cash" : current;
  }
  if (method.default_destination_id && find(method.default_destination_id)) {
    return find(method.default_destination_id).id;
  }
  if (current && current !== "cash" && find(current))
    return current;
  const bank = list.find((d) => d.id !== "cash");
  return bank ? bank.id : current;
}
function findMethod(methods, id) {
  return (Array.isArray(methods) ? methods : []).find((m) => String(m.id) === String(id)) || null;
}
export {
  destinationForMethod as d,
  findMethod as f
};
