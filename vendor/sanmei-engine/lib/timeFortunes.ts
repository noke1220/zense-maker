import { calculateFortuneStart } from "./calendar";
import { getKanshiTraits, sexagenaryCycle } from "../data/sexagenaryCycle";
import { calculateMainStar, calculateSubordinateStar, heavenlyStems } from "./stars";
import type { FortuneDirection, FortuneRow, Gender, TimeFortunes } from "./types";
import { calculateTransitPhaseRelations } from "./phaseRelations";

const mod = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;

function directionFor(yearKanshi: string, gender: Gender): FortuneDirection {
  const stemIndex = heavenlyStems.indexOf(yearKanshi.at(0) as (typeof heavenlyStems)[number]);
  if (stemIndex < 0) throw new Error(`大運の順逆を判定できない年干支です: ${yearKanshi}`);
  const yangYear = stemIndex % 2 === 0;
  return gender === "female"
    ? (yangYear ? "reverse" : "forward")
    : (yangYear ? "forward" : "reverse");
}

function fortuneRow(
  sequence: number,
  kanshi: string,
  age: number,
  year: number,
  dayStem: string,
  tenchusatsuBranches: string,
  natalPillars: { year: string; month: string; day: string },
): FortuneRow {
  const branch = kanshi.at(1) ?? "";
  return {
    sequence,
    age,
    year,
    kanshi,
    mainStar: calculateMainStar(dayStem, kanshi.at(0) ?? ""),
    subordinateStar: calculateSubordinateStar(dayStem, branch),
    isTenchusatsu: tenchusatsuBranches.includes(branch),
    kanshiTraits: getKanshiTraits(kanshi),
    phaseRelations: calculateTransitPhaseRelations(kanshi, natalPillars),
  };
}

export function calculateTimeFortunes(input: {
  birthDate: string;
  gender: Gender;
  pillars: { year: string; month: string; day: string };
  tenchusatsu: string;
}): TimeFortunes {
  const birthYear = Number(input.birthDate.slice(0, 4));
  const dayStem = input.pillars.day.at(0) ?? "";
  const tenchusatsuBranches = input.tenchusatsu.replace("天中殺", "");
  const direction = directionFor(input.pillars.year, input.gender);
  const start = calculateFortuneStart(input.birthDate, direction);
  const monthIndex = sexagenaryCycle.findIndex((item) => item.kanshi === input.pillars.month);
  if (monthIndex < 0) throw new Error(`大運の起点にできない月干支です: ${input.pillars.month}`);
  const step = direction === "forward" ? 1 : -1;

  const daiunRows = Array.from({ length: 12 }, (_, index) => {
    const cycle = sexagenaryCycle[mod(monthIndex + step * (index + 1), 60)];
    const age = start.age + index * 10;
    return {
      ...fortuneRow(index + 1, cycle.kanshi, age, birthYear + age, dayStem, tenchusatsuBranches, input.pillars),
      endAge: age + 9,
      endYear: birthYear + age + 9,
    };
  });

  const annualRows = Array.from({ length: 121 }, (_, age) => {
    const year = birthYear + age;
    const cycle = sexagenaryCycle[mod(year - 4, 60)];
    return fortuneRow(age + 1, cycle.kanshi, age, year, dayStem, tenchusatsuBranches, input.pillars);
  });

  return {
    daiun: {
      direction,
      startAge: start.age,
      startTerm: start.term,
      startTermDate: start.termDate,
      termDistanceDays: start.distanceDays,
      rows: daiunRows,
    },
    annual: { minAge: 0, maxAge: 120, defaultYears: 12, rows: annualRows },
  };
}

export function findDaiunForYear(daiun: TimeFortunes["daiun"], year: number) {
  return daiun.rows.find((row) => year >= row.year && year <= row.endYear) ?? null;
}
