# 前世メーカー｜質問データ v1

質問の正本は [`app/questions.ts`](app/questions.ts) です。

- 全200問
- 10カテゴリー × 各20問
- 1プレイにつき各カテゴリーから1問ずつ、合計10問
- カテゴリーの出題順はプレイごとにランダム
- `category`、`surface_tags`、`deep_tags` は通常画面には表示しない

## カテゴリー

1. 場所・風景（001–020）
2. モノ・持ち物（021–040）
3. 音・気配（041–060）
4. 光・色・模様（061–080）
5. 自然・生命（081–100）
6. 時間・移ろい（101–120）
7. 人・つながりの痕跡（121–140）
8. 記憶・秘密（141–160）
9. 行動・選択（161–180）
10. 言葉・表現・記録（181–200）

回答時には、`question_id`、`category`、`question`、`selected_option`、`selected_text`、`surface_tags`、`deep_tags` をまとめて保持します。将来の算命エンジン接続とAI生成の入出力は [`app/past-life-generation.ts`](app/past-life-generation.ts) に分離しています。
