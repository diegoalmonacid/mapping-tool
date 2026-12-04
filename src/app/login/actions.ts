"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { type ActionResult, fail, fromZodError, ok } from "@/lib/actions/result";
import { HOME_PATH, LOGIN_PATH } from "@/lib/auth/routes";
import { createClient } from "@/lib/supabase/server";
import { magicLinkSchema } from "@/lib/validation/auth";

export type MagicLinkState = ActionResult<{ email: string }> | null;

/** Envía el magic link. No revela si la cuenta existe (SA § Auth). */
export async function requestMagicLink(
  _prev: MagicLinkState,
  formData: FormData,
): Promise<MagicLinkState> {
  const parsed = magicLinkSchema.safeParse({ email: formData.get("email") });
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

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(LOGIN_PATH);
}
