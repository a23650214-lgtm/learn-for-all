"use strict";
// 강의 사각지대 검사기: 화면 1 강의 넣기, 2 막히는 곳 찾기, 3 AI 제안 확인하기, 4 화면 끄고 들어보기
// 학생용 파일은 checker-student.js가 만든다.
// 강의 글은 언제나 글자로만 넣는다(textContent). HTML로 읽지 않는다.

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
const button = (text, onclick, props = {}) => el("button", { type: "button", textContent: text, onclick, ...props });

const input = { title: "", text: "", notes: "", minutes: 3 };
let work = null; // 검사 결과. 아직 검사하지 않았으면 null
let step = 1;

/* ---------- 검사 상태 ---------- */

// unit: 문장 하나. n은 문장 번호, 정리하는 말을 넣은 자리는 after가 있다.
// item: 막히는 곳 하나. status는 open(남음), fixed(고침), ignored(문제없음)
function startWork() {
  const units = splitSentences(input.text).map((text, i) => ({ id: `s${i + 1}`, n: i + 1, before: text, text }));
  const isExample = input.text.trim() === EXAMPLE.text && input.notes.trim() === EXAMPLE.notes;
  work = { units, items: [], minutes: input.minutes, title: input.title, isExample };
  recheck();
}

// 고친 말까지 규칙으로 다시 검사해서 남은 곳을 맞춘다
function recheck() {
  const found = inspect(work.units, work.minutes);
  const words = found.filter((f) => f.reason !== "긴 설명");
  for (const item of work.items) {
    if (item.reason === "긴 설명" || item.status === "ignored") continue;
    item.found = words.find((f) => f.id === item.id && f.reason === item.reason);
    item.status = item.found ? "open" : "fixed";
  }
  // "긴 설명"은 앞 문장을 고치면 걸리는 자리가 밀리므로, 문장 번호가 아니라 순서로 짝을 맞춘다
  const ignored = work.items.filter((i) => i.reason === "긴 설명" && i.status === "ignored").length;
  const longs = found.filter((f) => f.reason === "긴 설명").slice(ignored);
  for (const item of work.items) {
    if (item.reason !== "긴 설명" || item.status !== "open") continue;
    item.found = longs.shift();
    if (!item.found) item.status = "fixed";
  }
  const known = (f) => work.items.some((i) => i.id === f.id && i.reason === f.reason);
  for (const f of found) {
    if (f.reason === "긴 설명" ? longs.includes(f) : !known(f)) {
      work.items.push({ id: f.id, reason: f.reason, status: "open", found: f });
    }
  }
}

const unitOf = (id) => work.units.find((u) => u.id === id);
const nameOf = (unit) => (unit.n ? `${unit.n}번 문장` : `${unit.after}번 뒤에 넣은 말`);
const count = (status) => work.items.filter((i) => i.status === status).length;
const suggestionFor = (item) =>
  (work.isExample && EXAMPLE.suggestions.find((s) => `s${s.n}` === item.id && s.reason === item.reason)) || null;

// "긴 설명"은 문장을 바꾸지 않고, 걸린 문장 앞에 정리하는 말을 넣는다
function insertAfter(item) {
  const suggestion = suggestionFor(item);
  if (suggestion) return suggestion.after;
  const unit = unitOf(item.found.id);
  return unit.n ? unit.n - 1 : unit.after;
}

function applyFix(item, text) {
  if (item.reason === "긴 설명") {
    const after = insertAfter(item);
    const old = work.units.find((u) => u.after === after);
    if (old) old.text = text;
    else {
      const at = work.units.findIndex((u) => u.n === after) + 1;
      work.units.splice(at, 0, { id: `after${after}`, after, before: "", text });
    }
  } else {
    unitOf(item.id).text = text;
  }
  recheck();
}

/* ---------- 화면 바꾸기 ---------- */

function show(next) {
  step = next;
  const names = ["강의 넣기", "찾기", "확인", "학생용 수업"];
  $("steps").replaceChildren(...names.map((name, i) => {
    const n = i + 1;
    const label = `${n} ${name}`;
    const li = el("li");
    if (n === step) li.append(el("span", { textContent: label, "aria-current": "step" }));
    else if (n === 1 || (n === 2 && work) || (n === 3 && work && work.items.length) || (n === 4 && work && !count("open"))) li.append(button(label, () => show(n)));
    else li.append(el("span", { textContent: label }));
    return li;
  }));
  $("screen").replaceChildren(...[drawInput, drawFind, drawReview, drawStudent][step - 1]());
  $("screen").querySelector("h1").focus();
  window.scrollTo(0, 0);
}
const heading = (text) => el("h1", { textContent: text, tabIndex: -1 });

/* ---------- 화면 1. 강의 넣기 ---------- */

function drawInput() {
  const field = (id, label, node, key) => {
    node.id = id;
    node.value = input[key];
    node.oninput = () => { input[key] = node.value; };
    return el("div", { className: "field" }, el("label", { htmlFor: id, textContent: label }), node);
  };
  const error = el("p", { id: "error", className: "error", role: "alert" });
  const text = el("textarea", { rows: 7, required: true, "aria-describedby": "error" });
  const minutes = el("fieldset", {}, el("legend", { textContent: "쉬어 갈 간격" }),
    ...[1, 3, 5].map((m) => el("label", {},
      el("input", { type: "radio", name: "minutes", value: m, checked: input.minutes === m, onchange: () => { input.minutes = m; } }),
      ` ${m}분`)));

  const fill = () => {
    if ((input.title || input.text || input.notes) && !isExampleNow() && !confirm("지금 적은 내용을 지우고 예시 강의를 넣을까요?")) return;
    Object.assign(input, { title: EXAMPLE.title, text: EXAMPLE.text, notes: EXAMPLE.notes, minutes: EXAMPLE.minutes });
    show(1);
    $("find").focus();
  };
  const find = () => {
    if (!input.text.trim()) {
      error.textContent = "강의에서 하는 말을 넣어 주세요";
      text.setAttribute("aria-invalid", "true");
      text.focus();
      return;
    }
    if (work && work.items.some((i) => i.status !== "open") && !confirm("다시 검사하면 지금까지 고친 것이 지워져요. 다시 검사할까요?")) return;
    startWork();
    show(2);
  };

  return [
    heading("강의 넣기"),
    field("title", "강의 제목", el("input", { type: "text" }), "title"),
    field("text", "강의에서 하는 말 (필수)", text, "text"),
    error,
    field("notes", "화면이나 소리로 나온 내용 (선택)", el("textarea", { rows: 4 }), "notes"),
    minutes,
    el("p", { className: "guide", textContent: "학생 이름과 허락받지 않은 자료는 넣지 마세요" }),
    el("div", { className: "buttons" },
      button("예시 강의 넣기", fill),
      button("막히는 곳 찾기", find, { id: "find", className: "main" })),
  ];
}
const isExampleNow = () => ["title", "text", "notes"].every((k) => input[k] === EXAMPLE[k]);

/* ---------- 화면 2. 막히는 곳 찾기 ---------- */

// 겹치는 표시를 하나로 합쳐 노란 바탕으로 그린다
function marked(text, items) {
  const marks = items.flatMap((i) => i.found.marks).sort((a, b) => a[0] - b[0]);
  const out = [];
  let at = 0;
  for (const [start, end] of marks) {
    if (end <= at) continue;
    const from = Math.max(at, start);
    if (from > at) out.push(text.slice(at, from));
    out.push(el("mark", { textContent: text.slice(from, end) }));
    at = end;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

// 받침이 있으면 "이", 없으면 "가". 영어 약어는 읽는 법을 알 수 없어 "이(가)"로 쓴다
function withParticle(word) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  const particle = code < 0 || code > 11171 ? "이(가)" : code % 28 ? "이" : "가";
  return `“${word}”${particle}`;
}
function whyText(item) {
  const { reason, found } = item;
  if (reason === "긴 문장") return `한 문장이 ${found.size}자예요. 60자를 넘으면 따라가기 어려워요.`;
  if (reason === "긴 설명") return `“정리하면”이나 “여기까지” 없이 ${work.minutes}분(${work.minutes * CHARS_PER_MINUTE}자)만큼 설명이 이어졌어요.`;
  const text = unitOf(found.id).text;
  const words = found.marks.map(([s, e]) => text.slice(s, e));
  const word = words.find((w) => /^이[거게걸]$/.test(w)) || words[0];
  const who = {
    "안 보임": "소리로만 듣는 학생은",
    "색 구분": "색을 구분하기 어려운 학생은",
    "안 들림": "소리를 켤 수 없는 학생은",
    "어려운 말": "처음 배우는 학생은",
  }[reason];
  return `${who} ${withParticle(word)} 무엇인지 알 수 없어요.`;
}

function counts() {
  return el("p", { className: "counts", textContent: `막히는 곳 ${count("open")}개 | 고친 곳 ${count("fixed")}개` });
}

function drawFind() {
  const open = work.items.filter((i) => i.status === "open");
  const rows = work.units.map((unit) => ({ unit, items: open.filter((i) => i.id === unit.id) })).filter((r) => r.items.length);
  const list = el("ul", { className: "sentences" }, ...rows.map(({ unit, items }) => {
    // 긴 설명이 다른 문장으로 밀렸으면 이 문장 전체를 표시한다
    const shown = items.map((i) => (i.found.id === unit.id ? i : { ...i, found: { marks: [[0, unit.text.length]] } }));
    const detail = el("div", { id: `why-${unit.id}`, className: "why", hidden: true },
      el("h2", { textContent: `${nameOf(unit)}이 막히는 이유` }),
      ...items.flatMap((i) => [
        el("p", { className: "tag", textContent: `[${i.reason}]` }),
        el("p", { textContent: whyText(i) }),
        el("p", { textContent: `이런 분에게 생겨요: ${REASONS[i.reason].who}` }),
        el("p", { textContent: REASONS[i.reason].ask }),
      ]));
    const row = el("button", { type: "button", className: "sentence", "aria-expanded": "false", "aria-controls": detail.id },
      unit.n ? `${unit.n}. ` : `(${unit.after}번 뒤) `, ...marked(unit.text, shown), " ",
      el("strong", { textContent: items.map((i) => `[${i.reason}]`).join(" ") }));
    row.onclick = () => {
      detail.hidden = !detail.hidden;
      row.setAttribute("aria-expanded", String(!detail.hidden));
    };
    return el("li", {}, row, detail);
  }));
  return [
    heading("막히는 곳 찾기"),
    counts(),
    rows.length ? list : el("p", { textContent: work.items.length ? "남은 곳이 없어요." : "규칙으로 찾은 막히는 곳이 없어요." }),
    el("div", { className: "buttons" },
      button("화면 끄고 들어보기", openDark),
      ...(open.length ? [button("AI 제안 받기", () => show(3), { className: "main" })] : [toStudent()])),
  ];
}

/* ---------- 화면 3. AI 제안 확인하기 ---------- */

const FROM_NOTES = ["안 보임", "색 구분", "안 들림"]; // 화면 내용을 보고 만든 제안에만 근거를 쓴다

function drawReview() {
  const order = (i) => work.units.findIndex((u) => u.id === i.id);
  const items = [...work.items].sort((a, b) => order(a) - order(b));
  const item = items.find((i) => i.status === "open");
  if (!item) {
    return [
      heading("AI 제안 확인하기"),
      el("p", { className: "counts", textContent: `남은 곳 0개 | 고친 곳 ${count("fixed")}개 | 문제없음 ${count("ignored")}개` }),
      el("p", { textContent: "모두 확인했어요. 이제 학생용 파일에 들어갈 내용을 확인해 주세요." }),
      el("div", { className: "buttons" }, button("화면 끄고 들어보기", openDark), toStudent()),
    ];
  }

  const unit = unitOf(item.id);
  const suggestion = suggestionFor(item);
  const isInsert = item.reason === "긴 설명";
  const place = isInsert ? `${insertAfter(item)}번 뒤에 넣기` : "";
  const message = el("p", { className: "error", role: "alert" });
  const label = el("h2", { id: "fix-label", textContent: "AI 제안 (확인 전)" });
  const box = el("div", { className: suggestion ? "box suggestion" : "box" },
    suggestion ? suggestion.fix : "아직 AI 제안이 없어요. 직접 고치거나 문제없음을 고를 수 있어요.");
  let editor = null;

  const use = (text, focus) => {
    const clean = text.trim();
    if (!clean) {
      message.textContent = "고친 말을 적어 주세요";
      focus.focus();
      return;
    }
    const left = clean.match(/\[\s*교수님\s*확인[^\]]*\]?/);
    if (left) {
      const where = isInsert ? `${insertAfter(item)}번 뒤에 넣을 말` : nameOf(unit);
      message.textContent = `${where}에 “${left[0]}”이 남아 있어요. 내용을 채워야 다음으로 갈 수 있어요.`;
      focus.focus();
      return;
    }
    const before = new Set(work.items.filter((i) => i.status === "open"));
    applyFix(item, clean);
    const extra = work.items.filter((i) => i.status === "open" && (i === item || !before.has(i)));
    show(3);
    if (extra.length) {
      $("screen").querySelector("[role=alert]").textContent =
        `고친 말을 넣었지만 아직 막히는 곳이 있어요: ${extra.map((i) => `${nameOf(unitOf(i.id))} [${i.reason}]`).join(", ")}`;
    }
  };

  const edit = button("직접 고치기", () => {
    if (editor) return use(editor.value, editor);
    label.textContent = "직접 고친 말";
    editor = el("textarea", { rows: 4, "aria-labelledby": "fix-label", value: suggestion ? suggestion.fix : isInsert ? "" : unit.text });
    box.replaceWith(editor);
    edit.textContent = "고친 말 쓰기";
    editor.focus();
  });
  const accept = button("이 제안 쓰기", () => use(suggestion.fix, accept), { className: "main", disabled: !suggestion });
  const ignore = button("문제없음", () => { item.status = "ignored"; recheck(); show(3); });

  return [
    heading("AI 제안 확인하기"),
    el("p", { className: "counts", textContent: `확인할 문장 ${items.indexOf(item) + 1} / ${items.length}` }),
    el("p", { className: "tag", textContent: `${nameOf(unit)} · ${item.reason}` }),
    el("h2", { textContent: unit.text === unit.before ? "원래 말" : "지금 말" }),
    el("div", { className: "box", textContent: unit.text }),
    label,
    ...(place ? [el("p", { textContent: `(${place})` })] : []),
    box,
    ...(suggestion ? [el("p", { className: "small", textContent: "AI가 미리 만든 예시" })] : []),
    ...(suggestion && FROM_NOTES.includes(item.reason) ? [el("p", { className: "tag", textContent: "근거: 교수님이 적은 “화면 내용”" })] : []),
    message,
    el("div", { className: "buttons" }, accept, edit, ignore),
  ];
}

/* ---------- 학생용 파일 만들기 ---------- */

const toStudent = () => button("학생용 수업 확인하기", () => show(4), { className: "main" });

// 파일에 들어갈 쉬운 말, 말 풀이, 3문제를 교수님이 먼저 본다 (21장: 확인한 뒤에만 쓴다)
function drawStudent() {
  const data = studentData();
  const units = data.parts.flatMap((p) => p.units);
  const easy = units.filter((u) => u.easy);
  const terms = [...new Set(data.parts.flatMap((p) => p.terms))];
  const missing = [!easy.length && "쉬운 말", !terms.length && "말 풀이", !data.questions.length && "3문제"].filter(Boolean);
  const done = el("p", { role: "status" });
  const section = (title, list) => (list.length ? [el("h2", { textContent: title }), ...list] : []);
  const list = (rows) => el("ul", { className: "check" }, ...rows);
  return [
    heading("학생용 수업"),
    el("p", { className: "counts", textContent: `${data.title} | ${data.parts.length}부분` }),
    el("p", { textContent: "학생용 파일에 들어갈 내용이에요. 읽어 보고 파일을 만들어 주세요." }),
    ...(missing.length ? [el("p", { className: "tag", textContent: `이 파일에는 ${missing.join(", ")} 내용이 없어요. 없는 것은 빼고 만들어요.` })] : []),
    ...section("쉬운 말", easy.length ? [list(easy.map((u) => el("li", {},
      el("p", { textContent: `${u.n ? `${u.n}번 문장` : `${u.after}번 뒤에 넣은 말`}: ${u.text.join(" ")}` }),
      el("p", { className: "tag", textContent: `쉬운 말: ${u.easy.join(" ")}` }))))] : []),
    ...section("말 풀이", terms.length ? [list(terms.map((t) => el("li", { textContent: `${t.term}: ${t.mean}` })))] : []),
    ...section("3문제", data.questions.length ? [list(data.questions.map((q, i) => el("li", {},
      el("p", { className: "tag", textContent: `${i + 1}. ${q.q}` }),
      ...q.options.map((o, k) => el("p", { textContent: `${k + 1}) ${o}${k === q.answer ? " [정답]" : ""}` })),
      el("p", { textContent: `해설: ${q.why}` }))))] : []),
    ...(work.isExample ? [el("p", { className: "small", textContent: "AI가 미리 만든 예시" })] : []),
    el("div", { className: "buttons" }, button("학생용 파일 만들기", () => {
      done.textContent = `“${downloadStudentFile()}” 파일을 만들었어요. 받은 파일을 열어 확인해 보세요.`;
    }, { className: "main" })),
    done,
  ];
}

/* ---------- 화면 4. 화면 끄고 들어보기 ---------- */

const synth = window.speechSynthesis;
const NO_VOICE = "이 기기에는 한국어 음성이 없어요";
let playing = 0; // 새로 읽거나 멈추면 바뀐다. 예전 읽기가 이어지지 않게 한다
let speech = null; // 읽는 중에 브라우저가 지우지 않게 잡아 둔다
let sentences = [];
let now = 0;
let noVoice = false;

const koreanVoice = () => synth && synth.getVoices().find((v) => /^ko([-_]|$)/i.test(v.lang));
// 음성 목록은 늦게 준비될 수 있어서 잠깐 기다린다
function whenVoice(done) {
  if (!synth || koreanVoice()) return done(koreanVoice());
  let finished = false;
  const finish = () => {
    if (finished || (!koreanVoice() && Date.now() < until)) return;
    finished = true;
    clearTimeout(timer);
    synth.removeEventListener("voiceschanged", finish);
    done(koreanVoice());
  };
  const until = Date.now() + 1500;
  const timer = setTimeout(finish, 1550);
  synth.addEventListener("voiceschanged", finish);
}

function drawDarkText() {
  $("dark-text").textContent = noVoice ? sentences.join("\n") : sentences.length ? `“${sentences[now]}”` : "";
}
function showDarkText(on) {
  $("dark-text").hidden = !on;
  $("dark-show").setAttribute("aria-pressed", String(on));
}
function stopDark() {
  playing += 1;
  if (synth) synth.cancel();
}

function listen(which) {
  stopDark();
  const mine = playing;
  sentences = work.units.map((u) => u[which]).filter(Boolean).flatMap(splitSentences);
  now = 0;
  noVoice = false;
  const changed = work.units.some((u) => u.text !== u.before);
  const title = which === "before" ? "고치기 전 강의예요." : changed ? "고친 후 강의예요." : "아직 고친 말이 없어서 고치기 전과 같아요.";
  $("dark-note").textContent = title;
  drawDarkText();
  const fallBack = (reason) => {
    noVoice = true;
    $("dark-note").textContent = `${reason}. ${title}`;
    drawDarkText();
    showDarkText(true);
  };
  whenVoice((voice) => {
    if (mine !== playing) return;
    if (!voice) return fallBack(NO_VOICE);
    const next = () => {
      if (mine !== playing) return;
      if (now >= sentences.length) {
        now = sentences.length - 1;
        $("dark-note").textContent = "끝까지 읽었어요.";
        return;
      }
      drawDarkText();
      speech = new SpeechSynthesisUtterance(sentences[now]);
      speech.voice = voice;
      speech.lang = "ko-KR";
      speech.onend = () => { if (mine === playing) { now += 1; next(); } };
      speech.onerror = () => { if (mine === playing) { stopDark(); fallBack("음성으로 읽지 못했어요"); } };
      synth.speak(speech);
    };
    next();
  });
}

function openDark() {
  showDarkText(false);
  $("dark").showModal(); // 끝나면 브라우저가 눌렀던 버튼으로 초점을 돌려준다
  $("dark-title").focus();
  listen("before");
}
$("dark-show").onclick = () => showDarkText($("dark-text").hidden);
$("dark-before").onclick = () => listen("before");
$("dark-after").onclick = () => listen("text");
$("dark-stop").onclick = () => { stopDark(); $("dark-note").textContent = "멈췄어요."; };
$("dark-end").onclick = () => $("dark").close();
$("dark").onclose = stopDark; // Esc로 닫아도 여기로 온다
window.addEventListener("pagehide", stopDark);

show(1);
