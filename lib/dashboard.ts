import "server-only";
import { requireUser } from "@/lib/auth";
import {
  addDays,
  monthStart,
  parisToday,
  type JobStatus,
  type TaskStatus,
} from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export type Task = {
  id: number;
  title: string;
  status: TaskStatus;
  due_date: string | null;
};
export type Transaction = {
  id: number;
  kind: "income" | "expense";
  amount: number;
  label: string;
  occurred_on: string;
};
export type Month = { month: string; income: number; expense: number };
export type JobApplication = {
  id: number;
  company: string;
  role: string;
  url: string | null;
  status: JobStatus;
  follow_up_on: string | null;
};
export type Habit = { id: number; name: string };
export type HabitLog = { habit_id: number; day: string };
export type Goal = {
  id: number;
  title: string;
  target: number;
  current: number;
  unit: string | null;
};

export const RECENT_TRANSACTIONS = 50;
export const RECENT_DONE_TASKS = 20;

/** Les règles RLS de Supabase limitent chaque requête aux lignes de l'utilisateur. */
export async function getDashboard() {
  await requireUser();
  const db = await createClient();
  const today = parisToday();
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const months = Array.from({ length: 6 }, (_, i) => monthStart(today, i - 5));

  const [open, done, transactions, budget, jobs, habits, logs, goals] =
    await Promise.all([
      db
        .from("tasks")
        .select("id, title, status, due_date")
        .neq("status", "done")
        .order("due_date", { nullsFirst: false })
        .order("id")
        .overrideTypes<Task[], { merge: false }>(),
      db
        .from("tasks")
        .select("id, title, status, due_date")
        .eq("status", "done")
        .order("id", { ascending: false })
        .limit(RECENT_DONE_TASKS)
        .overrideTypes<Task[], { merge: false }>(),
      db
        .from("transactions")
        .select("id, kind, amount, label, occurred_on")
        .order("occurred_on", { ascending: false })
        .order("id", { ascending: false })
        .limit(RECENT_TRANSACTIONS)
        .overrideTypes<Transaction[], { merge: false }>(),
      db
        .from("monthly_budget")
        .select("month, income, expense")
        .gte("month", months[0])
        .lte("month", months[5])
        .overrideTypes<Month[], { merge: false }>(),
      db
        .from("job_applications")
        .select("id, company, role, url, status, follow_up_on")
        .order("id", { ascending: false })
        .overrideTypes<JobApplication[], { merge: false }>(),
      db
        .from("habits")
        .select("id, name")
        .order("id")
        .overrideTypes<Habit[], { merge: false }>(),
      db
        .from("habit_logs")
        .select("habit_id, day")
        .gte("day", days[0])
        .overrideTypes<HabitLog[], { merge: false }>(),
      db
        .from("goals")
        .select("id, title, target, current, unit")
        .order("id")
        .overrideTypes<Goal[], { merge: false }>(),
    ]);

  return {
    today,
    days,
    tasks: [...rows(open), ...rows(done)],
    transactions: rows(transactions),
    // Un mois sans opération doit apparaître à zéro dans le graphique.
    budget: months.map(
      (month) =>
        rows(budget).find((row) => row.month === month) ?? {
          month,
          income: 0,
          expense: 0,
        },
    ),
    jobs: rows(jobs),
    habits: rows(habits),
    logs: rows(logs),
    goals: rows(goals),
  };
}

export type Dashboard = Awaited<ReturnType<typeof getDashboard>>;

function rows<T>(result: {
  data: T[] | null;
  error: { message: string } | null;
}) {
  if (result.error) {
    throw new Error(`Lecture Supabase impossible : ${result.error.message}`);
  }
  return result.data ?? [];
}
