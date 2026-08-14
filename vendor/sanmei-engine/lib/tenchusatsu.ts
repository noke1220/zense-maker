import { sexagenaryCycle } from "../data/sexagenaryCycle";
import type { TenchusatsuSpecialCondition } from "./types";

const tenchusatsuPairs = ["戌亥", "申酉", "午未", "辰巳", "寅卯", "子丑"] as const;

export function calculateTenchusatsuFromKanshi(kanshi: string) {
  const cycle = sexagenaryCycle.find((item) => item.kanshi === kanshi);
  if (!cycle) throw new Error(`天中殺を算出できない干支です: ${kanshi}`);
  const pair = tenchusatsuPairs[Math.floor((cycle.number - 1) / 10)];
  return { name: `${pair}天中殺`, branches: [...pair] };
}

export function calculateTenchusatsuDetails(pillars: { year: string; month: string; day: string }) {
  const dayTenchusatsu = calculateTenchusatsuFromKanshi(pillars.day);
  const yearPillarTenchusatsu = calculateTenchusatsuFromKanshi(pillars.year);
  const yearBranch = pillars.year.at(1) ?? "";
  const monthBranch = pillars.month.at(1) ?? "";
  const dayBranch = pillars.day.at(1) ?? "";
  const dayNumber = sexagenaryCycle.find((item) => item.kanshi === pillars.day)?.number;

  const isSeinen = dayTenchusatsu.branches.includes(yearBranch);
  const isSeigetsu = dayTenchusatsu.branches.includes(monthBranch);
  const isSeijitsu = yearPillarTenchusatsu.branches.includes(dayBranch);
  const specialConditions: TenchusatsuSpecialCondition[] = [];

  if (isSeinen) specialConditions.push("生年天中殺");
  if (isSeigetsu) specialConditions.push("生月天中殺");
  if (isSeijitsu) specialConditions.push("生日天中殺");
  if (isSeinen && isSeigetsu) specialConditions.push("宿命二天中殺");
  if (isSeinen && isSeijitsu) specialConditions.push("互換天中殺");
  if (isSeinen && isSeigetsu && isSeijitsu) specialConditions.push("全天中殺");
  if (dayNumber === 11 || dayNumber === 12) specialConditions.push("日座天中殺");
  if (dayNumber === 41 || dayNumber === 42) specialConditions.push("日居天中殺");

  return { ...dayTenchusatsu, yearPillarTenchusatsu, specialConditions };
}
