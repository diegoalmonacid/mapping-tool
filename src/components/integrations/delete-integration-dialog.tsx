"use client";

import { type IntegrationFormState, deleteIntegration } from "@/app/(app)/integrations/actions";
import { FormField, fieldError } from "@/components/forms/form-field";
import { useActionForm } from "@/components/forms/use-action-form";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Eliminación con confirmación escribiendo el nombre (SA § deleteIntegration). */
export function DeleteIntegrationDialog({ id, name }: { id: string; name: string }) {
  const { state, pending, onSubmit } = useActionForm<IntegrationFormState>(deleteIntegration, null);
  const confirmError = fieldError(state, "confirmName");
  const formError = state && !state.ok && !confirmError ? state.error : null;

  return (
    <AlertDialog>
      <AlertDialogTrigger render={<Button variant="destructive" />}>Eliminar</AlertDialogTrigger>
      <AlertDialogContent>
        <form onSubmit={onSubmit} className="grid gap-4" noValidate>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar «{name}»?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminarán la integración, sus formatos y todos sus campos. No se puede deshacer.
              Escribe el nombre de la integración para confirmar.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <input type="hidden" name="id" value={id} />
          <FormField id="confirmName" label="Nombre de la integración" error={confirmError}>
            {(aria) => <Input {...aria} name="confirmName" autoComplete="off" />}
          </FormField>
          {formError ? (
            <p role="alert" className="text-destructive text-sm">
              {formError}
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button type="submit" variant="destructive" disabled={pending}>
              {pending ? "Eliminando…" : "Eliminar integración"}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
