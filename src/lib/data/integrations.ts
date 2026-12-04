import "server-only";

import { requireUser } from "@/lib/auth/require-user";
import type { Field, Format, FormatSide, Integration } from "@/lib/domain/types";
import { filterIntegrations } from "@/lib/integrations/search";
import { uuid } from "@/lib/validation/common";

export type IntegrationListItem = Pick<
  Integration,
  "id" | "name" | "client_name" | "status" | "version" | "updated_at"
>;

export type FormatSummary = Format & { field_count: number };

export type IntegrationDetail = Integration & {
  source: FormatSummary;
  target: FormatSummary;
};

export type FormatWithFields = {
  integration: Pick<Integration, "id" | "name" | "status">;
  format: Format;
  fields: Field[];
};

/** Integraciones visibles para el usuario (RLS), más recientes primero, filtradas por texto. */
export async function listIntegrations(query?: string): Promise<IntegrationListItem[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("integrations")
    .select("id, name, client_name, status, version, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw new Error(`No se pudieron cargar las integraciones: ${error.code}`);
  return filterIntegrations(data, query);
}

/** Detalle con sus dos formatos y la cantidad de campos de cada uno; null si no es visible. */
export async function getIntegration(id: string): Promise<IntegrationDetail | null> {
  if (!uuid.safeParse(id).success) return null;
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("integrations")
    .select("*, formats(*, fields(count))")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar la integración: ${error.code}`);
  if (!data) return null;

  const { formats, ...integration } = data;
  const summaries = formats.map(({ fields, ...format }) => ({
    ...format,
    field_count: fields[0]?.count ?? 0,
  }));
  const source = summaries.find((f) => f.side === "source");
  const target = summaries.find((f) => f.side === "target");
  if (!source || !target) return null;
  return { ...integration, source, target };
}

/** Un formato con sus campos ordenados; null si la integración no es visible. */
export async function getFormatWithFields(
  integrationId: string,
  side: FormatSide,
): Promise<FormatWithFields | null> {
  if (!uuid.safeParse(integrationId).success) return null;
  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("formats")
    .select("*, integration:integrations!inner(id, name, status), fields(*)")
    .eq("integration_id", integrationId)
    .eq("side", side)
    .order("position", { referencedTable: "fields", ascending: true })
    .maybeSingle();
  if (error) throw new Error(`No se pudo cargar el formato: ${error.code}`);
  if (!data) return null;

  const { integration, fields, ...format } = data;
  return { integration, format, fields };
}
