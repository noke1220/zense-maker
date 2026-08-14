import { calculatePhaseRelation } from "./phaseRelations";
import { calculateSanmei } from "./sanmei";
import { calculateMainStar, calculateSubordinateStar } from "./stars";
import { calculateStemCombination } from "./stemCombinations";
import { subordinateStarEnergy } from "../data/subordinateStars";
import type { MainStar, PhaseRelationName, SanmeiInput, SanmeiResult, SubordinateStar } from "./types";

export type CompatibilityPillar = "day" | "month" | "year";

export type CompatibilityInput = {
  personA: SanmeiInput;
  personB: SanmeiInput;
};

export type CompatibilityPhaseCell = {
  personAPillar: CompatibilityPillar;
  personAKanshi: string;
  personBPillar: CompatibilityPillar;
  personBKanshi: string;
  relations: PhaseRelationName[];
  stemCombination: {
    stems: [string, string];
    transformsTo: string;
    label: string;
  } | null;
};

export type RelationshipStars = {
  viewerDayStem: string;
  partnerDayStem: string;
  partnerDayBranch: string;
  mainStar: MainStar;
  subordinateStar: SubordinateStar;
  subordinateStarEnergy: number;
};

export type CompatibilityRelationshipCell = {
  personAPillar: CompatibilityPillar;
  personAKanshi: string;
  personBPillar: CompatibilityPillar;
  personBKanshi: string;
  personAViewsPersonB: RelationshipStars;
  personBViewsPersonA: RelationshipStars;
};

export type CompatibilityResult = {
  schemaVersion: "0.26.0";
  calculationVersion: "0.26.0";
  input: CompatibilityInput;
  people: {
    personA: SanmeiResult;
    personB: SanmeiResult;
  };
  cosmicOverlay: {
    personA: SanmeiResult["cosmicChart"];
    personB: SanmeiResult["cosmicChart"];
  };
  crossPhaseRelations: {
    columns: CompatibilityPillar[];
    rows: CompatibilityPillar[];
    cells: CompatibilityPhaseCell[];
  };
  relationshipStars: {
    personAViewsPersonB: RelationshipStars;
    personBViewsPersonA: RelationshipStars;
    columns: CompatibilityPillar[];
    rows: CompatibilityPillar[];
    cells: CompatibilityRelationshipCell[];
  };
  debug: { errors: string[]; unimplemented: string[] };
};

const pillarOrder: CompatibilityPillar[] = ["day", "month", "year"];

export function calculateRelationshipStars(viewerDayKanshi: string, partnerDayKanshi: string): RelationshipStars {
  const viewerDayStem = viewerDayKanshi.at(0) ?? "";
  const partnerDayStem = partnerDayKanshi.at(0) ?? "";
  const partnerDayBranch = partnerDayKanshi.at(1) ?? "";
  const subordinateStar = calculateSubordinateStar(viewerDayStem, partnerDayBranch);
  return {
    viewerDayStem,
    partnerDayStem,
    partnerDayBranch,
    mainStar: calculateMainStar(viewerDayStem, partnerDayStem),
    subordinateStar,
    subordinateStarEnergy: subordinateStarEnergy[subordinateStar],
  };
}

export function calculateCompatibility(input: CompatibilityInput): CompatibilityResult {
  const personA = calculateSanmei(input.personA);
  const personB = calculateSanmei(input.personB);
  const cells = pillarOrder.flatMap((personBPillar) =>
    pillarOrder.map((personAPillar) => {
      const personAKanshi = personA.yin.pillars[personAPillar];
      const personBKanshi = personB.yin.pillars[personBPillar];
      return {
        personAPillar,
        personAKanshi,
        personBPillar,
        personBKanshi,
        relations: calculatePhaseRelation(personAKanshi, personBKanshi),
        stemCombination: calculateStemCombination(personAKanshi.at(0) ?? "", personBKanshi.at(0) ?? ""),
      };
    }),
  );
  const relationshipCells = pillarOrder.flatMap((personBPillar) =>
    pillarOrder.map((personAPillar) => {
      const personAKanshi = personA.yin.pillars[personAPillar];
      const personBKanshi = personB.yin.pillars[personBPillar];
      return {
        personAPillar,
        personAKanshi,
        personBPillar,
        personBKanshi,
        personAViewsPersonB: calculateRelationshipStars(personAKanshi, personBKanshi),
        personBViewsPersonA: calculateRelationshipStars(personBKanshi, personAKanshi),
      };
    }),
  );

  return {
    schemaVersion: "0.26.0",
    calculationVersion: "0.26.0",
    input: {
      personA: { ...personA.input },
      personB: { ...personB.input },
    },
    people: { personA, personB },
    cosmicOverlay: {
      personA: personA.cosmicChart,
      personB: personB.cosmicChart,
    },
    crossPhaseRelations: {
      columns: [...pillarOrder],
      rows: [...pillarOrder],
      cells,
    },
    relationshipStars: {
      personAViewsPersonB: calculateRelationshipStars(personA.yin.pillars.day, personB.yin.pillars.day),
      personBViewsPersonA: calculateRelationshipStars(personB.yin.pillars.day, personA.yin.pillars.day),
      columns: [...pillarOrder],
      rows: [...pillarOrder],
      cells: relationshipCells,
    },
    debug: { errors: [], unimplemented: [] },
  };
}
