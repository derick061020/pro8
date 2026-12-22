import { h as hooks } from "./index-9013fab9.js";
let clockOffsetMs = 0;
let serverUtcOffset = null;
function syncServerClock(serverClock) {
  if (!serverClock || !serverClock.timestamp)
    return;
  clockOffsetMs = serverClock.timestamp * 1e3 - Date.now();
  serverUtcOffset = serverClock.utc_offset === void 0 ? null : serverClock.utc_offset;
}
const now = () => {
  const m = hooks(Date.now() + clockOffsetMs);
  return serverUtcOffset === null ? m : m.utcOffset(serverUtcOffset);
};
const todayDate = () => now().format("YYYY-MM-DD");
const nowTime = () => now().format("HH:mm:ss");
function setFreshDispatchDates(form) {
  const today = todayDate();
  form.date_of_issue = today;
  form.time_of_issue = nowTime();
  if (!form.date_of_shipping || form.date_of_shipping < today) {
    form.date_of_shipping = today;
  }
  return today;
}
function resyncAutoDispatchDates(form, autoDate) {
  if (!autoDate || form.date_of_issue !== autoDate)
    return autoDate;
  const today = todayDate();
  if (form.date_of_shipping === autoDate || !form.date_of_shipping || form.date_of_shipping < today) {
    form.date_of_shipping = today;
  }
  form.date_of_issue = today;
  form.time_of_issue = nowTime();
  return today;
}
function refreshStaleDispatchDates(form, autoDate) {
  const today = todayDate();
  form.time_of_issue = nowTime();
  if (autoDate && form.date_of_issue === autoDate && autoDate !== today) {
    form.date_of_issue = today;
    if (!form.date_of_shipping || form.date_of_shipping === autoDate || form.date_of_shipping < today) {
      form.date_of_shipping = today;
    }
    return today;
  }
  return autoDate;
}
export {
  setFreshDispatchDates as a,
  resyncAutoDispatchDates as b,
  refreshStaleDispatchDates as r,
  syncServerClock as s
};
