"use server";

import { refresh } from "next/cache";

import {
  type ActionResult,
  NOT_FOUND,
  fail,
  fromDbError,
  fromZodError,
  ok,
} from "@/lib/actions/result";
import { requireUser } from "@/lib/auth/require-user";
import { uuid } from "@/lib/validation/common";
import {
  createFieldSchema,
  type FieldInput,
  reorderFieldsSchema,
  updateFieldSchema,
} from "@/lib/validation/field";

export type FieldFormState = ActionResult<{ id: string }> | null;

const DUPLICATE_PATH = {
  field: "path",
  message: "Ya existe un campo con esa ruta en este formato",
};

function readFieldForm(formData: FormData) {
  return {
    name: formData.get("name"),
    path: formData.get("path"),
    dataType: formData.get("dataType"),
    isRequired: formData.get("isRequired"),
    maxLength: formData.get("maxLength"),
    pattern: formData.get("pattern"),
    description: formData.get("description"),
    example: formData.get("example"),
  };
}

function toColumns(input: FieldInput) {
  return {
    name: input.name,
    path: input.path,
    data_type: input.dataType,
    is_required: input.isRequired,
    max_length: input.maxLength,
    pattern: input.pattern,
    description: input.description,
    example: input.example,
  };
}

/** SA § createField: agrega el campo al final del formato. */
export async function createField(
  _prev: FieldFormState,
  formData: FormData,
): Promise<FieldFormState> {
  const parsed = createFieldSchema.safeParse({
    formatId: formData.get("formatId"),
    ...readFieldForm(formData),
  });
  if (!parsed.success) return fromZodError(parsed.error);

  const { supabase } = await requireUser();
  const { data: last, error: readError } = await supabase
    .from("fields")
    .select("position")
    .eq("format_id", parsed.data.formatId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (readError) return fromDbError(readError);

  const { data, error } = await supabase
    .from("fields")
    .insert({
      format_id: parsed.data.formatId,
      position: (last?.position ?? 0) + 1,
      ...toColumns(parsed.data),
    })
    .select("id")
    .single();
  if (error) return fromDbError(error, DUPLICATE_PATH);

  refresh();
  return ok({ id: data.id });
}

/** SA § updateField. */
export async function updateField(
  _prev: FieldFormState,
  formData: FormData,
): Promise<FieldFormState> {
  const parsed = updateFieldSchema.safeParse({
    id: formData.get("id"),
    ...readFieldForm(formData),
  });
  if (!parsed.success) return fromZodError(parsed.error);

  const { supabase } = await requireUser();
  const { data, error } = await supabase
    .from("fields")
    .update(toColumns(parsed.data))
    .eq("id", parsed.data.id)
    .select("id")
    .maybeSingle();
  if (error) return fromDbError(error, DUPLICATE_PATH);
  if (!data) return fail(NOT_FOUND);

  refresh();
  return ok({ id: data.id });
}

/**
 * SA § deleteField. Los mapeos (US2) todavía no existen, así que no hay mapeos afectados que
 * advertir; `confirm` se agrega con FR-009.
 */
export async function deleteField(input: { id: string }): Promise<ActionResult> {
  const parsed = uuid.safeParse(input.id);
  if (!parsed.success) return fail(NOT_FOUND);

  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("fields").delete().eq("id", parsed.data).select("id");
  if (error) return fromDbError(error);
  if (data.length === 0) return fail(NOT_FOUND);

  refresh();
  return ok();
}

/** SA § reorderFields: la lista debe contener exactamente los campos del formato. */
export async function reorderFields(input: {
  formatId: string;
  orderedIds: string[];
}): Promise<ActionResult> {
  const parsed = reorderFieldsSchema.safeParse(input);
  if (!parsed.success) return fromZodError(parsed.error);

  const { supabase } = await requireUser();
  const { error } = await supabase.rpc("reorder_fields", {
    p_format_id: parsed.data.formatId,
    p_ordered_ids: parsed.data.orderedIds,
  });
  if (error?.code === "22023") {
    refresh();
    return fail("La lista de campos cambió. Recarga la página e intenta de nuevo.");
  }
  if (error) return fromDbError(error);

  refresh();
  return ok();
}
