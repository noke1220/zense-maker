import { NextResponse } from "next/server";
import { parsePastLifeGenerationResult } from "../../past-life-generation";

export const runtime = "nodejs";
export const maxDuration = 60;

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

const pastLifeStorySchema = {
  type: "object",
  additionalProperties: false,
  required: ["catchphrase", "hashtags", "title", "story"],
  properties: {
    catchphrase: {
      type: "string",
      description: "The short, catchy summary of what kind of past life this person had.",
    },
    hashtags: {
      type: "array",
      minItems: 3,
      maxItems: 3,
      items: { type: "string" },
      description: "Exactly three short Japanese hashtags without the leading # symbol.",
    },
    title: {
      type: "string",
      description: "The title of the generated past-life story.",
    },
    story: {
      type: "string",
      description: "The full Japanese story body, separated into readable paragraphs.",
    },
  },
} as const;

function extractOutputText(payload: unknown) {
  if (!payload || typeof payload !== "object") return "";
  const response = payload as { output_text?: unknown; output?: unknown };
  if (typeof response.output_text === "string") return response.output_text;
  if (!Array.isArray(response.output)) return "";

  return response.output.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const content = (item as { content?: unknown }).content;
    if (!Array.isArray(content)) return [];
    return content.flatMap((part) => {
      if (!part || typeof part !== "object") return [];
      const text = (part as { text?: unknown }).text;
      return typeof text === "string" ? [text] : [];
    });
  }).join("\n").trim();
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "OPENAI_API_KEY が設定されていません。" },
      { status: 500 },
    );
  }

  const body = await request.json().catch(() => null) as { finalPrompt?: unknown } | null;
  const finalPrompt = typeof body?.finalPrompt === "string" ? body.finalPrompt.trim() : "";
  if (!finalPrompt) {
    return NextResponse.json(
      { error: "前世生成プロンプトが空です。" },
      { status: 400 },
    );
  }

  const openAIResponse = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5.6-luna",
      input: finalPrompt,
      max_output_tokens: 4000,
      text: {
        format: {
          type: "json_schema",
          name: "past_life_story",
          strict: true,
          schema: pastLifeStorySchema,
        },
      },
    }),
  });

  const payload = await openAIResponse.json().catch(() => null);
  if (!openAIResponse.ok) {
    return NextResponse.json(
      { error: "AI生成に失敗しました。", detail: payload },
      { status: openAIResponse.status },
    );
  }

  try {
    const outputText = extractOutputText(payload);
    const result = parsePastLifeGenerationResult(outputText);
    return NextResponse.json({ result });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "AI生成結果の読み取りに失敗しました。" },
      { status: 502 },
    );
  }
}
