import {
  countOldExpenses,
  countOldIncomes,
  countExpensesBefore,
  deleteExpensesBefore,
  PURGE_OLDER_THAN_DAYS,
  callPurgeRpc,
  type PurgeInput,
  type PurgePreview,
  type PurgeResult,
  type PurgeRpcOutput,
} from "./db";
import { getLocalMonthRange } from "@/lib/rangeDate";
import type { MonthPurgePreview, MonthPurgeResult } from "./types";

export const getPurgePreview = async (
  userId: string,
  type: PurgeInput["type"],
  olderThanDays = PURGE_OLDER_THAN_DAYS,
): Promise<PurgePreview> => {
  let expenseCount = 0;
  let incomeCount = 0;

  if (type === "expenses" || type === "both") {
    expenseCount = await countOldExpenses(userId, olderThanDays);
  }
  if (type === "incomes" || type === "both") {
    incomeCount = await countOldIncomes(userId, olderThanDays);
  }

  return {
    expenseCount,
    incomeCount,
    totalCount: expenseCount + incomeCount,
    olderThanDays,
  };
};

export const executePurge = async (
  input: PurgeInput,
): Promise<PurgeResult> => {
  const rpcOutput: PurgeRpcOutput = await callPurgeRpc({
    userId: input.userId,
    type: input.type,
    olderThanDays: input.olderThanDays,
  });

  return {
    purgedExpenses: Number(rpcOutput.purged_expenses ?? 0),
    purgedIncomes: Number(rpcOutput.purged_incomes ?? 0),
    totalPurged:
      Number(rpcOutput.purged_expenses ?? 0) +
      Number(rpcOutput.purged_incomes ?? 0),
    success: Boolean(rpcOutput.success),
  };
};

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

export type { PurgeInput, PurgePreview, PurgeResult, MonthPurgePreview, MonthPurgeResult };
