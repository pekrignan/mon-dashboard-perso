"use client";

import { useActionState, useId } from "react";
import { authenticate, type AuthState } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    authenticate,
    {},
  );

  const emailId = useId();
  const passwordId = useId();

  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor={emailId}>E-mail</Label>
        <Input
          id={emailId}
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          className="h-10"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={passwordId}>Mot de passe</Label>
        <Input
          id={passwordId}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-10"
        />
      </div>

      <div aria-live="polite" className="text-sm">
        {state.error && (
          <p className="text-destructive">{state.error}</p>
        )}
        {state.message && (
          <p className="text-green-700 dark:text-green-400">{state.message}</p>
        )}
      </div>

      <Button
        type="submit"
        name="intent"
        value="login"
        disabled={pending}
        className="h-10"
      >
        Se connecter
      </Button>
      <Button
        type="submit"
        name="intent"
        value="signup"
        variant="outline"
        disabled={pending}
        className="h-10"
      >
        Créer un compte
      </Button>
    </form>
  );
}
