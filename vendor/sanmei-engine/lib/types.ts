export const GENDERS = ["male", "female"] as const;

export type Gender = (typeof GENDERS)[number];

export type SanmeiInput = {
  name: string;
  birthDate: string;
  gender: Gender;
};

export type MainStar =
  | "貫索星"
  | "石門星"
  | "鳳閣星"
  | "調舒星"
  | "禄存星"
  | "司禄星"
  | "車騎星"
  | "牽牛星"
  | "龍高星"
  | "玉堂星";

export type SubordinateStar =
  | "天報星"
  | "天印星"
  | "天貴星"
  | "天恍星"
  | "天南星"
  | "天禄星"
  | "天将星"
  | "天堂星"
  | "天胡星"
  | "天極星"
  | "天庫星"
  | "天馳星";

export type TenchusatsuSpecialCondition =
  | "生年天中殺"
  | "生月天中殺"
  | "生日天中殺"
  | "宿命二天中殺"
  | "互換天中殺"
  | "全天中殺"
  | "日座天中殺"
  | "日居天中殺";

export type PhasePosition = "east" | "center" | "west";
export type PhaseRelationCategory = "fusion" | "separation" | "neutral";
export type PhaseHarmonyBureau = "水局" | "木局" | "火局" | "金局";
export type PhaseHarmonyRelationName =
  | `半会(${PhaseHarmonyBureau})`
  | `大半会(${PhaseHarmonyBureau})`
  | `三合会局(${PhaseHarmonyBureau})`
  | `大三合会局(${PhaseHarmonyBureau})`;
export type PhaseRelationName =
  | "律音" | "天剋地冲" | "納音"
  | "支合" | "方三位" | "冲"
  | "北方害" | "南方害" | "東方害" | "中央害" | "西方害" | "天頂害"
  | "旺気刑" | "生貴刑" | "庫気刑" | "自刑" | "破" | "比和"
  | PhaseHarmonyRelationName;

export type PhaseRelations = {
  positions: Record<PhasePosition, {
    pillar: "year" | "month" | "day";
    kanshi: string;
    branch: string;
  }>;
  pairs: Array<{
    between: [PhasePosition, PhasePosition];
    relations: PhaseRelationName[];
  }>;
  tripleRelations: PhaseRelationName[];
};

export type TransitPhaseRelations = {
  byPillar: Array<{
    pillar: "year" | "month" | "day";
    pillarLabel: string;
    relations: PhaseRelationName[];
  }>;
  relations: PhaseRelationName[];
};

export type CosmicPoint = {
  pillar: "year" | "month" | "day";
  kanshi: string;
  number: number;
  angle: number;
  x: number;
  y: number;
};

export type CosmicChart = {
  cycle: Array<{ number: number; kanshi: string; angle: number }>;
  points: CosmicPoint[];
};

export type FortuneDirection = "forward" | "reverse";

export type KanshiTraits = {
  isAbnormal: boolean;
  abnormalType: "通常異常干支" | "暗合異常干支" | null;
  sangyo: import("../data/sexagenaryCycle").SangyoName | null;
};

export type FortuneRow = {
  sequence: number;
  age: number;
  year: number;
  kanshi: string;
  mainStar: MainStar;
  subordinateStar: SubordinateStar;
  isTenchusatsu: boolean;
  kanshiTraits: KanshiTraits;
  phaseRelations: TransitPhaseRelations;
};

export type ShortTermFortuneBase = {
  kanshi: string;
  mainStar: MainStar;
  subordinateStar: SubordinateStar;
  isTenchusatsu: boolean;
  kanshiTraits: KanshiTraits;
  phaseRelations: TransitPhaseRelations;
};

export type MonthlyFortuneRow = ShortTermFortuneBase & {
  year: number;
  month: number;
  referenceDate: string;
};

export type DailyFortuneRow = ShortTermFortuneBase & {
  date: string;
  offset: number;
};

export type TimeFortunes = {
  daiun: {
    direction: FortuneDirection;
    startAge: number;
    startTerm: string;
    startTermDate: string;
    termDistanceDays: number;
    rows: Array<FortuneRow & { endAge: number; endYear: number }>;
  };
  annual: {
    minAge: 0;
    maxAge: 120;
    defaultYears: 12;
    rows: FortuneRow[];
  };
};

export type Numerology = {
  branches: Array<{
    pillar: "year" | "month" | "day";
    branch: string;
  }>;
  stems: Array<
    | { source: "heavenly"; pillar: "year" | "month" | "day"; stem: string }
    | { source: "hidden"; pillar: "year" | "month" | "day"; stage: "initial" | "middle" | "main"; stem: string }
  >;
  rows: Array<{
    stem: string;
    mainStar: MainStar;
    branchScores: Array<{
      pillar: "year" | "month" | "day";
      branch: string;
      score: number;
    }>;
    subtotal: number;
    count: number;
    total: number;
  }>;
  elementTotals: Record<"wood" | "fire" | "earth" | "metal" | "water", number>;
  total: number;
};

export type EngineBalanceClassification = "standard" | "exhaust" | "energy";

export type EngineBalance = {
  engineSize: number;
  exhaustPort: {
    energies: { early: number; middle: number; late: number };
    total: number;
    size: number;
  };
  appropriateRange: { min: number; max: number; label: string };
  classification: EngineBalanceClassification;
  classificationLabel: "標準サイズ" | "排出型" | "エネルギー型";
};

export type EnergyElement = "wood" | "fire" | "earth" | "metal" | "water";
export type EnergyPosition = "north" | "south" | "east" | "west" | "center";
export type HachimonType = "玄武型" | "朱雀型" | "青龍型" | "白虎型" | "騰蛇型";

export type RootFoundation = {
  dayStem: string;
  dayElement: EnergyElement;
  matchingStems: string[];
  roots: Array<{
    pillar: "year" | "month" | "day";
    stage: "initial" | "middle" | "main";
    stem: string;
  }>;
  rooted: boolean;
  rootLabel: "有根" | "無根";
  fortuneType: "主運" | "従運";
};

export type MainStarPosition = "north" | "south" | "east" | "center" | "west";
export type MainStarRelationPosition = Exclude<MainStarPosition, "center">;
export type MainStarRelation = {
  outerPosition: MainStarRelationPosition;
  outerPositionLabel: string;
  centerStar: MainStar;
  centerElement: EnergyElement;
  centerElementLabel: string;
  outerStar: MainStar;
  outerElement: EnergyElement;
  outerElementLabel: string;
  relation: "generation" | "control" | "same";
  direction: "outward" | "inward" | null;
  sourcePosition: "center" | MainStarRelationPosition | null;
  targetPosition: "center" | MainStarRelationPosition | null;
};

export type TerminalStarCandidate = {
  position: MainStarPosition;
  positionLabel: string;
  star: MainStar;
  element: EnergyElement;
  elementLabel: string;
};

export type TerminalStar = {
  star: MainStar | null;
  position: MainStarPosition | null;
  positionLabel: string | null;
  element: EnergyElement | null;
  elementLabel: string | null;
  reason: "terminal" | "all-elements" | "no-relation";
  candidates: TerminalStarCandidate[];
};

export type EnergyDiagramPoint = {
  position: EnergyPosition;
  positionLabel: string;
  element: EnergyElement;
  elementLabel: string;
  score: number;
  stems: Array<{ stem: string; score: number; mainStar: MainStar }>;
};

export type VesselBalanceComparison = {
  position: EnergyPosition;
  positionLabel: string;
  element: EnergyElement;
  elementLabel: string;
  actualScore: number;
  capacityElement: EnergyElement;
  capacityElementLabel: string;
  capacityScore: number;
  gap: number;
};

export type EnergyDiagrams = {
  difference: {
    maxScore: number;
    minScore: number;
    value: number;
    maxElements: EnergyElement[];
    minElements: EnergyElement[];
  };
  vesselBalance: {
    comparisons: VesselBalanceComparison[];
    growthItems: VesselBalanceComparison[];
  };
  kizu: {
    points: EnergyDiagramPoint[];
    axis: {
      verticalScore: number;
      horizontalScore: number;
      type: "vertical" | "horizontal" | "balanced";
    };
    diagonal: {
      southeastScore: number;
      northwestScore: number;
      type: "southeast" | "northwest" | "balanced";
    };
  };
  hachimon: {
    dayStem: string;
    dayElement: EnergyElement;
    points: EnergyDiagramPoint[];
    types: HachimonType[];
    yinYang: {
      yangScore: number;
      yinScore: number;
      type: "yang" | "yin" | "balanced";
    };
    order: {
      verticalScore: number;
      horizontalScore: number;
      type: "forward" | "reverse" | "balanced";
    };
  };
};

export type RealitySubordinatePosition = "center" | "east" | "west";

export type RealitySubordinateStars = {
  monthBranch: string;
  positions: Record<RealitySubordinatePosition, {
    position: RealitySubordinatePosition;
    positionLabel: string;
    sourcePillar: "year" | "month" | "day";
    sourceStem: string;
    monthBranch: string;
    star: SubordinateStar;
    energy: number;
  }>;
};

export type HeavenlyStemCombination = {
  pillars: ["year" | "month" | "day", "year" | "month" | "day"];
  pillarLabels: [string, string];
  stems: [string, string];
  transformsTo: "木" | "火" | "土" | "金" | "水";
  label: string;
};

export type HeavenlyStemTransformedPillars = {
  day: string;
  month: string;
  year: string;
};

export type HumanStarChartPosition =
  | "companion"
  | "north"
  | "south"
  | "east"
  | "center"
  | "west"
  | "early"
  | "middle"
  | "late";

export type YangTenchusatsuIntensity = "weak" | "medium" | "strong";

export type YangTenchusatsuCell = {
  position: HumanStarChartPosition;
  intensity: YangTenchusatsuIntensity;
  reasons: string[];
};

export type YangTenchusatsu = {
  cells: Partial<Record<HumanStarChartPosition, YangTenchusatsuCell>>;
};

export type YinPillarPosition = "year" | "month" | "day";
export type YinCharacterPosition = "stem" | "branch";

export type YinTenchusatsu = {
  columns: Partial<Record<YinPillarPosition, { pillar: YinPillarPosition; reasons: string[] }>>;
  characters: Array<{
    pillar: YinPillarPosition;
    character: YinCharacterPosition;
    reason: string;
  }>;
};

export type Shugoshin = {
  dayStem: string;
  monthBranch: string;
  guardians: Array<{ rank: number; value: string }>;
  inimicalGods: string[];
  notes: string[];
};

export type SanmeiResult = {
  schemaVersion: "0.27.0";
  calculationVersion: "0.27.0";
  input: SanmeiInput;
  yin: {
    pillars: { year: string; month: string; day: string };
    pillarNumbers: { year: number; month: number; day: number };
    pillarTraits: Record<"year" | "month" | "day", KanshiTraits>;
    hiddenStems: Record<"year" | "month" | "day", {
      branch: string;
      selected: string;
      stems: Array<{
        stage: "initial" | "middle" | "main";
        stem: string;
        days: number | null;
        selected: boolean;
      }>;
    }>;
    rootFoundation: RootFoundation;
    tenchusatsuOverlay: YinTenchusatsu;
  };
  tenchusatsu: {
    name: string;
    branches: string[];
    yearPillarTenchusatsu: { name: string; branches: string[] };
    specialConditions: TenchusatsuSpecialCondition[];
  };
  phaseRelations: PhaseRelations;
  cosmicChart: CosmicChart;
  timeFortunes: TimeFortunes;
  numerology: Numerology;
  engineBalance: EngineBalance;
  energyDiagrams: EnergyDiagrams;
  shugoshin: Shugoshin;
  yang: {
    humanStarChart: {
      companionStar: { star: MainStar; sourceStem: string };
      mainStars: {
        north: MainStar;
        south: MainStar;
        east: MainStar;
        center: MainStar;
        west: MainStar;
      };
      mainStarVessels: {
        north: string;
        south: string;
        east: string;
        center: string;
        west: string;
      };
      subordinateStars: {
        early: SubordinateStar;
        middle: SubordinateStar;
        late: SubordinateStar;
      };
      subordinateStarEnergies: {
        early: number;
        middle: number;
        late: number;
      };
      terminalStar: TerminalStar;
      mainStarRelations: MainStarRelation[];
    };
    tenchusatsuOverlay: YangTenchusatsu;
    realitySubordinateStars: RealitySubordinateStars;
  };
  heavenlyStemCombinations: HeavenlyStemCombination[];
  heavenlyStemTransformedPillars: HeavenlyStemTransformedPillars | null;
  debug: {
    dayFromMonthTerm: number;
    errors: string[];
    unimplemented: string[];
  };
};
