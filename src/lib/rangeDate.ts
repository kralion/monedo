import { startOfDay, endOfDay, subDays, subMonths } from "date-fns";

/** Peru has a fixed offset (UTC-5, no DST). */
const LIMA_OFFSET_MS = -5 * 60 * 60 * 1000;

const MONTHS_ES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export type DateRange = {
  startIso: string;
  endIso: string;
};

export type MonthRange = DateRange & {
  start: Date;
  end: Date;
  /** Local month as `YYYY-MM`. */
  value: string;
  /** Local month as `noviembre 2026`. */
  label: string;
};

const limaMonthStart = (year: number, monthIndex: number): Date =>
  new Date(Date.UTC(year, monthIndex, 1) - LIMA_OFFSET_MS);

/**
 * Current month in Lima local time, expressed as UTC ISO bounds:
 * [start of local month, start of next local month).
 */
export const getLocalMonthRange = (now: Date = new Date()): MonthRange => {
  const shifted = new Date(now.getTime() + LIMA_OFFSET_MS);
  const year = shifted.getUTCFullYear();
  const monthIndex = shifted.getUTCMonth();
  const start = limaMonthStart(year, monthIndex);
  const end = limaMonthStart(year, monthIndex + 1);

  return {
    start,
    end,
    startIso: start.toISOString(),
    endIso: end.toISOString(),
    value: `${year}-${String(monthIndex + 1).padStart(2, "0")}`,
    label: `${MONTHS_ES[monthIndex]} ${year}`,
  };
};

export const getDateRange = (timelineType: string) => {
  const now = new Date();
  switch (timelineType) {
    case "hoy":
      return {
        startTimeOfQuery: startOfDay(now),
        endTimeOfQuery: endOfDay(now),
        value: "hoy",
        label: "Hoy",
      };
    case "diario":
      return {
        startTimeOfQuery: startOfDay(subDays(now, 7)),
        endTimeOfQuery: endOfDay(now),
        value: "diario",
        label: "Diario",
      };
    case "semanal":
      return {
        startTimeOfQuery: startOfDay(subDays(now, 28)),
        endTimeOfQuery: endOfDay(now),
        value: "semanal",
        label: "Semanal",
      };
    case "mensual":
      return {
        startTimeOfQuery: startOfDay(subMonths(now, 12)),
        endTimeOfQuery: endOfDay(now),
        value: "mensual",
        label: "Mensual",
      };
    default:
      return {
        startTimeOfQuery: startOfDay(now),
        endTimeOfQuery: endOfDay(now),
        value: "hoy",
        label: "Hoy",
      };
  }
};
