import { redirect } from "next/navigation";

import { HOME_PATH } from "@/lib/auth/routes";

// El proxy envía a /login a quien no tiene sesión; con sesión, la raíz lleva al listado.
export default function Home() {
  redirect(HOME_PATH);
}
