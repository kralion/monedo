"use client";

import { useState } from "react";
import { useBalanceAdjustmentStore } from "@/stores/balance-adjustment";
import { useNeonUser } from "@/hooks/useNeonUser";
import { toast } from "@/components/liquid-glass/glass-toast";
import { GlassButton } from "@/components/liquid-glass";
import {
  GlassDialog,
  GlassDialogContent,
  GlassDialogTitle,
  GlassDialogDescription,
  GlassDialogFooter,
} from "@/components/liquid-glass/glass-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Money } from "@/components/money";
import { X } from "@keyline-icons/react";

export function BalanceAdjustmentDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { user } = useNeonUser();
  const { balanceAdjustment, setBalanceAdjustment, clearBalanceAdjustment, loading } = useBalanceAdjustmentStore();
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [isClearing, setIsClearing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.id) return;
    const value = Number(amount);
    if (isNaN(value)) {
      toast.error("Monto inválido");
      return;
    }
    await setBalanceAdjustment(user.id, value, description || undefined);
    onOpenChange(false);
  };

  const handleClear = async () => {
    if (!user?.id) return;
    setIsClearing(true);
    await clearBalanceAdjustment(user.id);
    setAmount("");
    setDescription("");
    onOpenChange(false);
    setIsClearing(false);
  };

  return (
    <GlassDialog open={open} onOpenChange={onOpenChange}>
      <GlassDialogContent className="max-w-md">
        <GlassDialogTitle>Rebalance de Balance</GlassDialogTitle>
        <GlassDialogDescription>
          Ajusta manualmente tu balance actual. Puede ser positivo o negativo.
        </GlassDialogDescription>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">Monto del reajuste (S/.)</Label>
              <Input
                id="amount"
                type="text"
                inputMode="decimal"
                step="0.01"
                placeholder="Ej: 50.00 o -25.50"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                disabled={loading}
                required
                autoFocus
              />
              <p className="text-xs text-muted-foreground">
                Valor positivo aumenta el balance, negativo lo disminuye.
              </p>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Descripción (opcional)</Label>
              <Input
                id="description"
                type="text"
                placeholder="Motivo del reajuste..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
              />
            </div>
            {balanceAdjustment !== 0 && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground p-3 bg-muted/50 rounded-lg">
                <X className="w-4 h-4" />
                <span>Reajuste actual: <Money value={balanceAdjustment} /></span>
              </div>
            )}
          </div>
          <GlassDialogFooter className="gap-2">
            <GlassButton
              type="button"
              material="tinted"
              onClick={() => onOpenChange(false)}
              disabled={loading || isClearing}
              className="bg-destructive text-white sm:flex-1"
              size="lg"
            >
              Cancelar
            </GlassButton>
            {balanceAdjustment !== 0 && (
              <GlassButton
                type="button"
                material="tinted"
                onClick={handleClear}
                disabled={loading || isClearing}
                className="bg-destructive text-white sm:flex-1"
                size="lg"
              >
                {isClearing ? "Eliminando..." : "Eliminar reajuste"}
              </GlassButton>
            )}
            <GlassButton type="submit" disabled={loading} className="sm:flex-1" size="lg">
              {loading ? "Guardando..." : balanceAdjustment !== 0 ? "Actualizar" : "Aplicar reajuste"}
            </GlassButton>
          </GlassDialogFooter>
        </form>
      </GlassDialogContent>
    </GlassDialog>
  );
}