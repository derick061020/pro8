function itemRequiresLot(row) {
  if (!row || !row.item)
    return false;
  return !!(row.item.lots_enabled || row.item.has_lot || row.lots_enabled);
}
function isEmptyLotSelection(idLoteSelected) {
  if (idLoteSelected === null || idLoteSelected === void 0 || idLoteSelected === "" || idLoteSelected === false) {
    return true;
  }
  if (Array.isArray(idLoteSelected) && idLoteSelected.length === 0) {
    return true;
  }
  return false;
}
function resolveIdLoteSelected(row) {
  if (!row)
    return null;
  if (!isEmptyLotSelection(row.IdLoteSelected)) {
    return row.IdLoteSelected;
  }
  const item = row.item || {};
  if (!isEmptyLotSelection(item.IdLoteSelected)) {
    return item.IdLoteSelected;
  }
  const lotsGroup = item.lots_group;
  if (Array.isArray(lotsGroup) && lotsGroup.length > 0) {
    const selected = lotsGroup.filter((lot) => parseFloat(lot.compromise_quantity || 0) > 0).map((lot) => ({
      id: lot.id,
      code: lot.code,
      compromise_quantity: lot.compromise_quantity,
      date_of_due: lot.date_of_due
    }));
    if (selected.length > 0) {
      return selected;
    }
  }
  return null;
}
function hydrateItemLots(row) {
  if (!row)
    return row;
  const resolved = resolveIdLoteSelected(row);
  if (isEmptyLotSelection(resolved)) {
    return row;
  }
  row.IdLoteSelected = resolved;
  if (row.item && typeof row.item === "object") {
    row.item.IdLoteSelected = resolved;
  }
  return row;
}
function sumLotCompromiseQuantity(idLoteSelected) {
  if (!Array.isArray(idLoteSelected)) {
    return null;
  }
  return idLoteSelected.reduce((accum, lot) => {
    const qty = parseFloat(
      lot && (lot.compromise_quantity !== void 0 ? lot.compromise_quantity : lot.compromiseQuantity) || 0
    );
    return accum + (isNaN(qty) ? 0 : qty);
  }, 0);
}
function validateItemLots(row) {
  if (!itemRequiresLot(row)) {
    return { valid: true };
  }
  const description = row.item && (row.item.description || row.item.name) || "sin nombre";
  const quantity = Math.round(parseFloat(row.quantity || 0) * 1e4) / 1e4;
  const idLoteSelected = resolveIdLoteSelected(row);
  if (isEmptyLotSelection(idLoteSelected)) {
    return {
      valid: false,
      message: `El producto [${description}] requiere asignación de lotes válida. Por favor, corrígelo antes de continuar.`
    };
  }
  if (!Array.isArray(idLoteSelected)) {
    return { valid: true };
  }
  const sum = Math.round(sumLotCompromiseQuantity(idLoteSelected) * 1e4) / 1e4;
  if (sum !== quantity) {
    return {
      valid: false,
      message: `El producto [${description}] requiere asignación de lotes válida. Por favor, corrígelo antes de continuar.`
    };
  }
  return { valid: true };
}
function validateItemsLots(items) {
  if (!Array.isArray(items)) {
    return { valid: true };
  }
  for (let i = 0; i < items.length; i++) {
    const result = validateItemLots(items[i]);
    if (!result.valid) {
      return { ...result, index: i };
    }
  }
  return { valid: true };
}
function rowNeedsLotAssignment(row) {
  if (!itemRequiresLot(row))
    return false;
  return !validateItemLots(row).valid;
}
export {
  resolveIdLoteSelected as a,
  hydrateItemLots as h,
  itemRequiresLot as i,
  rowNeedsLotAssignment as r,
  validateItemsLots as v
};
