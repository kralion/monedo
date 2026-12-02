import { create } from "zustand";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  executeMonthPurge,
  getMonthPurgePreview,
} from "../api/services";
import type { MonthPurgePreview, MonthPurgeResult } from "../api/types";

interface PurgeState {
  monthPreview: MonthPurgePreview | null;
  monthResult: MonthPurgeResult | null;
  monthLoading: boolean;
  monthError: string | null;

  getMonthPreview: (userId: string) => Promise<void>;
  purgeMonth: (userId: string) => Promise<void>;
  resetMonth: () => void;
}

export const usePurgeStore = create<PurgeState>((set) => ({
  monthPreview: null,
  monthResult: null,
  monthLoading: false,
  monthError: null,

  getMonthPreview: async (userId) => {
    set({ monthLoading: true, monthError: null, monthResult: null });
    try {
      const monthPreview = await getMonthPurgePreview(userId);
      set({ monthPreview, monthLoading: false });
    } catch (error) {
      set({ monthLoading: false, monthError: (error as Error).message });
      toast.error("Error al obtener la vista previa del mes");
    }
  },

  purgeMonth: async (userId) => {
    set({ monthLoading: true, monthError: null });
    try {
      const monthResult = await executeMonthPurge(userId);
      set({ monthResult, monthPreview: null, monthLoading: false });
      if (monthResult.success) {
        toast.success(
          `Se eliminaron ${monthResult.deletedCount} gasto(s) anteriores a ${monthResult.beforeLabel}`,
        );
      } else {
        toast.error("No se pudo purgar el mes");
      }
    } catch (error) {
      set({ monthLoading: false, monthError: (error as Error).message });
      toast.error((error as Error).message || "Error al purgar el mes");
    }
  },

  resetMonth: () => {
    set({
      monthPreview: null,
      monthResult: null,
      monthLoading: false,
      monthError: null,
    });
  },
}));
