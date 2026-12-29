"use client";

import { CheckIcon, Trash2Icon } from "lucide-react";
import {
  useId,
  useOptimistic,
  useState,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { cn } from "@/lib/utils";
import { removeRow, setHabitDay, type ActionResult } from "./actions";

function useAction() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function run(action: () => Promise<ActionResult>, onSuccess?: () => void) {
    startTransition(async () => {
      let result: ActionResult;
      try {
        result = await action();
      } catch (cause) {
        // Une redirection vers /login (session expirée) passe aussi par ici.
        if (cause instanceof Error && "digest" in cause) throw cause;
        result = { error: "Connexion impossible, réessayez." };
      }
      setError(result.error);
      if (!result.error) onSuccess?.();
    });
  }

  return { pending, error, run };
}

function ErrorText({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-sm text-destructive">
      {children}
    </p>
  );
}

/** Formulaire vidé après un succès, mais dont la saisie est gardée en cas d'erreur. */
export function ActionForm({
  action,
  submitLabel,
  children,
  className,
  resetOnSuccess = true,
}: {
  action: (form: FormData) => Promise<ActionResult>;
  submitLabel: string;
  children: ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
}) {
  const { pending, error, run } = useAction();

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        run(
          () => action(data),
          () => resetOnSuccess && form.reset(),
        );
      }}
    >
      <div className={cn("flex flex-wrap items-end gap-3", className)}>
        {children}
        <Button type="submit" disabled={pending}>
          {submitLabel}
        </Button>
      </div>
      <ErrorText>{error}</ErrorText>
    </form>
  );
}

export function Field({
  label,
  className,
  ...props
}: { label: string } & ComponentProps<typeof Input>) {
  const id = useId();
  return (
    <div className={cn("flex min-w-36 flex-1 flex-col gap-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  );
}

export function SelectField({
  label,
  options,
  ...props
}: {
  label: string;
  options: Record<string, string>;
} & Omit<ComponentProps<typeof NativeSelect>, "children">) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect id={id} {...props}>
        <Options options={options} />
      </NativeSelect>
    </div>
  );
}

function Options({ options }: { options: Record<string, string> }) {
  return Object.entries(options).map(([value, label]) => (
    <NativeSelectOption key={value} value={value}>
      {label}
    </NativeSelectOption>
  ));
}

export function StatusSelect({
  label,
  value,
  options,
  action,
}: {
  label: string;
  value: string;
  options: Record<string, string>;
  action: (status: string) => Promise<ActionResult>;
}) {
  const { error, run } = useAction();
  const [shown, setShown] = useOptimistic(value);
  return (
    <div>
      <NativeSelect
        size="sm"
        aria-label={label}
        value={shown}
        onChange={(event) => {
          const next = event.target.value;
          run(() => {
            setShown(next);
            return action(next);
          });
        }}
      >
        <Options options={options} />
      </NativeSelect>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function DateInput({
  label,
  value,
  action,
}: {
  label: string;
  value: string | null;
  action: (day: string) => Promise<ActionResult>;
}) {
  const { error, run } = useAction();
  return (
    <div>
      <Input
        // Réaligne le champ si la valeur enregistrée change.
        key={value}
        type="date"
        aria-label={label}
        defaultValue={value ?? ""}
        className="h-7 w-36"
        onBlur={(event) => {
          const next = event.target.value;
          if (next !== (value ?? "")) run(() => action(next));
        }}
      />
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function DeleteButton({
  table,
  id,
  name,
}: {
  table: Parameters<typeof removeRow>[0];
  id: number;
  name: string;
}) {
  const { pending, error, run } = useAction();
  return (
    <div>
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={pending}
        aria-label={`Supprimer « ${name} »`}
        onClick={() => {
          if (confirm(`Supprimer définitivement « ${name} » ?`)) {
            run(() => removeRow(table, id));
          }
        }}
      >
        <Trash2Icon />
      </Button>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}

export function HabitDay({
  habitId,
  day,
  label,
  short,
  done,
}: {
  habitId: number;
  day: string;
  label: string;
  short: string;
  done: boolean;
}) {
  const { error, run } = useAction();
  const [shown, setShown] = useOptimistic(done);
  return (
    <div className="flex flex-col items-center gap-1">
      <span aria-hidden="true" className="text-xs text-muted-foreground">
        {short}
      </span>
      <Button
        variant={shown ? "default" : "outline"}
        size="icon"
        aria-pressed={shown}
        aria-label={label}
        onClick={() =>
          run(() => {
            setShown(!shown);
            return setHabitDay(habitId, day, !shown);
          })
        }
      >
        {shown && <CheckIcon />}
      </Button>
      <ErrorText>{error}</ErrorText>
    </div>
  );
}
