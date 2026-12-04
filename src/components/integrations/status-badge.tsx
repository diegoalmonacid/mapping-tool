import { Badge } from "@/components/ui/badge";
import { INTEGRATION_STATUS_LABELS } from "@/lib/domain/labels";
import type { IntegrationStatus } from "@/lib/domain/types";

const VARIANTS = {
  draft: "secondary",
  in_review: "outline",
  agreed: "default",
} as const satisfies Record<IntegrationStatus, "secondary" | "outline" | "default">;

export function StatusBadge({ status }: { status: IntegrationStatus }) {
  return <Badge variant={VARIANTS[status]}>{INTEGRATION_STATUS_LABELS[status]}</Badge>;
}
