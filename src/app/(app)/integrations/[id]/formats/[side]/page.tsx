import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FieldTable } from "@/components/fields/field-table";
import { getFormatWithFields } from "@/lib/data/integrations";
import { FORMAT_SIDE_LABELS, FORMAT_TYPE_LABELS } from "@/lib/domain/labels";
import { isFormatSide } from "@/lib/domain/types";

export const metadata: Metadata = { title: "Campos · Mapping Tool" };

export default async function FormatFieldsPage({
  params,
}: PageProps<"/integrations/[id]/formats/[side]">) {
  const { id, side } = await params;
  if (!isFormatSide(side)) notFound();
  const data = await getFormatWithFields(id, side);
  if (!data) notFound();

  const { integration, format, fields } = data;
  const otherSide = side === "source" ? "target" : "source";

  return (
    <section className="space-y-6">
      <div className="space-y-1">
        <Link
          href={`/integrations/${integration.id}`}
          className="text-muted-foreground text-sm hover:underline"
        >
          ← {integration.name}
        </Link>
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <h1 className="text-2xl font-semibold tracking-tight">
            Campos de {FORMAT_SIDE_LABELS[side].toLowerCase()}
          </h1>
          <Link
            href={`/integrations/${integration.id}/formats/${otherSide}`}
            className="text-sm hover:underline"
          >
            Ver campos de {FORMAT_SIDE_LABELS[otherSide].toLowerCase()} →
          </Link>
        </div>
        <p className="text-muted-foreground">
          {format.system_name} · {FORMAT_TYPE_LABELS[format.format_type]}
        </p>
      </div>
      <FieldTable formatId={format.id} fields={fields} />
    </section>
  );
}
