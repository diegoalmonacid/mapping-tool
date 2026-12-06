"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { type ActionResult, fail, fromZodError, ok } from "@/lib/actions/result";
import { DEV_LOGIN_EMAIL, getDevLoginConfig, isDevLoginAlias } from "@/lib/auth/dev-login";
import { HOME_PATH, LOGIN_PATH } from "@/lib/auth/routes";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { magicLinkSchema } from "@/lib/validation/auth";

export type MagicLinkState = ActionResult<{ email: string }> | null;

/** Envía el magic link. No revela si la cuenta existe (SA § Auth). */
export async function requestMagicLink(
  _prev: MagicLinkState,
  formData: FormData,
): Promise<MagicLinkState> {
  const rawEmail = formData.get("email");
  if (isDevLoginAlias(rawEmail) && getDevLoginConfig()) return signInAsDevUser();

  const parsed = magicLinkSchema.safeParse({ email: rawEmail });
  if (!parsed.success) return fromZodError(parsed.error);

  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  const origin = `${proto}://${host}`;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${origin}/auth/confirm?next=${encodeURIComponent(HOME_PATH)}`,
    },
  });

  if (error?.status === 429) {
    return fail("Se enviaron demasiados enlaces. Espera unos minutos e intenta de nuevo.");
  }
  if (error) {
    console.error("signInWithOtp falló", { status: error.status, code: error.code });
    return fail("No pudimos enviar el enlace. Intenta de nuevo.");
  }
  return ok({ email: parsed.data.email });
}

/** Botón "Entrar como admin": ingreso rápido de pruebas (ver src/lib/auth/dev-login.ts). */
export async function devSignIn(): Promise<MagicLinkState> {
  return signInAsDevUser();
}

/**
 * Inicia sesión con el usuario de pruebas sin enviar correo: genera el enlace con la clave de
 * servicio y lo verifica en el servidor, que deja la sesión en las cookies.
 */
async function signInAsDevUser(): Promise<MagicLinkState> {
  const config = getDevLoginConfig();
  if (!config) return fail("El ingreso rápido no está disponible en este entorno.");

  const admin = createAdminClient(config.serviceRoleKey);
  const { error: createError } = await admin.auth.admin.createUser({
    email: DEV_LOGIN_EMAIL,
    email_confirm: true,
  });
  if (createError && createError.code !== "email_exists") {
    console.error("Ingreso rápido: no se pudo crear el usuario", describeAuthError(createError));
    return fail("No se pudo iniciar el ingreso rápido.");
  }

  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email: DEV_LOGIN_EMAIL,
  });
  if (error) {
    console.error("Ingreso rápido: generateLink falló", describeAuthError(error));
    return fail("No se pudo iniciar el ingreso rápido.");
  }

  const supabase = await createClient();
  const { error: verifyError } = await supabase.auth.verifyOtp({
    type: "magiclink",
    token_hash: data.properties.hashed_token,
  });
  if (verifyError) {
    console.error("Ingreso rápido: verifyOtp falló", describeAuthError(verifyError));
    return fail("No se pudo iniciar el ingreso rápido.");
  }

  redirect(HOME_PATH);
}

/** Datos de diagnóstico de un error de Supabase Auth (nunca incluye claves ni tokens). */
function describeAuthError(error: {
  name?: string;
  status?: number;
  code?: string;
  message: string;
}) {
  return { name: error.name, status: error.status, code: error.code, message: error.message };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}
