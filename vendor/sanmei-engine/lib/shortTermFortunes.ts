import { getKanshiTraits } from "../data/sexagenaryCycle";
import { calculatePillarDetails } from "./calendar";
import { calculateMainStar, calculateSubordinateStar } from "./stars";
import type { DailyFortuneRow, MonthlyFortuneRow, ShortTermFortuneBase } from "./types";
import { calculateTransitPhaseRelations } from "./phaseRelations";

const millisecondsPerDay = 24 * 60 * 60 * 1000;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

export function isoDateToEpochDay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) throw new Error("日付はYYYY-MM-DD形式で指定してください");
  const date = new Date(0);
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCFullYear(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Math.floor(date.getTime() / millisecondsPerDay);
}

export function epochDayToIsoDate(epochDay: number) {
  const date = new Date(epochDay * millisecondsPerDay);
  return `${String(date.getUTCFullYear()).padStart(4, "0")}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function addDaysToIsoDate(value: string, days: number) {
  return epochDayToIsoDate(isoDateToEpochDay(value) + days);
}

export function daysBetweenIsoDates(start: string, end: string) {
  return isoDateToEpochDay(end) - isoDateToEpochDay(start);
}

function shortTermBase(
  kanshi: string,
  dayStem: string,
  tenchusatsu: string,
  natalPillars: { year: string; month: string; day: string },
): ShortTermFortuneBase {
  const branch = kanshi.at(1) ?? "";
  const tenchusatsuBranches = tenchusatsu.replace("天中殺", "");
  return {
    kanshi,
    mainStar: calculateMainStar(dayStem, kanshi.at(0) ?? ""),
    subordinateStar: calculateSubordinateStar(dayStem, branch),
    isTenchusatsu: tenchusatsuBranches.includes(branch),
    kanshiTraits: getKanshiTraits(kanshi),
    phaseRelations: calculateTransitPhaseRelations(kanshi, natalPillars),
  };
}

export function calculateMonthlyFortunes(input: {
  year: number;
  dayStem: string;
  tenchusatsu: string;
  natalPillars: { year: string; month: string; day: string };
}): MonthlyFortuneRow[] {
  if (!Number.isInteger(input.year) || input.year < 1800 || input.year > 9999) {
    throw new Error("月運の年は1800〜9999年で指定してください");
  }
  return Array.from({ length: 12 }, (_, index) => {
    const month = index + 1;
    // 各月の節入り後となる15日を使い、その暦月の月干支を確定する。
    const referenceDate = `${input.year}-${pad(month)}-15`;
    const kanshi = calculatePillarDetails(referenceDate).pillars.month;
    return { year: input.year, month, referenceDate, ...shortTermBase(kanshi, input.dayStem, input.tenchusatsu, input.natalPillars) };
  });
}

export function calculateDailyFortunes(input: {
  startDate: string;
  dayStem: string;
  tenchusatsu: string;
  natalPillars: { year: string; month: string; day: string };
  days?: number;
}): DailyFortuneRow[] {
  const days = input.days ?? 12;
  if (!Number.isInteger(days) || days < 1 || days > 366) throw new Error("日運の表示範囲が不正です");
  // 先頭日そのものを先に検証する。
  calculatePillarDetails(input.startDate);
  return Array.from({ length: days }, (_, offset) => {
    const date = addDaysToIsoDate(input.startDate, offset);
    const kanshi = calculatePillarDetails(date).pillars.day;
    return { date, offset, ...shortTermBase(kanshi, input.dayStem, input.tenchusatsu, input.natalPillars) };
  });
}
