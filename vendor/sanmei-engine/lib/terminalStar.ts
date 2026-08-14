import { energyElementLabels, mainStarElements } from "../data/mainStarElements";
import type { EnergyElement, MainStar, MainStarPosition, TerminalStar } from "./types";
const positionLabels: Record<MainStarPosition, string> = {
  center: "中央", east: "東方", south: "南方", west: "西方", north: "北方",
};
const priority: MainStarPosition[] = ["center", "east", "south", "west", "north"];
const generatedElement: Record<EnergyElement, EnergyElement> = {
  wood: "fire", fire: "earth", earth: "metal", metal: "water", water: "wood",
};
const generatingElement: Record<EnergyElement, EnergyElement> = {
  wood: "water", fire: "wood", earth: "fire", metal: "earth", water: "metal",
};

export function calculateTerminalStar(mainStars: Record<MainStarPosition, MainStar>): TerminalStar {
  const present = new Set<EnergyElement>(Object.values(mainStars).map((star) => mainStarElements[star]));

  if (present.size === 5) {
    const star = mainStars.center;
    const element = mainStarElements[star];
    return {
      star, position: "center", positionLabel: positionLabels.center,
      element, elementLabel: energyElementLabels[element], reason: "all-elements",
      candidates: [{ position: "center", positionLabel: positionLabels.center, star, element, elementLabel: energyElementLabels[element] }],
    };
  }

  const hasGenerationRelation = [...present].some((element) => present.has(generatedElement[element]));
  if (!hasGenerationRelation) {
    return {
      star: null, position: null, positionLabel: null,
      element: null, elementLabel: null, reason: "no-relation", candidates: [],
    };
  }

  const terminalElements = new Set(
    [...present].filter((element) =>
      present.has(generatingElement[element]) && !present.has(generatedElement[element]),
    ),
  );
  const candidates = priority
    .filter((position) => terminalElements.has(mainStarElements[mainStars[position]]))
    .map((position) => {
      const star = mainStars[position];
      const element = mainStarElements[star];
      return { position, positionLabel: positionLabels[position], star, element, elementLabel: energyElementLabels[element] };
    });
  const selected = candidates[0];

  if (!selected) {
    return {
      star: null, position: null, positionLabel: null,
      element: null, elementLabel: null, reason: "no-relation", candidates: [],
    };
  }

  return {
    star: selected.star,
    position: selected.position,
    positionLabel: selected.positionLabel,
    element: selected.element,
    elementLabel: selected.elementLabel,
    reason: "terminal",
    candidates,
  };
}
