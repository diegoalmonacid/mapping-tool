import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DeleteIntegrationDialog } from "@/components/integrations/delete-integration-dialog";
import { StatusBadge } from "@/components/integrations/status-badge";
import { LocalTime } from "@/components/local-time";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { type FormatSummary, getIntegration } from "@/lib/data/integrations";
import { FORMAT_SIDE_LABELS, FORMAT_TYPE_LABELS } from "@/lib/domain/labels";

export const metadata: Metadata = { title: "Integración · Mapping Tool" };

export default async function IntegrationPage({ params }: PageProps<"/integrations/[id]">) {
  const { id } = await params;
  const integration = await getIntegration(id);
  if (!integration) notFound();

  return (
    <section className="space-y-8">
      <div className="space-y-3">
        <Link href="/integrations" className="text-muted-foreground text-sm hover:underline">
          ← Integraciones
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">{integration.name}</h1>
            <p className="text-muted-foreground">Cliente: {integration.client_name}</p>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/integrations/${integration.id}/edit`}
              className={buttonVariants({ variant: "outline" })}
            >
              Editar
            </Link>
            <DeleteIntegrationDialog id={integration.id} name={integration.name} />
          </div>
        </div>
        <dl className="text-muted-foreground flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <div className="flex items-center gap-2">
            <dt className="sr-only">Estado</dt>
            <dd>
              <StatusBadge status={integration.status} />
            </dd>
          </div>
          <div className="flex gap-1">
            <dt>Versión</dt>
            <dd className="tabular-nums">v{integration.version}</dd>
          </div>
          <div className="flex gap-1">
            <dt>Modificada</dt>
            <dd>
              <LocalTime iso={integration.updated_at} />
            </dd>
          </div>
        </dl>
        {integration.description ? (
          <p className="max-w-prose whitespace-pre-line">{integration.description}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormatCard integrationId={integration.id} format={integration.source} />
        <FormatCard integrationId={integration.id} format={integration.target} />
      </div>
    </section>
  );
}

function FormatCard({ integrationId, format }: { integrationId: string; format: FormatSummary }) {
  const sideLabel = FORMAT_SIDE_LABELS[format.side];
  const count = format.field_count;
  return (
    <Card>
      <CardHeader>
        <CardDescription>{sideLabel}</CardDescription>
        <CardTitle>{format.system_name}</CardTitle>
      </CardHeader>
      <CardContent className="flex items-center justify-between gap-4">
        <p className="text-muted-foreground text-sm">
          {FORMAT_TYPE_LABELS[format.format_type]} · {count} {count === 1 ? "campo" : "campos"}
        </p>
        <Link
          href={`/integrations/${integrationId}/formats/${format.side}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Campos de {sideLabel.toLowerCase()}
        </Link>
      </CardContent>
    </Card>
  );
}
