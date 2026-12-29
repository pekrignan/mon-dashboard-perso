"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; message?: string; email?: string };

const ERRORS: Record<string, string> = {
  invalid_credentials: "E-mail ou mot de passe incorrect.",
  email_not_confirmed: "Confirmez d'abord votre adresse e-mail.",
  email_address_invalid: "Adresse e-mail invalide.",
  weak_password: "Mot de passe trop faible.",
  over_email_send_rate_limit: "Trop d'e-mails envoyés, réessayez plus tard.",
  over_request_rate_limit: "Trop de tentatives, réessayez plus tard.",
  signup_disabled: "Les inscriptions sont désactivées.",
};

export async function authenticate(
  _state: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    return { error: "E-mail et mot de passe requis.", email };
  }

  const supabase = await createClient();
  const isSignup = formData.get("intent") === "signup";

  if (isSignup && password.length < 8) {
    return { error: "Le mot de passe doit faire au moins 8 caractères.", email };
  }

  const { data, error } = isSignup
    ? await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/auth/confirm`,
        },
      })
    : await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return {
      error: ERRORS[error.code ?? ""] ?? "Une erreur est survenue, réessayez.",
      email,
    };
  }

  if (!data.session) {
    return {
      message: "Vérifiez votre boîte mail pour confirmer votre inscription.",
      email,
    };
  }

  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  // "local" : ne déconnecte que ce navigateur
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
