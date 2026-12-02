const timestamp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;

// Older quotes contain a contractor-written ETA. Keep that promise visible verbatim.
export function arrivalWindow(value: string) {
  if (typeof value !== "string") return null;
  const [start, end, extra] = value.split("/");
  if (extra !== undefined || !timestamp.test(start) || !timestamp.test(end)) return null;
  const from = new Date(start);
  const until = new Date(end);
  return until > from ? { from, until } : null;
}

const display = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Regina", dateStyle: "medium", timeStyle: "short",
});

export function arrivalLabel(value?: string | null) {
  if (!value) return "Arrival to be confirmed";
  const window = arrivalWindow(value);
  return window ? `${display.format(window.from)} – ${display.format(window.until)} (Regina)` : value;
}
