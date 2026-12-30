"use strict";
// 온라인 강의실에 붙는 "옆자리 AI". 꺼져 있으면 평범한 강의만 나오고, 켜면 오른쪽 창에서 미리 분석해 둔 도움말을 준다.
// 강의 소리는 영상(lecture.mp4)에서만, 브라우저 음성은 AI 설명에만 나온다. 둘은 동시에 나오지 않는다.
// 순서: 첫 화면 → 강의 듣기 → 끝난 뒤. 1주차 내용은 lecture.js에, 2~4주차와 모든 TEST 문제는 lessons.js에 있다.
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

/* ---------- 강의 네 개를 같은 모양으로 ---------- */

const LANGS = ["ko", "en", "vi"];
const three = (words) => LANGS.map((l) => words[l]);
const questionOf = (q) => ({ q: three(q.question), options: q.choices.map(three), answer: q.answer, why: three(q.why), again: q.replaySentence });
function lessonOf({ title, video, screens, sentences, test }) {
  return {
    title: title.ko, titles: three(title), video: `../${video}`,
    items: sentences.map((s) => ({ slide: s.screen, time: [s.start, s.end], line: three(s.text), easy: three(s.easy),
      ...(s.autoDescribe ? { screen: three(s.autoDescribe) } : {}), ...(s.sound ? { record: three(s.sound.text), recordAt: s.sound.start } : {}) })),
    // 영상에서 그림은 다음 문장보다 0.45초쯤 먼저 바뀐다
    scenes: sentences.filter((s, i) => !i || s.screen !== sentences[i - 1].screen).map((s, i) => [i ? s.start - 0.45 : 0, s.screen]),
    screens: Object.fromEntries(Object.entries(screens).map(([id, s]) => [id, { ...s, describe: three(s.describe) }])),
    test: test.map(questionOf),
  };
}
const WEEKS = {
  1: { title: TITLE, titles: TITLES, video: VIDEO, items: LECTURE, scenes: SCENES, test: window.LESSONS[1].test.map(questionOf),
    screens: Object.fromEntries(Object.entries(SCREENS).map(([id, describe]) => [id, { describe }])) },
};
for (const n of [2, 3, 4]) WEEKS[n] = lessonOf(window.LESSONS[n]);
let lesson = WEEKS[1]; // 지금 듣는 강의

/* ---------- 저장 ---------- */

const KEY = "next-seat-ai";
const state = { on: false, screen: false, big: false, lang: 0, sound: false, keys: true, size: 1, speed: 1, at: 0, ended: false, stuck: [], wrong: [], wrongTr: [], week: 1, quiet: false };
// 들은 곳, 막혔던 곳, 틀렸어요는 주차마다 따로 둔다
const OWN = ["at", "ended", "stuck", "wrong", "wrongTr"];
const weeks = {};
const whole = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
function readWeek(saved, count) {
  const mine = { at: 0, ended: false, stuck: [], wrong: [], wrongTr: [] };
  if (!saved) return mine;
  if (whole(saved.at, 0, count - 1)) mine.at = saved.at;
  if (typeof saved.ended === "boolean") mine.ended = saved.ended;
  for (const k of ["stuck", "wrong", "wrongTr"]) if (Array.isArray(saved[k])) mine[k] = [...new Set(saved[k].filter((n) => whole(n, 1, count)))];
  return mine;
}
try {
  const saved = JSON.parse(localStorage.getItem(KEY)) || {};
  for (const k of ["on", "screen", "big", "sound", "keys", "quiet"]) if (typeof saved[k] === "boolean") state[k] = saved[k];
  if (whole(saved.lang, 0, 2)) state.lang = saved.lang;
  if (whole(saved.size, 1, 3)) state.size = saved.size;
  if (whole(saved.speed, 0, 3)) state.speed = saved.speed;
  if (whole(saved.week, 1, 4)) state.week = saved.week;
  for (const n in WEEKS) weeks[n] = readWeek(saved.weeks ? saved.weeks[n] : n === "1" && saved, WEEKS[n].items.length); // 예전에 저장한 것은 1주차다
} catch { /* 저장된 것이 없거나 읽을 수 없으면 처음부터 */ }
for (const n in WEEKS) weeks[n] ||= readWeek(null);
// 주소 뒤에 ?week=2처럼 붙이면 그 주차로 연다. 1~4만 받는다
const asked = /^[1-4]$/.exec(new URLSearchParams(location.search).get("week"));
if (asked) state.week = Number(asked[0]);
lesson = WEEKS[state.week];
Object.assign(state, weeks[state.week]);
let trial = null; // [30초만 체험]하기 전의 상태. 체험하는 동안에는 아무것도 저장하지 않는다
function save() {
  if (trial) return;
  weeks[state.week] = Object.fromEntries(OWN.map((k) => [k, state[k]]));
  if (held) weeks[state.week].at = held.at; // TEST에서 다시 듣는 곳은 들은 곳으로 남기지 않는다
  try { localStorage.setItem(KEY, JSON.stringify({ ...state, weeks })); } catch { /* 저장이 안 되어도 강의는 계속한다 */ }
}
// 옆자리 AI를 끄면 고른 도움은 기억하되 하나도 쓰지 않는다
const use = (help) => state.on && state[help];
let keepLang = false; // 처음 안내가 옆자리 AI를 잠깐 꺼 둔 동안에도 번역은 그대로 보여준다
const lang = () => (state.on || keepLang ? state.lang : 0);
function remember(list, n) {
  if (!state[list].includes(n)) state[list].push(n);
  state[list].sort((a, b) => a - b);
  save();
}

/* ---------- 글 ---------- */

const fill = (words, n) => words.map((w) => w.replace("{n}", n));
const t = (key, n) => fill(TEXT[key], n);
// 한국어를 쓰고, 번역 자막을 켰으면 그 아래에 번역을 붙인다
const both = (words) => [words[0], ...(lang() ? [el("span", { className: "tr", lang: LANGS[lang()], textContent: words[lang()] })] : [])];
const label = (id, key, n) => $(id).replaceChildren(...both(t(key, n)));
const unreviewed = () => (lang() ? [el("p", {}, ...both(t("unreviewed")))] : []); // 번역에는 늘 이 표시를 붙인다
const button = (words, onclick, props = {}) => el("button", { type: "button", onclick, ...props }, ...both(words));

// 강의 위에 나오는 안내 한 줄. 번역을 켜고 끄면 다시 쓴다
let noteWords = null;
let resumeNote = null;
function setNote(words) {
  noteWords = words;
  $("note").replaceChildren(...(words ? both(words) : []));
}

/* ---------- 소리: 한 번에 하나만 ---------- */

const synth = window.speechSynthesis;
const PITCH = 1.25; // AI 목소리는 높게
const SPEEDS = [["느리게", 0.75], ["보통", 1], ["빠르게", 1.3], ["아주 빠르게", 1.7]];
let turn = 0; // 새로 읽거나 멈출 때마다 바뀐다. 예전 소리는 뒤를 이어 가지 못한다
let timer = 0;
let speech = null;
let speaking = false;
let explaining = false; // AI 설명을 읽는 중. 이때만 [AI 설명 건너뛰기]가 있다
let waited = false;
let onNoVoice = () => {};

const korean = () => {
  const list = synth ? synth.getVoices().filter((v) => /^ko([-_]|$)/i.test(v.lang)) : [];
  return list.find((v) => v.localService) || list[0];
};
// 영상과 AI 음성을 모두 멈춘다. 새 소리는 늘 이것을 부른 다음에 시작한다
function hush() {
  turn += 1;
  speaking = explaining = false;
  clearTimeout(timer);
  stopVideo();
  if (synth) synth.cancel();
}

/* ---------- 강의 영상 ---------- */

const video = el("video", { id: "video", preload: "metadata", playsInline: true, "webkit-playsinline": "", tabIndex: -1, "aria-label": "강의 영상" });
let rolling = false; // 지금 영상이 나와야 하는가
let begun = false; // [강의 시작]을 눌렀는가
let broken = false; // 영상을 불러오지 못했다
let clip = null; // 다시 보기에서 한 문장만 들려줄 때 { end, done }
const SLACK = 0.03; // 영상 시간이 아주 조금 모자라게 읽혀도 같은 시간으로 본다
function seek(time) { video.currentTime = time; }
function stopVideo() {
  rolling = false;
  clip = null;
  video.pause();
}
function roll() {
  rolling = true;
  begun = true;
  video.playbackRate = SPEEDS[state.speed][1];
  video.play().catch((e) => { if (rolling && e.name === "NotAllowedError") pause(); });
}
const timeOf = (n) => lesson.items[n - 1].time;
const sentenceAt = (time) => Math.max(0, lesson.items.findLastIndex((l) => l.time[0] <= time + SLACK));
// 지금 영상에 보이는 그림. 그림은 다음 문장보다 조금 먼저 바뀐다
const sceneNow = () => lesson.scenes.findLast(([from]) => from <= video.currentTime + SLACK)[1];
const heard = () => Boolean(line().recordAt) && video.currentTime + SLACK >= line().recordAt;

// 영상이 나오는 동안 시간을 보고 자막을 맞추고, 설명할 곳에서 멈춘다
let seen = "";
function tick() {
  if (!rolling) return;
  const now = video.currentTime;
  if (clip) {
    if (now < clip.end && !video.ended) return;
    const { done } = clip;
    stopVideo();
    return done();
  }
  drawBar();
  const [, end] = line().time;
  if (replaying === number() && now >= end) return endReplay();
  if (use("screen") && line().screen && told !== number() && now >= end) {
    if (now > end + 0.4) seek(end); // 늦게 알아챘으면 문장 끝으로 돌아가 멈춘다
    phase = "screen";
    return run();
  }
  if (video.ended) return finish();
  const at = sentenceAt(now);
  if (at !== state.at) {
    state.at = at;
    if (state.on && open && Date.now() - touched > 8000 && !$("helps").querySelector(":focus-visible")) openHelps(false);
    save();
  }
  const key = [at, sceneNow(), heard()].join();
  if (key === seen) return;
  seen = key;
  if (help && slideOf(help) !== sceneNow()) fold(); // 다음 화면으로 넘어가면 접는다
  draw();
}
setInterval(tick, 40);
for (const name of ["timeupdate", "ended"]) video.addEventListener(name, tick);
// 이어폰 버튼이나 전화처럼 웹 밖에서 틀거나 멈췄을 때도 소리가 겹치거나 화면이 어긋나지 않게 한다
video.addEventListener("play", () => { if (!rolling) video.pause(); });
video.addEventListener("pause", () => {
  if (!rolling || !video.paused || video.ended) return;
  if (playing) pause();
  else hush();
});
video.addEventListener("error", () => {
  broken = true;
  const then = clip && clip.done;
  if (playing || comeBack) pause();
  else draw();
  if (then) then();
});

// parts를 차례로 들려주고 done을 부른다. ["ai", 글]은 AI 음성, ["video", n]은 영상의 n번째 문장
function say(parts, done = () => {}) {
  hush();
  const mine = turn;
  const later = (f, ms) => { clearTimeout(timer); timer = setTimeout(() => { if (mine === turn) f(); }, ms); };
  const rate = SPEEDS[state.speed][1];
  // 브라우저 회사의 인터넷 음성은 긴 글을 읽다가 끊길 수 있어서 짧게 나눈다
  const list = parts.flatMap(([voice, text, line]) => (voice === "ai" && korean() && !korean().localService ? text.match(/.{1,45}(?=\s|$)/g).map((s) => [voice, s.trim(), line]) : [[voice, text, line]]));
  const next = () => {
    if (mine !== turn) return;
    if (!list.length) { speaking = explaining = false; clearTimeout(timer); done(); return; }
    const [voice, text, line] = list.shift();
    if (line !== undefined) bringUp($("help").querySelectorAll(".ai .say:not(.tr)")[line]); // 읽는 줄이 보이게
    let over = false;
    const end = () => { if (!over && mine === turn) { over = true; next(); } };
    if (voice === "video") {
      if (broken) return end();
      seek(timeOf(text)[0]);
      clip = { end: timeOf(text)[1], done: () => later(end, 200) };
      return roll();
    }
    const byTimer = (why) => {
      if (over || mine !== turn) return;
      onNoVoice(why);
      later(end, Math.max(2000, text.length * 150) / rate);
    };
    if (!synth || !window.SpeechSynthesisUtterance || !korean()) return byTimer("noVoice");
    speech = new SpeechSynthesisUtterance(text);
    Object.assign(speech, { voice: korean(), lang: "ko-KR", rate, pitch: PITCH, onend: end, onerror: () => byTimer("voiceFail") });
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

// [나만의 TEST]는 하나뿐이다. 강의에서는 자막 아래에, 끝 화면에서는 버튼들 사이에 있다
const testButton = $("test-on");
let testSpot = { front: "", main: false };

function show(id) {
  if (id === "lecture") {
    $("slide").prepend(video);
    $("lecture").after(testButton);
    testSpot = { front: "", main: false };
    drawTestButton();
  }
  for (const name of ["lecture", "after"]) $(name).hidden = name !== id;
  $("room").classList.toggle("ended", id !== "lecture");
  $("ai-buttons").hidden = $("help").hidden = id !== "lecture";
  if (started) ($(id).querySelector("h2") || $("title")).focus();
  window.scrollTo(0, 0);
  fit();
}
const screenNow = () => ($("after").hidden ? "lecture" : "after");

/* ---------- 옆자리 AI 켜고 끄기 ---------- */

const onOff = (on) => TEXT[on ? "on" : "off"];
const HELPS = [
  { name: TEXT.helpScreen, what: TEXT.helpScreenWhat, short: () => state.screen && TEXT.shortScreen, now: () => onOff(state.screen), press: () => { state.screen = !state.screen; } },
  { name: TEXT.helpBig, what: TEXT.helpBigWhat, short: () => state.big && TEXT.helpBig, now: () => onOff(state.big), press: () => { state.big = !state.big; state.size = state.big ? 3 : 1; } },
  { name: TEXT.helpSound, what: TEXT.helpSoundWhat, short: () => state.sound && TEXT.helpSound, now: () => onOff(state.sound), press: () => { state.sound = !state.sound; } },
  { name: TEXT.helpLang, what: TEXT.helpLangWhat, short: () => ["", TEXT.shortEn, TEXT.shortVi][state.lang], now: () => (state.lang ? [["", "English", "Tiếng Việt"][state.lang]] : TEXT.off), press: () => { state.lang = (state.lang + 1) % 3; } },
];
// 늘 같은 자리에 있는 글. 번역을 켜고 끌 때만 다시 쓴다
let labeled = -1;
function drawLabels() {
  LANGS.slice(1).forEach((l, i) => $(`lang-${l}`).setAttribute("aria-pressed", String(lang() === i + 1)));
  if (labeled === lang()) return;
  labeled = lang();
  for (const [id, key] of Object.entries(LABELS)) label(id, key);
  const [name, ...tr] = both(t("goHome"));
  $("go-home").replaceChildren(name.slice(0, 2), el("span", { className: "rest" }, name.slice(2)), ...tr); // 왼쪽 띠에서는 "처음"만 보인다
  // 번역을 켜면 버튼 글을 그대로 읽게 한다. 그래야 두 언어를 각각 맞는 발음으로 읽는다
  for (const [id, name] of [["smaller", "자막 작게"], ["larger", "자막 크게"]]) {
    if (lang()) $(id).removeAttribute("aria-label");
    else $(id).setAttribute("aria-label", name);
  }
  if (noteWords) setNote(noteWords);
  drawWeeks();
  drawHome();
  drawTour();
}
function drawHelps() {
  $("ai").hidden = !state.on;
  $("ai-on").hidden = state.on;
  $("room").classList.toggle("with-ai", state.on);
  $("room").classList.toggle("bigger", use("big"));
  drawLabels();
  $("ai").classList.toggle("folded", folded);
  label("fold", folded ? "unfold" : "fold");
  if (lang()) $("fold").removeAttribute("aria-label");
  else $("fold").setAttribute("aria-label", `옆자리 AI 창 ${folded ? "펼치기" : "접기"}`);
  $("fold").setAttribute("aria-expanded", String(!folded));
  const used = HELPS.map((h) => h.short()).filter(Boolean);
  const names = LANGS.map((_, i) => used.map((words) => words[i]).join(", "));
  $("used").replaceChildren(...both(t("used").map((w, i) => `${w} ${(sheet() && used.length > 1) || (lang() && used.length > 2) ? t("usedCount", used.length)[i] : names[i] || t("none")[i]}`))); // 휴대폰이거나 번역까지 붙어 길면 한 줄로
  label("change", open ? "fold" : "change");
  if (lang()) $("change").removeAttribute("aria-label");
  else $("change").setAttribute("aria-label", `도움 목록 ${open ? "접기" : "바꾸기"}`);
  $("change").setAttribute("aria-expanded", String(open));
  $("helps").hidden = !open;
  HELPS.forEach((h, i) => {
    const box = $("switches").children[i] || $("switches").appendChild(el("button", { type: "button", role: "switch", onclick: () => pressHelp(i) }));
    box.setAttribute("aria-checked", String(h.now() !== TEXT.off));
    box.replaceChildren(el("span", {}, el("b", {}, ...both([`${i + 1} ${h.name[0]}`, ...h.name.slice(1)])), el("span", { className: "what" }, ...both(h.what))),
      el("span", { className: "state" }, el("span", { className: "switch" }), el("span", h.now().length > 1 ? {} : { lang: LANGS[state.lang] }, ...(h.now().length > 1 ? both(h.now()) : h.now()))));
  });
  label("keys", state.keys ? "keysOn" : "keysOff");
  $("keys").setAttribute("aria-pressed", String(state.keys));
  drawTestButton();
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
function turnOn(aloud) {
  if (state.on) return;
  state.on = true;
  open = true;
  folded = false;
  touched = Date.now();
  save();
  drawHelps();
  if (screenNow() === "after") drawEnd();
  // 켜진 도움이 없으면 Enter 한 번으로 화면 설명을 켤 수 있게 첫 스위치로 간다
  const none = !HELPS.some((h) => h.short());
  (none ? $("switches").firstChild : $("ai-title")).focus({ preventScroll: true });
  // 버튼으로 켰으면 화면 읽기 프로그램이 읽으므로 말하지 않는다
  if (aloud) announce(`옆자리 AI를 켰어요.${none ? " Enter를 누르면 화면을 말로 설명해요." : ""}`);
  else if (screenNow() === "lecture") draw();
  else hush();
  tourStep();
}
// AI가 말하던 중이면 바로 멈추고 강의로 돌아간다. 강의 소리가 나오던 중이면 끊지 않는다
function turnOff() {
  if (!state.on) return;
  const aiTalking = speaking;
  const on = going();
  state.on = false;
  save();
  fold();
  drawHelps();
  if (screenNow() === "after") drawEnd();
  else {
    if (aiTalking) pause();
    if (aiTalking && on) run();
    else draw();
  }
  $("ai-on").focus({ preventScroll: true });
  tourStep();
}
// 맨 위 [English] [Tiếng Việt]: 옆자리 AI와 그 언어의 번역을 한 번에 켠다. 다시 누르면 번역만 끈다.
// 강의는 끊지 않고, 누른 버튼에 그대로 머문다
function pressLang(n) {
  const wasOff = !state.on;
  state.lang = lang() === n ? 0 : n;
  if (wasOff) {
    state.on = true;
    open = folded = false;
  }
  save();
  drawHelps();
  if (home) return;
  if (screenNow() === "lecture") { draw(); return tourStep(); }
  if (!wasOff) return refresh();
  drawEnd();
  hush();
  $(`lang-${LANGS[n]}`).focus();
}
const toggleAi = () => (state.on ? turnOff() : turnOn(true)); // Alt+A
function pressHelp(i, aloud) {
  touched = Date.now();
  HELPS[i].press();
  save();
  drawHelps();
  if (!state.screen) { // 화면 설명을 껐으면 지난 설명에서도 빼고, 읽던 중이면 멈춘다
    past = past.filter((h) => h.kind !== "screen");
    if (help && help.kind === "screen") {
      const talking = speaking;
      const on = going();
      help = null;
      if (talking) pause();
      if (talking && on) run();
    }
  }
  if (screenNow() === "after") refresh();
  else draw();
  if (aloud) announce(`${HELPS[i].name[0]}, ${i === 3 ? ["끔", "영어", "베트남어"][state.lang] : HELPS[i].now()[0]}`);
}
// 말하던 문장의 처음으로 돌아가게 해 둔다. 문장이 다 끝난 뒤였으면 그 자리에서 이어 간다
function rewind() {
  if (backTo === null && video.currentTime < line().time[1]) backTo = line().time[0];
}
// 강의를 잠깐 멈추고 알린 뒤, 듣던 중이었으면 그 문장부터 이어 간다
function announce(text) {
  comeBack = going();
  if (comeBack) rewind();
  hush();
  playing = false;
  say([["ai", text]], () => { if (comeBack) run(); else draw(); });
  draw();
}
const KEY_GUIDE = "알트와 A는 옆자리 AI 켜고 끄기, 숫자 1은 화면을 말로 설명, 2는 크게 보기, 3은 소리 자막, 4는 번역 자막이에요. 스페이스는 재생과 멈춤, 왼쪽 화살표는 앞 문장, 오른쪽 화살표는 다음 문장, E는 쉽게, R은 방금 놓쳤어요, W는 지금 화면 설명, B는 크게, 더하기와 빼기는 자막 크기, Q는 질문, S는 AI 설명 건너뛰기, H는 도움말 듣기예요.";

/* ---------- 강의 듣기 ---------- */

let phase = "line"; // line(강의 영상) 또는 screen(영상을 멈추고 화면 설명)
let backTo = null; // 다음에 영상을 틀 때 돌아갈 시간(초). null이면 멈춘 자리부터
let told = 0; // 화면 설명을 다 들은 문장. [쉽게] 뒤에 그 문장을 다시 틀어도 또 설명하지 않는다
let playing = false; // 강의가 나아가는 중
let comeBack = false; // AI 말이 끝나면 강의로 돌아간다
let help = null; // 지금 보이는 AI 도움말 { kind, n }
let past = []; // 접어 둔 지난 설명
function fold() {
  if (help) past.push(help);
  help = null;
}
function openHelp(kind, n, list) {
  const same = (h) => h.kind === kind && h.n === n && String(h.list) === String(list) && (kind !== "look" || h.scene === sceneNow());
  if (help && !same(help)) fold();
  past = past.filter((h) => !same(h));
  help = { kind, n, list, scene: sceneNow() };
}
const line = () => lesson.items[state.at];
const number = () => state.at + 1;

function run() {
  hush();
  if (broken) return pause();
  if (held && !replaying) { // 다시 듣기가 끝난 뒤에도 이어 들으면 그때부터 들은 곳이 된다
    held = null;
    state.ended = false;
    save();
  }
  playing = true;
  comeBack = false;
  if (help) help.table = false;
  if (noteWords === resumeNote) setNote(null);
  if (backTo !== null) {
    seek(backTo);
    backTo = null;
    phase = "line";
  }
  if (phase === "screen" && !(use("screen") && line().screen)) phase = "line";
  if (phase === "line") {
    roll();
    draw();
  } else {
    openHelp("screen", number());
    say([["ai", `화면 설명. ${line().screen[0]}`]], () => {
      told = number();
      phase = "line";
      if (trial && !trial.done) { // 체험은 화면 설명 하나까지
        trial.done = true;
        pause();
        setNote(resumeNote = t("tryDone"));
        fit();
        return window.scrollTo(0, 0);
      }
      draw();
      timer = setTimeout(run, 300);
    });
    explaining = true;
    draw();
  }
  tourStep();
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

// 다른 문장의 처음으로 옮긴다. 듣던 중이면 이어서 튼다. 건너뛴 문장의 AI 설명은 나오지 않는다
function goTo(at, play = going()) {
  held = null;
  replaying = 0;
  hush();
  fold();
  state.at = at;
  phase = "line";
  told = 0;
  backTo = line().time[0];
  seek(backTo);
  save();
  if (play) run();
  else pause();
  drawTestButton();
}
function goBack() {
  if (state.on) remember("stuck", number());
  goTo(Math.max(0, state.at - 1));
}
function goNext() {
  if (number() < lesson.items.length) goTo(state.at + 1);
}

// 도움말을 읽는다. 강의를 듣던 중이었으면 다 읽고 나서 강의로 돌아간다
function readHelp(kind, n, list = help && help.kind === kind && help.n === n ? help.list : undefined) {
  if (folded) foldAi(false);
  comeBack = going();
  if (kind !== "screen") backTo = timeOf(number())[0];
  else if (phase === "screen" && n === number()) { phase = "line"; told = n; } // 같은 설명을 두 번 읽지 않는다
  else if (comeBack) rewind();
  hush();
  playing = false;
  openHelp(kind, n, list);
  say(kind === "missed" ? [["ai", `${t("missedHelp")[0]}.`], ...linesOf(help).map((words, i) => ["ai", words[0], i])] : [["ai", helpWords()[0]], ...(praise ? [["ai", t("tour4")[0]]] : [])], () => {
    if (kind === "screen" && n === number()) told = n;
    if (comeBack) timer = setTimeout(run, 1500);
    else draw();
  });
  explaining = true;
  praise = false;
  draw();
}
const slideOf = ({ kind, n, scene }) => (kind === "look" ? scene : lesson.items[n - 1].slide);
const wordsFor = (item) => (item.kind === "look" ? lesson.screens[item.scene].describe : lesson.items[item.n - 1][item.kind]);
const helpWords = () => wordsFor(help);
// [방금 놓쳤어요]는 문장마다 한 줄, 다른 설명은 한 줄이다
const linesOf = (item) => (item.kind === "missed" ? item.list.map((n) => lesson.items[n - 1].easy) : [wordsFor(item)]);
// 지금 화면이 뭐예요? 설명한 뒤 멈춘 문장의 처음부터 이어 간다. 막혔던 곳에는 넣지 않는다
function look() {
  readHelp("look", number());
}
// 지금 들은 문장. 시작한 지 3초가 안 된 문장은 아직 안 들은 것으로 보고 바로 앞 문장으로 센다 (첫 문장이면 0)
const heardTo = () => (video.currentTime - line().time[0] >= 3 ? number() : number() - 1);
function easy() {
  const n = Math.max(1, heardTo());
  remember("stuck", n);
  if (tour === 3) finishTour();
  readHelp("easy", n);
}
// 다른 문장의 쉬운 설명으로 바꾼다. 강의가 다시 시작되는 곳은 그대로다
function easyAt(n) {
  help = null; // 지난 설명으로 쌓지 않는다
  readHelp("easy", n);
}
// 방금까지 들은 문장 3개의 쉬운 설명. 막혔던 곳에는 넣지 않는다
function missed() {
  const last = heardTo();
  const list = [last - 2, last - 1, last].filter((n) => n > 0);
  if (list.length) readHelp("missed", number(), list);
  else setNote(resumeNote = t("missedNone"));
}
function skipAi() {
  if (playing && phase === "screen") { told = number(); phase = "line"; run(); }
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
  backTo = null;
  state.ended = true;
  save();
  drawEnd();
}

/* ---------- 강의 화면 그리기 ---------- */

// 2~4주차의 큰 판서. 글자는 자리에 들어가는 한 가장 크게 쓴다
const CREAM = "#F7F4EC", NAVY = "#15292E", TEAL = "#0B5563", YELLOW = "#FFD23F";
const wide = (words) => [...words].reduce((sum, c) => sum + (/[가-힣]/.test(c) ? 1 : c === " " ? 0.3 : 0.65), 0); // 글자 너비 (글자 크기의 몇 배)
const BOARDS = {
  text({ lines }, w, h, add, text) {
    const size = Math.min((w * 0.9) / Math.max(...lines.map(wide)), (h * 0.86) / (lines.length * 1.35), h * 0.24);
    lines.forEach((words, i) => text(w / 2, h / 2 + size * (0.35 + 1.35 * (i - (lines.length - 1) / 2)), size, words));
  },
  sound({ lines }, w, h, add, text, playing) {
    const size = Math.min((w * 0.9) / wide(lines[0]), h * 0.19);
    text(w / 2, h * 0.28, size, lines[0]);
    const at = { transform: `translate(${w / 2} ${h * 0.63}) scale(${h / 150})` };
    const color = playing ? YELLOW : CREAM;
    add("path", { ...at, d: "M-42 -14h20l26 -24v76l-26 -24h-20z", fill: color });
    add("path", { ...at, d: "M18 -14q14 14 0 28M32 -28q28 28 0 56", fill: "none", stroke: color, "stroke-width": 6, "stroke-linecap": "round" });
  },
  formula({ heading, rows, result }, w, h, add, text) {
    const all = [...rows, result];
    const tall = (h * 0.94) / (all.length + 1);
    const size = Math.min(tall * 0.68, (w * 0.86) / Math.max(...all.map(([a, b]) => wide(a) + wide(b) + 1)));
    const across = Math.min(w * 0.88, size * 15);
    const left = (w - across) / 2;
    text(left, h * 0.03 + tall * 0.74, size, heading, { style: "text-anchor: start" });
    all.forEach(([name, value], i) => {
      const y = h * 0.03 + tall * (i + 1);
      const last = i === rows.length;
      if (last) add("rect", { x: left - w * 0.03, y: y + tall * 0.06, width: across + w * 0.06, height: tall * 0.88, fill: YELLOW });
      const color = last ? `; fill: ${NAVY}` : "";
      text(left, y + tall / 2 + size * 0.35, size, name, { style: `text-anchor: start${color}` });
      text(left + across, y + tall / 2 + size * 0.35, size, value, { style: `text-anchor: end${color}` });
    });
  },
  table({ heading, head, rows }, w, h, add, text) {
    const all = [head, ...rows];
    const tall = (h * 0.95) / (all.length + 1);
    const columns = head.map((_, i) => Math.max(...all.map((row) => wide(row[i]))) + 0.7);
    const sum = columns.reduce((a, b) => a + b);
    const size = Math.min(tall * 0.66, (w * 0.95) / sum);
    const across = Math.min(w * 0.95, sum * size * 1.3);
    text(w / 2, tall * 0.74, Math.min(tall * 0.72, (w * 0.9) / wide(heading)), heading);
    all.forEach((row, r) => {
      let x = (w - across) / 2;
      row.forEach((words, i) => {
        const width = (across * columns[i]) / sum;
        add("rect", { x, y: tall * (r + 1), width, height: tall, fill: r ? "none" : TEAL, stroke: CREAM, "stroke-width": 1.5 });
        if (words) text(x + width / 2, tall * (r + 1.5) + size * 0.35, size, words);
        x += width;
      });
    });
  },
  line({ heading, labels, values, unit }, w, h, add, text) {
    const step = w / labels.length;
    const size = Math.min((step * 0.92) / Math.max(...labels.map(wide)), h * 0.11);
    const title = Math.min(h * 0.13, (w * 0.9) / wide(heading));
    text(w / 2, title * 1.05, title, heading);
    const number = Math.min(h * 0.115, size * 1.5);
    const floor = h - size * 1.7;
    const top = title * 1.5 + number * 1.3;
    const low = floor - number * 1.5;
    const [min, max] = [Math.min(...values), Math.max(...values)];
    const points = values.map((v, i) => [step * (i + 0.5), low - ((v - min) / (max - min)) * (low - top)]);
    add("path", { d: `M0 ${floor}H${w}`, stroke: CREAM, "stroke-width": 1.5 });
    add("polyline", { points: points.map((p) => p.join(",")).join(" "), fill: "none", stroke: YELLOW, "stroke-width": 4, "stroke-linejoin": "round" });
    points.forEach(([x, y], i) => {
      add("circle", { cx: x, cy: y, r: 5, fill: YELLOW });
      const dip = [values[i - 1], values[i + 1]].every((v) => v === undefined || v > values[i]); // 낮은 곳은 숫자를 아래에 쓴다
      text(x, dip ? y + number * 1.15 : y - number * 0.45, number, `${values[i]}${unit}`);
      text(x, h - size * 0.45, size, labels[i]);
    });
  },
};
// 원본 강의 화면 5종. big이면 좁은 틀에 다시 그려서 글자와 그림이 더 커진다.
// aspect(가로÷세로)를 주면 그 모양의 자리를 빈틈없이 채운다. big에 숫자를 주면 그 너비의 틀에 그린다
function slide(kind, big, playingRecord = false, aspect = 1.6) {
  const drawing = lesson.screens[kind];
  let [w, h] = big ? [big > 1 ? big : 300, kind === "title" ? 130 : 200] : [520, 292];
  if (aspect > w / h) w = h * aspect;
  else h = w / aspect;
  if (drawing.type) [w, h] = [200 * aspect, 200];
  const make = (tag, props, text) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [k, v] of Object.entries(props)) node.setAttribute(k, v);
    if (text) node.textContent = text;
    return node;
  };
  const svg = make("svg", { viewBox: `0 0 ${w} ${h}`, class: "slide", role: "img", "aria-label": `강의 화면: ${drawing.type ? drawing.heading || drawing.lines.join(", ") : { title: "제목", graph: "그래프", table: "표", record: "손님 녹음", summary: "정리" }[kind]}` });
  const add = (tag, props) => svg.append(make(tag, props));
  const text = (x, y, size, words) => svg.append(make("text", { x, y, "font-size": size }, words));
  if (drawing.type) {
    BOARDS[drawing.type](drawing, w, h, add, (x, y, size, words, props = {}) => svg.append(make("text", { x, y, "font-size": size, ...props }, words)), playingRecord);
    return svg;
  }
  const headline = big && big <= 1 ? 31 : 36;
  const c = w / 2;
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
    const wide = big ? 230 : 252;
    const left = w - wide - (big ? 20 : 74);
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
  return svg;
}

// 설명 하나에 표시는 한 줄: "AI 설명 · 번역 검토 전 · 틀렸어요".
// 설명과 번역이 함께 있으면 [틀렸어요]를 누른 뒤 무엇이 틀렸는지 고른다
function mark(list, explained, status) {
  const n = list.join(", ");
  const save = (where) => () => {
    list.forEach((one) => remember(where, one));
    if (status.contains(document.activeElement)) status.parentNode.querySelector(".wrong").focus();
    status.replaceChildren(...both(t("wrongSaved", n)));
  };
  const choose = () => {
    status.replaceChildren(...both(t("whatWrong")), el("span", { className: "buttons" }, button(t("wrongHelp"), save("wrong")), button(t("wrongTr"), save("wrongTr"))));
    status.querySelector("button").focus();
  };
  const press = explained && lang() ? choose : save(explained ? "wrong" : "wrongTr");
  if (lang()) return el("p", { className: "mark pair" }, el("span", {}, ...both(t("unreviewed").map((w, i) => (explained ? `${t("aiMade")[i]} · ${w}` : w)))), button(t("wrong"), press, { className: "wrong" }));
  return el("p", { className: "mark" }, "AI 설명 · ",
    el("button", { type: "button", className: "wrong", onclick: press, textContent: t("wrong")[0], "aria-label": `${t("wrong")[0]}, ${n}번째 문장 AI 설명` }));
}
const translation = (words, className) => el("p", { className, lang: LANGS[lang()], textContent: words[lang()] });
// AI 도움말 하나. 끝난 뒤 다시 보기에서도 쓴다
function aiBox(item, buttons, status) {
  const { kind, n } = item;
  return [
    el("p", { className: "what" }, ...both(t(`${kind}Help`, n))),
    ...linesOf(item).flatMap((words) => [el("p", { className: "say", textContent: words[0] }), ...(lang() ? [translation(words, "say tr")] : [])]),
    mark(item.list || [n], true, status),
    ...(buttons.length ? [el("div", { className: "buttons" }, ...buttons)] : []),
    status,
  ];
}
// 그래프, 표, 계산식 화면을 진짜 표로 바꾼 것 { title, head, rows }. 다른 화면은 없다.
// 2~4주차 내용은 lessons.js에 있는 그대로 쓴다
const columns = (...keys) => keys.map((key) => t(key));
function tableOf(scene) {
  if (state.week === 1) return { graph: { title: "매출", head: columns("month", "sales"), rows: [["3월", "100만 원"], ["6월", "300만 원"]] },
    table: { title: "재료비", head: columns("month", "costs"), rows: [["3월", "30만 원"], ["6월", "120만 원"]] } }[scene];
  const { type, heading, head, rows, result, labels, values, unit } = lesson.screens[scene];
  if (type === "line") return { title: heading, head: columns("time", "customers"), rows: labels.map((name, i) => [name, `${values[i]}${unit}`]) };
  if (type === "formula") return { title: heading, head: columns("item", "amount"), rows: [...rows, result] };
  if (type === "table") return { title: heading, head: head.map((name) => [name]), rows };
}
function drawTable({ title, head, rows }) {
  const rowNames = rows.every((row) => /\d/.test(row[1])); // 첫 칸이 그 줄의 이름인 표
  return el("table", { id: "table" }, el("caption", { tabIndex: -1, textContent: title }),
    el("thead", {}, el("tr", {}, ...head.map((words) => (words[0] ? el("th", { scope: "col" }, ...(words[1] ? both(words) : words)) : el("td"))))),
    el("tbody", {}, ...rows.map((row) => el("tr", {}, ...row.map((words, i) => (i || !rowNames ? el("td", { textContent: words }) : el("th", { scope: "row", textContent: words })))))));
}
// AI 설명 칸을 밀어 올려 node가 맨 위에 보이게 한다
function bringUp(node) {
  if (node) for (const box of [$("help"), $("ai-body")]) box.scrollTop += node.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
}
// 강의를 멈추고 AI 설명 칸에 표를 보여준다. [강의 이어 듣기]를 누르면 이어 간다
function openTable() {
  if (phase === "screen") { phase = "line"; told = number(); } // 표로 보았으니 같은 설명을 또 읽지 않는다
  else if (going()) rewind();
  help.table = true;
  pause();
  const { caption } = $("table");
  caption.focus({ preventScroll: true });
  bringUp(caption);
}
function drawPast(item) {
  const { kind, n } = item;
  const status = el("p", { role: "status" });
  return el("div", { className: "old" }, el("p", {}, ...both(t(`${kind}Help`, n))),
    ...linesOf(item).flatMap((words) => [el("p", { textContent: words[0] }), ...(lang() ? [translation(words, "tr")] : [])]), mark(item.list || [n], true, status), status);
}
// 옆자리 AI 대화창: 지난 설명은 접어 두고, 지금 설명은 펼친다
function drawChat(reading) {
  const { kind, n } = help || {};
  const table = ["screen", "look"].includes(kind) && tableOf(slideOf(help));
  $("help").replaceChildren(
    ...(help || past.length ? [] : [el("p", { className: "hint" }, ...both(t("hint")))]),
    ...(past.length ? [el("details", {}, el("summary", {}, ...both(t("past", past.length))), ...past.map(drawPast))] : []),
    ...(!help ? [] : [el("div", { className: "ai" }, ...aiBox(help, [
      ...(reading ? [button(t("skipAi"), skipAi)] : []),
      ...(table && !help.table ? [button(t("seeTable"), openTable)] : []),
      button(t("again"), () => readHelp(kind, n)),
      ...(help.table ? [button(t("resume"), () => { run(); $("play").focus(); })] : kind !== "screen" && !reading ? [button(t("resume"), run)] : []),
      ...(kind === "easy" && n > 1 ? [button(t("easyPrev"), () => easyAt(n - 1))] : []),
      ...(kind === "easy" && n < lesson.items.length ? [button(t("easyNext"), () => easyAt(n + 1))] : []),
    ], el("p", { role: "status" })))]));
  // 어떤 문장을 설명하는지 교수님 말을 작게 보여준다
  if (kind === "easy") $("help").querySelector(".ai > .what").after(el("p", { className: "said" }, ...both(t("said").map((w, i) => `${w}: "${lesson.items[n - 1].line[i]}"`))));
  if (help && help.table) $("help").querySelector(".ai > .buttons").before(drawTable(table));
}

// 오늘의 말: 지금 문장에 나온 말을 번역과 짝지어 준다. 먼저 나온 순서로 두 개까지
function todayWords(sentence) {
  const found = WORDS.filter(([word]) => sentence.includes(word)).sort((a, b) => sentence.indexOf(a[0]) - sentence.indexOf(b[0])).slice(0, 2);
  if (!found.length) return [];
  return [el("div", { className: "words" }, el("p", {}, ...both(t("todayWords"))),
    ...found.map((words) => el("p", {}, `${words[0]} = `, el("span", { lang: LANGS[lang()], textContent: words[lang()] }))))];
}

// "0분 24초"처럼 n번째 문장이 시작하는 영상 시간
function clock(n) {
  const from = Math.floor(timeOf(n)[0]);
  return TEXT.clock.map((w) => w.replace("{m}", Math.floor(from / 60)).replace("{s}", from % 60));
}
// 진행 막대는 영상 시간만큼 차고, 한 문장씩 옮길 수 있다
function drawBar() {
  const track = $("track");
  track.firstChild.style.width = `${video.duration ? (video.currentTime / video.duration) * 100 : 0}%`;
  const value = `${t("sentenceAt", number())[lang()]}, ${clock(number())[lang()]}`;
  if (track.getAttribute("aria-valuetext") === value) return;
  track.lang = LANGS[lang()];
  track.setAttribute("aria-label", t("trackName")[lang()]);
  track.setAttribute("aria-valuemax", lesson.items.length);
  track.setAttribute("aria-valuenow", number());
  track.setAttribute("aria-valuetext", value);
}
// 누른 곳의 문장 처음부터 튼다
function pressBar(e) {
  if (!video.duration || broken) return;
  const box = $("track").getBoundingClientRect();
  goTo(sentenceAt(((e.clientX - box.left) / box.width) * video.duration), true);
}
let drawnHelp = "";
let drawnCaption = "";
function draw() {
  const now = line();
  drawBar();
  label("progress", "progress", `${number()} / ${lesson.items.length}`);
  label("speed", ["speedSlow", "speedNormal", "speedFast", "speedVeryFast"][state.speed]);
  $("speed").classList.toggle("long", state.speed === 3);
  $("play").replaceChildren(el("span", { className: going() ? "icon stop" : "icon" }), el("span", {}, ...both(t(going() ? "pause" : "play"))));
  $("play").disabled = broken;
  $("play").classList.toggle("main", begun);
  if ($("start").contains(document.activeElement) && (begun || broken)) $("play").focus();
  $("start").hidden = begun || broken;
  $("broken").hidden = !broken;
  $("next").setAttribute("aria-disabled", String(number() === lesson.items.length)); // 마지막 문장에서는 누를 수 없다
  $("smaller").setAttribute("aria-disabled", String(state.size === 1)); // disabled로 하면 누르던 자리를 잃는다
  $("larger").setAttribute("aria-disabled", String(state.size === 3));
  label("full", document.fullscreenElement ? "fullOff" : "full");
  const reading = explaining;
  const helpKey = [state.on, help && [help.kind, help.n, help.list, help.scene, Boolean(help.table)].join(), past.length, lang(), reading].join();
  if (helpKey !== drawnHelp) {
    const active = document.activeElement;
    const focused = $("help").contains(active) && active !== $("help");
    const name = active.textContent;
    drawnHelp = helpKey;
    drawChat(reading);
    // 누르던 버튼이 새로 그려지면 같은 버튼으로, 없어졌으면 창 제목으로 간다
    if (focused) ([...$("help").querySelectorAll("button, summary")].find((b) => b.textContent === name) || $("ai-title")).focus();
    $("help").scrollTop = $("ai-body").scrollTop = 0; // 설명은 맨 위에 있다
    // 설명이 다 안 보이면 펼쳐 둔 도움 목록을 접어 자리를 만든다
    if (help && open && $("help").scrollHeight > $("help").clientHeight + 1) openHelps(false);
  }

  const sound = (use("sound") || lang()) && heard(); // 번역을 켰으면 손님 녹음도 늘 글로 보여준다
  const captionKey = [state.at, lang(), sound].join();
  if (captionKey !== drawnCaption) {
    drawnCaption = captionKey;
    $("caption").scrollTop = 0;
    if ($("caption").contains(document.activeElement)) $("caption").focus(); // 누르던 [틀렸어요]가 새 자막과 함께 바뀐다
    const status = el("p", { role: "status" });
    const quote = LANGS.map((_, i) => `[${TEXT.soundHelp[i]}] "${now.record ? now.record[i] : ""}"`);
    $("caption").replaceChildren(
      el("p", { textContent: now.line[0] }),
      ...(sound ? [el("p", { id: "sound", textContent: quote[0] })] : []),
      ...(lang() ? [translation(now.line, "tr"), ...(sound ? [translation(quote, "tr")] : []), ...todayWords(now.line[0])] : []),
      ...(sound || lang() ? [mark([number()], Boolean(sound), status)] : []), status);
  }
  $("caption").className = `size${state.on ? state.size : 1}`;
  // 휴대폰에서 다 읽은 AI 설명 때문에 강의 자막이 가려지면, 설명을 접어 자리를 만든다
  if (fit() && help && playing && !explaining && sheet()) { fold(); draw(); }
}
// 영상 크기를 맞추고 (크게 보기에서는 영상 위에 큰 판서를 그리고), 자막이 화면 밖이나 (휴대폰에서) 옆자리 AI 창 뒤로 가지 않게 한다.
// 자막은 늘 다 보인다. 자리가 모자라면 영상이나 판서를 줄이고, 그래도 모자라면 큰 자막을 조금 줄인다.
// 크게 보기에서는 판서도 자막도 껐을 때보다 작아지지 않는다
// 휴대폰에서 옆자리 AI를 켰을 때는 강의 화면이 늘 가로로 꽉 차고, 긴 자막은 자막 칸 안에서 민다
let lowered = false;
const sheet = () => state.on && getComputedStyle($("ai")).position === "fixed"; // 휴대폰: 아래에서 올라오는 창
// 다 줄여도 자막이 화면에 안 들어오면 true
function fit() {
  document.documentElement.style.setProperty("--head", `${document.querySelector("header").offsetHeight + $("tour").offsetHeight}px`);
  document.documentElement.style.setProperty("--sheet", `${sheet() ? $("ai").offsetHeight : 0}px`);
  document.documentElement.style.setProperty("--guide", `${$("tour").offsetHeight}px`);
  if (home || $("lecture").hidden) return false;
  const guide = $("tour").offsetHeight; // 처음 안내는 화면 맨 위에 붙어 있어서 그만큼 덜 민다
  const box = $("slide");
  const caption = $("caption");
  const top = (node) => node.getBoundingClientRect().top + window.scrollY;
  const bottom = sheet() ? $("ai").offsetTop : window.innerHeight; // 올라오는 중이어도 다 올라온 자리로 센다
  const over = () => top(caption) + caption.offsetHeight - bottom;
  const startRoom = $("start").hidden ? 0 : $("start").offsetHeight + 20;
  const strip = use("big") ? startRoom : 0; // [강의 시작]이 판서를 가리지 않게 비우는 자리
  const phone = sheet() && window.innerWidth < 600;
  box.style.height = box.style.maxHeight = caption.style.fontSize = caption.style.minHeight = caption.style.maxHeight = "";
  let frame = 1; // 1이면 좁은 화면의 큰 그림, 더 크면 그림 틀의 너비
  if (use("big")) {
    const [wide, tall] = [box.offsetWidth, box.offsetHeight];
    // 이보다 낮으면 판서 글자가 영상 글자보다 작아진다. 1주차 그래프와 표는 영상 글자가 작아서 더 줄여도 크다
    const least = phone ? (wide * 9) / 16 + strip : (["graph", "table"].includes(sceneNow()) ? 0.36 : 0.45) * Math.min(wide, (tall * 16) / 9) + strip;
    const most = Math.max(least, wide * (wide < 500 ? 0.75 : 0.9));
    box.style.maxHeight = "none";
    const free = tall - over(); // 강의실 제목까지 다 보일 때 판서 자리
    const scrolled = begun ? Math.min(wide * 0.75, free + top($("player"))) : 0; // 듣는 중에는 제목을 위로 밀고 판서를 크게 둔다
    box.style.height = `${Math.min(most, Math.max(least, free, scrolled))}px`;
    const usual = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.25; // 껐을 때 자막은 1.2rem
    for (let size = parseFloat(getComputedStyle(caption).fontSize) - 1; size >= usual && over() > top($("player")); size -= 1) caption.style.fontSize = `${size}px`;
    frame = wide < 500 ? 1 : wide / (1.3 * Math.min(wide / 520, tall / 292));
  } else if (over() > 0 && !phone) box.style.height = `${Math.max(Math.min(160 + startRoom, box.offsetHeight), box.offsetHeight - over())}px`;
  // 영상이 작아서 [강의 시작]이 제목을 가리게 되면, 시작 전에만 영상 아래에 버튼 자리를 둔다
  video.style.height = !use("big") && startRoom - 20 > box.offsetHeight * 0.25 ? `calc(100% - ${startRoom}px)` : "";
  const title = Math.max(0, top($("player")) - 4 - guide); // 위로 밀어도 되는 높이. 강의 화면은 밀지 않는다
  const move = playing || explaining ? Math.min(Math.max(0, over()), title) : lowered ? Math.min(window.scrollY, title) : 0;
  const crowded = phone ? over() > move + 1 : over() > top($("player")) + 1;
  if (phone && crowded) Object.assign(caption.style, { minHeight: 0, maxHeight: `${Math.max(30, bottom + move - top(caption))}px` });
  caption.tabIndex = phone && crowded ? 0 : -1; // 키보드로도 자막 칸을 밀 수 있게
  $("board").hidden = !use("big"); // 영상은 판서 뒤에서 계속 나온다
  $("board").style.paddingBottom = `${strip}px`;
  $("board").replaceChildren(...(use("big") ? [slide(sceneNow(), frame, heard() && rolling && video.currentTime < line().time[1], box.offsetWidth / (box.offsetHeight - strip))] : []));
  if (phone && (playing || explaining)) {
    if (move || lowered) window.scrollTo(0, move);
    lowered = move > 0;
  } else if (playing && over() > 0) {
    window.scrollTo(0, Math.min(over(), top(use("big") && !crowded ? $("player") : caption) - guide));
    lowered = true;
  } else if (playing && lowered) {
    window.scrollTo(0, 0);
    lowered = false;
  }
  return crowded;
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
  const list = (what, numbers) => (numbers.length ? ` AI ${what}이 틀린 것 같은 부분: ${numbers.map((w) => clock(w)[0]).join(", ")}` : "");
  const wrong = list("설명", state.wrong) + list("번역", state.wrongTr);
  return `교수님, 안녕하세요. '${lesson.title}' 강의 ${clock(n)[0]} 부분에서 질문이 있습니다. 강의 내용: ${lesson.items[n - 1].line[0]} 제가 궁금한 점: ${typed.trim() || "이 부분을 더 설명해 주세요."}${wrong}`;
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
    el("h2", { id: "ask-title" }, ...both(TEXT.askTitle.map((w, i) => w.replace("{n}", clock(n)[i])))),
    el("label", { htmlFor: "typed" }, ...both(t("askInput"))), typed,
    el("label", { htmlFor: "result" }, ...both(t("askResult"))), result,
    el("div", { className: "buttons" }, button(t("copy"), copy, { className: "main", id: "copy" }), button(t("close"), () => $("ask-box").close())), status, ...unreviewed());
  afterBox = then;
  $("ask-box").showModal();
  typed.focus();
  say([["ai", `${clock(n)[0]} 부분 질문이에요. 궁금한 점을 적으세요. 비워 두어도 돼요. 탭을 두 번 누르면 복사하기 버튼이고, 이에스씨를 누르면 닫혀요.`]]);
}
// 강의를 멈추고 창을 연 뒤, 듣던 중이었으면 닫을 때 이어 간다
function holdLecture() {
  const on = going();
  if (on) rewind();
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
  choices = list.map(([key, go]) => [t(key), go]);
  const aloud = state.keys ? choices.map(([w], i) => `${i + 1}번, ${w[0]}.`).join(" ") : choices.map(([w]) => `${w[0]}.`).join(" ");
  reading = [...parts, ["ai", aloud]];
  const atEnd = list.findIndex(([key]) => key === "testName");
  testSpot = { front: state.on ? `${atEnd + 1}. ` : "", main: atEnd >= 0 && list[atEnd][2] };
  $("after").replaceChildren(
    el("h2", { tabIndex: -1 }, ...both(title)), ...nodes(),
    el("div", { className: "choices" }, ...choices.map(([w, go], i) => (i === atEnd ? testButton : button(state.on ? w.map((s) => `${i + 1}. ${s}`) : w, go, { className: list[i][2] ? "main" : "" })))),
    ...(state.on && atEnd < 0 ? [el("div", { className: "buttons" }, button(t("readAgain"), () => say(reading), { id: "read" }), button(t("stopVoice"), hush))] : []));
  if (atEnd >= 0) {
    drawTestButton();
    $("after").append(...unreviewed());
  }
}
const para = (words, className = "") => el("p", { className }, ...both(words));

function drawEnd() {
  hush();
  // 옆자리 AI가 꺼져 있으면 막혔던 곳도, AI 목소리도 없다
  if (!state.on) return endPage(t("ended"), ["강의가 완료됐어요."]);
  const n = state.stuck.length;
  if (n) endPage(t("ended"), n === 1 ? t("stuckOne") : t("stuckCount", n));
  else endPage(t("noStuck"));
}
function drawDone() {
  endPage(t("done"), t("doneText"));
}
// 끝 화면에는 이 버튼들만 둔다. 문제는 나만의 TEST 하나뿐이다
function endPage(title, words) {
  const again = state.on && state.stuck.length > 0;
  page(title, () => (words ? [para(words)] : []), [["ai", [title[0], ...(words ? [words[0]] : [])].map((w) => (w.endsWith(".") ? w : `${w}.`)).join(" ")]],
    [...(again ? [["review", startReview, true]] : []), ["testName", openTest, !again], ["restart", restart]]);
}
function restart() {
  state.at = 0;
  state.ended = false;
  phase = "line";
  told = 0;
  backTo = 0;
  save();
  show("lecture");
  run();
}

function startReview() {
  const list = [...state.stuck];
  const next = () => {
    if (!list.length) return drawDone();
    const n = list.shift();
    reviewLine(n, next);
  };
  next();
}
const spoken = (n) => [["video", n]];
// 다시 보기에서도 같은 영상을 옮겨 와 보여준다. 크게 보기면 큰 판서로 덮는다
const stage = (n) => el("div", { className: "stage" }, video, ...(use("big") ? [slide(lesson.items[n - 1].slide, 1, false, 16 / 9)] : []));
const original = (n) => [stage(n), para(lesson.items[n - 1].line, "line"),
  ...((use("sound") || lang()) && lesson.items[n - 1].record ? [para(LANGS.map((_, i) => `[${TEXT.soundHelp[i]}] "${lesson.items[n - 1].record[i]}"`))] : []),
  ...unreviewed()];

function reviewLine(n, next) {
  page(t("reviewTitle", n), () => [...original(n), para(t("recall"))], [...spoken(n), ["ai", t("recall")[0]]], [
    ["check", () => reviewHelp(n, next), true], ["hearLine", () => reviewLine(n, next)], ["stop", drawDone]]);
}
function reviewHelp(n, next) {
  const kinds = lesson.items[n - 1].screen ? ["easy", "screen"] : ["easy"];
  page(t("reviewTitle", n), () => [para(lesson.items[n - 1].line, "line"), ...kinds.map((kind) => el("section", { className: "ai" }, ...aiBox({ kind, n }, [], el("p", { role: "status" }))))],
    kinds.map((kind) => ["ai", (kind === "screen" ? "화면 설명. " : "") + lesson.items[n - 1][kind][0]]), [
      ["gotIt", () => { state.stuck = state.stuck.filter((x) => x !== n); save(); next(); }, true],
      ["stillHard", () => openAsk(n, next)], ["stop", drawDone]]);
}

/* ---------- 나만의 TEST ---------- */

// 강의 아래 버튼으로만 열린다. 점수도 시간 제한도 없고, 아무 데도 보내거나 저장하지 않는다
let test = null; // 푸는 중인 TEST { at, right: [문제마다 맞았는지], view, read }
let replaying = 0; // TEST에서 다시 듣는 중인 문장
let held = null; // 다시 듣기 전에 있던 곳. TEST로 돌아가면 되돌린다
const testBox = $("test");

function drawTestButton() {
  const back = Boolean(test) && !replaying && !testBox.open;
  testButton.replaceChildren(...both(t(back ? "testBack" : "testName").map((w) => testSpot.front + w)));
  testButton.classList.toggle("main", back || testSpot.main);
}
// 한 화면을 그리고 제목으로 간다. 화면 읽기 프로그램은 제목과 more를 읽고, 우리 음성은 소리를 끄면 나오지 않는다
function testPage({ title, more = [], choices: list = [], buttons = [], spoken, aloud = true }) {
  test.read = () => say([["ai", spoken]]);
  const quiet = button(t(state.quiet ? "soundOn" : "soundOff"), () => {
    state.quiet = !state.quiet;
    save();
    hush();
    quiet.replaceChildren(...both(t(state.quiet ? "soundOn" : "soundOff")));
  });
  const heading = el("h2", { id: "test-title", tabIndex: -1, ...(more.length ? { "aria-describedby": "test-more" } : {}) }, ...title);
  testBox.className = use("big") ? "big" : "";
  testBox.replaceChildren(heading, el("div", { id: "test-more" }, ...more),
    ...(list.length ? [el("div", { className: "choices" }, ...list)] : []),
    ...(buttons.length ? [el("div", { className: "buttons" }, ...buttons)] : []),
    ...unreviewed(),
    el("p", { id: "test-note", role: "status" }),
    el("div", { className: "buttons" }, quiet, button(t("testStop"), () => testBox.close())));
  if (!testBox.open) testBox.showModal();
  heading.focus({ preventScroll: true });
  testBox.scrollTop = 0;
  if (aloud && !state.quiet) test.read();
  else hush();
}
const picture = (words) => el("p", {}, ...both(words));
function openTest() {
  if (test) return backToTest();
  endTour();
  pause();
  test = { at: 0, right: [], view: "start" };
  testPage({ title: both(t("testName")), more: [picture(t("testGuide"))], spoken: t("testGuide")[0], aloud: use("screen"),
    buttons: [button(t("testStart"), askTest, { className: "main" })] });
}
function askTest() {
  const q = lesson.test[test.at];
  test.view = "ask";
  testPage({
    title: [el("span", { className: "what" }, ...both(t("testNumber", `${test.at + 1} / ${lesson.test.length}`))), ...both(q.q)],
    choices: q.options.map((words, i) => button(words.map((w) => `${i + 1}. ${w}`), () => pickTest(i + 1))),
    buttons: [button(t("testRead"), () => test.read())],
    spoken: `${q.q[0]} ${q.options.map((words, i) => `${i + 1}번, ${words[0]}.`).join(" ")}`,
    aloud: use("screen"),
  });
}
function pickTest(n) {
  const q = lesson.test[test.at];
  const right = n === q.answer;
  test.view = "answer";
  test.right[test.at] = right;
  const words = t(right ? "testRight" : "testWrong");
  const next = button(t(test.at + 1 < lesson.test.length ? "testNext" : "testLast"), nextTest, { className: right ? "main" : "" });
  testPage({
    title: both(words),
    more: [picture(t("testPicked").map((w, i) => `${w} ${n}. ${q.options[n - 1][i]}`)), picture(q.why)],
    spoken: `${words[0]} ${q.why[0]}`,
    buttons: right ? [next] : [button(t("testReplay"), () => replayFor(q.again), { className: "main" }), button(t("testAgain"), askTest), next],
  });
}
function nextTest() {
  test.at += 1;
  if (test.at < lesson.test.length) askTest();
  else endTest();
}
function endTest() {
  test.view = "end";
  const good = lesson.test.filter((_, i) => test.right[i]);
  const more = lesson.test.filter((_, i) => !test.right[i]);
  const part = (key, list, extra = () => []) => (list.length ? [el("h3", {}, ...both(t(key))), el("ul", {}, ...list.map((q) => el("li", {}, ...both(q.why), ...extra(q))))] : []);
  testPage({
    title: both(t("testEnd")),
    more: [...part("testGood", good), ...part("testMore", more, (q) => [el("span", { className: "buttons" }, button(t("testHear"), () => replayFor(q.again), { "aria-label": `${t("testHear")[0]}: ${q.q[0]}` }))])],
    spoken: [t("testEnd")[0], ...(good.length ? [`${t("testGood")[0]}.`, ...good.map((q) => q.why[0])] : []), ...(more.length ? [`${t("testMore")[0]}.`, ...more.map((q) => q.why[0])] : [])].join(" "),
  });
}
// 강의의 n번째 문장만 틀고 멈춘다
function replayFor(n) {
  held = { at: state.at, time: video.currentTime, backTo, told, after: screenNow() === "after" };
  told = 0;
  replaying = n;
  testBox.close();
  hush();
  if (held.after) show("lecture");
  fold();
  state.at = n - 1;
  backTo = timeOf(n)[0];
  run();
  drawTestButton();
  $("play").focus();
}
function endReplay() {
  pause();
  replaying = 0;
  const { screen } = line();
  if (use("screen") && screen) readHelp("screen", number());
  drawTestButton();
  testButton.focus();
}
function backToTest() {
  pause();
  replaying = 0;
  if (held) {
    help = null;
    past = [];
    state.at = held.at;
    backTo = held.backTo;
    told = held.told;
    seek(held.time);
    const { after } = held;
    held = null;
    if (after) { refresh(); show("after"); }
    draw();
  }
  if (test.view === "end") endTest();
  else askTest();
}
testBox.addEventListener("close", () => {
  if (replaying || testBox.open) return;
  hush();
  test = null;
  drawTestButton();
  testButton.focus();
});
function testKey(e) {
  if (e.repeat && ["Space", "Enter", "NumpadEnter"].includes(e.code)) return e.preventDefault();
  const digit = /^(?:Digit|Numpad)([1-3])$/.exec(e.code);
  if (!digit || e.repeat || e.ctrlKey || e.altKey || e.metaKey || !test || test.view !== "ask") return;
  e.preventDefault();
  pickTest(Number(digit[1]));
}

/* ---------- 주차 바꾸기 ---------- */

const weekButtons = [...document.querySelectorAll("nav button")];
function drawWeeks() {
  $("title").replaceChildren(...both(lesson.titles));
  weekButtons.forEach((b, i) => {
    const now = i + 1 === state.week;
    b.replaceChildren(el("b", {}, ...both(t("week", i + 1))), ...both(WEEKS[i + 1].titles), ...(now ? [el("span", { className: "now" }, ...both(t("listening")))] : []));
    if (now) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
}
function openWeek(n) {
  if (n === state.week) return;
  endTour();
  endTrial();
  loadWeek(n);
  if (!state.ended) $("start").focus();
}
// 그 주차를 새로 연다. at을 주면 들은 곳 대신 그 문장에서 시작한다
function loadWeek(n, at) {
  hush();
  save();
  playing = comeBack = begun = broken = false;
  phase = "line";
  backTo = help = held = test = null;
  past = [];
  told = replaying = 0;
  seen = drawnCaption = "";
  state.week = n;
  lesson = WEEKS[n];
  Object.assign(state, weeks[n]);
  save();
  if (at !== undefined) Object.assign(state, { at, ended: false });
  if (video.error || !video.src.endsWith(`/${lesson.video}`)) video.src = lesson.video;
  else seek(0); // 같은 영상은 다시 받지 않는다
  setNote(null);
  drawWeeks();
  openLesson();
}
// 들은 곳이 있으면 거기서부터, 다 들었으면 끝난 화면을 연다
function openLesson() {
  if (state.at && !state.ended) seek(line().time[0]);
  if (screenNow() === "after" && !state.ended) show("lecture");
  drawHelps();
  draw();
  if (state.ended) drawEnd();
  else if (state.at) setNote(resumeNote = t("resumeNote", number()));
  fit();
}

/* ---------- 첫 화면 ---------- */

let home = false;
const HOME = [() => t(state.at && !state.ended ? "homeResume" : "homeGo"), () => t("homeTour"), () => t("homeTry")];
const HOME_WHAT = [() => t("week", state.week).map((w, i) => `${w} ${lesson.titles[i]}`), () => t("homeTourWhat"), () => t("homeTryWhat")];
function drawHome() {
  $("home-title").replaceChildren(...both(t("homeTitle")));
  $("home-lead").replaceChildren(...both(t("homeLead")));
  HOME.forEach((name, i) => $(`home-${i + 1}`).replaceChildren(el("span", { className: "num" }, `${i + 1}`), " ",
    el("span", {}, el("b", {}, ...both(name())), " ", el("span", { className: "what" }, ...both(HOME_WHAT[i]())))));
  $("home-tip").replaceChildren(...both(t("homeTip")));
  $("home-foot").replaceChildren(...both(t("homeFoot")), ...unreviewed());
  $("home-note").replaceChildren();
}
function showHome(value) {
  home = value;
  $("home").hidden = !home;
  $("class").hidden = $("footer").hidden = $("title").hidden = home;
  document.body.classList.toggle("at-home", home);
  if (home) $("go-home").setAttribute("aria-current", "page");
  else $("go-home").removeAttribute("aria-current");
  if (home) $("home").append($("langs"), $("go-home"));
  else $("ai-on").after($("langs"), $("go-home"));
  window.scrollTo(0, 0);
  drawHome();
  fit();
}
function goHome() {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  endTour();
  endTrial();
  loadWeek(state.week);
  showHome(true);
  $("home-title").focus();
}
const again = (n) => (weeks[n].ended ? 0 : undefined); // 끝까지 들은 강의는 처음부터 연다
function goLecture() {
  loadWeek(state.week, again(state.week));
  showHome(false);
  $("start").focus();
}
// 1주차 3번째 문장과 그 화면 설명을 바로 들려준다. 옆자리 AI와 화면 설명은 체험하는 동안만 켠다
function startTrial() {
  trial = structuredClone({ state, weeks });
  state.on = state.screen = true;
  open = folded = false;
  loadWeek(1, 2);
  showHome(false);
  goTo(2, true);
  $("play").focus({ preventScroll: true });
}
function endTrial() {
  if (!trial) return;
  hush();
  Object.assign(state, trial.state);
  Object.assign(weeks, trial.weeks);
  trial = null;
}
const readHome = () => (speaking ? hush() : say([t("homeTitle"), t("homeLead"), ...HOME.map((name, i) => [`${i + 1}번. ${name()[0]}. ${HOME_WHAT[i]()[0]}`]), t("homeTip"), t("homeFoot")].map((words) => ["ai", words[0]])));

/* ---------- 처음 안내: 누를 곳을 하나씩 ---------- */

let tour = 0; // 1~3은 안내 순서, 4는 마지막 인사, 0은 안내 없음
let tourWasOn = false; // 안내를 시작할 때 옆자리 AI가 켜져 있었는가
let praise = false; // [쉽게] 설명 다음에 마지막 인사를 읽는다
let tourTimer = 0;
const TOUR = [null, "ai-on", "start", "easy"];
function startTour() {
  tourWasOn = keepLang = state.on;
  loadWeek(1, again(1));
  state.on = false;
  open = folded = false;
  showHome(false);
  drawHelps();
  draw();
  tour = -1;
  tourStep();
}
function drawTour() {
  $("tour").hidden = !tour;
  TOUR.forEach((id, i) => { if (id) $(id).classList.toggle("aim", i === tour); });
  if (tour > 0) $("tour-text").replaceChildren(...both(t(`tour${tour}`).map((w) => (tour < 4 ? `${tour}/3 ${w}` : w))), ...unreviewed());
}
// 버튼을 눌러 다음 차례가 되었으면 그 안내로 바꾸고 읽는다
function tourStep() {
  const step = !state.on ? 1 : begun ? 3 : 2;
  if (!tour || tour === 4 || tour === step) return;
  tour = step;
  if (state.on) keepLang = false;
  drawTour();
  fit();
  $(TOUR[step]).focus({ preventScroll: true });
  announce(t(`tour${step}`)[0].replace(/[[\]]/g, ""));
}
// 인사를 다 읽고 조금 있다가 닫는다
function finishTour() {
  tour = 4;
  praise = true;
  drawTour();
  let quiet = 0;
  tourTimer = setInterval(() => { quiet = speaking ? 0 : quiet + 1; if (quiet > 4) endTour(); }, 1000);
}
function endTour() {
  if (!tour) return;
  const focused = $("tour").contains(document.activeElement);
  const talking = speaking && !explaining;
  clearInterval(tourTimer);
  tour = 0;
  praise = keepLang = false;
  if (tourWasOn && !state.on) { state.on = true; save(); }
  drawTour();
  drawHelps();
  if (!talking) draw();
  else if (comeBack) run();
  else pause();
  if (focused) (begun ? $("play") : $("start")).focus();
}

/* ---------- 버튼과 키보드 ---------- */

const HOME_DO = [goLecture, startTour, startTrial];
HOME_DO.forEach((act, i) => { $(`home-${i + 1}`).onclick = act; });
$("go-home").onclick = goHome;
$("tour-off").onclick = endTour;

weekButtons.forEach((b, i) => { b.onclick = () => openWeek(i + 1); });
testButton.onclick = openTest;

$("ai-on").onclick = () => turnOn(false);
$("ai-off").onclick = turnOff;
$("lang-en").onclick = () => pressLang(1);
$("lang-vi").onclick = () => pressLang(2);
$("play").onclick = $("start").onclick = toggle;
$("prev").onclick = goBack;
$("next").onclick = goNext;
$("track").onclick = pressBar;
$("easy").onclick = easy;
$("missed").onclick = missed;
$("ask").onclick = ask;
$("look").onclick = look;
$("change").onclick = () => openHelps(!open);
$("fold").onclick = () => foldAi(!folded);
$("smaller").onclick = () => resize(-1);
$("larger").onclick = () => resize(1);
$("speed").onclick = () => { state.speed = (state.speed + 1) % SPEEDS.length; video.playbackRate = SPEEDS[state.speed][1]; save(); draw(); };
$("full").hidden = !document.fullscreenEnabled; // 아이폰처럼 안 되는 기기에서는 숨긴다
$("full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : $("room").requestFullscreen()).catch(() => {});
document.addEventListener("fullscreenchange", draw);
$("key-guide").onclick = () => announce(KEY_GUIDE);
$("keys").onclick = () => { touched = Date.now(); state.keys = !state.keys; save(); drawHelps(); if (screenNow() === "after") refresh(); };

const LECTURE_KEYS = { Space: toggle, ArrowLeft: goBack, ArrowRight: goNext };
const AI_KEYS = { KeyE: easy, KeyR: missed, KeyW: look, KeyB: () => pressHelp(1), KeyQ: ask, KeyS: skipAi, KeyH: listenHelp };
const AI_SIGNS = { "+": () => resize(1), "=": () => resize(1), "-": () => resize(-1) };
document.addEventListener("keydown", (e) => {
  if (testBox.open) return testKey(e); // TEST에서는 다른 단축키를 쓰지 않는다
  if (home) { // 첫 화면에서는 1, 2, 3과 Space만 쓴다
    const press = /^(?:Digit|Numpad)([1-3])$/.exec(e.code);
    if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
    if (e.code === "Space" && !(e.target instanceof HTMLButtonElement)) {
      e.preventDefault();
      if (!e.repeat) readHome();
    } else if (press && !e.repeat) {
      e.preventDefault();
      HOME_DO[press[1] - 1]();
    }
    return;
  }
  if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyA") {
    e.preventDefault();
    if (e.repeat) return;
    if ($("ask-box").open) $("ask-box").close();
    return toggleAi();
  }
  // 버튼에서 Space나 Enter는 그 버튼만 누른다. 꾹 누르고 있어도 한 번만 눌린다
  const target = e.target instanceof HTMLElement ? e.target : document.body;
  if (target.matches("button, summary") && ["Space", "Enter", "NumpadEnter"].includes(e.code)) {
    if (e.repeat) e.preventDefault();
    return;
  }
  // 진행 막대에서는 화살표가 한 문장씩 옮기기만 한다 (막혔던 곳으로 남기지 않는다)
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.code];
  if (target === $("track") && step && !e.ctrlKey && !e.altKey && !e.metaKey) {
    e.preventDefault();
    if (lesson.items[state.at + step]) goTo(state.at + step);
    return;
  }
  if (!state.keys || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || $("ask-box").open) return;
  if (target.matches("textarea, input, select")) return; // 글을 쓰는 동안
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
  const words = t(why).map((w, i) => `${w} ${t(testBox.open ? "asText" : "aiAsText")[i]}`);
  if (home) $("home-note").replaceChildren(...both(t(why)));
  else if (testBox.open) $("test-note").replaceChildren(...both(words));
  else setNote(words);
};
window.addEventListener("pagehide", hush);
window.addEventListener("resize", () => { drawHelps(); fit(); });
if (window.ResizeObserver) new ResizeObserver(() => fit()).observe($("ai")); // 옆자리 AI 창 높이가 바뀌면 강의 자리도 바뀐다
if (synth) { synth.cancel(); synth.getVoices(); }
$("slide").prepend(video);
video.src = lesson.video;
video.defaultPlaybackRate = SPEEDS[state.speed][1];
video.addEventListener("loadedmetadata", drawBar);
drawWeeks();
if (sheet()) open = false; // 휴대폰에서 다시 열었을 때는 창을 버튼 높이로 둔다
openLesson();
showHome(true);
started = true;
