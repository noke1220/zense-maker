export const STORY_TYPES = [
  { id: "01", name: "人生ダイジェスト型", instruction: "出生から晩年までを描きつつ、履歴書のようにせず、その人物を象徴する事件を中心に構成する。" },
  { id: "02", name: "人生最大事件型", instruction: "人生を決定的に変えた一つの事件を中心に描く。時間範囲は数時間から数年間でもよい。" },
  { id: "03", name: "旅立ち型", instruction: "故郷、家族、組織、仕事、師など、所属していた場所から離れる出来事を中心に描く。物理的な旅でなくてもよい。" },
  { id: "04", name: "人間関係型", instruction: "親子、夫婦、兄弟姉妹、師弟、友人、同僚、敵対者など、一人の重要人物との関係を中心に描く。" },
  { id: "05", name: "仕事・職人型", instruction: "仕事、技術、研究、商売、役割、作品への関わりを中心に描く。成功だけでなく執着、失敗、工夫、変なこだわりも描いてよい。" },
  { id: "06", name: "失敗・やらかし型", instruction: "人生最大の失敗、勘違い、喧嘩、失踪、判断ミス、予定外の事件を中心にし、ユーモア、皮肉、人間臭さを積極的に使う。" },
  { id: "07", name: "静かな一日型", instruction: "ある一日、一夜、一仕事、一つの会話を描き、その小さな場面から人物の人生全体が浮かび上がるようにする。" },
  { id: "08", name: "伝説・噂型", instruction: "後世の町、村、家族、職場で語られた噂、逸話、小さな伝説のように描く。多少の誇張や曖昧さを許可する。" },
] as const;

export const ERA_CANDIDATES = [
  "先史時代", "古代", "弥生時代", "古代中国", "古代ローマ周辺", "奈良時代",
  "平安時代", "鎌倉時代", "室町時代", "戦国時代", "江戸時代", "中世ヨーロッパ",
  "大航海時代", "17世紀", "18世紀", "19世紀", "20世紀初頭", "20世紀中盤",
] as const;

export const REGION_CANDIDATES = [
  "日本", "東アジア", "東南アジア", "南アジア", "中央アジア", "中東", "北アフリカ",
  "サハラ以南アフリカ", "北ヨーロッパ", "西ヨーロッパ", "東ヨーロッパ", "地中海沿岸",
  "北米", "中南米", "島嶼地域",
] as const;

export type StoryVariation = {
  story_type: typeof STORY_TYPES[number];
  era_candidate: typeof ERA_CANDIDATES[number];
  region_candidate: typeof REGION_CANDIDATES[number];
};

function randomItem<T>(items: readonly T[], random: () => number) {
  return items[Math.floor(random() * items.length)];
}

export function selectStoryVariation(random: () => number = Math.random): StoryVariation {
  return {
    story_type: randomItem(STORY_TYPES, random),
    era_candidate: randomItem(ERA_CANDIDATES, random),
    region_candidate: randomItem(REGION_CANDIDATES, random),
  };
}
