import type { Metadata } from "next";
import Link from "next/link";

import { IntegrationForm } from "@/components/integrations/integration-form";

export const metadata: Metadata = { title: "Nueva integración · Mapping Tool" };

export default function NewIntegrationPage() {
  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <Link href="/integrations" className="text-muted-foreground text-sm hover:underline">
          ← Integraciones
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">Nueva integración</h1>
        <p className="text-muted-foreground">
          Indica qué sistema envía los datos (origen) y cuál los recibe (destino).
        </p>
      </div>
      <IntegrationForm />
    </section>
  );
}
