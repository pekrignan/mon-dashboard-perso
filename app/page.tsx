import { Suspense } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getDashboard } from "@/lib/dashboard";
import {
  Budget,
  Goals,
  Habits,
  Jobs,
  Overview,
  Tasks,
} from "./dashboard/sections";
import { UserBar } from "./user-bar";

export default function Home() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Mon tableau de bord</h1>
        <Suspense fallback={null}>
          <UserBar />
        </Suspense>
      </header>
      <main>
        <Suspense
          fallback={
            <p role="status" className="py-12 text-center text-muted-foreground">
              Chargement…
            </p>
          }
        >
          <DashboardTabs />
        </Suspense>
      </main>
    </div>
  );
}

async function DashboardTabs() {
  const data = await getDashboard();
  return (
    <Tabs defaultValue="overview" className="gap-4">
      <div className="overflow-x-auto">
        <TabsList>
          <TabsTrigger value="overview">Aperçu</TabsTrigger>
          <TabsTrigger value="tasks">Tâches</TabsTrigger>
          <TabsTrigger value="budget">Budget</TabsTrigger>
          <TabsTrigger value="jobs">Candidatures</TabsTrigger>
          <TabsTrigger value="habits">Habitudes et objectifs</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="overview">
        <Overview data={data} />
      </TabsContent>
      <TabsContent value="tasks">
        <Tasks data={data} />
      </TabsContent>
      <TabsContent value="budget">
        <Budget data={data} />
      </TabsContent>
      <TabsContent value="jobs">
        <Jobs data={data} />
      </TabsContent>
      <TabsContent value="habits" className="flex flex-col gap-4">
        <Habits data={data} />
        <Goals data={data} />
      </TabsContent>
    </Tabs>
  );
}
