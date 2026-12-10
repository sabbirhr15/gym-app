// Shob "din" er hishab Asia/Dhaka (UTC+6) e. Membership date gula "YYYY-MM-DD" string.
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

function toDhakaDate(date) {
  return new Date(new Date(date).getTime() + DHAKA_OFFSET_MS).toISOString().slice(0, 10);
}
function dhakaToday() {
  return toDhakaDate(new Date());
}
function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
// Dhaka er ekta dine kothay shuru, kothay shesh (Date object)
function dhakaDayRange(dateStr) {
  return {
    start: new Date(dateStr + 'T00:00:00+06:00'),
    end: new Date(addDays(dateStr, 1) + 'T00:00:00+06:00'),
  };
}
module.exports = { toDhakaDate, dhakaToday, addDays, dhakaDayRange };
