/** Fecha y hora legibles en español, en la zona horaria indicada (por defecto, la local). */
export function formatDateTime(iso: string, timeZone?: string): string {
  return new Intl.DateTimeFormat("es", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(iso));
}
