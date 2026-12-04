"use client";

import { ArrowDownIcon, ArrowUpIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { useOptimistic, useState, useTransition } from "react";

import { deleteField, reorderFields } from "@/app/(app)/integrations/[id]/formats/actions";
import { FieldFormDialog } from "@/components/fields/field-form-dialog";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FIELD_DATA_TYPE_LABELS } from "@/lib/domain/labels";
import type { Field } from "@/lib/domain/types";

type Props = { formatId: string; fields: Field[] };

/** Editor de campos de un formato: alta, edición, orden y eliminación (FR-008). */
export function FieldTable({ formatId, fields }: Props) {
  const [optimisticFields, applyOrder] = useOptimistic(fields, (_current, next: Field[]) => next);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<{ open: boolean; field: Field | null }>({
    open: false,
    field: null,
  });
  const [deleting, setDeleting] = useState<Field | null>(null);

  function move(index: number, offset: -1 | 1) {
    const target = index + offset;
    if (target < 0 || target >= optimisticFields.length) return;
    const next = [...optimisticFields];
    [next[index], next[target]] = [next[target]!, next[index]!];
    setError(null);
    startTransition(async () => {
      applyOrder(next);
      const result = await reorderFields({ formatId, orderedIds: next.map((f) => f.id) });
      if (!result.ok) setError(result.error);
    });
  }

  function confirmDelete() {
    const field = deleting;
    if (!field) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteField({ id: field.id });
      if (!result.ok) setError(result.error);
      setDeleting(null);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-muted-foreground text-sm" aria-live="polite">
          {optimisticFields.length === 1 ? "1 campo" : `${optimisticFields.length} campos`}
        </p>
        <Button onClick={() => setDialog({ open: true, field: null })}>Agregar campo</Button>
      </div>

      {error ? (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}

      {optimisticFields.length === 0 ? (
        <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center">
          Este formato todavía no tiene campos.
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10 text-right">#</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Ruta</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Obligatorio</TableHead>
              <TableHead className="text-right">Largo máx.</TableHead>
              <TableHead>Ejemplo</TableHead>
              <TableHead className="text-right">
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {optimisticFields.map((field, index) => (
              <TableRow key={field.id}>
                <TableCell className="text-muted-foreground text-right tabular-nums">
                  {index + 1}
                </TableCell>
                <TableCell className="font-medium" title={field.description ?? undefined}>
                  {field.name}
                </TableCell>
                <TableCell className="font-mono text-xs">{field.path}</TableCell>
                <TableCell>{FIELD_DATA_TYPE_LABELS[field.data_type]}</TableCell>
                <TableCell>{field.is_required ? "Sí" : "No"}</TableCell>
                <TableCell className="text-right tabular-nums">{field.max_length ?? "—"}</TableCell>
                <TableCell className="max-w-48 truncate">{field.example ?? "—"}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Subir ${field.name}`}
                      disabled={pending || index === 0}
                      onClick={() => move(index, -1)}
                    >
                      <ArrowUpIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Bajar ${field.name}`}
                      disabled={pending || index === optimisticFields.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      <ArrowDownIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Editar ${field.name}`}
                      onClick={() => setDialog({ open: true, field })}
                    >
                      <PencilIcon />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Eliminar ${field.name}`}
                      disabled={pending}
                      onClick={() => setDeleting(field)}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <FieldFormDialog
        formatId={formatId}
        field={dialog.field}
        open={dialog.open}
        onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}
      />

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar el campo «{deleting?.name}»?</AlertDialogTitle>
            <AlertDialogDescription>
              Se quitará de este formato. No se puede deshacer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button variant="destructive" disabled={pending} onClick={confirmDelete}>
              Eliminar campo
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
