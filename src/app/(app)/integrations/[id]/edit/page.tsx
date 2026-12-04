import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { IntegrationForm } from "@/components/integrations/integration-form";
import { getIntegration } from "@/lib/data/integrations";

export const metadata: Metadata = { title: "Editar integración · Mapping Tool" };

export default async function EditIntegrationPage({
  params,
}: PageProps<"/integrations/[id]/edit">) {
  const { id } = await params;
  const integration = await getIntegration(id);
  if (!integration) notFound();

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <Link
          href={`/integrations/${integration.id}`}
          className="text-muted-foreground text-sm hover:underline"
        >
          ← {integration.name}
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight">Editar integración</h1>
      </div>
      <IntegrationForm
        initial={{
          id: integration.id,
          name: integration.name,
          clientName: integration.client_name,
          description: integration.description ?? "",
          source: {
            systemName: integration.source.system_name,
            formatType: integration.source.format_type,
          },
          target: {
            systemName: integration.target.system_name,
            formatType: integration.target.format_type,
          },
        }}
      />
    </section>
  );
}
