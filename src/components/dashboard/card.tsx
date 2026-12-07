import { ArrowDown, ArrowUp, Eye, Menu, RotateCcw } from "@keyline-icons/react";
import { useNeonUser } from "@/hooks/useNeonUser";
import { useIncomeStore } from "@/stores/income";
import { useExpenseStore } from "@/stores/expense";
import { useBalanceAdjustmentStore } from "@/stores/balance-adjustment";
import {
  GlassMenu,
  GlassMenuContent,
  GlassMenuItem,
  GlassMenuSeparator,
  GlassMenuTrigger,
} from "@/components/liquid-glass/glass-menu";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { BalanceAdjustmentDialog } from "./balance-adjustment-dialog";
import { Money } from "@/components/money";
import { getLocalMonthRange } from "@/lib/rangeDate";

export function CardSkeleton() {
  return (
    <Skeleton className="w-full max-w-md mx-auto my-6 h-[200px] md:h-[220px] rounded-xl md:rounded-2xl" />
  );
}

const faceClassName =
  "absolute inset-0 flex flex-col justify-between rounded-xl md:rounded-2xl p-4 border border-black/10 shadow-xl";

export default function Card() {
  const { user } = useNeonUser();
  const { sumOfAllOfExpenses, totalExpenses } = useExpenseStore();
  const { totalIncome, getTotalIncome } = useIncomeStore();
  const { balanceAdjustment, getBalanceAdjustment } = useBalanceAdjustmentStore();
  const [isVisible, setIsVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showRebalanceDialog, setShowRebalanceDialog] = useState(false);
  const monthRange = getLocalMonthRange();

  useEffect(() => {
    if (!user?.id) return;
    const range = getLocalMonthRange();
    setIsLoading(true);
    Promise.all([
      sumOfAllOfExpenses(user.id, range),
      getTotalIncome(user.id, range),
      getBalanceAdjustment(user.id),
    ]).finally(() => setIsLoading(false));
  }, [user?.id, sumOfAllOfExpenses, getTotalIncome, getBalanceAdjustment]);

  const balance = totalIncome - totalExpenses;
  const adjustedBalance = balance + balanceAdjustment;

  const gradient =
    adjustedBalance < 0
      ? "linear-gradient(135deg, #FF0000, #FF7F7F)"
      : "linear-gradient(135deg, #14B8A6, #0F766E)";

  if (isLoading) {
    return <CardSkeleton />;
  }

  return (
    <div className="w-full max-w-md mx-auto my-6 h-[200px] md:h-[220px]">
      <div className="relative w-full h-full">
        <div className={faceClassName} style={{ background: gradient }}>
          <div className="flex flex-row justify-between">
            <div className="flex flex-col gap-2">
              <h2 className="text-xl text-white">Balance</h2>
              <p className="text-4xl font-bold text-white">
                {isVisible ? (
                  <Money value={adjustedBalance} />
                ) : (
                  "*".repeat(8)
                )}
              </p>
              <span className="text-xs text-white/80">{monthRange.label}</span>
              {balanceAdjustment !== 0 && (
                <span className="text-xs text-white/80 flex items-center gap-1">
                  <RotateCcw className="w-3 h-3" />
                  Reajuste: {balanceAdjustment > 0 ? "+" : ""}
                  <Money value={balanceAdjustment} showCurrency={false} />
                </span>
              )}
            </div>
            <GlassMenu>
              <GlassMenuTrigger
                aria-label="Opciones de balance"
                className="w-12 px-0"
              >
                <Menu className="w-5 h-5" />
              </GlassMenuTrigger>
              <GlassMenuContent align="end">
                <GlassMenuItem onSelect={() => setIsVisible(!isVisible)}>
                  <Eye />
                  Ver cifras
                </GlassMenuItem>
                <GlassMenuSeparator />
                <GlassMenuItem
                  onSelect={() => setShowRebalanceDialog(true)}
                  className="text-primary"
                >
                  <RotateCcw />
                  Rebalance
                </GlassMenuItem>
              </GlassMenuContent>
            </GlassMenu>
          </div>
          <div className="flex flex-row justify-between">
            <div className="flex flex-col gap-2">
              <div className="flex flex-row gap-1 items-center">
                <ArrowDown className="text-white w-4 h-4" />
                <span className="text-white ">Gastos</span>
              </div>
              <p className="md:text-xl text-lg text-white ">
                {isVisible ? (
                  <Money value={totalExpenses} showCurrency={false} />
                ) : (
                  "*".repeat(8)
                )}
              </p>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <div className="flex flex-row gap-1 items-center">
                <ArrowUp className="text-white w-4 h-4" />
                <span className="text-white ">Ingresos</span>
              </div>
              <p className="md:text-xl text-lg text-white">
                {isVisible ? (
                  <Money value={totalIncome} showCurrency={false} />
                ) : (
                  "*".repeat(8)
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
      <BalanceAdjustmentDialog open={showRebalanceDialog} onOpenChange={setShowRebalanceDialog} />
    </div>
  );
}
