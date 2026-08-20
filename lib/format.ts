export const rupees = (n: number | string | undefined) =>
  "₹" + Number(n || 0).toLocaleString("en-IN");

export function shortRupees(value: number | string | undefined) {
  const n = Number(value || 0);
  if (n >= 10000000) return "₹" + (n / 10000000).toFixed(1).replace(/\.0$/, "") + " cr";
  if (n >= 100000) return "₹" + (n / 100000).toFixed(1).replace(/\.0$/, "") + " L";
  if (n >= 1000) return "₹" + Math.round(n / 1000) + "k";
  return "₹" + n;
}

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function monthLabel(m: string) {
  if (!m) return "Date not given";
  const [y, mm] = m.split("-");
  return (MONTHS[Number(mm) - 1] || "") + " " + y;
}

export const dayLabel = (ts: number) =>
  new Date(ts).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

/** City is free text, so fold case and spacing before comparing or grouping. */
export const normaliseCity = (city: string) => city.trim().replace(/\s+/g, " ");
export const cityKey = (city: string) => normaliseCity(city).toLowerCase();

/** "2026-03-03" from an <input type="date"> becomes "3 March 2026".
    Parsed by parts, not by Date(string), which would shift a day west of UTC. */
export function formatDateInput(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return value.trim();
  const [, y, mm, dd] = m;
  return `${Number(dd)} ${MONTHS[Number(mm) - 1] ?? ""} ${y}`.replace(/\s+/g, " ").trim();
}
