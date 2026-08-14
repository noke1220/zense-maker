import { energyElementLabels, mainStarElements } from "../data/mainStarElements";
import type { EnergyElement, MainStar, MainStarRelation, MainStarRelationPosition } from "./types";

const positionLabels: Record<MainStarRelationPosition, string> = {
  north: "北方", south: "南方", east: "東方", west: "西方",
};
const generatedElement: Record<EnergyElement, EnergyElement> = {
  wood: "fire", fire: "earth", earth: "metal", metal: "water", water: "wood",
};
const controlledElement: Record<EnergyElement, EnergyElement> = {
  wood: "earth", fire: "metal", earth: "water", metal: "wood", water: "fire",
};

export function calculateMainStarRelations(mainStars: Record<"center" | MainStarRelationPosition, MainStar>): MainStarRelation[] {
  const centerStar = mainStars.center;
  const centerElement = mainStarElements[centerStar];

  return (["north", "south", "east", "west"] as const).map((outerPosition): MainStarRelation => {
    const outerStar = mainStars[outerPosition];
    const outerElement = mainStarElements[outerStar];
    const base = {
      outerPosition,
      outerPositionLabel: positionLabels[outerPosition],
      centerStar,
      centerElement,
      centerElementLabel: energyElementLabels[centerElement],
      outerStar,
      outerElement,
      outerElementLabel: energyElementLabels[outerElement],
    };

    if (centerElement === outerElement) {
      return { ...base, relation: "same", direction: null, sourcePosition: null, targetPosition: null };
    }
    if (generatedElement[centerElement] === outerElement) {
      return { ...base, relation: "generation", direction: "outward", sourcePosition: "center", targetPosition: outerPosition };
    }
    if (generatedElement[outerElement] === centerElement) {
      return { ...base, relation: "generation", direction: "inward", sourcePosition: outerPosition, targetPosition: "center" };
    }
    if (controlledElement[centerElement] === outerElement) {
      return { ...base, relation: "control", direction: "outward", sourcePosition: "center", targetPosition: outerPosition };
    }
    return { ...base, relation: "control", direction: "inward", sourcePosition: outerPosition, targetPosition: "center" };
  });
}
