import { createFileRoute } from "@tanstack/react-router";
import { useNeonUser } from "@/hooks/useNeonUser";
import { useState } from "react";
import Card from "@/components/dashboard/card";
import { ProfileDropdown } from "@/components/dashboard/profile-dropdown";
import { AllTransactionsVirtualList } from "@/components/dashboard/transactions-virtual-list";
import { Skeleton } from "@/components/ui/skeleton";
import { CardSkeleton } from "@/components/dashboard/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type HistoryTab = "expense" | "income";

export const Route = createFileRoute("/_authenticated/")({
  component: DashboardPage,
  pendingComponent: DashboardPending,
});

function RecentTransactionsSkeleton() {
  return (
    <div className="space-y-3 mt-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 py-2 border-b border-zinc-200 dark:border-zinc-700"
        >
          <Skeleton className="size-10 rounded-full shrink-0" />
          <div className="flex flex-col gap-2 flex-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
      ))}
    </div>
  );
}

function DashboardPending() {
  return (
    <div className="flex-1 bg-white dark:bg-zinc-900 max-w-4xl mx-auto">
      <div className="overflow-y-auto pb-28 px-4 md:px-6">
        <div className="flex flex-row justify-between items-center py-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="size-8 rounded-full" />
        </div>
        <CardSkeleton />
        <RecentTransactionsSkeleton />
      </div>
    </div>
  );
}

function DashboardPage() {
  const { user } = useNeonUser();
  const [tab, setTab] = useState<HistoryTab>("expense");

  return (
    <div className="flex-1 bg-white dark:bg-zinc-900 max-w-4xl mx-auto">
      <div className="px-4 md:px-6">
        <div className="flex flex-row justify-between items-center py-4">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-bold dark:text-white">
              Hola {user?.firstName ?? ""} 👋🏻
            </h1>
            <p className="text-xs text-muted-foreground">
              {new Date().toLocaleDateString("es-PE", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
          </div>
          <ProfileDropdown user={user} />
        </div>
        <div className=" md:pb-8 pb-4">
          <Card />
        </div>

        <Tabs
          value={tab}
          onValueChange={(value) => setTab(value as HistoryTab)}
          className="mt-2"
        >
          <TabsList className="w-full">
            <TabsTrigger value="expense">Gastos</TabsTrigger>
            <TabsTrigger value="income">Ingresos</TabsTrigger>
          </TabsList>
          <TabsContent value="expense">
            {user?.id ? (
              <AllTransactionsVirtualList userId={user.id} filter="expense" />
            ) : (
              <RecentTransactionsSkeleton />
            )}
          </TabsContent>
          <TabsContent value="income">
            {user?.id ? (
              <AllTransactionsVirtualList userId={user.id} filter="income" />
            ) : (
              <RecentTransactionsSkeleton />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
