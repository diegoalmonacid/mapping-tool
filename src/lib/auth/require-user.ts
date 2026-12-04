import "server-only";

import type { User } from "@supabase/supabase-js";
import { redirect } from "next/navigation";

import { LOGIN_PATH } from "@/lib/auth/routes";
import { createClient } from "@/lib/supabase/server";

type Supabase = Awaited<ReturnType<typeof createClient>>;

/** Para páginas y Server Actions: devuelve el usuario verificado o redirige a /login. */
export async function requireUser(): Promise<{ supabase: Supabase; user: User }> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    redirect(LOGIN_PATH);
  }
  return { supabase, user: data.user };
}

/** Para Route Handlers: devuelve null si no hay sesión (el handler responde 401). */
export async function getUserOrNull(): Promise<{ supabase: Supabase; user: User } | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return { supabase, user: data.user };
}
