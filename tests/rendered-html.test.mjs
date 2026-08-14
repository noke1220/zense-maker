import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("前世メーカーの入力画面をサーバー描画する", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>前世メーカー/);
  assert.match(html, /生年月日と10個の直感から/);
  assert.match(html, /aria-label="生まれた年"/);
  assert.match(html, /aria-label="生まれた月"/);
  assert.match(html, /aria-label="生まれた日"/);
  assert.match(html, /前世をつくってみる/);
});

test("200問と算命エンジン連携を実装している", async () => {
  const [questions, page, adapter, context, prompt, generation, variation] = await Promise.all([
    readFile(new URL("../app/questions.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/sanmei-adapter.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/past-life-context.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/past-life-prompt.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/past-life-generation.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/story-variation.ts", import.meta.url), "utf8"),
  ]);

  const rows = [...questions.matchAll(/q\((\d+),c\[(\d+)\]/g)];
  assert.equal(rows.length, 200);
  assert.equal(new Set(rows.map((row) => row[1])).size, 200);
  assert.deepEqual(
    Array.from({ length: 10 }, (_, category) => rows.filter((row) => Number(row[2]) === category).length),
    Array(10).fill(20),
  );
  assert.match(page, /String\.fromCharCode/);
  assert.match(page, /calculateDestinyData\(birthDate\)/);
  assert.match(page, /choice\.text\.length >= 9/);
  assert.match(page, /className="choice-label"/);
  assert.match(page, /最終プロンプトをすべてコピー/);
  assert.match(page, /このアプリを作った人/);
  assert.match(page, /前世をコピーしてシェアする/);
  assert.match(page, /SNSやLINEに貼り付けたり、メモ帳などに保存できます/);
  assert.match(page, /zense-maker-profile-v1/);
  assert.match(page, /window\.localStorage\.getItem/);
  assert.match(page, /window\.localStorage\.setItem/);
  assert.match(adapter, /calculatePillarDetails/);
  assert.match(adapter, /calculateTenchusatsuDetails/);
  assert.match(adapter, /calculateEnergyDiagrams/);
  assert.match(prompt, /export function buildPastLifePrompt/);
  assert.match(prompt, /800〜1200字程度/);
  assert.match(prompt, /PAST_LIFE_PROMPT_VERSION = "v3"/);
  assert.match(prompt, /"catchphrase"/);
  assert.match(prompt, /"hashtags"/);
  assert.match(generation, /parsePastLifeGenerationResult/);
  assert.match(generation, /formatPastLifeShareText/);
  assert.match(prompt, /宿命情報 ＞ 象徴データ/);
  assert.match(prompt, /### この情報の扱い/);
  assert.match(prompt, /印象に残る出来事/);
  assert.doesNotMatch(prompt, /JSON\.stringify/);
  assert.match(context, /export function buildPastLifeContext/);
  assert.match(context, /export function formatDestinyContext/);
  assert.match(context, /export function formatSymbolContext/);
  assert.doesNotMatch(context, /selectedText/);
  assert.doesNotMatch(context, /question:\s*answer\.question/);
  assert.match(generation, /rawDestinyData/);
  assert.match(generation, /rawAnswerData/);
  assert.match(generation, /pastLifeContext/);
  assert.match(generation, /finalPrompt/);
  assert.match(generation, /selectStoryVariation/);
  assert.match(variation, /人生ダイジェスト型/);
  assert.match(variation, /失敗・やらかし型/);
  assert.match(variation, /伝説・噂型/);
  assert.match(variation, /ERA_CANDIDATES/);
  assert.match(variation, /REGION_CANDIDATES/);
});
