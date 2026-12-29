export const TASK_STATUS = {
  todo: "À faire",
  doing: "En cours",
  done: "Terminée",
} as const;

export const JOB_STATUS = {
  to_apply: "À envoyer",
  applied: "Envoyée",
  interview: "Entretien",
  offer: "Offre reçue",
  rejected: "Refusée",
} as const;

export type TaskStatus = keyof typeof TASK_STATUS;
export type JobStatus = keyof typeof JOB_STATUS;

const euros = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "EUR",
});
export const formatEuros = (value: number) => euros.format(value);
export const formatNumber = (value: number) => value.toLocaleString("fr-FR");

/** Met en forme une date « AAAA-MM-JJ » sans décalage de fuseau horaire. */
export function formatDay(
  day: string,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "short",
    year: "numeric",
  },
) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("fr-FR", {
    ...options,
    timeZone: "UTC",
  });
}

/** Date du jour à Paris, au format « AAAA-MM-JJ ». */
export function parisToday() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Paris" }).format(
    new Date(),
  );
}

export function addDays(day: string, count: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

/** Premier jour du mois de `day`, décalé de `count` mois. */
export function monthStart(day: string, count = 0) {
  const [year, month] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1 + count, 1))
    .toISOString()
    .slice(0, 10);
}
