import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Cliente con la clave de servicio (salta RLS). Solo para tareas administrativas del servidor;
 * nunca se importa desde componentes de cliente.
 */
export function createAdminClient(serviceRoleKey: string) {
  return createClient<Database>(getPublicEnv().NEXT_PUBLIC_SUPABASE_URL, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
