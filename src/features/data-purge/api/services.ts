import {
  countExpensesBefore,
  deleteExpensesBefore,
} from "./db";
import { getLocalMonthRange } from "@/lib/rangeDate";
import type { MonthPurgePreview, MonthPurgeResult } from "./types";

export const getMonthPurgePreview = async (
  userId: string,
): Promise<MonthPurgePreview> => {
  const range = getLocalMonthRange();
  const { count, total } = await countExpensesBefore(userId, range.startIso);

  return { count, totalAmount: total, beforeLabel: range.label };
};

export const executeMonthPurge = async (
  userId: string,
): Promise<MonthPurgeResult> => {
  const range = getLocalMonthRange();
  const deletedCount = await deleteExpensesBefore(userId, range.startIso);

  return { deletedCount, beforeLabel: range.label, success: true };
};

// Compatibility guards for stale HMR graphs during the transition away from
// the removed 30-day purge flow. These are no longer used by the app.
export const getPurgePreview = async (): Promise<never> => {
  throw new Error("La purga de datos antiguos de 30 días fue eliminada.");
};

export const executePurge = async (): Promise<never> => {
  throw new Error("La purga de datos antiguos de 30 días fue eliminada.");
};
