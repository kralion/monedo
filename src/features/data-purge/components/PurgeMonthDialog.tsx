"use client";

import { useState } from "react";
import { useNeonUser } from "@/hooks/useNeonUser";
import { GlassButton } from "@/components/liquid-glass";
import { Label } from "@/components/ui/label";
import { Money } from "@/components/money";
import { Switch } from "@/components/ui/switch";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { usePurgeStore } from "../stores/usePurgeStore";

interface PurgeMonthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PurgeMonthDialog({ open, onOpenChange }: PurgeMonthDialogProps) {
  const { user } = useNeonUser();
  const {
    monthPreview,
    monthResult,
    monthLoading,
    monthError,
    getMonthPreview,
    purgeMonth,
    resetMonth,
  } = usePurgeStore();

  const [confirmed, setConfirmed] = useState(false);

  if (!user?.id) return null;

  const handleOpenChange = (isOpen: boolean) => {
    onOpenChange(isOpen);
    if (!isOpen) {
      resetMonth();
      setConfirmed(false);
    }
  };

  const canPurge =
    !monthLoading &&
    Boolean(monthPreview) &&
    monthPreview!.count > 0 &&
    confirmed &&
    !monthResult;

  return (
    <GlassDialog open={open} onOpenChange={handleOpenChange}>
      <GlassDialogContent className="max-w-md">
        <GlassDialogTitle>Purgar meses anteriores</GlassDialogTitle>
        <GlassDialogDescription>
          Elimina todos los gastos anteriores al mes actual. Los ingresos, las
          categorías y las deudas no se modifican. Esta acción no se puede
          deshacer.
        </GlassDialogDescription>
        <form className="grid gap-4 py-4">
          <GlassButton
            type="button"
            size="lg"
            onClick={() => getMonthPreview(user.id)}
            disabled={monthLoading || Boolean(monthResult)}
            className="w-full"
          >
            {monthLoading ? "Cargando..." : "Ver vista previa"}
          </GlassButton>

          {monthPreview && (
            <div className="rounded-lg border p-3 text-sm">
              {monthPreview.count === 0 ? (
                <p>
                  No hay gastos anteriores a {monthPreview.beforeLabel}.
                </p>
              ) : (
                <div className="flex flex-col gap-1">
                  <span>
                    {monthPreview.count} gasto(s) anterior(es) a{" "}
                    {monthPreview.beforeLabel}
                  </span>
                  <span className="font-semibold">
                    Total: <Money value={monthPreview.totalAmount} />
                  </span>
                </div>
              )}
            </div>
          )}

          {monthPreview && monthPreview.count > 0 && !monthResult && (
            <div className="flex items-center gap-2">
              <Switch
                id="confirm-month-purge"
                checked={confirmed}
                onCheckedChange={setConfirmed}
                disabled={monthLoading}
              />
              <Label
                htmlFor="confirm-month-purge"
                className="text-sm cursor-pointer select-none"
              >
                Entiendo que esta acción no se puede deshacer
              </Label>
            </div>
          )}

          {monthResult && (
            <div className="rounded-lg border p-3 text-sm">
              Se eliminaron {monthResult.deletedCount} gasto(s) anteriores a{" "}
              {monthResult.beforeLabel}.
            </div>
          )}

          {monthError && (
            <div className="p-3 rounded bg-destructive/10 border border-destructive/50 text-destructive text-sm">
              {monthError}
            </div>
          )}
        </form>
        <GlassDialogFooter className="gap-2">
          <GlassButton
            type="button"
            material={monthResult ? "clear" : "tinted"}
            onClick={() => handleOpenChange(false)}
            disabled={monthLoading}
            className={monthResult ? "" : "bg-destructive text-white"}
            size="lg"
          >
            {monthResult ? "Cerrar" : "Cancelar"}
          </GlassButton>
          <GlassButton
            type="button"
            material="tinted"
            onClick={async () => {
              await purgeMonth(user.id);
              setConfirmed(false);
            }}
            disabled={!canPurge}
            className="bg-destructive text-white flex-1"
            size="lg"
          >
            {monthLoading ? "Purgando..." : "Purgar gastos"}
          </GlassButton>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}
