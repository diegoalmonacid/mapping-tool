"use client";

import {
  type FieldFormState,
  createField,
  updateField,
} from "@/app/(app)/integrations/[id]/formats/actions";
import { FormField, fieldError } from "@/components/forms/form-field";
import { useActionForm } from "@/components/forms/use-action-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { FIELD_DATA_TYPE_LABELS } from "@/lib/domain/labels";
import { FIELD_DATA_TYPES, type Field } from "@/lib/domain/types";

type Props = {
  formatId: string;
  /** Campo a editar; `null` para agregar uno nuevo. */
  field: Field | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function FieldFormDialog({ formatId, field, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{field ? "Editar campo" : "Agregar campo"}</DialogTitle>
        </DialogHeader>
        {/* Se monta al abrir: el estado del formulario empieza limpio cada vez. */}
        {open ? (
          <FieldForm
            key={field?.id ?? "new"}
            formatId={formatId}
            field={field}
            onSaved={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function FieldForm({
  formatId,
  field,
  onSaved,
}: {
  formatId: string;
  field: Field | null;
  onSaved: () => void;
}) {
  const { state, pending, onSubmit } = useActionForm<FieldFormState>(async (prev, formData) => {
    const result = await (field ? updateField : createField)(prev, formData);
    if (result?.ok) onSaved();
    return result;
  }, null);
  const error = (key: string) => fieldError(state, key);
  const formError = state && !state.ok && !state.fieldErrors ? state.error : null;

  return (
    <form onSubmit={onSubmit} className="grid gap-4" noValidate>
      {field ? (
        <input type="hidden" name="id" value={field.id} />
      ) : (
        <input type="hidden" name="formatId" value={formatId} />
      )}
      {formError ? (
        <p role="alert" className="text-destructive text-sm">
          {formError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="field-name" label="Nombre" error={error("name")}>
          {(aria) => (
            <Input {...aria} name="name" required maxLength={200} defaultValue={field?.name} />
          )}
        </FormField>
        <FormField
          id="field-path"
          label="Ruta"
          error={error("path")}
          hint="Ubicación en la estructura, p. ej. pedido.cliente.id"
        >
          {(aria) => (
            <Input
              {...aria}
              name="path"
              required
              maxLength={500}
              defaultValue={field?.path}
              className="font-mono"
              spellCheck={false}
            />
          )}
        </FormField>
        <FormField id="field-dataType" label="Tipo de dato" error={error("dataType")}>
          {(aria) => (
            <NativeSelect {...aria} name="dataType" defaultValue={field?.data_type ?? "string"}>
              {FIELD_DATA_TYPES.map((type) => (
                <option key={type} value={type}>
                  {FIELD_DATA_TYPE_LABELS[type]}
                </option>
              ))}
            </NativeSelect>
          )}
        </FormField>
        <FormField id="field-maxLength" label="Largo máximo" error={error("maxLength")}>
          {(aria) => (
            <Input
              {...aria}
              name="maxLength"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              defaultValue={field?.max_length ?? ""}
            />
          )}
        </FormField>
      </div>

      <div className="flex items-center gap-2">
        <input
          id="field-isRequired"
          name="isRequired"
          type="checkbox"
          defaultChecked={field?.is_required ?? false}
          className="accent-primary size-4"
        />
        <label htmlFor="field-isRequired" className="text-sm font-medium">
          Obligatorio
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id="field-pattern"
          label="Formato esperado"
          error={error("pattern")}
          hint="Opcional, p. ej. AAAA-MM-DD"
        >
          {(aria) => (
            <Input {...aria} name="pattern" maxLength={200} defaultValue={field?.pattern ?? ""} />
          )}
        </FormField>
        <FormField id="field-example" label="Ejemplo" error={error("example")}>
          {(aria) => (
            <Input {...aria} name="example" maxLength={500} defaultValue={field?.example ?? ""} />
          )}
        </FormField>
      </div>

      <FormField id="field-description" label="Descripción" error={error("description")}>
        {(aria) => (
          <Textarea
            {...aria}
            name="description"
            maxLength={2000}
            defaultValue={field?.description ?? ""}
          />
        )}
      </FormField>

      <DialogFooter>
        <DialogClose render={<Button type="button" variant="outline" />}>Cancelar</DialogClose>
        <Button type="submit" disabled={pending}>
          {pending ? "Guardando…" : "Guardar campo"}
        </Button>
      </DialogFooter>
    </form>
  );
}
