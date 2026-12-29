const block = "rounded-xl bg-black/10 dark:bg-white/10";

/** Silhouette de tableau de bord, purement décorative : aucune vraie donnée. */
export function DashboardBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden bg-zinc-50 dark:bg-black"
    >
      <div className="mx-auto flex h-full max-w-5xl flex-col gap-6 p-6 blur-sm">
        <div className="flex items-center justify-between">
          <div className={`${block} h-8 w-40`} />
          <div className={`${block} size-8`} />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className={`${block} h-24`} />
          <div className={`${block} h-24`} />
          <div className={`${block} h-24`} />
          <div className={`${block} h-24`} />
        </div>
        <div className="grid flex-1 gap-4 sm:grid-cols-3">
          <div className={`${block} sm:col-span-2`} />
          <div className={block} />
        </div>
      </div>
    </div>
  );
}
