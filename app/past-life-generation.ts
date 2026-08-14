import type { AnswerData } from "./questions";
import type { DestinyData } from "./sanmei-adapter";
import { buildPastLifePrompt } from "./past-life-prompt";
import { buildPastLifeContext, type PastLifeContext } from "./past-life-context";
import { selectStoryVariation, type StoryVariation } from "./story-variation";

export type PastLifeGenerationInput = {
  user: {
    name: string;
    birthDate: string;
  };
  rawDestinyData: DestinyData | null;
  rawAnswerData: AnswerData[];
};

export type PastLifeStory = {
  catchphrase: string;
  hashtags: [string, string, string];
  title: string;
  story: string;
};

export type PastLifeGenerationPackage = {
  rawDestinyData: DestinyData;
  rawAnswerData: AnswerData[];
  pastLifeContext: PastLifeContext;
  variation: StoryVariation;
  finalPrompt: string;
};

export function createPastLifeGenerationInput(
  name: string,
  birthDate: string,
  answers: AnswerData[],
  destinyData: DestinyData | null = null,
): PastLifeGenerationInput {
  return {
    user: { name: name.trim(), birthDate },
    rawDestinyData: destinyData,
    rawAnswerData: answers,
  };
}

export function createPastLifeGenerationPackage(
  input: PastLifeGenerationInput,
): PastLifeGenerationPackage {
  if (!input.rawDestinyData) throw new Error("前世生成には宿命情報が必要です。");
  const pastLifeContext = buildPastLifeContext(input.rawDestinyData, input.rawAnswerData);
  const variation = selectStoryVariation();
  return {
    rawDestinyData: input.rawDestinyData,
    rawAnswerData: input.rawAnswerData,
    pastLifeContext,
    variation,
    finalPrompt: buildPastLifePrompt(pastLifeContext, variation),
  };
}

function requireText(value: unknown, fieldName: string) {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`AI生成結果の${fieldName}が不正です。`);
  }
  return value.trim();
}

/** AIのJSON出力を、結果画面が利用する形式へ安全に変換する。 */
export function parsePastLifeGenerationResult(response: string | unknown): PastLifeStory {
  const parsed = typeof response === "string"
    ? JSON.parse(response.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""))
    : response;
  if (!parsed || typeof parsed !== "object") {
    throw new Error("AI生成結果がJSONオブジェクトではありません。");
  }
  const result = parsed as Record<string, unknown>;
  if (!Array.isArray(result.hashtags) || result.hashtags.length !== 3) {
    throw new Error("AI生成結果にはハッシュタグが3つ必要です。");
  }
  return {
    catchphrase: requireText(result.catchphrase, "前世キャッチ"),
    hashtags: result.hashtags.map((tag) => requireText(tag, "ハッシュタグ").replace(/^#\s*/, "")) as [string, string, string],
    title: requireText(result.title, "物語タイトル"),
    story: requireText(result.story, "物語本文"),
  };
}

export function formatPastLifeShareText(name: string, result: PastLifeStory, siteUrl: string) {
  const displayName = name.trim() || "あなた";
  const hashtags = result.hashtags.map((tag) => `#${tag.replace(/^#\s*/, "")}`).join("\n");
  return `${displayName}さんの前世

私の前世は——
「${result.catchphrase}」でした。

${hashtags}

『${result.title}』

${result.story}

──────────

前世メーカーでつくりました。
あなたの前世は何でしょう？

${siteUrl}`;
}

// AI接続は次段階でこの関数内に実装する。UIは入出力の形式だけに依存する。
export async function pastLifeGeneration(
  generationPackage: PastLifeGenerationPackage,
): Promise<PastLifeStory> {
  const _finalPromptToSend = generationPackage.finalPrompt;
  throw new Error("AIによる前世生成は未接続です。");
}
