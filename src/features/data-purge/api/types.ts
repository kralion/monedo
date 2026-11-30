export type PurgeType = "expenses" | "incomes" | "both";

export interface PurgeInput {
  userId: string;
  type: PurgeType;
  olderThanDays: number;
}

export interface PurgeResult {
  purgedExpenses: number;
  purgedIncomes: number;
  totalPurged: number;
  success: boolean;
}

export interface PurgePreview {
  expenseCount: number;
  incomeCount: number;
  totalCount: number;
  olderThanDays: number;
}

export interface MonthPurgePreview {
  count: number;
  totalAmount: number;
  /** Local month the purge stops at, e.g. "diciembre 2026". */
  beforeLabel: string;
}

export interface MonthPurgeResult {
  deletedCount: number;
  beforeLabel: string;
  success: boolean;
}
