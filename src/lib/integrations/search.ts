function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** Filtra por nombre o cliente, sin distinguir mayúsculas ni acentos (FR-006). */
export function filterIntegrations<T extends { name: string; client_name: string }>(
  items: T[],
  query: string | undefined,
): T[] {
  const needle = normalize(query ?? "");
  if (!needle) return items;
  return items.filter(
    (item) => normalize(item.name).includes(needle) || normalize(item.client_name).includes(needle),
  );
}
