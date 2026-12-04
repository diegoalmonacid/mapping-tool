import { expect } from "@playwright/test";

const MAILPIT_URL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324";

type MailpitSummary = { ID: string; Created: string };

/** Espera el último email enviado a `to` y devuelve el enlace de login que contiene. */
export async function getMagicLink(to: string, since: Date): Promise<string> {
  let link = "";
  await expect
    .poll(
      async () => {
        const res = await fetch(
          `${MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(`to:"${to}"`)}`,
        );
        if (!res.ok) return "";
        const { messages } = (await res.json()) as { messages: MailpitSummary[] };
        const latest = messages.find((m) => new Date(m.Created) >= since);
        if (!latest) return "";
        const msg = await fetch(`${MAILPIT_URL}/api/v1/message/${latest.ID}`);
        const { HTML } = (await msg.json()) as { HTML: string };
        const match = HTML.match(/href="([^"]*\/auth\/confirm[^"]*)"/);
        link = match ? match[1].replaceAll("&amp;", "&") : "";
        return link;
      },
      { timeout: 15_000, message: `no llegó el magic link a ${to}` },
    )
    .not.toBe("");
  return link;
}

export function uniqueEmail(prefix = "e2e"): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1e6)}@example.com`;
}
