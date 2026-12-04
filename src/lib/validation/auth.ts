import { z } from "zod";

export const magicLinkSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email({ error: "Ingresa un email válido" })),
});

export type MagicLinkInput = z.infer<typeof magicLinkSchema>;
