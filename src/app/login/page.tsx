import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { getDevLoginConfig } from "@/lib/auth/dev-login";

export const metadata: Metadata = { title: "Entrar · Mapping Tool" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-24">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Entrar a Mapping Tool</h1>
        <p className="text-muted-foreground">
          Te enviaremos un enlace a tu email para iniciar sesión, sin contraseña.
        </p>
      </div>
      <Suspense>
        <LoginForm devLoginEnabled={getDevLoginConfig() !== null} />
      </Suspense>
    </main>
  );
}
