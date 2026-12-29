import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Renvoie l'utilisateur connecté, ou redirige vers /login.
 * À appeler dans chaque page, Server Action ou Route Handler qui touche à des
 * données privées, et sous un <Suspense> dans les composants.
 */
export const requireUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");

  return { id: data.claims.sub, email: data.claims.email };
});
