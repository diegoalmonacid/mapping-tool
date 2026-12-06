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
  // Las claves nunca llevan espacios: se quitan los saltos de línea que deja copiar/pegar.
  const serviceRoleKey = env.SUPABASE_SERVICE_ROLE_KEY?.replace(/\s+/g, "");
  if (!serviceRoleKey) return null;
  return { serviceRoleKey };
}

export function isDevLoginAlias(value: unknown): boolean {
  return typeof value === "string" && value.trim().toLowerCase() === DEV_LOGIN_ALIAS;
}

/**
 * Datos de diagnóstico de un error de Supabase Auth para el log. Los errores de red pueden citar
 * el header Authorization, así que se ocultan las claves y tokens que aparezcan en el mensaje.
 */
export function describeAuthError(error: {
  name?: string;
  status?: number;
  code?: string;
  message: string;
}) {
  // Se oculta hasta la siguiente comilla (o el final): una clave pegada mal puede traer saltos
  // de línea, así que no basta con cortar en el primer espacio.
  const message = error.message
    .replace(/Bearer\s+[^"']*/g, "Bearer [oculto]")
    .replace(/sb_(secret|publishable)_[^"']*/g, "sb_$1_[oculto]");
  return { name: error.name, status: error.status, code: error.code, message };
}
