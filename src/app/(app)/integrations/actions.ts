"use server";

import { redirect } from "next/navigation";

import {
  type ActionResult,
  GENERIC_ERROR,
  NOT_FOUND,
  fail,
  fromDbError,
  fromZodError,
} from "@/lib/actions/result";
import { requireUser } from "@/lib/auth/require-user";
import {
  deleteIntegrationSchema,
  integrationSchema,
  updateIntegrationSchema,
} from "@/lib/validation/integration";

export type IntegrationFormState = ActionResult | null;

function readIntegrationForm(formData: FormData) {
  return {
    name: formData.get("name"),
    clientName: formData.get("clientName"),
    description: formData.get("description"),
    source: {
      systemName: formData.get("sourceSystemName"),
      formatType: formData.get("sourceFormatType"),
    },
    target: {
      systemName: formData.get("targetSystemName"),
      formatType: formData.get("targetFormatType"),
    },
  };
}

/** SA § createIntegration: crea la integración y sus dos formatos; redirige al detalle. */
export async function createIntegration(
  _prev: IntegrationFormState,
  formData: FormData,
): Promise<IntegrationFormState> {
  const parsed = integrationSchema.safeParse(readIntegrationForm(formData));
  if (!parsed.success) return fromZodError(parsed.error);

  const { supabase, user } = await requireUser();
  const { data: membership } = await supabase
    .from("workspace_members")
    .select("workspace_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!membership) return fail(GENERIC_ERROR);

  const input = parsed.data;
  const { data: id, error } = await supabase.rpc("create_integration", {
    p_workspace_id: membership.workspace_id,
    p_name: input.name,
    p_client_name: input.clientName,
    p_description: input.description ?? undefined,
    p_source_system: input.source.systemName,
    p_source_format: input.source.formatType,
    p_target_system: input.target.systemName,
    p_target_format: input.target.formatType,
  });
  if (error || !id) return fromDbError(error ?? {});

  redirect(`/integrations/${id}`);
}

/** SA § updateIntegration. */
export async function updateIntegration(
  _prev: IntegrationFormState,
  formData: FormData,
): Promise<IntegrationFormState> {
  const parsed = updateIntegrationSchema.safeParse({
    id: formData.get("id"),
    ...readIntegrationForm(formData),
  });
  if (!parsed.success) return fromZodError(parsed.error);

  const { supabase } = await requireUser();
  const input = parsed.data;
  const { error } = await supabase.rpc("update_integration", {
    p_id: input.id,
    p_name: input.name,
    p_client_name: input.clientName,
    p_description: input.description ?? undefined,
    p_source_system: input.source.systemName,
    p_source_format: input.source.formatType,
    p_target_system: input.target.systemName,
    p_target_format: input.target.formatType,
  });
  if (error) return fromDbError(error);

  redirect(`/integrations/${input.id}`);
}

/** SA § deleteIntegration: exige escribir el nombre exacto; redirige al listado. */
export async function deleteIntegration(
  _prev: IntegrationFormState,
  formData: FormData,
): Promise<IntegrationFormState> {
  const parsed = deleteIntegrationSchema.safeParse({
    id: formData.get("id"),
    confirmName: formData.get("confirmName") ?? "",
  });
  if (!parsed.success) return fail(NOT_FOUND);

  const { supabase } = await requireUser();
  const { data: integration, error: readError } = await supabase
    .from("integrations")
    .select("name")
    .eq("id", parsed.data.id)
    .maybeSingle();
  if (readError) return fromDbError(readError);
  if (!integration) return fail(NOT_FOUND);

  if (parsed.data.confirmName.trim() !== integration.name) {
    const message = "El nombre no coincide";
    return fail(message, { confirmName: [message] });
  }

  const { error } = await supabase.from("integrations").delete().eq("id", parsed.data.id);
  if (error) return fromDbError(error);

  redirect("/integrations");
}
