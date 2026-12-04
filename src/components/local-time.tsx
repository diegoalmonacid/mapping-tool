"use client";

import { useSyncExternalStore } from "react";

import { formatDateTime } from "@/lib/format";

const subscribe = () => () => {};

/** Fecha en la zona horaria del navegador; en el servidor se muestra en UTC. */
export function LocalTime({ iso }: { iso: string }) {
  const text = useSyncExternalStore(
    subscribe,
    () => formatDateTime(iso),
    () => `${formatDateTime(iso, "UTC")} UTC`,
  );
  return <time dateTime={iso}>{text}</time>;
}
