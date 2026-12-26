const dateParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Cairo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const hourFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Cairo",
  hour: "numeric",
  hourCycle: "h23",
});
export function cairoDay(ms: number) {
  const parts = dateParts.formatToParts(ms);
  const n = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return Date.UTC(n("year"), n("month") - 1, n("day")) / 86400000;
}
export function greeting(now: number, name: string) {
  const hour = Number(hourFormat.format(now));
  const phrase =
    hour >= 5 && hour < 12
      ? "Good morning"
      : hour >= 12 && hour < 17
        ? "Good afternoon"
        : "Good evening";
  return phrase + (name.trim() ? ", " + name.trim() : "") + "!";
}
