import type { ReactNode } from "react";

import { Label } from "@/components/ui/label";

type Props = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  /** Recibe los atributos aria para enlazar el control con su error/ayuda. */
  children: (aria: {
    id: string;
    "aria-invalid": true | undefined;
    "aria-describedby": string | undefined;
  }) => ReactNode;
};

/** Etiqueta + control + mensaje de error accesible. */
export function FormField({ id, label, error, hint, children }: Props) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {hint ? (
        <p id={hintId} className="text-muted-foreground text-xs">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-destructive text-sm">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Primer mensaje de error de un campo, si lo hay. */
export function fieldError(
  state: { ok: false; fieldErrors?: Record<string, string[]> } | { ok: true } | null,
  key: string,
): string | undefined {
  if (!state || state.ok) return undefined;
  return state.fieldErrors?.[key]?.[0];
}
