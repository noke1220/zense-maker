import { calculatePillarDetails } from "./calendar";
import { calculateHiddenStems, calculateStars } from "./stars";
import { GENDERS, type SanmeiInput, type SanmeiResult } from "./types";
import { calculatePhaseRelations } from "./phaseRelations";
import { calculateCosmicChart } from "./cosmicChart";
import { calculateTimeFortunes } from "./timeFortunes";
import { calculateNumerology } from "./numerology";
import { calculateEnergyDiagrams } from "./energyDiagrams";
import { calculateEngineBalance } from "./engineBalance";
import { calculateTenchusatsuDetails } from "./tenchusatsu";
import { calculateRealitySubordinateStars } from "./realitySubordinateStars";
import { calculateHeavenlyStemCombinations, calculateHeavenlyStemTransformedPillars } from "./stemCombinations";
import { calculateYangTenchusatsuOverlay } from "./yangTenchusatsu";
import { calculateYinTenchusatsuOverlay } from "./yinTenchusatsu";
import { getKanshiTraits, getSexagenaryCycleNumber } from "../data/sexagenaryCycle";
import { calculateRootFoundation } from "./rootFoundation";
import { calculateShugoshin } from "./shugoshin";

export const UNIMPLEMENTED_ITEMS = [
  "隠れ十大主星",
] as const;

export function calculateSanmei(input: SanmeiInput): SanmeiResult {
  if (!input.name.trim()) throw new Error("名前を入力してください");
  if (!GENDERS.includes(input.gender)) throw new Error("性別の指定が不正です");
  const details = calculatePillarDetails(input.birthDate);
  const stars = calculateStars(details.pillars, details.dayFromMonthTerm);
  const hiddenStems = {
    year: calculateHiddenStems(details.pillars.year.at(1) ?? "", details.dayFromMonthTerm),
    month: calculateHiddenStems(details.pillars.month.at(1) ?? "", details.dayFromMonthTerm),
    day: calculateHiddenStems(details.pillars.day.at(1) ?? "", details.dayFromMonthTerm),
  };
  const numerology = calculateNumerology(details.pillars, hiddenStems);
  const tenchusatsu = calculateTenchusatsuDetails(details.pillars);
  const heavenlyStemCombinations = calculateHeavenlyStemCombinations(details.pillars);

  return {
    schemaVersion: "0.27.0",
    calculationVersion: "0.27.0",
    input: { ...input, name: input.name.trim() },
    yin: {
      pillars: details.pillars,
      pillarNumbers: {
        year: getSexagenaryCycleNumber(details.pillars.year),
        month: getSexagenaryCycleNumber(details.pillars.month),
        day: getSexagenaryCycleNumber(details.pillars.day),
      },
      pillarTraits: {
        year: getKanshiTraits(details.pillars.year),
        month: getKanshiTraits(details.pillars.month),
        day: getKanshiTraits(details.pillars.day),
      },
      hiddenStems,
      rootFoundation: calculateRootFoundation(details.pillars.day.at(0) ?? "", hiddenStems),
      tenchusatsuOverlay: calculateYinTenchusatsuOverlay({
        tenchusatsuName: tenchusatsu.name,
        specialConditions: tenchusatsu.specialConditions,
      }),
    },
    tenchusatsu,
    phaseRelations: calculatePhaseRelations(details.pillars),
    cosmicChart: calculateCosmicChart(details.pillars),
    timeFortunes: calculateTimeFortunes({
      birthDate: input.birthDate,
      gender: input.gender,
      pillars: details.pillars,
      tenchusatsu: details.tenchusatsu,
    }),
    numerology,
    engineBalance: calculateEngineBalance(numerology.total, stars.subordinateStarEnergies),
    energyDiagrams: calculateEnergyDiagrams(details.pillars.day.at(0) ?? "", numerology),
    shugoshin: calculateShugoshin(details.pillars.day.at(0) ?? "", details.pillars.month.at(1) ?? ""),
    yang: {
      humanStarChart: stars,
      tenchusatsuOverlay: calculateYangTenchusatsuOverlay({
        tenchusatsuName: tenchusatsu.name,
        specialConditions: tenchusatsu.specialConditions,
      }),
      realitySubordinateStars: calculateRealitySubordinateStars(details.pillars, hiddenStems),
    },
    heavenlyStemCombinations,
    heavenlyStemTransformedPillars: calculateHeavenlyStemTransformedPillars(details.pillars, heavenlyStemCombinations),
    debug: { dayFromMonthTerm: details.dayFromMonthTerm, errors: [], unimplemented: [...UNIMPLEMENTED_ITEMS] },
  };
}

export type { Gender, SanmeiInput, SanmeiResult } from "./types";
export { getPhaseRelationDisplay } from "./phaseRelations";
export { calculateTransitPhaseRelations } from "./phaseRelations";
export { phaseRelationCategories, phaseRelationCategoryDisplay } from "../data/phaseRelationDisplay";
export { calculateCosmicChart } from "./cosmicChart";
export { calculateTimeFortunes, findDaiunForYear } from "./timeFortunes";
export { calculateMonthlyFortunes, calculateDailyFortunes } from "./shortTermFortunes";
export { calculateNumerology } from "./numerology";
export { numerologyEnergyTable, numerologyElements } from "../data/numerology";
export { calculateEnergyDiagrams } from "./energyDiagrams";
export { calculateEngineBalance } from "./engineBalance";
export { calculateTenchusatsuDetails, calculateTenchusatsuFromKanshi } from "./tenchusatsu";
export { calculateRealitySubordinateStars } from "./realitySubordinateStars";
export { calculateHeavenlyStemCombinations, calculateHeavenlyStemTransformedPillars, calculateStemCombination } from "./stemCombinations";
export { calculateYangTenchusatsuOverlay } from "./yangTenchusatsu";
export { calculateYinTenchusatsuOverlay } from "./yinTenchusatsu";
export { calculateRootFoundation } from "./rootFoundation";
export { calculateTerminalStar } from "./terminalStar";
export { calculateMainStarRelations } from "./mainStarRelations";
export { calculateShugoshin, createShugoshinMatrix } from "./shugoshin";
export { calculateCompatibility, calculateRelationshipStars } from "./compatibility";
export type { CompatibilityInput, CompatibilityResult, RelationshipStars } from "./compatibility";
export { sexagenaryCycle, getKanshiTraits, getSexagenaryCycleNumber } from "../data/sexagenaryCycle";
export { subordinateStarEnergy } from "../data/subordinateStars";
