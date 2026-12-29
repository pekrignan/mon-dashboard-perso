"use server";

import { refresh } from "next/cache";
import { requireUser } from "@/lib/auth";
import { JOB_STATUS, TASK_STATUS } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { error?: string };

type Db = Awaited<ReturnType<typeof createClient>>;
const INVALID: ActionResult = { error: "Vérifiez les champs du formulaire." };
const TABLES = [
  "tasks",
  "transactions",
  "job_applications",
  "habits",
  "goals",
] as const;

// Les arguments viennent du navigateur : ils sont vérifiés ici, puis par les
// contraintes et les règles RLS de la base.
async function write(
  run: (db: Db) => PromiseLike<{ error: { code: string } | null }>,
): Promise<ActionResult> {
  await requireUser();
  const { error } = await run(await createClient());
  if (error) {
    console.error("Écriture Supabase refusée :", error.code);
    return { error: "L'enregistrement a échoué, réessayez." };
  }
  refresh();
  return {};
}

function text(form: FormData, name: string, max = 200) {
  const value = String(form.get(name) ?? "").trim();
  return value.length <= max ? value : "";
}

function amount(form: FormData, name: string) {
  const value = Number(String(form.get(name) ?? "").replace(",", "."));
  return Number.isFinite(value) && value < 1e10
    ? Math.round(value * 100) / 100
    : NaN;
}

function isDay(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  );
}

export async function addTask(form: FormData) {
  const title = text(form, "title");
  const due = text(form, "due_date");
  if (!title || (due && !isDay(due))) return INVALID;
  return write((db) =>
    db.from("tasks").insert({ title, due_date: due || null }),
  );
}

export async function setTaskStatus(id: number, status: string) {
  if (!Object.hasOwn(TASK_STATUS, status)) return INVALID;
  return write((db) => db.from("tasks").update({ status }).eq("id", id));
}

export async function addTransaction(form: FormData) {
  const kind = text(form, "kind");
  const label = text(form, "label");
  const day = text(form, "occurred_on");
  const value = amount(form, "amount");
  if (!["income", "expense"].includes(kind) || !label || !isDay(day)) {
    return INVALID;
  }
  if (!(value > 0)) return { error: "Le montant doit être supérieur à zéro." };
  return write((db) =>
    db
      .from("transactions")
      .insert({ kind, label, amount: value, occurred_on: day }),
  );
}

export async function addJob(form: FormData) {
  const company = text(form, "company");
  const role = text(form, "role");
  const url = text(form, "url", 2000);
  const status = text(form, "status");
  const followUp = text(form, "follow_up_on");
  if (
    !company ||
    !role ||
    !Object.hasOwn(JOB_STATUS, status) ||
    (followUp && !isDay(followUp))
  ) {
    return INVALID;
  }
  if (url && !/^https?:\/\//i.test(url)) {
    return { error: "Le lien doit commencer par http:// ou https://." };
  }
  return write((db) =>
    db.from("job_applications").insert({
      company,
      role,
      status,
      url: url || null,
      follow_up_on: followUp || null,
    }),
  );
}

export async function setJobStatus(id: number, status: string) {
  if (!Object.hasOwn(JOB_STATUS, status)) return INVALID;
  return write((db) =>
    db.from("job_applications").update({ status }).eq("id", id),
  );
}

export async function setFollowUp(id: number, day: string) {
  if (day && !isDay(day)) return INVALID;
  return write((db) =>
    db
      .from("job_applications")
      .update({ follow_up_on: day || null })
      .eq("id", id),
  );
}

export async function addHabit(form: FormData) {
  const name = text(form, "name", 100);
  if (!name) return INVALID;
  return write((db) => db.from("habits").insert({ name }));
}

export async function setHabitDay(id: number, day: string, done: boolean) {
  if (!isDay(day)) return INVALID;
  return write((db) =>
    done
      ? db
          .from("habit_logs")
          .upsert(
            { habit_id: id, day },
            { onConflict: "habit_id,day", ignoreDuplicates: true },
          )
      : db.from("habit_logs").delete().eq("habit_id", id).eq("day", day),
  );
}

export async function addGoal(form: FormData) {
  const title = text(form, "title");
  const unit = text(form, "unit", 20);
  const target = amount(form, "target");
  if (!title) return INVALID;
  if (!(target > 0)) return { error: "La cible doit être supérieure à zéro." };
  return write((db) =>
    db.from("goals").insert({ title, target, unit: unit || null }),
  );
}

export async function setGoalCurrent(id: number, form: FormData) {
  const current = amount(form, "current");
  if (!(current >= 0)) return INVALID;
  return write((db) => db.from("goals").update({ current }).eq("id", id));
}

export async function removeRow(table: (typeof TABLES)[number], id: number) {
  if (!TABLES.includes(table)) return INVALID;
  return write((db) => db.from(table).delete().eq("id", id));
}
