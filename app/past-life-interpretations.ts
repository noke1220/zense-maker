/**
 * 独自の算命学解釈を後から差し込むための境界。
 * 現在はAIモデルの一般知識を使うため、解釈辞書は空のままにする。
 */
export type PastLifeInterpretationDictionary = {
  tenchusatsu?: Record<string, string>;
  kanshi?: Record<string, string>;
  shukumeiTenchusatsu?: Record<string, string>;
  abnormalKanshi?: Record<string, string>;
  sangyoKanshi?: Record<string, string>;
  majorStars?: Record<string, string>;
  subordinateStars?: Record<string, string>;
  phaseMethods?: Record<string, string>;
  energyClassifications?: Record<string, string>;
  hachimonTypes?: Record<string, string>;
};

export const DEFAULT_PAST_LIFE_INTERPRETATIONS: PastLifeInterpretationDictionary = {};

