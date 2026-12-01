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
