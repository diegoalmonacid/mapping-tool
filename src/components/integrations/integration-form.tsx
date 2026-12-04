"use client";

import Link from "next/link";

import {
  type IntegrationFormState,
  createIntegration,
  updateIntegration,
} from "@/app/(app)/integrations/actions";
import { FormField, fieldError } from "@/components/forms/form-field";
import { useActionForm } from "@/components/forms/use-action-form";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { FORMAT_TYPE_LABELS } from "@/lib/domain/labels";
import { FORMAT_TYPES, type FormatType } from "@/lib/domain/types";

type FormatValues = { systemName: string; formatType: FormatType };

export type IntegrationFormValues = {
  id: string;
  name: string;
  clientName: string;
  description: string;
  source: FormatValues;
  target: FormatValues;
};

type Props = { initial?: IntegrationFormValues };

/** Alta (sin `initial`) o edición de una integración y sus sistemas (FR-005). */
export function IntegrationForm({ initial }: Props) {
  const { state, pending, onSubmit } = useActionForm<IntegrationFormState>(
    initial ? updateIntegration : createIntegration,
    null,
  );
  const error = (key: string) => fieldError(state, key);
  const formError = state && !state.ok && !state.fieldErrors ? state.error : null;

  return (
    <form onSubmit={onSubmit} className="max-w-2xl space-y-6" noValidate>
      {initial ? <input type="hidden" name="id" value={initial.id} /> : null}
      {formError ? (
        <p role="alert" className="text-destructive text-sm">
          {formError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="name" label="Nombre" error={error("name")}>
          {(aria) => (
            <Input
              {...aria}
              name="name"
              required
              maxLength={150}
              defaultValue={initial?.name}
              placeholder="Pedidos ERP → WMS"
            />
          )}
        </FormField>
        <FormField id="clientName" label="Cliente" error={error("clientName")}>
          {(aria) => (
            <Input
              {...aria}
              name="clientName"
              required
              maxLength={150}
              defaultValue={initial?.clientName}
            />
          )}
        </FormField>
      </div>

      <FormField id="description" label="Descripción" error={error("description")}>
        {(aria) => (
          <Textarea
            {...aria}
            name="description"
            maxLength={2000}
            defaultValue={initial?.description}
          />
        )}
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <SystemFieldset
          prefix="source"
          legend="Sistema de origen"
          initial={initial?.source}
          error={error}
        />
        <SystemFieldset
          prefix="target"
          legend="Sistema de destino"
          initial={initial?.target}
          error={error}
        />
      </div>

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : initial ? "Guardar cambios" : "Crear integración"}
        </Button>
        <Link
          href={initial ? `/integrations/${initial.id}` : "/integrations"}
          className={buttonVariants({ variant: "ghost" })}
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}

function SystemFieldset({
  prefix,
  legend,
  initial,
  error,
}: {
  prefix: "source" | "target";
  legend: string;
  initial?: FormatValues;
  error: (key: string) => string | undefined;
}) {
  return (
    <fieldset className="space-y-4 rounded-lg border p-4">
      <legend className="px-1 text-sm font-medium">{legend}</legend>
      <FormField
        id={`${prefix}SystemName`}
        label="Nombre del sistema"
        error={error(`${prefix}.systemName`)}
      >
        {(aria) => (
          <Input
            {...aria}
            name={`${prefix}SystemName`}
            required
            maxLength={150}
            defaultValue={initial?.systemName}
          />
        )}
      </FormField>
      <FormField
        id={`${prefix}FormatType`}
        label="Tipo de formato"
        error={error(`${prefix}.formatType`)}
      >
        {(aria) => (
          <NativeSelect
            {...aria}
            name={`${prefix}FormatType`}
            defaultValue={initial?.formatType ?? "other"}
          >
            {FORMAT_TYPES.map((type) => (
              <option key={type} value={type}>
                {FORMAT_TYPE_LABELS[type]}
              </option>
            ))}
          </NativeSelect>
        )}
      </FormField>
    </fieldset>
  );
}
