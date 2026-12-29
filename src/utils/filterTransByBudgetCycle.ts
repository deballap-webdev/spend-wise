import { isThisMonth, parseISO } from "date-fns";
import type { Transaction } from "../types";

const filterTransByBudgetCycle = (
  transactions: Transaction[],
  startDate: string,
): Transaction[] => {
  if (!startDate) return transactions.filter((tran) => isThisMonth(tran.date));
  const { cycleEnd, cycleStart } = getCycleDates(startDate);
  return transactions.filter(
    (trans) =>
      parseISO(trans.date) >= cycleStart && parseISO(trans.date) < cycleEnd,
  );
};

const getTransInPrevCycle = (
  transactions: Transaction[],
  startDate: string,
): Transaction[] => {
  const { cycleEnd, cycleStart } = getCycleDates(startDate, true);
  return transactions.filter(
    (trans) =>
      parseISO(trans.date) >= cycleStart && parseISO(trans.date) < cycleEnd,
  );
};

export function getCycleDates(startDate?: string, prev?: boolean) {
  if (!startDate) {
    let monthIndex = prev ? new Date().getMonth() - 1 : new Date().getMonth();
    let yr = new Date().getFullYear();

    if (monthIndex < 0) {
      yr -= 1;
      monthIndex = 11;
    }

    if (monthIndex > 11) {
      yr += 1;
      monthIndex = 0;
    }

    const lastDay = new Date(yr, monthIndex + 1, 0).getDate();
    return {
      cycleEnd: new Date(yr, monthIndex, lastDay),
      cycleStart: new Date(yr, monthIndex, 1),
    };
  }

  const parsedStart = parseISO(startDate);
  if (Number.isNaN(parsedStart.getTime())) {
    throw new Error(
      `Invalid startDate format: ${startDate}. Expected YYYY-MM-DD.`,
    );
  }
  const day = parsedStart.getDate();

  const todayStr = new Date().toISOString().split("T")[0];
  const year = parseISO(todayStr).getFullYear();
  const month = prev
    ? parseISO(todayStr).getMonth() - 1
    : parseISO(todayStr).getMonth();

  let startYr = month < 0 ? year - 1 : year;
  let startMonth = month < 0 ? 11 : month;

  if (parseISO(todayStr).getDate() < day) startMonth -= 1;

  if (startMonth < 0) {
    startMonth = 11;
    startYr -= 1;
  }

  let endYr = startYr;
  let endMonth = startMonth + 1;

  if (endMonth > 11) {
    endMonth = 0;
    endYr += 1;
  }

  let startDay = getSafeDay(startYr, startMonth, day);
  let endDay = getSafeDay(endYr, endMonth, day);

  return {
    cycleStart: new Date(startYr, startMonth, startDay),
    cycleEnd: new Date(endYr, endMonth, endDay),
  };
}

const getSafeDay = (yr: number, monthIndex: number, day: number) => {
  const lastDay = new Date(yr, monthIndex + 1, 0).getDate();
  return lastDay >= day ? day : lastDay;
};

export default filterTransByBudgetCycle;
export { getTransInPrevCycle };
