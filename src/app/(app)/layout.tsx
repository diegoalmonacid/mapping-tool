import Link from "next/link";
import { Suspense } from "react";

import { signOut } from "@/app/login/actions";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth/require-user";

async function CurrentUser() {
  const { user } = await requireUser();
  return <span className="text-muted-foreground text-sm">{user.email}</span>;
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-6">
          <Link href="/integrations" className="font-semibold tracking-tight">
            Mapping Tool
          </Link>
          <div className="flex items-center gap-4">
            <Suspense fallback={<Skeleton className="h-4 w-40" />}>
              <CurrentUser />
            </Suspense>
            <form action={signOut}>
              <Button type="submit" variant="ghost" size="sm">
                Cerrar sesión
              </Button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
      </main>
    </div>
  );
}

function PageSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
