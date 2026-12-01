import { db } from "@/db";
import { expenses } from "@/schema";
import { and, count, eq, lt, sql } from "drizzle-orm";

/**
 * Aggregates every expense dated before `beforeIso` (start of the current
 * local month) so the purge dialog can preview what it will delete.
 */
export const countExpensesBefore = async (
  userId: string,
  beforeIso: string,
): Promise<{ count: number; total: number }> => {
  const [row] = await db
    .select({
      count: count(),
      total: sql<string>`COALESCE(SUM(${expenses.amount}), 0)`,
    })
    .from(expenses)
    .where(and(eq(expenses.user_id, userId), lt(expenses.date, beforeIso)));

  return { count: Number(row?.count ?? 0), total: Number(row?.total ?? 0) };
};

/**
 * Deletes every expense dated before `beforeIso`.
 * Single statement, so no transaction is required with the HTTP driver.
 */
export const deleteExpensesBefore = async (
  userId: string,
  beforeIso: string,
): Promise<number> => {
  const deleted = await db
    .delete(expenses)
    .where(and(eq(expenses.user_id, userId), lt(expenses.date, beforeIso)))
    .returning({ id: expenses.id });

  return deleted.length;
};
