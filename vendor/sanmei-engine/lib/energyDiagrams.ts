import { numerologyElements } from "../data/numerology";
import { calculateMainStar, heavenlyStems } from "./stars";
import type {
  EnergyDiagramPoint,
  EnergyDiagrams,
  EnergyElement,
  EnergyPosition,
  HachimonType,
  Numerology,
} from "./types";

const elementCycle: EnergyElement[] = ["wood", "fire", "earth", "metal", "water"];
const elementLabels: Record<EnergyElement, string> = {
  wood: "木性", fire: "火性", earth: "土性", metal: "金性", water: "水性",
};
const positionLabels: Record<EnergyPosition, string> = {
  north: "北方", south: "南方", east: "東方", west: "西方", center: "中央",
};
const typeByPosition: Record<EnergyPosition, HachimonType> = {
  north: "玄武型", south: "朱雀型", east: "青龍型", west: "白虎型", center: "騰蛇型",
};
const naturalPositionByElement: Record<EnergyElement, EnergyPosition> = {
  water: "north", fire: "south", wood: "east", metal: "west", earth: "center",
};

function elementForStem(stem: string): EnergyElement {
  const index = heavenlyStems.indexOf(stem as (typeof heavenlyStems)[number]);
  if (index < 0) throw new Error(`気図法・八門法で扱えない日干です: ${stem}`);
  return elementCycle[Math.floor(index / 2)];
}

function pointFor(
  position: EnergyPosition,
  element: EnergyElement,
  numerology: Numerology,
  dayStem: string,
): EnergyDiagramPoint {
  const definition = numerologyElements[element];
  return {
    position,
    positionLabel: positionLabels[position],
    element,
    elementLabel: elementLabels[element],
    score: numerology.elementTotals[element],
    stems: definition.stems.map((stem) => {
      const row = numerology.rows.find((item) => item.stem === stem);
      if (!row) throw new Error(`数理法に${stem}の集計がありません`);
      return { stem, score: row.total, mainStar: calculateMainStar(dayStem, stem) };
    }),
  };
}

function score(points: EnergyDiagramPoint[], position: EnergyPosition) {
  return points.find((point) => point.position === position)!.score;
}

export function calculateEnergyDiagrams(dayStem: string, numerology: Numerology): EnergyDiagrams {
  const dayElement = elementForStem(dayStem);
  const kizuElements: Record<EnergyPosition, EnergyElement> = {
    north: "water", south: "fire", east: "wood", west: "metal", center: "earth",
  };
  const kizuPoints = (Object.keys(kizuElements) as EnergyPosition[])
    .map((position) => pointFor(position, kizuElements[position], numerology, dayStem));
  const kizuVertical = score(kizuPoints, "north") + score(kizuPoints, "south");
  const kizuHorizontal = score(kizuPoints, "east") + score(kizuPoints, "west");
  const kizuSoutheast = score(kizuPoints, "south") + score(kizuPoints, "east");
  const kizuNorthwest = score(kizuPoints, "north") + score(kizuPoints, "west");

  const centerIndex = elementCycle.indexOf(dayElement);
  const elementAt = (offset: number) => elementCycle[(centerIndex + offset + 5) % 5];
  const hachimonElements: Record<EnergyPosition, EnergyElement> = {
    center: dayElement,
    north: elementAt(-1),
    south: elementAt(1),
    east: elementAt(2),
    west: elementAt(-2),
  };
  const hachimonPoints = (Object.keys(hachimonElements) as EnergyPosition[])
    .map((position) => pointFor(position, hachimonElements[position], numerology, dayStem));
  const maximum = Math.max(...hachimonPoints.map((point) => point.score));
  const types = hachimonPoints
    .filter((point) => point.score === maximum)
    .map((point) => typeByPosition[point.position]);
  const yangScore = score(hachimonPoints, "east") + score(hachimonPoints, "south");
  const yinScore = score(hachimonPoints, "west") + score(hachimonPoints, "north");
  const verticalScore = score(hachimonPoints, "north") + score(hachimonPoints, "south");
  const horizontalScore = score(hachimonPoints, "east") + score(hachimonPoints, "west");
  const elementScores = Object.values(numerology.elementTotals);
  const maxScore = Math.max(...elementScores);
  const minScore = Math.min(...elementScores);
  const comparisons: EnergyDiagrams["vesselBalance"]["comparisons"] = hachimonPoints.map((point) => {
    const naturalPosition = naturalPositionByElement[point.element];
    const capacityPoint = hachimonPoints.find((item) => item.position === naturalPosition)!;
    return {
      position: naturalPosition,
      positionLabel: positionLabels[naturalPosition],
      element: point.element,
      elementLabel: point.elementLabel,
      actualScore: point.score,
      capacityElement: capacityPoint.element,
      capacityElementLabel: capacityPoint.elementLabel,
      capacityScore: capacityPoint.score,
      gap: point.score - capacityPoint.score,
    };
  });

  return {
    difference: {
      maxScore,
      minScore,
      value: maxScore - minScore,
      maxElements: elementCycle.filter((element) => numerology.elementTotals[element] === maxScore),
      minElements: elementCycle.filter((element) => numerology.elementTotals[element] === minScore),
    },
    vesselBalance: {
      comparisons,
      growthItems: comparisons.filter((item) => item.gap > 0).sort((left, right) => right.gap - left.gap).slice(0, 3),
    },
    kizu: {
      points: kizuPoints,
      axis: {
        verticalScore: kizuVertical,
        horizontalScore: kizuHorizontal,
        type: kizuVertical === kizuHorizontal ? "balanced" : kizuVertical > kizuHorizontal ? "vertical" : "horizontal",
      },
      diagonal: {
        southeastScore: kizuSoutheast,
        northwestScore: kizuNorthwest,
        type: kizuSoutheast === kizuNorthwest ? "balanced" : kizuSoutheast > kizuNorthwest ? "southeast" : "northwest",
      },
    },
    hachimon: {
      dayStem,
      dayElement,
      points: hachimonPoints,
      types,
      yinYang: {
        yangScore,
        yinScore,
        type: yangScore === yinScore ? "balanced" : yangScore > yinScore ? "yang" : "yin",
      },
      order: {
        verticalScore,
        horizontalScore,
        type: verticalScore === horizontalScore ? "balanced" : verticalScore > horizontalScore ? "forward" : "reverse",
      },
    },
  };
}
