"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";

import { type MagicLinkState, devSignIn, requestMagicLink } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const LINK_ERROR = "El enlace no es válido o expiró. Pide uno nuevo.";

export function LoginForm({ devLoginEnabled = false }: { devLoginEnabled?: boolean }) {
  const [state, formAction, pending] = useActionState<MagicLinkState, FormData>(
    requestMagicLink,
    null,
  );
  const [devState, devFormAction, devPending] = useActionState<MagicLinkState, FormData>(
    devSignIn,
    null,
  );
  const searchParams = useSearchParams();
  const linkError = searchParams.get("error") ? LINK_ERROR : null;

  if (state?.ok) {
    return (
      <div role="status" className="space-y-2">
        <p className="text-lg font-medium">Revisa tu correo</p>
        <p className="text-muted-foreground">
          Enviamos un enlace para entrar a <strong>{state.data.email}</strong>. Puedes cerrar esta
          pestaña.
        </p>
      </div>
    );
  }

  const emailError = state && !state.ok ? (state.fieldErrors?.email?.[0] ?? state.error) : null;

  return (
    <form action={formAction} className="space-y-4" noValidate>
      {linkError && !state ? (
        <p role="alert" className="text-destructive text-sm">
          {linkError}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type={devLoginEnabled ? "text" : "email"}
          autoComplete="email"
          required
          aria-invalid={emailError ? true : undefined}
          aria-describedby={emailError ? "email-error" : undefined}
        />
        {emailError ? (
          <p id="email-error" role="alert" className="text-destructive text-sm">
            {emailError}
          </p>
        ) : null}
      </div>
      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Enviando…" : "Enviar enlace"}
      </Button>
      {devLoginEnabled ? (
        <div className="space-y-2 border-t pt-4">
          <Button
            type="submit"
            variant="outline"
            className="w-full"
            formAction={devFormAction}
            disabled={pending || devPending}
          >
            {devPending ? "Entrando…" : "Entrar como admin (pruebas)"}
          </Button>
          <p className="text-muted-foreground text-xs">
            Solo en entornos de prueba: entra sin correo a un usuario compartido. También puedes
            escribir «admin» como email.
          </p>
          {devState && !devState.ok ? (
            <p role="alert" className="text-destructive text-sm">
              {devState.error}
            </p>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
