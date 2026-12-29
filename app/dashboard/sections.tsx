import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  RECENT_DONE_TASKS,
  RECENT_TRANSACTIONS,
  type Dashboard,
} from "@/lib/dashboard";
import {
  formatDay,
  formatEuros,
  formatNumber,
  JOB_STATUS,
  TASK_STATUS,
} from "@/lib/format";
import {
  addGoal,
  addHabit,
  addJob,
  addTask,
  addTransaction,
  setFollowUp,
  setGoalCurrent,
  setJobStatus,
  setTaskStatus,
} from "./actions";
import { BudgetChart } from "./budget-chart";
import {
  ActionForm,
  DateInput,
  DeleteButton,
  Field,
  HabitDay,
  SelectField,
  StatusSelect,
} from "./controls";

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <h2>{title}</h2>
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex flex-col gap-5">{children}</CardContent>
    </Card>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <p className="py-6 text-center text-sm text-muted-foreground">{children}</p>
  );
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count > 1 ? many : one}`;
}

const isLate = (task: Dashboard["tasks"][number], today: string) =>
  task.status !== "done" && task.due_date !== null && task.due_date < today;

const isActive = (job: Dashboard["jobs"][number]) =>
  job.status !== "offer" && job.status !== "rejected";

const needsFollowUp = (job: Dashboard["jobs"][number], today: string) =>
  isActive(job) && job.follow_up_on !== null && job.follow_up_on <= today;

export function Overview({ data }: { data: Dashboard }) {
  const { today, tasks, jobs, habits, logs, budget } = data;
  const open = tasks.filter((task) => task.status !== "done");
  const late = open.filter((task) => isLate(task, today)).length;
  const active = jobs.filter(isActive);
  const followUps = active.filter((job) => needsFollowUp(job, today)).length;
  const month = budget[budget.length - 1];
  const doneToday = logs.filter((log) => log.day === today).length;

  const tiles = [
    {
      label: "Tâches ouvertes",
      value: String(open.length),
      detail: late ? `${late} en retard` : "Aucune en retard",
    },
    {
      label: "Solde du mois",
      value: formatEuros(month.income - month.expense),
      detail: `${formatEuros(month.expense)} dépensés`,
    },
    {
      label: "Candidatures actives",
      value: String(active.length),
      detail: followUps
        ? plural(followUps, "relance à faire", "relances à faire")
        : "Aucune relance à faire",
    },
    {
      label: "Habitudes du jour",
      value: `${doneToday}/${habits.length}`,
      detail: formatDay(today, {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {tiles.map((tile) => (
          <Card key={tile.label}>
            <CardContent className="flex flex-col gap-1">
              <p className="text-sm text-muted-foreground">{tile.label}</p>
              <p className="text-2xl font-semibold">{tile.value}</p>
              <p className="text-xs text-muted-foreground">{tile.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <BudgetSummary budget={budget} />
    </div>
  );
}

function BudgetSummary({ budget }: Pick<Dashboard, "budget">) {
  const empty = budget.every((row) => !row.income && !row.expense);
  return (
    <Section
      title="Revenus et dépenses"
      description="Les six derniers mois, en euros"
    >
      {empty ? (
        <Empty>
          Ajoutez une opération dans l’onglet Budget pour voir le graphique.
        </Empty>
      ) : (
        <>
          <BudgetChart data={budget} />
          <details className="text-sm">
            <summary className="cursor-pointer text-muted-foreground">
              Voir les chiffres
            </summary>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Mois</TableHead>
                  <TableHead className="text-right">Revenus</TableHead>
                  <TableHead className="text-right">Dépenses</TableHead>
                  <TableHead className="text-right">Solde</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {budget.map((row) => (
                  <TableRow key={row.month} className="tabular-nums">
                    <TableCell>
                      {formatDay(row.month, { month: "long", year: "numeric" })}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatEuros(row.income)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatEuros(row.expense)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatEuros(row.income - row.expense)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </details>
        </>
      )}
    </Section>
  );
}

export function Tasks({ data: { tasks, today } }: { data: Dashboard }) {
  return (
    <Section
      title="Tâches"
      description={`Les tâches ouvertes, puis les ${RECENT_DONE_TASKS} dernières terminées`}
    >
      <ActionForm action={addTask} submitLabel="Ajouter">
        <Field label="Tâche" name="title" required maxLength={200} />
        <Field
          label="Échéance (facultatif)"
          name="due_date"
          type="date"
          className="max-w-44"
        />
      </ActionForm>
      {tasks.length === 0 ? (
        <Empty>Aucune tâche pour le moment.</Empty>
      ) : (
        <ul className="divide-y">
          {tasks.map((task) => (
            <li key={task.id} className="flex items-center gap-3 py-2">
              <div className="min-w-0 flex-1">
                <p
                  className={
                    task.status === "done"
                      ? "break-words text-muted-foreground line-through"
                      : "break-words"
                  }
                >
                  {task.title}
                </p>
                {task.due_date && (
                  <p className="flex items-center gap-2 text-xs text-muted-foreground">
                    Pour le {formatDay(task.due_date)}
                    {isLate(task, today) && (
                      <Badge variant="destructive">En retard</Badge>
                    )}
                  </p>
                )}
              </div>
              <StatusSelect
                label={`Statut de « ${task.title} »`}
                value={task.status}
                options={TASK_STATUS}
                action={setTaskStatus.bind(null, task.id)}
              />
              <DeleteButton table="tasks" id={task.id} name={task.title} />
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function Budget({
  data: { transactions, today },
}: {
  data: Dashboard;
}) {
  return (
    <Section
      title="Opérations"
      description={`Les ${RECENT_TRANSACTIONS} plus récentes`}
    >
      <ActionForm action={addTransaction} submitLabel="Ajouter">
        <SelectField
          label="Type"
          name="kind"
          options={{ expense: "Dépense", income: "Revenu" }}
        />
        <Field label="Libellé" name="label" required maxLength={200} />
        <Field
          label="Montant (€)"
          name="amount"
          type="number"
          min="0.01"
          step="0.01"
          required
          className="max-w-36"
        />
        <Field
          label="Date"
          name="occurred_on"
          type="date"
          defaultValue={today}
          required
          className="max-w-44"
        />
      </ActionForm>
      {transactions.length === 0 ? (
        <Empty>Aucune opération pour le moment.</Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Libellé</TableHead>
              <TableHead className="text-right">Montant</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{formatDay(row.occurred_on)}</TableCell>
                <TableCell className="whitespace-normal">{row.label}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {row.kind === "income" ? "+" : "−"}
                  {formatEuros(row.amount)}
                </TableCell>
                <TableCell className="w-10">
                  <DeleteButton
                    table="transactions"
                    id={row.id}
                    name={row.label}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Section>
  );
}

export function Jobs({ data: { jobs, today } }: { data: Dashboard }) {
  return (
    <Section title="Candidatures">
      <ActionForm action={addJob} submitLabel="Ajouter">
        <Field label="Entreprise" name="company" required maxLength={200} />
        <Field label="Poste" name="role" required maxLength={200} />
        <Field
          label="Lien (facultatif)"
          name="url"
          type="url"
          maxLength={2000}
          placeholder="https://…"
        />
        <SelectField
          label="Statut"
          name="status"
          options={JOB_STATUS}
          defaultValue="applied"
        />
        <Field
          label="Relance (facultatif)"
          name="follow_up_on"
          type="date"
          className="max-w-44"
        />
      </ActionForm>
      {jobs.length === 0 ? (
        <Empty>Aucune candidature pour le moment.</Empty>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Poste</TableHead>
              <TableHead>Statut</TableHead>
              <TableHead>Relance</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map((job) => (
              <TableRow key={job.id}>
                <TableCell className="min-w-40 whitespace-normal">
                  <p className="font-medium">
                    {job.url ? (
                      <a
                        href={job.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline underline-offset-4"
                      >
                        {job.role}
                      </a>
                    ) : (
                      job.role
                    )}
                  </p>
                  <p className="text-muted-foreground">{job.company}</p>
                </TableCell>
                <TableCell>
                  <StatusSelect
                    label={`Statut de « ${job.role} », ${job.company}`}
                    value={job.status}
                    options={JOB_STATUS}
                    action={setJobStatus.bind(null, job.id)}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <DateInput
                      label={`Date de relance de « ${job.role} », ${job.company}`}
                      value={job.follow_up_on}
                      action={setFollowUp.bind(null, job.id)}
                    />
                    {needsFollowUp(job, today) && (
                      <Badge variant="destructive">À relancer</Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="w-10">
                  <DeleteButton
                    table="job_applications"
                    id={job.id}
                    name={`${job.role}, ${job.company}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </Section>
  );
}

export function Habits({
  data: { habits, logs, days },
}: {
  data: Dashboard;
}) {
  const done = new Set(logs.map((log) => `${log.habit_id}:${log.day}`));
  return (
    <Section title="Habitudes" description="Les sept derniers jours">
      <ActionForm action={addHabit} submitLabel="Ajouter">
        <Field label="Habitude" name="name" required maxLength={100} />
      </ActionForm>
      {habits.length === 0 ? (
        <Empty>Aucune habitude pour le moment.</Empty>
      ) : (
        <ul className="divide-y">
          {habits.map((habit) => (
            <li
              key={habit.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <p className="min-w-32 flex-1 break-words">{habit.name}</p>
              <div className="flex items-end gap-1">
                {days.map((day) => (
                  <HabitDay
                    key={day}
                    habitId={habit.id}
                    day={day}
                    short={formatDay(day, { weekday: "narrow" })}
                    label={`${habit.name}, ${formatDay(day, { weekday: "long", day: "numeric", month: "long" })}`}
                    done={done.has(`${habit.id}:${day}`)}
                  />
                ))}
                <DeleteButton table="habits" id={habit.id} name={habit.name} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

export function Goals({ data: { goals } }: { data: Dashboard }) {
  return (
    <Section title="Objectifs">
      <ActionForm action={addGoal} submitLabel="Ajouter">
        <Field
          label="Objectif"
          name="title"
          required
          maxLength={200}
          placeholder="Lire des livres"
        />
        <Field
          label="Cible"
          name="target"
          type="number"
          min="0.01"
          step="0.01"
          required
          className="max-w-32"
        />
        <Field
          label="Unité (facultatif)"
          name="unit"
          maxLength={20}
          placeholder="livres"
          className="max-w-40"
        />
      </ActionForm>
      {goals.length === 0 ? (
        <Empty>Aucun objectif pour le moment.</Empty>
      ) : (
        <ul className="divide-y">
          {goals.map((goal) => {
            const percent = Math.floor((goal.current / goal.target) * 100);
            return (
              <li key={goal.id} className="flex flex-col gap-3 py-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words">{goal.title}</p>
                    <p className="text-xs text-muted-foreground tabular-nums">
                      {formatNumber(goal.current)} / {formatNumber(goal.target)}{" "}
                      {goal.unit} ({percent} %)
                    </p>
                  </div>
                  <DeleteButton table="goals" id={goal.id} name={goal.title} />
                </div>
                <Progress
                  value={Math.min(percent, 100)}
                  aria-label={`Progression de « ${goal.title} »`}
                />
                <ActionForm
                  action={setGoalCurrent.bind(null, goal.id)}
                  submitLabel="Mettre à jour"
                  resetOnSuccess={false}
                >
                  <Field
                    label="Où en êtes-vous ?"
                    name="current"
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    defaultValue={goal.current}
                    className="max-w-40"
                  />
                </ActionForm>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}
