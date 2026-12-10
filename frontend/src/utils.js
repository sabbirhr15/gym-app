// SHARED helper: shobai use korte pare, edit korbe na.
// Dhaka time e dekhay
export function formatDateTime(iso) {
  return new Date(iso).toLocaleString('en-GB', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short' });
}
// <input type="datetime-local"> er value banay (browser er local time)
export function toLocalInput(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}
