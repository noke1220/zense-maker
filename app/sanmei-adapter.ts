import { getKanshiTraits, getSexagenaryCycleNumber } from "../vendor/sanmei-engine/data/sexagenaryCycle";
import { calculateEnergyDiagrams } from "../vendor/sanmei-engine/lib/energyDiagrams";
import { calculateEngineBalance } from "../vendor/sanmei-engine/lib/engineBalance";
import { calculateNumerology } from "../vendor/sanmei-engine/lib/numerology";
import {
  calculatePhaseRelations,
  getPhaseRelationDisplay,
} from "../vendor/sanmei-engine/lib/phaseRelations";
import { calculatePillarDetails } from "../vendor/sanmei-engine/lib/calendar";
import { calculateHiddenStems, calculateStars } from "../vendor/sanmei-engine/lib/stars";
import { calculateTenchusatsuDetails } from "../vendor/sanmei-engine/lib/tenchusatsu";

export const HACHIMON_TYPES = ["騰陀型", "青龍型", "白虎型", "朱雀型", "玄武型"] as const;
export type HachimonType = typeof HACHIMON_TYPES[number];

export type DestinyData = {
  engine: { name: "sanmei-engine"; schemaVersion: "0.27.0" };
  threePillars: {
    day: { kanshi: string; number: number; traits: ReturnType<typeof getKanshiTraits> };
    month: { kanshi: string; number: number; traits: ReturnType<typeof getKanshiTraits> };
    year: { kanshi: string; number: number; traits: ReturnType<typeof getKanshiTraits> };
  };
  tenchusatsu: ReturnType<typeof calculateTenchusatsuDetails>;
  shukumeiTenchusatsu: {
    present: boolean;
    conditions: ReturnType<typeof calculateTenchusatsuDetails>["specialConditions"];
  };
  abnormalKanshi: Array<{ pillar: "day" | "month" | "year"; kanshi: string; type: string }>;
  sangyoKanshi: Array<{ pillar: "day" | "month" | "year"; kanshi: string; type: string }>;
  majorStars: ReturnType<typeof calculateStars>["mainStars"];
  subordinateStars: {
    stars: ReturnType<typeof calculateStars>["subordinateStars"];
    energies: ReturnType<typeof calculateStars>["subordinateStarEnergies"];
  };
  phaseMethods: {
    positions: ReturnType<typeof calculatePhaseRelations>["positions"];
    pairs: Array<ReturnType<typeof calculatePhaseRelations>["pairs"][number] & {
      details: Array<ReturnType<typeof getPhaseRelationDisplay> & { name: string }>;
    }>;
    tripleRelations: Array<ReturnType<typeof getPhaseRelationDisplay> & { name: string }>;
  };
  energyValues: {
    total: number;
    elementTotals: ReturnType<typeof calculateNumerology>["elementTotals"];
    engineBalance: ReturnType<typeof calculateEngineBalance>;
  };
  hachimon: {
    types: HachimonType[];
    sourceTypes: ReturnType<typeof calculateEnergyDiagrams>["hachimon"]["types"];
    points: ReturnType<typeof calculateEnergyDiagrams>["hachimon"]["points"];
    yinYang: ReturnType<typeof calculateEnergyDiagrams>["hachimon"]["yinYang"];
    order: ReturnType<typeof calculateEnergyDiagrams>["hachimon"]["order"];
  };
};

const pillarOrder = ["day", "month", "year"] as const;
type HiddenStemsForNumerology = Parameters<typeof calculateNumerology>[1];

function normalizeHachimonType(value: string): HachimonType {
  return value === "騰蛇型" ? "騰陀型" : value as HachimonType;
}

function normalizeHiddenStemEntry(
  entry: ReturnType<typeof calculateHiddenStems>,
): HiddenStemsForNumerology["year"] {
  return {
    branch: entry.branch,
    selected: entry.selected,
    stems: entry.stems.map((stem) => ({
      stage: stem.stage,
      stem: stem.stem,
      days: typeof stem.days === "number" ? stem.days : null,
      selected: stem.selected,
    })),
  };
}

export function calculateDestinyData(birthDate: string): DestinyData {
  const details = calculatePillarDetails(birthDate);
  const pillars = details.pillars;
  const stars = calculateStars(pillars, details.dayFromMonthTerm);
  const hiddenStems = {
    year: normalizeHiddenStemEntry(calculateHiddenStems(pillars.year.at(1) ?? "", details.dayFromMonthTerm)),
    month: normalizeHiddenStemEntry(calculateHiddenStems(pillars.month.at(1) ?? "", details.dayFromMonthTerm)),
    day: normalizeHiddenStemEntry(calculateHiddenStems(pillars.day.at(1) ?? "", details.dayFromMonthTerm)),
  };
  const numerology = calculateNumerology(pillars, hiddenStems);
  const tenchusatsu = calculateTenchusatsuDetails(pillars);
  const phaseRelations = calculatePhaseRelations(pillars);
  const energyDiagrams = calculateEnergyDiagrams(pillars.day.at(0) ?? "", numerology);

  const threePillars = {
    day: { kanshi: pillars.day, number: getSexagenaryCycleNumber(pillars.day), traits: getKanshiTraits(pillars.day) },
    month: { kanshi: pillars.month, number: getSexagenaryCycleNumber(pillars.month), traits: getKanshiTraits(pillars.month) },
    year: { kanshi: pillars.year, number: getSexagenaryCycleNumber(pillars.year), traits: getKanshiTraits(pillars.year) },
  };

  return {
    engine: { name: "sanmei-engine", schemaVersion: "0.27.0" },
    threePillars,
    tenchusatsu,
    shukumeiTenchusatsu: {
      present: tenchusatsu.specialConditions.length > 0,
      conditions: tenchusatsu.specialConditions,
    },
    abnormalKanshi: pillarOrder.flatMap((pillar) => {
      const item = threePillars[pillar];
      return item.traits.isAbnormal && item.traits.abnormalType
        ? [{ pillar, kanshi: item.kanshi, type: item.traits.abnormalType }]
        : [];
    }),
    sangyoKanshi: pillarOrder.flatMap((pillar) => {
      const item = threePillars[pillar];
      return item.traits.sangyo
        ? [{ pillar, kanshi: item.kanshi, type: item.traits.sangyo }]
        : [];
    }),
    majorStars: stars.mainStars,
    subordinateStars: { stars: stars.subordinateStars, energies: stars.subordinateStarEnergies },
    phaseMethods: {
      positions: phaseRelations.positions,
      pairs: phaseRelations.pairs.map((pair) => ({
        ...pair,
        details: pair.relations.map((relation) => ({ name: relation, ...getPhaseRelationDisplay(relation) })),
      })),
      tripleRelations: phaseRelations.tripleRelations.map((relation) => ({
        name: relation,
        ...getPhaseRelationDisplay(relation),
      })),
    },
    energyValues: {
      total: numerology.total,
      elementTotals: numerology.elementTotals,
      engineBalance: calculateEngineBalance(numerology.total, stars.subordinateStarEnergies),
    },
    hachimon: {
      types: energyDiagrams.hachimon.types.map(normalizeHachimonType),
      sourceTypes: energyDiagrams.hachimon.types,
      points: energyDiagrams.hachimon.points,
      yinYang: energyDiagrams.hachimon.yinYang,
      order: energyDiagrams.hachimon.order,
    },
  };
}
