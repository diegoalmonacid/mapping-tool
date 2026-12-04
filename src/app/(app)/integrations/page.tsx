import type { Metadata } from "next";

import { requireUser } from "@/lib/auth/require-user";

export const metadata: Metadata = { title: "Integraciones · Mapping Tool" };

export default async function IntegrationsPage() {
  await requireUser();

  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Integraciones</h1>
      <div className="text-muted-foreground rounded-lg border border-dashed p-10 text-center">
        Todavía no tienes integraciones.
      </div>
    </section>
  );
}
