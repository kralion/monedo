import { create } from "zustand";
import { toast } from "sonner";
import {
  executeMonthPurge,
  executePurge,
  getMonthPurgePreview,
  getPurgePreview,
  type PurgeInput,
  type PurgePreview,
  type PurgeResult,
} from "../api/services";
import type { MonthPurgePreview, MonthPurgeResult } from "../api/types";

interface PurgeState {
  // UI state
  open: boolean;
  type: PurgeInput["type"];
  olderThanDays: number;

  // Data state
  preview: PurgePreview | null;
  result: PurgeResult | null;
  loading: boolean;
  error: string | null;

  // Month purge state
  monthPreview: MonthPurgePreview | null;
  monthResult: MonthPurgeResult | null;
  monthLoading: boolean;
  monthError: string | null;

  // Actions
  openDialog: (type: PurgeInput["type"]) => void;
  closeDialog: () => void;
  setType: (type: PurgeInput["type"]) => void;
  getPreview: (userId: string) => Promise<void>;
  executePurgeAction: (input: PurgeInput) => Promise<void>;
  reset: () => void;

  getMonthPreview: (userId: string) => Promise<void>;
  purgeMonth: (userId: string) => Promise<void>;
  resetMonth: () => void;
}

export const usePurgeStore = create<PurgeState>((set, get) => ({
  open: false,
  type: "expenses",
  olderThanDays: 30,

  preview: null,
  result: null,
  loading: false,
  error: null,

  monthPreview: null,
  monthResult: null,
  monthLoading: false,
  monthError: null,

  openDialog: (type) => {
    set({ open: true, type, preview: null, result: null, error: null });
  },

  closeDialog: () => {
    set({ open: false, preview: null, result: null, error: null });
  },

  setType: (type) => {
    set({ type, preview: null, result: null });
  },

  getPreview: async (userId) => {
    const { type, olderThanDays } = get();
    set({ loading: true, error: null });
    try {
      const preview = await getPurgePreview(userId, type, olderThanDays);
      set({ preview, loading: false });
    } catch (error) {
      set({ loading: false, error: (error as Error).message });
      toast.error("Error al obtener la vista previa");
    }
  },

  executePurgeAction: async (input) => {
    set({ loading: true, error: null });
    try {
      const result = await executePurge(input);
      set({ result, loading: false });
      if (result.success) {
        toast.success(
          `Se eliminaron ${result.totalPurged} registro(s) antiguo(s)`,
        );
      } else {
        toast.error("No se pudo completar la purga");
      }
    } catch (error) {
      set({ loading: false, error: (error as Error).message });
      toast.error((error as Error).message || "Error al purgar datos");
    }
  },

  reset: () => {
    set({ open: false, preview: null, result: null, loading: false, error: null });
  },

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
