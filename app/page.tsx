"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  QUESTION_CATEGORIES,
  QUESTION_POOL,
  type AnswerData,
  type Question,
  type QuestionOption,
} from "./questions";
import {
  createPastLifeGenerationInput,
  createPastLifeGenerationPackage,
  formatPastLifeShareText,
  parsePastLifeGenerationResult,
  type PastLifeStory,
} from "./past-life-generation";
import { calculateDestinyData, type DestinyData } from "./sanmei-adapter";
type Stage = "home" | "quiz" | "loading" | "result";


const LOADING_MESSAGES = [
  "あなたの前世を探しています…",
  "記憶のかけらをたどっています…",
  "宿命の糸を結びなおしています…",
  "もう少しで見つかりそうです…",
];

const LOADING_MESSAGE_INTERVAL = 2200;
const SAVED_PROFILE_KEY = "zense-maker-profile-v1";

const DEMO_RESULT: PastLifeStory = {
  catchphrase: "18世紀、港町の製本職人",
  hashtags: ["記録を守る人", "静かな観察者", "糸と紙"],
  title: "まだ書かれていない本",
  story: `あなたは18世紀後半、北の海に面した小さな港町で生まれました。家業は製本業。一階の作業場には、革と糊と古い紙のにおいがいつも混じっていました。幼いころのあなたは口数が少なく、にぎやかな市場よりも、誰かが残した言葉や記録の方に強く心を引かれていました。

十七の冬、店に持ち込まれた旅日記の修理を任されます。表紙は海水で波打ち、書き手の名はどこにもありません。それでも、海の向こうの街、朝のパン、出会った人の笑い方まで丁寧に書かれたその本は、あなたにとって秘密の扉になりました。修理が終わっても、持ち主は現れません。あなたは本を店の一番高い棚にそっと戻し、いつか誰かが続きを書くのを待ちました。

あなたは目立つ人ではありませんでしたが、町の人は大切な本ほどあなたに預けました。言葉にされないその人らしさを、紙の選び方や糸の色に映すのがうまかったからです。ある漁師の本には嵐の空と同じ灰色の布を、ある女性の詩集には春の夕方のような薄桃色の糸を選びました。

三十二になったころ、あなたは店の奥に「まだ書かれていない本」のための小さな棚を作ります。話したくない日は、客はそこから一冊選び、名前も書かずに言葉を置いていきました。後で別の誰かがその続きを書きます。素性も年齢も違う人たちの言葉が、ひとつの本の中で静かに隣り合いました。

年を重ねたあなたは、あの旅日記の最後にたった一行、「この続きは、ここを見つけた人に任せる」と書き足しました。あなたがその町を出ることは、結局ありませんでした。けれど、あなたの手で結びなおされた言葉たちは、舟に乗り、あなたの知らない土地へ渡っていきました。だからあなたは、いまも「言葉にする前の気持ち」に、つい手を伸ばしてしまうのかもしれません。`,
};

function shuffle<T>(items: readonly T[]) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

function pickQuestions() {
  return shuffle(QUESTION_CATEGORIES).map((category) => {
    const candidates = QUESTION_POOL.filter((question) => question.category === category);
    return candidates[Math.floor(Math.random() * candidates.length)];
  });
}

function normalizeNumberSegment(value: string, length: number) {
  const normalized = value.replace(/[０-９]/g, (character) =>
    String.fromCharCode(character.charCodeAt(0) - 0xfee0),
  );
  return normalized.replace(/\D/g, "").slice(0, length);
}

function padDateSegment(value: string) {
  return value.length === 1 ? value.padStart(2, "0") : value;
}

export default function Home() {
  const [stage, setStage] = useState<Stage>("home");
  const [name, setName] = useState("");
  const [birthYear, setBirthYear] = useState("");
  const [birthMonth, setBirthMonth] = useState("");
  const [birthDay, setBirthDay] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerData[]>([]);
  const [destinyData, setDestinyData] = useState<DestinyData | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState("");
  const [generationError, setGenerationError] = useState("");
  const [result, setResult] = useState<PastLifeStory>(DEMO_RESULT);
  const [debugMode, setDebugMode] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [debugCopyStatus, setDebugCopyStatus] = useState("");
  const [profileReady, setProfileReady] = useState(false);
  const monthInputRef = useRef<HTMLInputElement>(null);
  const dayInputRef = useRef<HTMLInputElement>(null);
  const startButtonRef = useRef<HTMLButtonElement>(null);
  const audioContextRef = useRef<AudioContext | null>(null);

  function getAudioContext() {
    const browserWindow = window as typeof window & { webkitAudioContext?: typeof AudioContext };
    const AudioContextConstructor = window.AudioContext ?? browserWindow.webkitAudioContext;
    if (!AudioContextConstructor) return null;
    audioContextRef.current ??= new AudioContextConstructor();
    return audioContextRef.current;
  }

  function playTone(frequency: number, start: number, duration: number, type: OscillatorType, volume: number) {
    const context = getAudioContext();
    if (!context) return;
    if (context.state === "suspended") void context.resume();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function playUiSound(kind: "click" | "hover" | "select") {
    const context = getAudioContext();
    if (!context) return;
    const now = context.currentTime + 0.01;
    if (kind === "hover") {
      playTone(520, now, 0.035, "triangle", 0.025);
      return;
    }
    if (kind === "select") {
      playTone(660, now, 0.055, "sine", 0.04);
      playTone(980, now + 0.055, 0.075, "sine", 0.035);
      return;
    }
    playTone(760, now, 0.035, "square", 0.035);
    playTone(420, now + 0.025, 0.04, "square", 0.025);
  }

  useEffect(() => {
    setDebugMode(new URLSearchParams(window.location.search).get("admin") === "password1101");
  }, []);

  useEffect(() => {
    try {
      const savedProfile = window.localStorage.getItem(SAVED_PROFILE_KEY);
      if (savedProfile) {
        const parsed = JSON.parse(savedProfile) as Partial<Record<"name" | "birthYear" | "birthMonth" | "birthDay", unknown>>;
        if (typeof parsed.name === "string") setName(parsed.name);
        if (typeof parsed.birthYear === "string") setBirthYear(normalizeNumberSegment(parsed.birthYear, 4));
        if (typeof parsed.birthMonth === "string") setBirthMonth(normalizeNumberSegment(parsed.birthMonth, 2));
        if (typeof parsed.birthDay === "string") setBirthDay(normalizeNumberSegment(parsed.birthDay, 2));
      }
    } catch {
      window.localStorage.removeItem(SAVED_PROFILE_KEY);
    } finally {
      setProfileReady(true);
    }
  }, []);

  useEffect(() => {
    if (!profileReady) return;
    try {
      window.localStorage.setItem(SAVED_PROFILE_KEY, JSON.stringify({
        name,
        birthYear,
        birthMonth,
        birthDay,
      }));
    } catch {
      // 保存できない環境でも、入力そのものは通常どおり使える。
    }
  }, [birthDay, birthMonth, birthYear, name, profileReady]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stage]);

  const normalizedBirthMonth = padDateSegment(birthMonth);
  const normalizedBirthDay = padDateSegment(birthDay);

  const birthParts = useMemo(() => {
    if (birthYear.length !== 4 || !birthMonth || !birthDay) return null;
    return { year: Number(birthYear), month: Number(normalizedBirthMonth), day: Number(normalizedBirthDay) };
  }, [birthDay, birthMonth, birthYear, normalizedBirthDay, normalizedBirthMonth]);

  const birthDate = birthParts
    ? `${birthParts.year}-${String(birthParts.month).padStart(2, "0")}-${String(birthParts.day).padStart(2, "0")}`
    : "";

  const dateLabel = birthParts
    ? `${birthParts.year}年${birthParts.month}月${birthParts.day}日`
    : "";

  const generationInput = useMemo(
    () => createPastLifeGenerationInput(name, birthDate, answers, destinyData),
    [answers, birthDate, destinyData, name],
  );

  const generationPackage = useMemo(() => {
    if (!destinyData || answers.length !== 10) return null;
    return createPastLifeGenerationPackage(generationInput);
  }, [answers.length, destinyData, generationInput]);

  useEffect(() => {
    if (stage !== "loading") return;
    setLoadingStep(0);
    setGenerationError("");
    const controller = new AbortController();
    const timers = LOADING_MESSAGES.map((_, index) =>
      window.setTimeout(() => setLoadingStep(index), index * LOADING_MESSAGE_INTERVAL),
    );

    async function generate() {
      try {
        if (!generationPackage) throw new Error("生成データを準備できませんでした。");
        const response = await fetch("/api/generate-past-life", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ finalPrompt: generationPackage.finalPrompt }),
          signal: controller.signal,
        });
        const payload = await response.json().catch(() => null);
        if (!response.ok) {
          const message = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "AI生成に失敗しました。";
          throw new Error(message);
        }
        const parsedResult = parsePastLifeGenerationResult(
          payload && typeof payload === "object" && "result" in payload ? payload.result : payload,
        );
        setResult(parsedResult);
        setStage("result");
      } catch (caught) {
        if (controller.signal.aborted) return;
        setGenerationError(caught instanceof Error ? caught.message : "AI生成に失敗しました。");
      }
    }

    generate();
    return () => {
      controller.abort();
      timers.forEach(window.clearTimeout);
    };
  }, [generationPackage, stage]);

  function start(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !birthParts || !birthDate) {
      setError("名前と生年月日を入れてください。");
      return;
    }
    const { year, month, day } = birthParts;
    const enteredDate = new Date(year, month - 1, day);
    const today = new Date();
    const isRealDate = year >= 1900
      && month >= 1 && month <= 12
      && day >= 1
      && enteredDate.getFullYear() === year
      && enteredDate.getMonth() === month - 1
      && enteredDate.getDate() === day;
    if (!isRealDate || enteredDate > today) {
      setError("生年月日を正しく入れてください。");
      return;
    }
    setBirthMonth(normalizedBirthMonth);
    setBirthDay(normalizedBirthDay);
    try {
      setDestinyData(calculateDestinyData(birthDate));
    } catch {
      setError("宿命情報を計算できませんでした。生年月日を確認してください。");
      return;
    }
    setQuestions(pickQuestions());
    setQuestionIndex(0);
    setAnswers([]);
    setPicked(null);
    setGenerationError("");
    setError("");
    setStage("quiz");
  }

  function answer(choice: QuestionOption, choiceIndex: number) {
    if (picked !== null) return;
    playUiSound("select");
    const currentQuestion = questions[questionIndex];
    const answerData: AnswerData = {
      question_id: currentQuestion.question_id,
      category: currentQuestion.category,
      question: currentQuestion.question,
      selected_option: choiceIndex === 0 ? "A" : "B",
      selected_text: choice.text,
      surface_tags: [...choice.surface_tags],
      deep_tags: [...choice.deep_tags],
    };
    setPicked(choiceIndex);
    setAnswers((current) => [...current, answerData]);
    window.setTimeout(() => {
      setPicked(null);
      if (questionIndex === 9) setStage("loading");
      else setQuestionIndex((current) => current + 1);
    }, 340);
  }

  function goHome() {
    playUiSound("click");
    setStage("home");
    setQuestions([]);
    setAnswers([]);
    setQuestionIndex(0);
    setGenerationError("");
  }

  async function writeClipboard(text: string) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return;
      } catch {
        // 権限などで失敗した場合は、下の互換方式を試す。
      }
    }
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("copy failed");
  }

  async function copyStory() {
    playUiSound("click");
    try {
      const shareText = formatPastLifeShareText(name, result, window.location.origin);
      await writeClipboard(shareText);
      setCopyStatus("前世の物語をコピーしました！");
      window.setTimeout(() => setCopyStatus(""), 4200);
    } catch {
      setCopyStatus("コピーできませんでした");
    }
  }

  async function copyFinalPrompt() {
    playUiSound("click");
    const finalPrompt = generationPackage?.finalPrompt;
    if (!finalPrompt) {
      setDebugCopyStatus("コピーするプロンプトがありません");
      return;
    }
    try {
      await navigator.clipboard.writeText(finalPrompt);
      setDebugCopyStatus("最終プロンプトをコピーしました！");
      window.setTimeout(() => setDebugCopyStatus(""), 2200);
    } catch {
      setDebugCopyStatus("コピーできませんでした");
    }
  }

  return (
    <main className={`app stage-${stage}`}>
      <div className="paper-grain" aria-hidden="true" />
      <header className="site-header">
        <button className="brand" onClick={goHome} aria-label="前世メーカー トップへ">
          <span className="brand-dot">Z</span>
          <span>前世メーカー</span>
        </button>
        <div className="header-note"><span>意味ありげ</span><i>☆</i><span>ほぼフィクション</span></div>
        <button className="mini-menu" onClick={goHome}>TOP</button>
      </header>

      {stage === "home" && (
        <section className="hero" aria-labelledby="hero-title">
          <span className="doodle star star-one" aria-hidden="true">★</span>
          <span className="doodle squiggle" aria-hidden="true">〜</span>
          <span className="doodle tiny-key" aria-hidden="true">⚟</span>
          <div className="hero-panel">
            <p className="eyebrow">あなたの知らない、あなたがいる。</p>
            <h1 id="hero-title" className="hero-title" aria-label="前世メーカー">
              <span className="title-top"><b>前</b><b>世</b></span>
              <span className="title-bottom"><b>メー</b><b>カー</b></span>
            </h1>
            <p className="lead">生年月日と10個の直感から、<br />AIがあなただけの前世をでっちあげます。</p>
            <form className="start-form" onSubmit={start} noValidate autoComplete="off" data-form-type="other">
              <label>
                <span>お名前 <em>表示用</em></span>
                <input type="text" name="zense-display-label" value={name} onChange={(e) => setName(e.target.value)} placeholder="たとえば　さくら" autoComplete="off" data-1p-ignore="true" data-lpignore="true" data-form-type="other" />
              </label>
              <label className="birth-field">
                <span>生年月日 <em>YYYY / MM / DD</em></span>
                <span className="birth-composite" role="group" aria-label="生年月日">
                  <input type="text" name="zense-birth-year" inputMode="numeric" value={birthYear} onChange={(e) => { const value = normalizeNumberSegment(e.target.value, 4); setBirthYear(value); if (value.length === 4) monthInputRef.current?.focus(); }} placeholder="1979" maxLength={4} aria-label="生まれた年" autoComplete="off" data-1p-ignore="true" data-lpignore="true" data-form-type="other" />
                  <b aria-hidden="true">/</b>
                  <input ref={monthInputRef} type="text" name="zense-birth-month" inputMode="numeric" value={birthMonth} onChange={(e) => { const value = normalizeNumberSegment(e.target.value, 2); setBirthMonth(value); if (value.length === 2) dayInputRef.current?.focus(); }} onBlur={() => setBirthMonth((value) => padDateSegment(value))} placeholder="12" maxLength={2} aria-label="生まれた月" autoComplete="off" data-1p-ignore="true" data-lpignore="true" data-form-type="other" />
                  <b aria-hidden="true">/</b>
                  <input ref={dayInputRef} type="text" name="zense-birth-day" inputMode="numeric" value={birthDay} onChange={(e) => { const value = normalizeNumberSegment(e.target.value, 2); setBirthDay(value); if (value.length === 2) startButtonRef.current?.focus(); }} onBlur={() => setBirthDay((value) => padDateSegment(value))} placeholder="20" maxLength={2} aria-label="生まれた日" autoComplete="off" data-1p-ignore="true" data-lpignore="true" data-form-type="other" />
                </span>
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button ref={startButtonRef} className="primary-button" type="submit" onClick={() => playUiSound("click")}>前世をつくってみる <span>→</span></button>
              <p className="microcopy">かんたん3分 ・ 無料であそべます</p>
            </form>
          </div>
          <div className="character" aria-hidden="true">
            <div className="thought">え、わたしの<br />前世って<br />なに…？</div>
            <div className="hair" />
            <div className="face"><i /><i /><b /></div>
            <div className="body"><span>?</span></div>
          </div>
          <div className="door" aria-hidden="true"><span /><i /></div>
          <div className="planet" aria-hidden="true"><span /></div>
        </section>
      )}

      {stage === "quiz" && questions.length > 0 && (
        <section className="quiz-screen" aria-live="polite">
          <div className="quiz-meta">
            <span>QUESTION</span>
            <strong>{String(questionIndex + 1).padStart(2, "0")} <small>/ 10</small></strong>
          </div>
          <div className="progress" aria-label={`${questionIndex + 1}問目 / 10問`}>
            {Array.from({ length: 10 }).map((_, index) => <i className={index <= questionIndex ? "active" : ""} key={index} />)}
          </div>
          <div className="quiz-card">
            <span className="question-mark" aria-hidden="true">?</span>
            <p>考えずに、ポン。</p>
            <h2>{questions[questionIndex].question}</h2>
            <div className="choices">
              {[questions[questionIndex].option_a, questions[questionIndex].option_b].map((choice, index) => (
                <button key={`${index}-${choice.text}`} className={`${picked === index ? "picked " : ""}${choice.text.length >= 9 ? "long-choice" : ""}`} onPointerEnter={(event) => { if (event.pointerType === "mouse" && picked === null) playUiSound("hover"); }} onClick={() => answer(choice, index)} disabled={picked !== null}>
                  <span className="choice-label">{index === 0 ? "A" : "B"}</span><span className="choice-text">{choice.text}</span><b>→</b>
                </button>
              ))}
            </div>
          </div>
          <p className="quiz-foot">※ 答えの意味は、まだ秘密です。</p>
        </section>
      )}

      {stage === "loading" && (
        <section className="loading-screen" aria-live="polite" aria-busy="true">
          <div className="orbit" aria-hidden="true"><i /><i /><i /><i /></div>
          <p className="loading-label">PAST LIFE SEARCHING</p>
          <h2 key={loadingStep}>{LOADING_MESSAGES[loadingStep]}</h2>
          <div className="loading-dots" aria-hidden="true"><i /><i /><i /><i /></div>
          <p>{generationError || "AIがすごく深いことを考えている風です。"}</p>
          {generationError && <button type="button" className="primary-button" onClick={goHome}>入力へ戻る <span>→</span></button>}
        </section>
      )}

      {stage === "result" && (
        <section className="result-screen">
          <div className="result-stamp">発見<br /><b>!</b></div>
          <div className="result-heading">
            <p>{name.trim()}さんの前世は——</p>
            <h1>{result.catchphrase}</h1>
            <div className="result-tags">{result.hashtags.map((tag) => <span key={tag}># {tag}</span>)}</div>
          </div>
          <article className="story-card">
            <div className="story-meta"><span>PAST LIFE / AI GENERATED</span><span>{dateLabel}生まれ</span></div>
            <h2 className="story-title">『{result.title}』</h2>
            {result.story.split(/\n{2,}/).map((paragraph) => <p key={paragraph.slice(0, 12)}>{paragraph}</p>)}
            <p className="fiction-note">この物語はAIがつくったフィクションです。信じるかどうかは、わりとお任せします。</p>
            <div className="story-actions">
              <button type="button" onClick={copyStory}><span aria-hidden="true">▣</span>前世をコピーしてシェアする</button>
              <small>コピーした文章は、SNSやLINEに貼り付けたり、メモ帳などに保存できます。</small>
              {copyStatus && <p role="status">{copyStatus}</p>}
            </div>
          </article>

          <section className="reveal-card" id="sammei-note">
            <span className="tape" aria-hidden="true" />
            <p className="reveal-kicker">THE LITTLE SECRET</p>
            <h2>なんで、ちょっと<br />自分っぽかった？</h2>
            <div className="reveal-copy">
              <p>この前世ストーリーは、実は完全なランダムで作っているわけではありません。</p>
              <p>あなたの生年月日から、算命学という東洋の思想・技術を使って「宿命」の情報を読み取り、その特徴を材料に人物像や人生を組み立てます。</p>
              <p>もちろん、前世そのものはAIによるフィクション。でも、その材料にはちゃんと「あなたの宿命」が使われます。</p>
            </div>
            <details>
              <summary>算命学ってなに？ <span>→</span></summary>
              <p>生年月日をもとに、その人が生まれ持った性質や人生の流れを読み解く、古代中国由来の思想体系です。</p>
            </details>
            <details>
              <summary>このアプリを作った人 <span>→</span></summary>
              <p>
                <strong>デザイン算命学の人 のけ</strong><br />
                算命学を学び始めて10年目。最初は自分を知るためにハマり、なんやかんやあって、今では独自の視点で研究中。独自解釈や創作活動などヘンなことやってます 笑。最近は算命学を題材にしたアプリ開発に夢中。<br />
                <a className="profile-link" href="https://d-sanmeigaku.jimdofree.com/%E8%87%AA%E5%B7%B1%E7%B4%B9%E4%BB%8B/" target="_blank" rel="noreferrer">もっと詳しいプロフィール↗</a>
              </p>
            </details>
          </section>

          {debugMode && (
            <section className="debug-card" aria-labelledby="debug-prompt-title">
              <div className="debug-heading"><span>DEBUG MODE</span><small>管理者用表示</small></div>
              <h2 id="debug-prompt-title">AIへ渡すデータを見る</h2>
              <p>AIへ実際に送るのは、下の最終プロンプトひとつだけです。RAWデータは確認用として分離しています。</p>
              <details open>
                <summary>最終プロンプト v3（AIへ送信）</summary>
                <div className="debug-copy-row">
                  <button type="button" onClick={copyFinalPrompt}>最終プロンプトをすべてコピー</button>
                  {debugCopyStatus && <span role="status">{debugCopyStatus}</span>}
                </div>
                <pre>{generationPackage?.finalPrompt ?? "生成データを準備しています。"}</pre>
              </details>
              <details>
                <summary>今回の生成コントロール</summary>
                <pre>{JSON.stringify(generationPackage?.variation ?? null, null, 2)}</pre>
              </details>
              <details>
                <summary>RAW宿命データ</summary>
                <pre>{JSON.stringify(generationPackage?.rawDestinyData ?? destinyData, null, 2)}</pre>
              </details>
              <details>
                <summary>RAW回答データ</summary>
                <pre>{JSON.stringify(generationPackage?.rawAnswerData ?? answers, null, 2)}</pre>
              </details>
            </section>
          )}

          <div className="result-actions">
            <button className="primary-button" onClick={goHome}>もう一度、別の前世へ <span>↻</span></button>
          </div>
        </section>
      )}

      <footer><span>前世メーカー</span><span>それっぽく、たのしく。</span></footer>
    </main>
  );
}
