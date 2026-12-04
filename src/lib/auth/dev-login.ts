/**
 * Ingreso rápido para pruebas (sin correo). Solo funciona fuera de producción y cuando se
 * configura explícitamente: DEV_LOGIN_ENABLED=true y SUPABASE_SERVICE_ROLE_KEY (solo servidor).
 * Todos entran al mismo usuario de pruebas, así que comparten sus integraciones.
 */
export const DEV_LOGIN_ALIAS = "admin";
export const DEV_LOGIN_EMAIL = "admin@mapping-tool.test";

/** Lee DEV_LOGIN_ENABLED, SUPABASE_SERVICE_ROLE_KEY y VERCEL_ENV. */
type DevLoginEnv = Record<string, string | undefined>;

export function getDevLoginConfig(
  env: DevLoginEnv = process.env,
): { serviceRoleKey: string } | null {
  if (env.VERCEL_ENV === "production") return null;
  if (env.DEV_LOGIN_ENABLED !== "true") return null;
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceRoleKey) return null;
  return { serviceRoleKey };
}

export function isDevLoginAlias(value: unknown): boolean {
  return typeof value === "string" && value.trim().toLowerCase() === DEV_LOGIN_ALIAS;
}
