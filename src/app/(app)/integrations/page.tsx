import type { Metadata } from "next";
import Link from "next/link";

import { StatusBadge } from "@/components/integrations/status-badge";
import { LocalTime } from "@/components/local-time";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listIntegrations } from "@/lib/data/integrations";

export const metadata: Metadata = { title: "Integraciones · Mapping Tool" };

export default async function IntegrationsPage({ searchParams }: PageProps<"/integrations">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  const integrations = await listIntegrations(query);
  const isEmpty = integrations.length === 0;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight">Integraciones</h1>
        <Link href="/integrations/new" className={buttonVariants()}>
          Nueva integración
        </Link>
      </div>

      {isEmpty && !query ? (
        <div className="text-muted-foreground space-y-4 rounded-lg border border-dashed p-10 text-center">
          <p>Todavía no tienes integraciones.</p>
          <Link href="/integrations/new" className={buttonVariants({ variant: "outline" })}>
            Nueva integración
          </Link>
        </div>
      ) : (
        <>
          <form role="search" action="/integrations" className="flex max-w-sm gap-2">
            <label htmlFor="q" className="sr-only">
              Buscar
            </label>
            <Input
              id="q"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Buscar por nombre o cliente"
            />
          </form>

          {isEmpty ? (
            <p className="text-muted-foreground">
              No hay integraciones que coincidan con «{query}».
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Versión</TableHead>
                  <TableHead>Última modificación</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {integrations.map((integration) => (
                  <TableRow key={integration.id}>
                    <TableCell className="font-medium">
                      <Link href={`/integrations/${integration.id}`} className="hover:underline">
                        {integration.name}
                      </Link>
                    </TableCell>
                    <TableCell>{integration.client_name}</TableCell>
                    <TableCell>
                      <StatusBadge status={integration.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      v{integration.version}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      <LocalTime iso={integration.updated_at} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </>
      )}
    </section>
  );
}
