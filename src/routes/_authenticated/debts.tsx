import { createFileRoute, Link } from "@tanstack/react-router";
import { useNeonUser } from "@/hooks/useNeonUser";
import { useEffect, useMemo, useState } from "react";
import { useDebtStore } from "@/stores/debt";
import { GlassButton, GlassCard, GlassTabs } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { Checkbox } from "@/components/liquid-glass/controls/Checkbox";
import { Money } from "@/components/money";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/helpers/dateFormatter";
import { useIsMobile } from "@/hooks/useIsMobile";
import { DoubleCheck, ChevronRight, HandCoins, Plus, Search, Bin, X } from "@keyline-icons/react";
import { Skeleton } from "@/components/ui/skeleton";
import type { IDebt } from "@/interfaces";

type DebtFilter = "all" | "active" | "paid";

export const Route = createFileRoute("/_authenticated/debts")({
  component: DebtsPage,
  pendingComponent: DebtsPending,
});

function DebtListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-3 py-2 border-b border-zinc-200 dark:border-zinc-700"
        >
          <Skeleton className="size-10 rounded-full shrink-0" />
          <div className="flex flex-col gap-2 flex-1 min-w-0">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
            <Skeleton className="h-4 w-12 rounded-full" />
          </div>
          <Skeleton className="h-5 w-16 shrink-0" />
        </div>
      ))}
    </div>
  );
}

function DebtsPending() {
  return (
    <div className="bg-white dark:bg-zinc-900 max-w-4xl mx-auto">
      <div className="flex flex-col gap-8">
        <div className="flex flex-row justify-between items-center p-4 pt-7">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="size-9 rounded-md" />
        </div>
      </div>
      <div className="overflow-y-auto pb-28 px-4">
        <div className="flex flex-col gap-3 mt-4">
          <Skeleton className="h-10 w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-9 w-16 rounded-md" />
            <Skeleton className="h-9 w-16 rounded-md" />
            <Skeleton className="h-9 w-20 rounded-md" />
          </div>
        </div>
        <div className="mt-4">
          <DebtListSkeleton />
        </div>
      </div>
    </div>
  );
}

type DebtRowSelection = {
  enabled: boolean;
  selected: boolean;
  onToggle: (id: number) => void;
};

const iconTone: Record<IDebt["status"], string> = {
  active: "bg-primary/10 text-primary dark:bg-primary/20",
  paid: "bg-destructive/10 text-destructive dark:bg-destructive/20",
  overdue: "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  partial: "bg-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
};

function DebtRow({
  debt,
  selection,
}: {
  debt: IDebt;
  selection: DebtRowSelection;
}) {
  const isMobile = useIsMobile();
  const displayName =
    debt.name.length > (isMobile ? 18 : 30)
      ? `${debt.name.slice(0, isMobile ? 18 : 30)}...`
      : debt.name;

  const selectable = selection.enabled && debt.status === "paid";

  const content = (
    <>
      <div
        className={`size-10 rounded-full flex items-center justify-center shrink-0 ${iconTone[debt.status]}`}
      >
        <HandCoins className="size-5" />
      </div>
      <div className="flex flex-row justify-between items-center flex-1 min-w-0">
        <div className="flex flex-col min-w-0">
          <h3 className="md:text-lg dark:text-white truncate">{displayName}</h3>
          <p className="text-xs text-muted-foreground truncate">
            {debt.creditor
              ? `${debt.creditor} • ${formatDate(debt.created_at)}`
              : formatDate(debt.created_at)}
          </p>
        </div>
        <div className="flex flex-row items-center gap-2 shrink-0 ml-2">
          <p className="md:text-xl font-semibold">
            <Money value={debt.amount} />
          </p>
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </div>
      </div>
    </>
  );

  return (
    <div
      className={`border-b border-zinc-200 dark:border-zinc-700 ${
        selection.enabled && !selectable ? "opacity-40" : ""
      }`}
    >
      {selectable ? (
        <div className="flex flex-row items-center gap-2 py-2">
          <div className="flex shrink-0 items-center pl-1">
            <Checkbox
              checked={selection.selected}
              onChange={() => selection.onToggle(debt.id)}
              label=""
              size="sm"
            />
          </div>
          <div
            role="button"
            tabIndex={0}
            onClick={() => selection.onToggle(debt.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                selection.onToggle(debt.id);
              }
            }}
            className="flex flex-1 flex-row gap-2 items-center rounded-lg cursor-pointer hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            {content}
          </div>
        </div>
      ) : (
        <Link
          to="/debt/$id"
          params={{ id: String(debt.id) }}
          className="flex flex-1 py-2 flex-row gap-2 items-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          {content}
        </Link>
      )}
    </div>
  );
}

function DebtsPage() {
  const { user } = useNeonUser();
  const { debts, loading, getDebts, deleteDebts } = useDebtStore();
  const [filter, setFilter] = useState<DebtFilter>("all");
  const [search, setSearch] = useState("");
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    if (user?.id) getDebts(user.id);
  }, [user?.id]);

  useEffect(() => {
    setSelectedIds(new Set());
  }, [filter, search]);

  const paidDebtsCount = useMemo(
    () => debts.filter((d) => d.status === "paid").length,
    [debts],
  );

  const filteredDebts = useMemo(() => {
    let result = debts;

    if (filter === "paid") result = result.filter((d) => d.status === "paid");
    else if (filter === "active") result = result.filter((d) => d.status !== "paid");

    const q = search.trim().toLowerCase();
    if (q) {
      result = result.filter((d) => d.name.toLowerCase().includes(q));
    }

    return result;
  }, [debts, filter, search]);

  const toggleSelection = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const exitSelection = () => {
    setSelectionMode(false);
    setSelectedIds(new Set());
  };

  const handleBulkDelete = async () => {
    const ids = [...selectedIds];
    setConfirmOpen(false);
    exitSelection();
    try {
      await deleteDebts(ids);
    } catch {
      // error ya manejado en el store con toast
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 max-w-4xl mx-auto">
      <div className="flex flex-col gap-8">
        <div className="flex flex-row justify-between items-center p-4 pt-7">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold md:text-5xl">Deudas</h1>
            <span className="text-sm md:text-md">
              {selectionMode
                ? "Selecciona las deudas pagadas que quieres eliminar."
                : "Gestiona el dinero que te deben."}
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {selectionMode ? (
              <GlassButton
                size="lg"
                className="w-12 !px-0"
                aria-label="Cancelar selección"
                onClick={exitSelection}
              >
                <X />
              </GlassButton>
            ) : (
              <GlassButton asChild size="lg" className="w-12 !px-0" aria-label="Agregar deuda">
                <Link to="/add-debt" search={{ id: undefined }}>
                  <Plus />
                </Link>
              </GlassButton>
            )}
          </div>
        </div>
      </div>
      <div className="overflow-y-auto pb-28 px-4">
        <div className="flex flex-col gap-3 mt-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 pr-9"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Limpiar búsqueda"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <GlassTabs
              aria-label="Filtrar deudas"
              value={filter}
              onValueChange={setFilter}
              options={[
                { value: "all", label: "Todas" },
                { value: "active", label: "Activas" },
                { value: "paid", label: "Pagadas" },
              ]}
              size="md"
              className="w-fit"
            />
            {!selectionMode && paidDebtsCount > 0 && (
              <GlassButton
                size="md"
                className="w-10 shrink-0 !px-0"
                aria-label="Seleccionar deudas pagadas"
                onClick={() => setSelectionMode(true)}
              >
                <DoubleCheck />
              </GlassButton>
            )}
          </div>
        </div>
        <div className="space-y-0 mt-4">
          {loading ? (
            <DebtListSkeleton />
          ) : filteredDebts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-center text-xl text-muted-foreground md:text-2xl">
                {debts.length === 0
                  ? "No hay deudas registradas"
                  : search.trim()
                    ? `Sin resultados para "${search.trim()}"`
                    : filter === "active"
                      ? "No hay deudas activas"
                      : filter === "paid"
                        ? "No hay deudas pagadas"
                        : "No hay deudas registradas"}
              </p>
              <p className="text-center text-sm text-muted-foreground md:text-base">
                {debts.length === 0
                  ? 'Haz click en "+" para registrar una deuda'
                  : search.trim()
                    ? "Intenta con otro nombre"
                    : "No hay resultados para este filtro"}
              </p>
            </div>
          ) : (
            filteredDebts.map((debt) => (
              <DebtRow
                key={debt.id}
                debt={debt}
                selection={{
                  enabled: selectionMode,
                  selected: selectedIds.has(debt.id),
                  onToggle: toggleSelection,
                }}
              />
            ))
          )}
        </div>
      </div>

      {selectionMode && (
        <div className="fixed inset-x-0 bottom-[calc(72px_+_env(safe-area-inset-bottom)_+_1rem)] z-40 px-4 md:bottom-6">
          <GlassCard className="mx-auto flex w-fit items-center gap-2 px-3 py-2">
            <GlassButton
              size="lg"
              className="w-12 !px-0"
              aria-label="Cancelar selección"
              onClick={exitSelection}
            >
              <X />
            </GlassButton>
            <GlassButton
              material="tinted"
              size="lg"
              className="w-12 !px-0 bg-destructive text-white"
              aria-label="Eliminar deudas seleccionadas"
              disabled={selectedIds.size === 0}
              onClick={() => setConfirmOpen(true)}
            >
              <Bin />
            </GlassButton>
          </GlassCard>
        </div>
      )}

      <GlassDialog alert open={confirmOpen} onOpenChange={setConfirmOpen}>
        <GlassDialogContent>
          <GlassDialogTitle>¿Eliminar deudas pagadas?</GlassDialogTitle>
          <GlassDialogDescription>
            Se eliminarán las deudas pagadas seleccionadas. Esta acción no se
            puede deshacer.
          </GlassDialogDescription>
          <GlassDialogFooter>
            <GlassDialogClose variant="quiet">Cancelar</GlassDialogClose>
            <GlassDialogClose variant="destructive" onClick={handleBulkDelete}>
              Eliminar
            </GlassDialogClose>
          </GlassDialogFooter>
        </GlassDialogContent>
      </GlassDialog>
    </div>
  );
}
