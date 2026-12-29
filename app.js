"use strict";
// 온라인 강의실에 붙는 "옆자리 AI". 꺼져 있으면 평범한 강의만 나오고, 켜면 오른쪽 창에서 미리 분석해 둔 도움말을 준다.
// 순서: 강의 듣기 → 끝난 뒤. 강의와 도움말 내용은 lecture.js에 있다.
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
const state = { on: false, screen: false, big: false, lang: 0, sound: false, keys: true, size: 1, speed: 1, at: 0, ended: false, stuck: [], wrong: [], wrongTr: [] };
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  for (const k of ["on", "screen", "big", "sound", "keys", "ended"]) if (typeof saved[k] === "boolean") state[k] = saved[k];
  const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
  if (whole(saved.lang, 0, 2)) state.lang = saved.lang;
  if (whole(saved.size, 1, 3)) state.size = saved.size;
  if (whole(saved.speed, 0, 2)) state.speed = saved.speed;
  if (whole(saved.at, 0, LECTURE.length - 1)) state.at = saved.at;
  for (const k of ["stuck", "wrong", "wrongTr"]) if (Array.isArray(saved[k])) state[k] = [...new Set(saved[k].filter((n) => whole(n, 1, LECTURE.length)))];
} catch { /* 저장된 것이 없거나 읽을 수 없으면 처음부터 */ }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* 저장이 안 되어도 강의는 계속한다 */ }
}
// 옆자리 AI를 끄면 고른 도움은 기억하되 하나도 쓰지 않는다
const use = (help) => state.on && state[help];
const lang = () => (state.on ? state.lang : 0);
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
const both = (words) => [words[0], ...(lang() ? [el("span", { className: "tr", lang: LANGS[lang()], textContent: words[lang()] })] : [])];
const button = (words, onclick, props = {}) => el("button", { type: "button", onclick, ...props }, ...both(words));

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
  for (const name of ["lecture", "after"]) $(name).hidden = name !== id;
  $("room").classList.toggle("ended", id !== "lecture");
  $("ai-buttons").hidden = $("help").hidden = id !== "lecture";
  if (started) ($(id).querySelector("h2") || $("title")).focus();
  window.scrollTo(0, 0);
  fit();
}
const screenNow = () => ($("after").hidden ? "lecture" : "after");

/* ---------- 옆자리 AI 켜고 끄기 ---------- */

const HELPS = [
  { name: "화면을 말로 설명", what: "그래프와 표를 소리로 들려줘요", short: () => state.screen && "화면 설명", now: () => (state.screen ? "켬" : "끔"), press: () => { state.screen = !state.screen; } },
  { name: "크게 보기", what: "판서와 자막을 키워요", short: () => state.big && "크게 보기", now: () => (state.big ? "켬" : "끔"), press: () => { state.big = !state.big; state.size = state.big ? 3 : 1; } },
  { name: "소리 자막", what: "녹음 소리도 글로 보여줘요", short: () => state.sound && "소리 자막", now: () => (state.sound ? "켬" : "끔"), press: () => { state.sound = !state.sound; } },
  { name: "번역 자막", what: "영어나 베트남어로 함께 보여줘요", short: () => ["", "영어 자막", "베트남어 자막"][state.lang], now: () => ["끔", "English", "Tiếng Việt"][state.lang], press: () => { state.lang = (state.lang + 1) % 3; } },
];
function drawHelps() {
  $("ai").hidden = !state.on;
  $("ai-on").hidden = state.on;
  $("room").classList.toggle("with-ai", state.on);
  $("room").classList.toggle("bigger", use("big"));
  $("ai").classList.toggle("folded", folded);
  $("fold").textContent = folded ? "펼치기" : "접기";
  $("fold").setAttribute("aria-expanded", String(!folded));
  const used = HELPS.map((h) => h.short()).filter(Boolean).join(", ");
  $("used").textContent = `켜진 도움: ${used || "없음"}`;
  $("change").textContent = open ? "접기" : "바꾸기";
  $("change").setAttribute("aria-expanded", String(open));
  $("helps").hidden = !open;
  HELPS.forEach((h, i) => {
    const box = $("switches").children[i] || $("switches").appendChild(el("button", { type: "button", role: "switch", onclick: () => pressHelp(i) }));
    box.setAttribute("aria-checked", String(h.now() !== "끔"));
    box.replaceChildren(el("span", {}, el("b", { textContent: `${i + 1} ${h.name}` }), el("span", { className: "what", textContent: h.what })),
      el("span", { className: "state" }, el("span", { className: "switch" }), h.now()));
  });
  $("keys").textContent = `단축키 ${state.keys ? "켬" : "끔"}`;
  $("keys").setAttribute("aria-pressed", String(state.keys));
}
// 도움 4개는 켤 때 펼쳐져 있고, 강의가 시작되면 한 줄로 접힌다
let open = true;
let touched = 0; // 도움을 마지막으로 만진 때. 고르는 중에는 접지 않는다
function openHelps(value) {
  const focused = $("helps").contains(document.activeElement) || $("change") === document.activeElement;
  open = value;
  touched = Date.now();
  drawHelps();
  if (focused) $("change").focus();
}
// 휴대폰에서는 옆자리 AI 창을 접어 두고 강의를 넓게 볼 수 있다
let folded = false;
function foldAi(value) {
  folded = value;
  drawHelps();
  draw();
}
function turnOn() {
  if (state.on) return;
  state.on = true;
  open = true;
  folded = false;
  touched = Date.now();
  save();
  const focused = document.activeElement === $("ai-on");
  drawHelps();
  if (focused) $("ai-title").focus();
  if (screenNow() === "after") drawEnd();
  announce(`옆자리 AI를 켰어요.${state.keys ? " 1번을 누르면 화면을 말로 설명해요." : ""}`);
}
// AI가 말하던 중이면 바로 멈추고 강의로 돌아간다. 강의 소리가 나오던 중이면 끊지 않는다
function turnOff() {
  if (!state.on) return;
  const aiTalking = !playing || phase === "screen";
  const on = going();
  const focused = $("ai").contains(document.activeElement);
  state.on = false;
  save();
  fold();
  drawHelps();
  if (focused) $("title").focus();
  if (screenNow() === "after") return drawEnd();
  if (aiTalking) pause();
  if (aiTalking && on) run();
  else draw();
}
const toggleAi = () => (state.on ? turnOff() : turnOn());
function pressHelp(i, aloud) {
  touched = Date.now();
  HELPS[i].press();
  save();
  drawHelps();
  if (!state.screen) { // 화면 설명을 껐으면 지난 설명에서도 빼고, 읽던 중이면 멈춘다
    past = past.filter((h) => h.kind !== "screen");
    if (help && help.kind === "screen") {
      const talking = !playing || phase === "screen";
      const on = going();
      help = null;
      if (talking) pause();
      if (talking && on) run();
    }
  }
  if (screenNow() === "after") refresh();
  else draw();
  if (aloud) announce(`${HELPS[i].name}, ${i === 3 ? ["끔", "영어", "베트남어"][state.lang] : HELPS[i].now()}`);
}
// 강의를 잠깐 멈추고 알린 뒤, 듣던 중이었으면 그 문장부터 이어 간다
function announce(text) {
  comeBack = going();
  hush();
  playing = false;
  say([["ai", text]], () => { if (comeBack) run(); else draw(); });
  draw();
}
const KEY_GUIDE = "알트와 A는 옆자리 AI 켜고 끄기, 숫자 1은 화면을 말로 설명, 2는 크게 보기, 3은 소리 자막, 4는 번역 자막이에요. 스페이스는 재생과 멈춤, 왼쪽 화살표는 앞 문장, E는 쉽게, W는 지금 화면 설명, B는 크게, 더하기와 빼기는 자막 크기, Q는 질문, S는 AI 설명 건너뛰기, H는 도움말 듣기예요.";

/* ---------- 강의 듣기 ---------- */

let phase = "line"; // 한 문장의 순서: line(강의) → record(손님 녹음) → screen(화면 설명) → gap(문장 사이)
let playing = false; // 강의가 나아가는 중
let comeBack = false; // AI 말이 끝나면 강의로 돌아간다
let help = null; // 지금 보이는 AI 도움말 { kind, n }
let past = []; // 접어 둔 지난 설명
function fold() {
  if (help) past.push(help);
  help = null;
}
function openHelp(kind, n) {
  const same = (h) => h.kind === kind && h.n === n;
  if (help && !same(help)) fold();
  past = past.filter((h) => !same(h));
  help = { kind, n };
}
const line = () => LECTURE[state.at];
const number = () => state.at + 1;

function run() {
  hush();
  playing = true;
  comeBack = false;
  if ($("note").textContent.startsWith("지난번")) $("note").textContent = "";
  const go = (to) => () => { phase = to; run(); };
  if (phase === "record" && !line().record) phase = "screen";
  if (phase === "screen" && !(use("screen") && line().screen)) phase = "gap";
  if (phase === "line" && help && LECTURE[help.n - 1].slide !== line().slide) fold(); // 다음 화면으로 넘어가면 접는다
  if (phase === "screen") openHelp("screen", number());
  draw();
  if (phase === "line") say([["lecture", line().line[0]]], go("record"));
  else if (phase === "record") say([["record", line().record[0]]], () => { timer = setTimeout(go("screen"), use("sound") ? 1500 : 0); });
  else if (phase === "screen") say([["ai", `화면 설명. ${line().screen[0]}`]], go("gap"));
  else timer = setTimeout(nextLine, 600);
}
function nextLine() {
  if (number() === LECTURE.length) return finish();
  state.at += 1;
  phase = "line";
  if (state.on && open && Date.now() - touched > 8000) openHelps(false);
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
// 강의가 멈춘 채 AI만 말하는 중이면, 누를 때 AI 말을 그치고 강의를 시작한다
const toggle = () => {
  if (going()) return pause();
  if (state.on && open) openHelps(false);
  run();
};

function goBack() {
  const on = going();
  if (state.on) remember("stuck", number());
  hush();
  fold();
  state.at = Math.max(0, state.at - 1);
  phase = "line";
  save();
  if (on) run();
  else draw();
}

// 도움말을 읽는다. 강의를 듣던 중이었으면 다 읽고 나서 강의로 돌아간다
function readHelp(kind, n) {
  if (folded) foldAi(false);
  comeBack = going();
  if (phase === "screen" && kind === "screen") phase = "gap"; // 같은 설명을 두 번 읽지 않는다
  hush();
  playing = false;
  openHelp(kind, n);
  say([["ai", helpWords()[0]]], () => {
    if (comeBack) timer = setTimeout(run, 1500);
    else draw();
  });
  draw();
}
const wordsFor = (kind, n) => (kind === "look" ? SCREENS[LECTURE[n - 1].slide] : LECTURE[n - 1][kind]);
const helpWords = () => wordsFor(help.kind, help.n);
// 지금 화면이 뭐예요? 설명한 뒤 멈춘 문장의 처음부터 이어 간다. 막혔던 곳에는 넣지 않는다
function look() {
  phase = "line";
  readHelp("look", number());
}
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
  if (help) readHelp(help.kind, help.n);
  else announce(KEY_GUIDE);
}

function finish() {
  pause();
  help = null;
  past = [];
  phase = "line";
  state.ended = true;
  save();
  drawEnd();
}

/* ---------- 강의 화면 그리기 ---------- */

// 원본 강의 화면 5종. big이면 좁은 틀에 다시 그려서 글자와 그림이 더 커진다.
// aspect(가로÷세로)를 주면 그 모양의 자리를 빈틈없이 채운다. big에 숫자를 주면 그 너비의 틀에 그린다
function slide(kind, big, playingRecord = false, aspect = 1.6) {
  let [w, h] = big ? [big > 1 ? big : 300, big > 1 ? 1 : 200] : [520, 292];
  if (aspect > w / h) w = h * aspect;
  else h = w / aspect;
  const make = (tag, props, text) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(props)) node.setAttribute(k, v);
    if (text) node.textContent = text;
    return node;
  };
  const svg = make("svg", { viewBox: `0 0 ${w} ${h}`, class: "slide", role: "img", "aria-label": `강의 화면: ${{ title: "제목", graph: "그래프", table: "표", record: "손님 녹음", summary: "정리" }[kind]}` });
  const add = (tag, props) => svg.append(make(tag, props));
  const text = (x, y, size, words) => svg.append(make("text", { x, y, "font-size": size }, words));
  const headline = big && big <= 1 ? 31 : 36;
  const side = big ? 42 : 68; // 오른쪽 아래 교수 그림 자리. 글자는 이 왼쪽에만 쓴다
  const room = w - side;
  const c = room / 2;
  if (kind === "title") {
    text(c, h / 2 - 8, headline, "매출과");
    text(c, h / 2 + 36, headline, "남는 돈의 차이");
  } else if (kind === "graph") {
    text(big ? 30 : c, 27, 20, "매출"); // 크게 그릴 때는 옆으로 옮겨 막대를 더 높인다
    const floor = h - 32;
    const full = floor - (big ? 34 : 62);
    const gap = big ? (big > 1 ? 74 : 54) : 88;
    const thick = big ? (big > 1 ? 90 : 68) : 84;
    [["3월", "100만 원", full / 3, "#8FA6B0", c - gap], ["6월", "300만 원", full, "#E5484D", c + gap]].forEach(([month, value, tall, color, x]) => {
      add("rect", { x: x - thick / 2, y: floor - tall, width: thick, height: tall, fill: color });
      text(x, floor - tall - 8, 20, value);
      text(x, h - 9, 20, month);
    });
  } else if (kind === "table") {
    const left = room - (big ? 236 : 258);
    const wide = room - left - 6;
    const tall = big ? 56 : 66;
    const top = h / 2 - tall + 16;
    text(left + wide / 2, top - 16, 22, "재료비");
    [["3월", "30만 원"], ["6월", "120만 원"]].forEach(([month, value], i) => {
      const y = top + i * tall;
      const cell = { y, height: tall, fill: "none", stroke: "#F7F4EC", "stroke-width": 2 };
      add("rect", { ...cell, x: left, width: wide * 0.4 });
      add("rect", { ...cell, x: left + wide * 0.4, width: wide * 0.6 });
      text(left + wide * 0.2, y + tall / 2 + 8, 22, month);
      text(left + wide * 0.7, y + tall / 2 + 8, 22, value);
    });
  } else if (kind === "record") {
    const color = playingRecord ? "#FFD23F" : "#F7F4EC";
    const y = h / 2 - 22;
    add("path", { d: `M${c - 42} ${y - 14}h20l26 -24v76l-26 -24h-20z`, fill: color });
    add("path", { d: `M${c + 18} ${y - 14}q14 14 0 28M${c + 32} ${y - 28}q28 28 0 56`, fill: "none", stroke: color, "stroke-width": 6, "stroke-linecap": "round" });
    text(c, h / 2 + 62, 28, "손님 녹음");
  } else {
    ["매출", "남는 돈", "손님의 반응"].forEach((words, i) => {
      if (big) text(c, h / 2 - 43 + i * 54, 31, words);
      else text(c + [-152, -34, 122][i], h / 2 + 10, 29, words);
    });
    if (!big) for (const x of [-102, 33]) text(c + x, h / 2 + 10, 29, "·");
  }
  // 가상의 교수 그림 (실제 인물이 아니다)
  const s = big ? 0.45 : 0.72;
  const teacher = make("g", { transform: `translate(${w - 84 * s - 4} ${h - 84 * s - 4}) scale(${s})` });
  const part = (tag, props) => teacher.append(make(tag, props));
  part("rect", { width: 84, height: 84, rx: 6, fill: "#0B5563" });
  part("path", { d: "M12 84v-8q0 -18 18 -18h24q18 0 18 18v8z", fill: "#FFD23F" });
  part("path", { d: "M33 58l9 11l9 -11z", fill: "#F7F4EC" });
  part("circle", { cx: 42, cy: 36, r: 18, fill: "#F7F4EC" });
  part("path", { d: "M23 36q-2 -24 19 -24t19 24q-5 -11 -19 -11t-19 11z", fill: "#15292E" });
  part("path", { d: "M29 37a6 6 0 1 0 11 0a6 6 0 1 0 -11 0M44 37a6 6 0 1 0 11 0a6 6 0 1 0 -11 0M40 37h4M37 48q5 3 10 0", fill: "none", stroke: "#15292E", "stroke-width": 2 });
  svg.append(teacher);
  return svg;
}

// 설명 하나에 표시는 한 줄: "AI 설명 · 번역 검토 전 · 틀렸어요".
// 설명과 번역이 함께 있으면 [틀렸어요]를 누른 뒤 무엇이 틀렸는지 고른다
function mark(n, explained, status) {
  const save = (list) => () => { remember(list, n); status.replaceChildren(...both(t("wrongSaved", n))); };
  const choose = () => {
    status.replaceChildren(...both(t("whatWrong")), el("span", { className: "buttons" }, button(t("wrongHelp"), save("wrong")), button(t("wrongTr"), save("wrongTr"))));
    status.querySelector("button").focus();
  };
  const press = explained && lang() ? choose : save(explained ? "wrong" : "wrongTr");
  return el("p", { className: "mark" }, [...(explained ? ["AI 설명"] : []), ...(lang() ? ["번역 검토 전"] : [])].join(" · "), " · ",
    el("button", { type: "button", className: "wrong", onclick: press, textContent: t("wrong")[0] }));
}
const translation = (words, className) => el("p", { className, lang: LANGS[lang()], textContent: words[lang()] });
// AI 도움말 하나. 끝난 뒤 다시 보기에서도 쓴다
function aiBox(kind, n, buttons, status) {
  const words = wordsFor(kind, n);
  return [
    el("p", { className: "what" }, ...both(t(`${kind}Help`, n))),
    el("p", { className: "say", textContent: words[0] }),
    ...(lang() ? [translation(words, "say tr")] : []),
    mark(n, true, status),
    ...(buttons.length ? [el("div", { className: "buttons" }, ...buttons)] : []),
    status,
  ];
}
function drawPast({ kind, n }) {
  const status = el("p", { role: "status" });
  const words = wordsFor(kind, n);
  return el("div", { className: "old" }, el("p", {}, ...both(t(`${kind}Help`, n))), el("p", { textContent: words[0] }),
    ...(lang() ? [translation(words, "tr")] : []), mark(n, true, status), status);
}
// 옆자리 AI 대화창: 지난 설명은 접어 두고, 지금 설명은 펼친다
function drawChat(reading) {
  const { kind, n } = help || {};
  $("help").replaceChildren(
    ...(help || past.length ? [] : [el("p", { className: "hint", textContent: "강의가 막히면 [쉽게]를 누르세요. AI 설명이 여기에 나와요." })]),
    ...(past.length ? [el("details", {}, el("summary", {}, ...both(t("past", past.length))), ...past.map(drawPast))] : []),
    ...(help ? [el("div", { className: "ai" }, ...aiBox(kind, n, [
      ...(reading ? [button(t("skipAi"), skipAi)] : []),
      button(t("again"), () => readHelp(kind, n)),
      ...(kind !== "screen" ? [button(t("resume"), run)] : []),
    ], el("p", { role: "status" })))] : []));
}

let drawnHelp = "";
let drawnCaption = "";
function draw() {
  const now = line();
  $("track").setAttribute("aria-valuenow", number());
  $("track").firstChild.style.width = `${(number() / LECTURE.length) * 100}%`;
  $("progress").textContent = `${number()} / ${LECTURE.length} 문장`;
  $("speed").textContent = `속도 ${SPEEDS[state.speed][0]}`;
  $("play").replaceChildren(el("span", { className: going() ? "icon stop" : "icon" }), going() ? "멈춤" : "재생");
  $("smaller").disabled = state.size === 1;
  $("larger").disabled = state.size === 3;
  $("full").textContent = document.fullscreenElement ? "전체화면 끄기" : "전체화면";
  const reading = Boolean(help) && help.kind === "screen" && playing && phase === "screen";
  const helpKey = [state.on, help && help.kind + help.n, past.length, lang(), reading].join();
  if (helpKey !== drawnHelp) {
    const focused = $("help").contains(document.activeElement);
    drawnHelp = helpKey;
    drawChat(reading);
    if (focused) $("ai-title").focus();
    $("help").scrollTop = $("ai-body").scrollTop = 0; // 설명은 맨 위에 있다
    // 설명이 다 안 보이면 펼쳐 둔 도움 목록을 접어 자리를 만든다
    if (help && open && $("help").scrollHeight > $("help").clientHeight + 1) openHelps(false);
  }

  const sound = use("sound") && now.record && ["record", "screen", "gap"].includes(phase);
  const captionKey = [state.at, lang(), sound].join();
  if (captionKey !== drawnCaption) {
    drawnCaption = captionKey;
    $("caption").scrollTop = 0;
    const status = el("p", { role: "status" });
    const quote = LANGS.map((_, i) => `[${TEXT.soundHelp[i]}] "${now.record ? now.record[i] : ""}"`);
    $("caption").replaceChildren(
      el("p", { textContent: now.line[0] }),
      ...(sound ? [el("p", { id: "sound", textContent: quote[0] })] : []),
      ...(lang() ? [translation(now.line, "tr"), ...(sound ? [translation(quote, "tr")] : [])] : []),
      ...(sound || lang() ? [mark(number(), Boolean(sound), status)] : []), status);
  }
  $("caption").className = `size${state.on ? state.size : 1}`;
  fit();
}
// 슬라이드 크기를 맞춰 그리고, 자막이 화면 밖이나 (휴대폰에서) 옆자리 AI 창 뒤로 가지 않게 한다.
// 평소에는 긴 자막에 맞춰 슬라이드를 줄인다. 크게 보기에서는 슬라이드를 줄이지 않고, 넘치는 자막은 자막 칸 안에서 민다
let lowered = false;
function fit() {
  if ($("lecture").hidden) return;
  const box = $("slide");
  const caption = $("caption");
  const top = (node) => node.getBoundingClientRect().top + window.scrollY;
  const sheet = state.on && getComputedStyle($("ai")).position === "fixed";
  const bottom = sheet ? $("ai").offsetTop : window.innerHeight; // 올라오는 중이어도 다 올라온 자리로 센다
  const over = () => top(caption) + caption.offsetHeight - bottom;
  box.style.height = box.style.maxHeight = caption.style.maxHeight = "";
  let frame = 0; // 0이면 보통 그림, 1이면 큰 그림, 더 크면 그림 틀의 너비
  if (use("big")) {
    const [wide, tall] = [box.offsetWidth, box.offsetHeight];
    const small = wide < 500;
    const free = bottom - document.querySelector(".bar").offsetHeight - 100; // 재생 버튼과 자막 자리를 뺀 높이
    box.style.maxHeight = "none";
    box.style.height = `${Math.max(tall * (tall < 200 ? 1.3 : 1.1), Math.min(free, wide * (small ? 0.75 : 0.9)))}px`;
    frame = small ? 1 : wide / (1.3 * Math.min(wide / 520, tall / 292));
    const room = bottom - (top(caption) - top($("player")));
    if (caption.offsetHeight > room) caption.style.maxHeight = `${Math.max(90, room)}px`;
  } else {
    if (over() > 0) box.style.height = `${Math.max(120, box.offsetHeight - over())}px`;
    if (box.offsetHeight < 190) frame = 1; // 자리가 작으면 글자가 작아지지 않게 큰 그림으로 그린다
  }
  caption.tabIndex = caption.scrollHeight > caption.clientHeight + 1 ? 0 : -1; // 밀어야 할 때는 키보드로도 민다
  box.replaceChildren(slide(line().slide, frame, phase === "record" && playing, box.offsetWidth / box.offsetHeight));
  if (playing && over() > 0) {
    window.scrollTo(0, Math.min(over(), top(use("big") ? $("player") : caption)));
    lowered = true;
  } else if (playing && lowered) {
    window.scrollTo(0, 0);
    lowered = false;
  }
}
function resize(by) {
  state.size = Math.min(3, Math.max(1, state.size + by));
  save();
  draw();
}

/* ---------- 질문 ---------- */

let afterBox = () => {}; // 창을 닫으면 할 일
$("ask-box").addEventListener("close", () => { hush(); const then = afterBox; afterBox = () => {}; then(); });

function questionText(n, typed) {
  const list = (what, numbers) => (numbers.length ? ` AI ${what}이 틀린 것 같은 문장: ${numbers.map((w) => `${w}번째`).join(", ")}` : "");
  const wrong = list("설명", state.wrong) + list("번역", state.wrongTr);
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
  afterBox = then;
  $("ask-box").showModal();
  typed.focus();
  say([["ai", `${n}번째 문장 질문이에요. 궁금한 점을 적으세요. 비워 두어도 돼요. 탭을 두 번 누르면 복사하기 버튼이고, 이에스씨를 누르면 닫혀요.`]]);
}
// 강의를 멈추고 창을 연 뒤, 듣던 중이었으면 닫을 때 이어 간다
function holdLecture() {
  const on = going();
  pause();
  return () => { if (on) run(); else draw(); };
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

// 한 화면: 제목, 내용을 만드는 함수, 읽을 글, 고를 버튼. 버튼은 숫자로도 고른다
let last = [];
function page(...args) {
  last = args;
  refresh();
  show("after");
  if (started && state.on) say(reading);
}
function refresh() {
  const [title, nodes, parts, list] = last;
  choices = list.map(([key, go]) => (typeof key === "string" ? [t(key), go] : [key, go]));
  const aloud = state.keys ? choices.map(([w], i) => `${i + 1}번, ${w[0]}.`).join(" ") : choices.map(([w]) => `${w[0]}.`).join(" ");
  reading = [...parts, ["ai", aloud]];
  $("after").replaceChildren(
    el("h2", { tabIndex: -1 }, ...both(title)), ...nodes(),
    el("div", { className: "choices" }, ...choices.map(([w, go], i) => button(state.on ? w.map((s) => `${i + 1}. ${s}`) : w, go, { className: list[i][2] ? "main" : "" }))),
    el("div", { id: "picked", role: "status" }),
    ...(state.on ? [button(t("readAgain"), () => say(reading), { id: "read" })] : []));
}
const para = (words, className = "") => el("p", { className }, ...both(words));

function drawEnd() {
  hush();
  // 옆자리 AI가 꺼져 있으면 막혔던 곳도, AI 목소리도 없다
  if (!state.on) return page(t("ended"), () => [para(["강의가 완료됐어요."])], [], [["restart", restart, true]]);
  const n = state.stuck.length;
  const count = n === 1 ? t("stuckOne") : t("stuckCount", n);
  if (n) page(t("ended"), () => [para(count)], [["ai", `${t("ended")[0]}. ${count[0]}`]], [["review", startReview, true], ["justFinish", drawDone]]);
  else page(t("noStuck"), () => [], [["ai", `${t("noStuck")[0]}.`]], [["tryQuiz", () => quizzes([...QUESTIONS], drawDone), true], ["finish", drawDone]]);
}
function drawDone() {
  page(t("done"), () => [para(t("doneText"))], [["ai", t("doneText")[0]]], [["restart", restart, true]]);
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
const original = (n) => [slide(LECTURE[n - 1].slide, use("big")), para(LECTURE[n - 1].line, "line"),
  ...(use("sound") && LECTURE[n - 1].record ? [para(LANGS.map((_, i) => `[${TEXT.soundHelp[i]}] "${LECTURE[n - 1].record[i]}"`))] : []),
  ...(lang() ? [el("p", { textContent: "번역 검토 전" })] : [])];

function reviewLine(n, next) {
  page(t("reviewTitle", n), () => [...original(n), para(t("recall"))], [...spoken(n), ["ai", t("recall")[0]]], [
    ["check", () => reviewHelp(n, next), true], ["hearLine", () => reviewLine(n, next)], ["stop", drawDone]]);
}
function reviewHelp(n, next) {
  const kinds = LECTURE[n - 1].screen ? ["easy", "screen"] : ["easy"];
  page(t("reviewTitle", n), () => [para(LECTURE[n - 1].line, "line"), ...kinds.map((kind) => el("section", { className: "ai" }, ...aiBox(kind, n, [], el("p", { role: "status" }))))],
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
  const pick = (k) => () => {
    [...document.querySelectorAll(".choices button")].slice(0, 3).forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
    const confirm = button(t("confirm"), () => answer(q, k, next), { className: "main" });
    $("picked").replaceChildren(para(t("picked", k + 1)), confirm);
    confirm.focus();
    say([["ai", t("picked", k + 1)[0].replace("Enter", "엔터를 누르세요.")]]);
  };
  page(t("quizTitle"), () => [para(q.q, "line")], [["ai", q.q[0]]], [...q.options.map((o, k) => [o, pick(k)]), ["skip", next], ["stop", drawDone]]);
}
function answer(q, k, next) {
  const right = k + 1 === q.answer;
  const words = t(right ? "right" : "notRight", q.answer);
  page(t("quizTitle"), () => [para(q.q, "line"), para(words), para(q.why)], [["ai", `${words[0]} ${q.why[0]}`]], [
    ["next", next, right], ...(right ? [] : [["hearPart", () => hearPart(q, next), true]]), ["stop", drawDone]]);
}
function hearPart(q, next) {
  const { screen } = LECTURE[q.again - 1];
  page(t("hearPart"), () => [...original(q.again), ...(screen ? [el("section", { className: "ai" }, ...aiBox("screen", q.again, [], el("p", { role: "status" })))] : [])],
    [...spoken(q.again), ...(screen ? [["ai", `화면 설명. ${screen[0]}`]] : [])], [["next", next, true], ["stop", drawDone]]);
}

/* ---------- 버튼과 키보드 ---------- */

$("ai-on").onclick = turnOn;
$("ai-off").onclick = turnOff;
$("play").onclick = toggle;
$("prev").onclick = goBack;
$("easy").onclick = easy;
$("ask").onclick = ask;
$("look").onclick = look;
$("change").onclick = () => openHelps(!open);
$("fold").onclick = () => foldAi(!folded);
$("smaller").onclick = () => resize(-1);
$("larger").onclick = () => resize(1);
$("speed").onclick = () => { state.speed = (state.speed + 1) % 3; save(); draw(); }; // 다음 문장부터 바뀐다
$("full").hidden = !document.fullscreenEnabled; // 아이폰처럼 안 되는 기기에서는 숨긴다
$("full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $("room").requestFullscreen()).catch(() => {});
document.addEventListener("fullscreenchange", draw);
$("key-guide").onclick = () => announce(KEY_GUIDE);
$("keys").onclick = () => { touched = Date.now(); state.keys = !state.keys; save(); drawHelps(); if (screenNow() === "after") refresh(); };

const LECTURE_KEYS = { Space: toggle, ArrowLeft: goBack };
const AI_KEYS = { KeyE: easy, KeyW: look, KeyB: () => pressHelp(1), KeyQ: ask, KeyS: skipAi, KeyH: listenHelp };
const AI_SIGNS = { "+": () => resize(1), "=": () => resize(1), "-": () => resize(-1) };
document.addEventListener("keydown", (e) => {
  if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyA") {
    e.preventDefault();
    if (e.repeat) return;
    if ($("ask-box").open) $("ask-box").close();
    return toggleAi();
  }
  if (!state.keys || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || $("ask-box").open) return;
  const target = e.target instanceof HTMLElement ? e.target : document.body;
  if (target.matches("textarea, input, select")) return; // 글을 쓰는 동안
  if (target.matches("button, summary") && e.code === "Space") return; // 그 버튼을 누른다
  const digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
  let act;
  if (screenNow() === "lecture") {
    act = LECTURE_KEYS[e.code];
    if (!act && state.on) act = digit && digit[1] <= 4 ? () => pressHelp(digit[1] - 1, true) : AI_KEYS[e.code] || AI_SIGNS[e.key];
  } else if (state.on) {
    if (digit && choices[digit[1] - 1]) act = choices[digit[1] - 1][1];
    else act = { Space: () => (speaking ? hush() : say(reading)), KeyH: () => say(reading), KeyS: hush }[e.code];
  }
  if (!act) return;
  e.preventDefault();
  if (!e.repeat) act();
});

/* ---------- 시작 ---------- */

onNoVoice = (why) => {
  $("note").textContent = `${why} 글로 보여 드리고, 시간에 맞춰 다음으로 넘어가요.${state.on && !state.sound ? " 손님 녹음은 소리 자막을 켜면 글로 나와요." : ""}`;
};
window.addEventListener("pagehide", hush);
window.addEventListener("resize", fit);
if (synth) { synth.cancel(); synth.getVoices(); }
drawHelps();
draw();
if (state.ended) drawEnd();
else if (state.at) $("note").textContent = `지난번에 듣던 ${number()}번째 문장부터 이어서 들을 수 있어요.`;
started = true;
