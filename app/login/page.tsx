import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardBackdrop } from "./dashboard-backdrop";
import { LoginDialog } from "./login-dialog";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main lang="fr">
      <DashboardBackdrop />
      <LoginDialog>
        <Suspense fallback={null}>
          <LinkError searchParams={searchParams} />
        </Suspense>
        <LoginForm />
      </LoginDialog>
    </main>
  );
}

async function LinkError({
  searchParams,
}: Pick<PageProps<"/login">, "searchParams">) {
  const { error } = await searchParams;
  if (error !== "confirmation") return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      Lien de confirmation invalide ou expiré. Si votre adresse est déjà
      confirmée, connectez-vous.
    </p>
  );
}
