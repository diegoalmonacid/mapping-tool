import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { HOME_PATH, LOGIN_PATH, isPublicPath } from "@/lib/auth/routes";
import { getPublicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

/**
 * Refresca la sesión de Supabase en cada request y hace la redirección optimista:
 * sin sesión → /login; con sesión en /login o / → /integrations.
 * La autorización real se repite en cada página, acción y route handler.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const env = getPublicEnv();

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
          Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
        },
      },
    },
  );

  // No ejecutar código entre createServerClient y getClaims: puede desloguear al usuario.
  const { data } = await supabase.auth.getClaims();
  const isSignedIn = Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  const redirectTo = (path: string) => {
    const url = request.nextUrl.clone();
    url.pathname = path;
    url.search = "";
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (!isSignedIn && !isPublicPath(pathname)) {
    return redirectTo(LOGIN_PATH);
  }
  if (isSignedIn && (pathname === LOGIN_PATH || pathname === "/")) {
    return redirectTo(HOME_PATH);
  }
  return response;
}
