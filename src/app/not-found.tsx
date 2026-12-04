import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-4 px-6 py-24">
      <h1 className="text-2xl font-semibold tracking-tight">No encontrado</h1>
      <p className="text-muted-foreground">Lo que buscas no existe o no tienes acceso a ello.</p>
      <Link href="/integrations" className={buttonVariants({ variant: "outline" })}>
        Volver a integraciones
      </Link>
    </main>
  );
}
