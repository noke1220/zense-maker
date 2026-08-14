import type { AnswerData } from "./questions";
import type { DestinyData } from "./sanmei-adapter";
import {
  DEFAULT_PAST_LIFE_INTERPRETATIONS,
  type PastLifeInterpretationDictionary,
} from "./past-life-interpretations";

type InterpretedValue = { name: string; interpretation?: string };

export type PastLifeContext = {
  destiny: {
    tenchusatsu: InterpretedValue;
    threePillars: {
      day: InterpretedValue;
      month: InterpretedValue;
      year: InterpretedValue;
    };
    shukumeiTenchusatsu: InterpretedValue[];
    abnormalKanshi: InterpretedValue[];
    sangyoKanshi: InterpretedValue[];
    majorStars: Record<"center" | "east" | "west" | "north" | "south", InterpretedValue>;
    subordinateStars: Record<"early" | "middle" | "late", InterpretedValue & { energy: number }>;
    phaseMethods: Array<InterpretedValue & { between: string; category: string }>;
    numerology: {
      totalEnergy: number;
      engineSize: number;
      exhaustPortSize: number;
      appropriateRange: string;
      classification: InterpretedValue;
    };
    hachimon: InterpretedValue[];
  };
  intuitionSymbols: Array<{
    category: AnswerData["category"];
    surfaceTags: string[];
    deepTags: string[];
  }>;
};

const positionLabels = { east: "東", center: "中央", west: "西" } as const;

function interpreted(name: string, dictionary?: Record<string, string>): InterpretedValue {
  const interpretation = dictionary?.[name];
  return interpretation ? { name, interpretation } : { name };
}

export function buildPastLifeContext(
  rawDestinyData: DestinyData,
  rawAnswerData: AnswerData[],
  interpretations: PastLifeInterpretationDictionary = DEFAULT_PAST_LIFE_INTERPRETATIONS,
): PastLifeContext {
  const destiny = rawDestinyData;
  const balance = destiny.energyValues.engineBalance;

  return {
    destiny: {
      tenchusatsu: interpreted(destiny.tenchusatsu.name, interpretations.tenchusatsu),
      threePillars: {
        day: interpreted(destiny.threePillars.day.kanshi, interpretations.kanshi),
        month: interpreted(destiny.threePillars.month.kanshi, interpretations.kanshi),
        year: interpreted(destiny.threePillars.year.kanshi, interpretations.kanshi),
      },
      shukumeiTenchusatsu: destiny.shukumeiTenchusatsu.conditions.map((name) =>
        interpreted(name, interpretations.shukumeiTenchusatsu)),
      abnormalKanshi: destiny.abnormalKanshi.map((item) =>
        interpreted(`${item.kanshi}（${item.type}）`, interpretations.abnormalKanshi)),
      sangyoKanshi: destiny.sangyoKanshi.map((item) =>
        interpreted(`${item.kanshi}（${item.type}）`, interpretations.sangyoKanshi)),
      majorStars: {
        center: interpreted(destiny.majorStars.center, interpretations.majorStars),
        east: interpreted(destiny.majorStars.east, interpretations.majorStars),
        west: interpreted(destiny.majorStars.west, interpretations.majorStars),
        north: interpreted(destiny.majorStars.north, interpretations.majorStars),
        south: interpreted(destiny.majorStars.south, interpretations.majorStars),
      },
      subordinateStars: {
        early: { ...interpreted(destiny.subordinateStars.stars.early, interpretations.subordinateStars), energy: destiny.subordinateStars.energies.early },
        middle: { ...interpreted(destiny.subordinateStars.stars.middle, interpretations.subordinateStars), energy: destiny.subordinateStars.energies.middle },
        late: { ...interpreted(destiny.subordinateStars.stars.late, interpretations.subordinateStars), energy: destiny.subordinateStars.energies.late },
      },
      phaseMethods: destiny.phaseMethods.pairs.flatMap((pair) =>
        pair.details.map((detail) => ({
          ...interpreted(detail.name, interpretations.phaseMethods),
          between: `${positionLabels[pair.between[0]]}―${positionLabels[pair.between[1]]}`,
          category: detail.label,
        }))),
      numerology: {
        totalEnergy: destiny.energyValues.total,
        engineSize: balance.engineSize,
        exhaustPortSize: balance.exhaustPort.size,
        appropriateRange: balance.appropriateRange.label,
        classification: interpreted(balance.classificationLabel, interpretations.energyClassifications),
      },
      hachimon: destiny.hachimon.types.map((name) => interpreted(name, interpretations.hachimonTypes)),
    },
    intuitionSymbols: rawAnswerData.map((answer) => ({
      category: answer.category,
      surfaceTags: [...answer.surface_tags],
      deepTags: [...answer.deep_tags],
    })),
  };
}

const show = (value: InterpretedValue) =>
  value.interpretation ? `${value.name}（${value.interpretation}）` : value.name;

export function formatDestinyContext(context: PastLifeContext) {
  const d = context.destiny;
  const phaseMethods = d.phaseMethods.length
    ? d.phaseMethods.map((item) => `${item.between}：${show(item)}（${item.category}）`).join("\n")
    : "なし";

  return `【宿命情報】

■ 天中殺
${show(d.tenchusatsu)}

■ 三干支
日干支：${show(d.threePillars.day)}
月干支：${show(d.threePillars.month)}
年干支：${show(d.threePillars.year)}

■ 宿命天中殺
${d.shukumeiTenchusatsu.length ? d.shukumeiTenchusatsu.map(show).join("、") + "あり" : "なし"}

■ 異常干支
${d.abnormalKanshi.length ? d.abnormalKanshi.map(show).join("、") : "なし"}

■ 三業干支
${d.sangyoKanshi.length ? d.sangyoKanshi.map(show).join("、") : "なし"}

■ 十大主星
中央：${show(d.majorStars.center)}
東：${show(d.majorStars.east)}
西：${show(d.majorStars.west)}
北：${show(d.majorStars.north)}
南：${show(d.majorStars.south)}

■ 十二大従星
初年：${show(d.subordinateStars.early)}（エネルギー${d.subordinateStars.early.energy}）
中年：${show(d.subordinateStars.middle)}（エネルギー${d.subordinateStars.middle.energy}）
晩年：${show(d.subordinateStars.late)}（エネルギー${d.subordinateStars.late.energy}）

■ 位相法
${phaseMethods}

■ 数理法
総エネルギー：${d.numerology.totalEnergy}
エンジンサイズ：${d.numerology.engineSize}
排出口：${d.numerology.exhaustPortSize}
適正範囲：${d.numerology.appropriateRange}
分類：${show(d.numerology.classification)}

■ 八門法
${d.hachimon.length ? d.hachimon.map(show).join("・") : "均衡"}`;
}

export function formatSymbolContext(context: PastLifeContext) {
  return `【直感から抽出された象徴データ】\n\n${context.intuitionSymbols.map((symbol) =>
    `■ ${symbol.category}\n表層：${symbol.surfaceTags.join("・")}\n深層：${symbol.deepTags.join("・")}`,
  ).join("\n\n")}`;
}
