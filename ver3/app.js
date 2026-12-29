"use strict";
// 옆자리 AI: 온라인 강의를 듣는 학생 옆에서 미리 분석해 둔 도움말을 바로 보여 주고 읽어 준다.
// 순서: 도움 고르기 → 강의 듣기 → 끝난 뒤. 강의와 도움말 내용은 lecture.js에 있다.
// 인터넷으로 보내는 것은 없다. 고른 도움, 들은 위치, 막혔던 곳은 이 브라우저에만 저장한다.

const $ = (id) => document.getElementById(id);
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key in node) node[key] = value;
    else node.setAttribute(key, value);
  }
  node.append(...children);
  return node;
}

/* ---------- 저장 ---------- */

const KEY = "next-seat-ai";
const state = { chosen: false, screen: false, big: false, lang: 0, sound: false, keys: true, size: 1, speed: 1, at: 0, ended: false, stuck: [], wrong: [] };
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  for (const k of ["chosen", "screen", "big", "sound", "keys", "ended"]) if (typeof saved[k] === "boolean") state[k] = saved[k];
  const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  if (whole(saved.lang, 0, 2)) state.lang = saved.lang;
  if (whole(saved.size, 1, 3)) state.size = saved.size;
  if (whole(saved.speed, 0, 2)) state.speed = saved.speed;
  if (whole(saved.at, 0, LECTURE.length - 1)) state.at = saved.at;
  for (const k of ["stuck", "wrong"]) if (Array.isArray(saved[k])) state[k] = [...new Set(saved[k].filter((n) => whole(n, 1, LECTURE.length)))];
} catch { /* 저장된 것이 없거나 읽을 수 없으면 처음부터 */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 저장이 안 되어도 강의는 계속한다 */ }
}
function remember(list, n) {
  if (!state[list].includes(n)) state[list].push(n);
  state[list].sort((a, b) => a - b);
  save();
}

/* ---------- 글 ---------- */

const LANGS = ["ko", "en", "vi"];
const fill = (words, n) => words.map((w) => w.replace("{n}", n));
const t = (key, n) => fill(TEXT[key], n);
// 한국어를 쓰고, 번역 자막을 켰으면 그 아래에 번역을 붙인다
const both = (words) => [words[0], ...(state.lang ? [el("span", { className: "tr", lang: LANGS[state.lang], textContent: words[state.lang] })] : [])];
const button = (words, onclick, props = {}) => el("button", { type: "button", onclick, ...props }, ...both(words));
const TRANSLATED = "AI 번역, 검토 전";

/* ---------- 소리: 한 번에 하나만 ---------- */

const synth = window.speechSynthesis;
const VOICES = { lecture: 1, ai: 1.25, record: 0.6 }; // 음높이
const SPEEDS = [["느리게", 0.75], ["보통", 1], ["빠르게", 1.3]];
let turn = 0; // 새로 읽거나 멈출 때마다 바뀐다. 예전 소리는 뒤를 이어 가지 못한다
let timer = 0;
let speech = null;
let speaking = false;
let waited = false;
let onNoVoice = () => {};

const korean = () => {
  const list = synth ? synth.getVoices().filter((v) => /^ko([-_]|$)/i.test(v.lang)) : [];
  return list.find((v) => v.localService) || list[0];
};
function hush() {
  turn += 1;
  speaking = false;
  clearTimeout(timer);
  if (synth) synth.cancel();
}

// parts: [목소리, 글] 묶음을 차례로 읽고 done을 부른다
function say(parts, done = () => {}) {
  hush();
  const mine = turn;
  const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(() => { if (mine === turn) f(); }, ms); };
  const rate = SPEEDS[state.speed][1];
  // 브라우저 회사의 인터넷 음성은 긴 글을 읽다가 끊길 수 있어서 짧게 나눈다
  const list = parts.flatMap(([voice, text]) => (korean() && !korean().localService ? text.match(/.{1,45}(?=\s|$)/g).map((s) => [voice, s.trim()]) : [[voice, text]]));
  const next = () => {
    if (mine !== turn) return;
    if (!list.length) { speaking = false; clearTimeout(timer); done(); return; }
    const [voice, text] = list.shift();
    let over = false;
    const end = () => { if (!over && mine === turn) { over = true; next(); } };
    const byTimer = (why) => {
      if (over || mine !== turn) return;
      onNoVoice(why);
      later(end, Math.max(2000, text.length * 150) / rate);
    };
    if (!synth || !window.SpeechSynthesisUtterance || !korean()) return byTimer("이 브라우저에 한국어 음성이 없어요.");
    speech = new SpeechSynthesisUtterance(text);
    Object.assign(speech, { voice: korean(), lang: "ko-KR", rate, pitch: VOICES[voice], onend: end, onerror: () => byTimer("음성을 재생하지 못했어요.") });
    synth.speak(speech);
    // 끝났다는 신호가 오지 않는 브라우저가 있어서, 소리가 멎었는지 살펴본다
    const watch = () => (synth.speaking || synth.pending ? later(watch, 1000) : end());
    later(watch, 4000 + (text.length * 150) / rate);
  };
  speaking = true;
  const ready = korean() || waited || !synth;
  waited = true;
  later(next, ready ? 60 : 1500); // 음성 목록은 늦게 준비될 수 있다
}

/* ---------- 화면 바꾸기 ---------- */

function show(id) {
  for (const name of ["choose", "lecture", "after"]) $(name).hidden = name !== id;
  document.querySelector("footer").hidden = id === "lecture"; // 강의 화면에는 따로 있다
  $(id).querySelector("h1").focus();
  window.scrollTo(0, 0);
}
const screenNow = () => ["choose", "lecture", "after"].find((id) => !$(id).hidden);

/* ---------- 도움 고르기 ---------- */

const HELPS = [
  { name: "화면을 말로 설명", now: () => (state.screen ? "켬" : "끔"), on: () => state.screen, press: () => { state.screen = !state.screen; } },
  { name: "크게 보기", now: () => (state.big ? "켬" : "끔"), on: () => state.big, press: () => { state.big = !state.big; state.size = state.big ? 3 : 1; } },
  { name: "번역 자막", now: () => ["끔", "English", "Tiếng Việt"][state.lang], on: () => state.lang > 0, press: () => { state.lang = (state.lang + 1) % 3; } },
  { name: "소리 자막", now: () => (state.sound ? "켬" : "끔"), on: () => state.sound, press: () => { state.sound = !state.sound; } },
];
function drawHelps() {
  for (const box of document.querySelectorAll(".helps")) {
    HELPS.forEach((h, i) => {
      if (!box.children[i]) box.append(el("button", { type: "button", onclick: () => pressHelp(i) }));
      box.children[i].setAttribute("aria-pressed", String(h.on()));
      box.children[i].replaceChildren(el("span", { textContent: i + 1 }), el("span", { textContent: h.name }), el("span", { textContent: h.now() }));
    });
  }
  $("keys").textContent = `단축키: ${state.keys ? "켬" : "끔"}`;
  $("keys").setAttribute("aria-pressed", String(state.keys));
}
function pressHelp(i, aloud) {
  HELPS[i].press();
  save();
  drawHelps();
  if (aloud) say([["ai", `${HELPS[i].name}, ${i === 2 ? ["끔", "영어", "베트남어"][state.lang] : HELPS[i].now()}`]]);
}
const KEY_GUIDE = "스페이스는 재생과 멈춤, 왼쪽 화살표는 앞 문장, E는 쉽게, B는 크게, 더하기와 빼기는 자막 크기, Q는 질문, S는 AI 설명 건너뛰기, H는 도움말 듣기예요.";
const readGuide = () => say([["ai", "어떤 도움이 필요하세요? 여러 개를 고를 수 있어요. 1번 화면을 말로 설명. 2번 크게 보기. 3번 번역 자막. 4번 소리 자막. 숫자 1부터 4로 켜고 끄고, 엔터를 누르면 강의를 시작해요."], ["ai", `강의 중에는 ${KEY_GUIDE}`]]);
function startLecture() {
  state.chosen = true;
  save();
  show("lecture");
  run();
}

/* ---------- 강의 듣기 ---------- */

let phase = "line"; // 한 문장의 순서: line(강의) → record(손님 녹음) → screen(화면 설명) → gap(문장 사이)
let playing = false; // 강의가 나아가는 중
let comeBack = false; // AI 말이 끝나면 강의로 돌아간다
let help = null; // 지금 보이는 AI 도움말 { kind, n }
let bigger = false;
const line = () => LECTURE[state.at];
const number = () => state.at + 1;

function run() {
  hush();
  playing = true;
  comeBack = false;
  if ($("note").textContent.startsWith("지난번")) $("note").textContent = "";
  const go = (to) => () => { phase = to; run(); };
  if (phase === "record" && !line().record) phase = "screen";
  if (phase === "screen" && !(state.screen && line().screen)) phase = "gap";
  if (phase === "line" && help && help.n < state.at) help = null; // 다음 문장까지만 보여 준다
  if (phase === "screen") help = { kind: "screen", n: number() };
  draw();
  if (phase === "line") say([["lecture", line().line[0]]], go("record"));
  else if (phase === "record") say([["record", line().record[0]]], () => { timer = setTimeout(go("screen"), state.sound ? 1500 : 0); });
  else if (phase === "screen") say([["ai", `화면 설명. ${line().screen[0]}`]], go("gap"));
  else timer = setTimeout(nextLine, 600);
}
function nextLine() {
  if (number() === LECTURE.length) return finish();
  state.at += 1;
  phase = "line";
  save();
  run();
}
function pause() {
  hush();
  playing = false;
  comeBack = false;
  draw();
}
const going = () => playing || comeBack; // 강의를 듣는 중인가 (도움말을 잠깐 듣는 때도)
const busy = () => going() || speaking;
const toggle = () => (busy() ? pause() : run());

function goBack() {
  const on = going();
  remember("stuck", number());
  hush();
  help = null;
  state.at = Math.max(0, state.at - 1);
  phase = "line";
  save();
  if (on) run();
  else draw();
}

// 도움말을 읽는다. 강의를 듣던 중이었으면 다 읽고 나서 강의로 돌아간다
function readHelp(kind, n) {
  comeBack = going();
  if (phase === "screen" && kind === "screen") phase = "gap"; // 같은 설명을 두 번 읽지 않는다
  hush();
  playing = false;
  help = { kind, n };
  say([["ai", helpWords()[0]]], () => {
    if (comeBack) timer = setTimeout(run, 1500);
    else draw();
  });
  draw();
}
const helpWords = () => LECTURE[help.n - 1][help.kind];
function easy() {
  remember("stuck", number());
  readHelp("easy", number());
}
function skipAi() {
  if (playing && phase === "screen") { phase = "gap"; run(); }
  else if (!playing && comeBack) run();
  else if (!playing && speaking) pause();
}
function listenHelp() {
  if (help) return readHelp(help.kind, help.n);
  comeBack = going();
  hush();
  playing = false;
  say([["ai", KEY_GUIDE]], () => { if (comeBack) run(); else draw(); });
  draw();
}

function finish() {
  pause();
  help = null;
  phase = "line";
  state.ended = true;
  save();
  drawEnd();
}

/* ---------- 강의 화면 그리기 ---------- */

// 원본 강의 화면 5종. big이면 좁은 틀에 다시 그려서 글자와 그림이 더 커진다
function slide(kind, big, playingRecord) {
  const [w, h] = big ? [330, 230] : [520, 260];
  const make = (tag, props, text) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(props)) node.setAttribute(k, v);
    if (text) node.textContent = text;
    return node;
  };
  const svg = make("svg", { viewBox: `0 0 ${w} ${h}`, class: "slide", role: "img", "aria-label": `강의 화면: ${{ title: "제목", graph: "그래프", table: "표", record: "손님 녹음", summary: "정리" }[kind]}` });
  const text = (x, y, size, words) => svg.append(make("text", { x, y, "font-size": size }, words));
  const c = w / 2;
  if (kind === "title") {
    text(c, h / 2 - 8, 32, "매출과");
    text(c, h / 2 + 34, 32, "남는 돈의 차이");
  } else if (kind === "graph") {
    text(c, 28, 20, "매출");
    const floor = h - 34;
    const full = floor - 66;
    [["3월", "100만 원", full / 3, "#8FA6B0", c - w * 0.22], ["6월", "300만 원", full, "#E5484D", c + w * 0.22]].forEach(([month, value, tall, color, x]) => {
      svg.append(make("rect", { x: x - 38, y: floor - tall, width: 76, height: tall, fill: color }));
      text(x, floor - tall - 9, 20, value);
      text(x, h - 10, 20, month);
    });
  } else if (kind === "table") {
    const left = big ? 20 : w / 2 - 10;
    const wide = w - left - 20;
    const top = big ? 50 : 62;
    text(left + wide / 2, top - 14, 21, "재료비");
    [["3월", "30만 원"], ["6월", "120만 원"]].forEach(([month, value], i) => {
      const y = top + i * 62;
      svg.append(make("rect", { x: left, y, width: wide * 0.4, height: 62, fill: "none", stroke: "#F7F4EC", "stroke-width": 2 }));
      svg.append(make("rect", { x: left + wide * 0.4, y, width: wide * 0.6, height: 62, fill: "none", stroke: "#F7F4EC", "stroke-width": 2 }));
      text(left + wide * 0.2, y + 39, 22, month);
      text(left + wide * 0.7, y + 39, 22, value);
    });
  } else if (kind === "record") {
    const color = playingRecord ? "#FFD23F" : "#F7F4EC";
    const y = h / 2 - 22;
    svg.append(make("path", { d: `M${c - 42} ${y - 14}h20l26 -24v76l-26 -24h-20z`, fill: color }));
    svg.append(make("path", { d: `M${c + 18} ${y - 14}q14 14 0 28M${c + 32} ${y - 28}q28 28 0 56`, fill: "none", stroke: color, "stroke-width": 6, "stroke-linecap": "round" }));
    text(c, h / 2 + 62, 28, "손님 녹음");
  } else {
    ["매출", "남는 돈", "손님의 반응"].forEach((words, i) => {
      if (big) text(c, 62 + i * 60, 32, words);
      else text([80, 230, 410][i], h / 2 + 10, 28, words);
    });
    if (!big) for (const x of [145, 312]) text(x, h / 2 + 10, 28, "·");
  }
  return svg;
}

const tag = (text) => el("span", { className: "tag", textContent: text });
function wrongButton(n, status) {
  return button(t("wrong"), () => { remember("wrong", n); status.replaceChildren(...both(t("wrongSaved", n))); });
}
// AI 도움말 상자. 끝난 뒤 다시 보기에서도 쓴다
function aiBox(kind, n, buttons, status) {
  const words = LECTURE[n - 1][kind];
  return [
    el("p", {}, tag("AI 설명"), ...(state.lang ? [tag(TRANSLATED)] : [])),
    el("p", {}, ...both(t(`${kind}Help`, n))),
    el("p", { className: "say" }, ...both(words)),
    el("div", { className: "buttons" }, ...buttons, wrongButton(n, status)),
    status,
  ];
}

let drawnHelp = "";
let drawnCaption = "";
function draw() {
  const now = line();
  $("progress").textContent = `${number()} / ${LECTURE.length} 문장`;
  $("speed").textContent = `속도 ${SPEEDS[state.speed][0]}`;
  $("play").textContent = busy() ? "멈춤" : "재생";
  $("big").setAttribute("aria-pressed", String(bigger));
  $("smaller").disabled = state.size === 1;
  $("larger").disabled = state.size === 3;
  $("stage").className = `${help ? "split" : ""} ${bigger ? "big" : ""}`;
  $("slide").replaceChildren(slide(now.slide, bigger, phase === "record" && playing));

  // 같은 도움말이면 다시 그리지 않는다. 버튼의 초점을 지킨다
  const helpKey = help ? [help.kind, help.n, state.lang, help.kind === "screen" && playing && phase === "screen"].join() : "";
  if (helpKey !== drawnHelp) {
    const focused = $("help").contains(document.activeElement);
    drawnHelp = helpKey;
    $("help").hidden = !help;
    const { kind, n } = help || {};
    $("help").className = "ai";
    $("help").replaceChildren(...(help ? aiBox(kind, n, [
      ...(kind === "screen" && playing && phase === "screen" ? [button(t("skipAi"), skipAi)] : []),
      button(t("again"), () => readHelp(kind, n)),
      ...(kind === "easy" ? [button(t("resume"), run)] : []),
    ], el("p", { role: "status" })) : []));
    if (focused) $("play").focus();
    if (help && window.innerWidth <= 720) $("help").scrollIntoView(); // 휴대폰에서는 도움말이 화면 아래에 있다
  }

  const sound = state.sound && now.record && ["record", "screen", "gap"].includes(phase);
  const captionKey = [state.at, state.lang, sound].join();
  if (captionKey !== drawnCaption) {
    drawnCaption = captionKey;
    $("caption").scrollTop = 0;
    const status = el("p", { role: "status" });
    const quote = (words, i) => `[${TEXT.soundHelp[i]}] "${words[i]}"`;
    $("caption").replaceChildren(
      el("p", { textContent: now.line[0] }),
      ...(state.lang ? [el("p", { className: "tr", lang: LANGS[state.lang], textContent: now.line[state.lang] })] : []),
      ...(sound ? [el("p", { id: "sound" }, ...both(LANGS.map((_, i) => quote(now.record, i))))] : []),
      ...(state.lang || sound ? [el("div", { className: "mark" }, ...(sound ? [tag("AI 설명")] : []), ...(state.lang ? [tag(TRANSLATED)] : []), wrongButton(number(), status), status)] : []));
  }
  $("caption").className = `size${state.size}`;
}
function resize(by) {
  state.size = Math.min(3, Math.max(1, state.size + by));
  save();
  draw();
}

/* ---------- 질문 ---------- */

let afterBox = () => {}; // 창을 닫으면 할 일
function openBox(id, then) {
  afterBox = then;
  $(id).showModal();
}
for (const id of ["ask-box", "change-box"]) $(id).addEventListener("close", () => { hush(); const then = afterBox; afterBox = () => {}; then(); });

function questionText(n, typed) {
  const wrong = state.wrong.length ? ` AI 설명이 틀린 것 같은 문장: ${state.wrong.map((w) => `${w}번째`).join(", ")}` : "";
  return `교수님, 안녕하세요. '${TITLE}' 강의 ${n}번째 문장에서 질문이 있습니다. 강의 내용: ${LECTURE[n - 1].line[0]} 제가 궁금한 점: ${typed.trim() || "이 부분을 더 설명해 주세요."}${wrong}`;
}
function openAsk(n, then) {
  const typed = el("textarea", { id: "typed", rows: 2 });
  const result = el("textarea", { id: "result", rows: 6, readOnly: true, value: questionText(n, "") });
  const status = el("p", { role: "status" });
  typed.oninput = () => { result.value = questionText(n, typed.value); status.textContent = ""; };
  const copy = async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(result.value); } catch {
      result.select();
      try { ok = document.execCommand("copy"); } catch { ok = false; }
    }
    const words = t(ok ? "copied" : "copyFail");
    status.replaceChildren(...both(words));
    say([["ai", words[0]]]);
  };
  $("ask-box").replaceChildren(
    el("h2", { id: "ask-title" }, ...both(t("askTitle", n))),
    el("label", { htmlFor: "typed" }, ...both(t("askInput"))), typed,
    el("label", { htmlFor: "result" }, ...both(t("askResult"))), result,
    el("div", { className: "buttons" }, button(t("copy"), copy, { className: "main", id: "copy" }), button(t("close"), () => $("ask-box").close())), status);
  openBox("ask-box", then);
  typed.focus();
  say([["ai", `${n}번째 문장 질문이에요. 궁금한 점을 적으세요. 비워 두어도 돼요. 탭을 두 번 누르면 복사하기 버튼이고, 이에스씨를 누르면 닫혀요.`]]);
}
// 강의를 멈추고 창을 연 뒤, 듣던 중이었으면 닫을 때 이어 간다
function holdLecture() {
  const on = going();
  pause();
  return () => { if (help && help.kind === "screen" && !state.screen) help = null; drawnHelp = drawnCaption = ""; if (on) run(); else draw(); };
}
function ask() {
  const n = number();
  remember("stuck", n);
  openAsk(n, holdLecture());
}

/* ---------- 끝난 뒤 ---------- */

let started = false; // 브라우저는 누르기 전에 소리를 내지 못하게 한다
let choices = []; // 숫자로 고르는 버튼들
let reading = []; // 이 화면에서 읽어 주는 글

// 한 화면: 제목, 내용, 읽을 글, 고를 버튼. 버튼은 숫자로도 고른다
function page(title, nodes, parts, list) {
  choices = list.map(([key, go]) => (typeof key === "string" ? [t(key), go] : [key, go]));
  const aloud = state.keys ? choices.map(([w], i) => `${i + 1}번, ${w[0]}.`).join(" ") : choices.map(([w]) => `${w[0]}.`).join(" ");
  reading = [...parts, ["ai", aloud]];
  $("after").replaceChildren(
    el("h1", { tabIndex: -1 }, ...both(title)), ...nodes,
    el("div", { className: "choices" }, ...choices.map(([w, go], i) => button(w.map((s) => `${i + 1}. ${s}`), go, { className: list[i][2] ? "main" : "" }))),
    button(t("readAgain"), () => say(reading), { id: "read" }));
  show("after");
  if (started) say(reading);
}
const para = (words, className = "") => el("p", { className }, ...both(words));

function drawEnd() {
  const n = state.stuck.length;
  if (n) page(t("ended"), [para(t("stuckCount", n))], [["ai", `${t("ended")[0]}. ${t("stuckCount", n)[0]}`]], [["review", startReview, true], ["justFinish", drawDone]]);
  else page(t("noStuck"), [], [["ai", `${t("noStuck")[0]}.`]], [["tryQuiz", () => quizzes([...QUESTIONS], drawDone), true], ["finish", drawDone]]);
}
function drawDone() {
  page(t("done"), [para(t("doneText"))], [["ai", t("doneText")[0]]], [["restart", restart, true]]);
}
function restart() {
  state.at = 0;
  state.ended = false;
  phase = "line";
  save();
  show("lecture");
  run();
}

function startReview() {
  const asked = new Set();
  const list = [...state.stuck];
  const next = () => {
    if (!list.length) return drawDone();
    const n = list.shift();
    reviewLine(n, () => {
      const q = QUESTIONS.filter((x) => x.from.includes(n) && !asked.has(x));
      q.forEach((x) => asked.add(x));
      quizzes(q, next);
    });
  };
  next();
}
const spoken = (n) => {
  const { line: words, record } = LECTURE[n - 1];
  return [["lecture", words[0]], ...(record ? [["record", record[0]]] : [])];
};
const original = (n) => [slide(LECTURE[n - 1].slide, bigger), para(LECTURE[n - 1].line, "line"),
  ...(state.sound && LECTURE[n - 1].record ? [para(LANGS.map((_, i) => `[${TEXT.soundHelp[i]}] "${LECTURE[n - 1].record[i]}"`))] : []),
  ...(state.lang ? [el("p", {}, tag(TRANSLATED))] : [])];

function reviewLine(n, next) {
  page(t("reviewTitle", n), [...original(n), para(t("recall"))], [...spoken(n), ["ai", t("recall")[0]]], [
    ["check", () => reviewHelp(n, next), true], ["hearLine", () => reviewLine(n, next)], ["stop", drawDone]]);
}
function reviewHelp(n, next) {
  const kinds = LECTURE[n - 1].screen ? ["easy", "screen"] : ["easy"];
  page(t("reviewTitle", n), [para(LECTURE[n - 1].line, "line"), ...kinds.map((kind) => el("section", { className: "ai" }, ...aiBox(kind, n, [], el("p", { role: "status" }))))],
    kinds.map((kind) => ["ai", (kind === "screen" ? "화면 설명. " : "") + LECTURE[n - 1][kind][0]]), [
      ["gotIt", () => { state.stuck = state.stuck.filter((x) => x !== n); save(); next(); }, true],
      ["stillHard", () => openAsk(n, next)], ["stop", drawDone]]);
}

function quizzes(list, then) {
  if (!list.length) return then();
  const q = list.shift();
  quiz(q, () => quizzes(list, then));
}
function quiz(q, next) {
  const picked = el("div", { role: "status" });
  const pick = (k) => () => {
    [...document.querySelectorAll(".choices button")].slice(0, 3).forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
    const confirm = button(t("confirm"), () => answer(q, k, next), { className: "main" });
    picked.replaceChildren(para(t("picked", k + 1)), confirm);
    confirm.focus();
    say([["ai", t("picked", k + 1)[0].replace("Enter", "엔터를 누르세요.")]]);
  };
  page(t("quizTitle"), [para(q.q, "line")], [["ai", q.q[0]]], [...q.options.map((o, k) => [o, pick(k)]), ["skip", next], ["stop", drawDone]]);
  document.querySelector(".choices").after(picked);
}
function answer(q, k, next) {
  const right = k + 1 === q.answer;
  const words = t(right ? "right" : "notRight", q.answer);
  page(t("quizTitle"), [para(q.q, "line"), para(words), para(q.why)], [["ai", `${words[0]} ${q.why[0]}`]], [
    ["next", next, right], ...(right ? [] : [["hearPart", () => hearPart(q, next), true]]), ["stop", drawDone]]);
}
function hearPart(q, next) {
  const { screen } = LECTURE[q.again - 1];
  page(t("hearPart"), [...original(q.again), ...(screen ? [el("section", { className: "ai" }, ...aiBox("screen", q.again, [], el("p", { role: "status" })))] : [])],
    [...spoken(q.again), ...(screen ? [["ai", `화면 설명. ${screen[0]}`]] : [])], [["next", next, true], ["stop", drawDone]]);
}

/* ---------- 버튼과 키보드 ---------- */

const zoom = () => { bigger = !bigger; draw(); };
$("start").onclick = startLecture;
$("guide").onclick = readGuide;
$("play").onclick = toggle;
$("prev").onclick = goBack;
$("easy").onclick = easy;
$("big").onclick = zoom;
$("ask").onclick = ask;
$("smaller").onclick = () => resize(-1);
$("larger").onclick = () => resize(1);
$("speed").onclick = () => { state.speed = (state.speed + 1) % 3; save(); draw(); }; // 다음 문장부터 바뀐다
$("change").onclick = () => { openBox("change-box", holdLecture()); $("change-title").scrollIntoView(); };
$("change-close").onclick = () => $("change-box").close();
$("key-guide").onclick = () => say([["ai", KEY_GUIDE]]);
$("keys").onclick = () => { state.keys = !state.keys; save(); drawHelps(); };

const LECTURE_KEYS = { Space: toggle, ArrowLeft: goBack, KeyE: easy, KeyB: zoom, KeyQ: ask, KeyS: skipAi, KeyH: listenHelp };
document.addEventListener("keydown", (e) => {
  if (!state.keys || e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
  const target = e.target instanceof HTMLElement ? e.target : document.body;
  if (target.matches("textarea, input, select")) return; // 글을 쓰는 동안
  const onButton = target.matches("button");
  if (onButton && e.code === "Space") return; // 그 버튼을 누른다
  const digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
  const enter = e.key === "Enter";
  let act;
  if ($("ask-box").open) return;
  if ($("change-box").open) {
    if (digit && digit[1] <= 4) act = () => pressHelp(digit[1] - 1, true);
  } else if (screenNow() === "choose") {
    if (digit && digit[1] <= 4) act = () => pressHelp(digit[1] - 1, true);
    else if (enter && (!onButton || target.closest(".helps"))) act = startLecture;
    else if (e.code === "Space") act = readGuide;
  } else if (screenNow() === "lecture") {
    act = LECTURE_KEYS[e.code] || { "+": () => resize(1), "=": () => resize(1), "-": () => resize(-1) }[e.key];
  } else if (digit && choices[digit[1] - 1]) act = choices[digit[1] - 1][1];
  else if (e.code === "Space") act = () => (speaking ? hush() : say(reading));
  else if (e.code === "KeyH") act = () => say(reading);
  else if (e.code === "KeyS") act = hush;
  if (!act) return;
  e.preventDefault();
  if (!e.repeat) act();
});

/* ---------- 시작 ---------- */

onNoVoice = (why) => {
  const text = `${why} 글로 보여 드리고, 시간에 맞춰 다음으로 넘어가요.${state.sound ? "" : " 손님 녹음은 [도움 바꾸기]에서 소리 자막을 켜면 글로 나와요."}`;
  $("note").textContent = text;
  $("choose-note").textContent = `${why} 글로 읽어 주세요.`;
};
window.addEventListener("pagehide", hush);
if (synth) { synth.cancel(); synth.getVoices(); }
drawHelps();
draw();
if (!state.chosen) show("choose");
else if (state.ended) drawEnd();
else {
  show("lecture");
  if (state.at) $("note").textContent = `지난번에 듣던 ${number()}번째 문장부터 이어서 들을 수 있어요.`;
}
started = true;
