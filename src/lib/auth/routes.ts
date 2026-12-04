/** Rutas accesibles sin sesión (RT: contracts/routes.md). */
const PUBLIC_EXACT = ["/login"] as const;
const PUBLIC_PREFIXES = ["/login/", "/auth/"] as const;

export const LOGIN_PATH = "/login";
export const HOME_PATH = "/integrations";

export function isPublicPath(pathname: string): boolean {
  return (
    (PUBLIC_EXACT as readonly string[]).includes(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  );
}

/** Acepta solo rutas internas relativas para evitar open redirects. */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return HOME_PATH;
  }
  return next;
}
