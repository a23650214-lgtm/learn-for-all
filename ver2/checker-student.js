"use strict";
// 학생용 파일 만들기 (설계서 12장, 19장)
// 아래 STUDENT_CSS와 studentApp을 HTML 파일 하나에 모두 담는다. 그래서 studentApp은 바깥 코드를 쓰지 않는다.

const STUDENT_CSS = `
:root { --page: #f6f3ea; --box: #fffdf7; --ink: #16282f; --accent: #0b5563; --on-accent: #fff; --bar: #16282f; --mark: #ffd23f; --on-mark: #16282f; --line: #6f7b7e; }
.dark { --page: #000; --box: #000; --ink: #fff; --accent: #ffe600; --on-accent: #000; --bar: #000; --mark: #ffe600; --on-mark: #000; --line: #fff; color-scheme: dark; }
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html { font-size: 18px; }
html.big { font-size: 27px; }
body { margin: 0; background: var(--page); color: var(--ink); font-family: system-ui, -apple-system, "Segoe UI", "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif; line-height: 1.7; word-break: keep-all; overflow-wrap: anywhere; }
header { padding: 0.5rem 1rem; border-bottom: 1px solid var(--line); background: var(--bar); color: #fff; }
h1, h2 { margin: 0; font-size: 1rem; }
header h1, header h2 { display: inline; }
h2:focus { outline: none; }
main { max-width: 48rem; margin: 0 auto; padding: 1rem; }
p { margin: 0 0 0.75rem; }
.buttons { display: flex; flex-wrap: wrap; gap: 0.75rem; margin: 0 0 1rem; }
button { min-height: 48px; padding: 0.4rem 1.1rem; border: 2px solid var(--accent); background: var(--box); color: var(--accent); font: inherit; font-weight: 700; cursor: pointer; }
button[aria-pressed="true"], button.main { background: var(--accent); color: var(--on-accent); }
:focus-visible, input:focus-visible + span { outline: 4px solid var(--accent); outline-offset: 2px; }
#text { margin: 0 0 1rem; padding: 0; border: 0; min-width: 0; font-size: 1.15rem; line-height: 1.9; }
#text label { cursor: pointer; }
#text input { position: absolute; opacity: 0; pointer-events: none; }
#text input:checked + span { text-decoration: underline 3px; text-underline-offset: 0.3em; }
.reading { background: var(--mark); color: var(--on-mark); font-weight: 700; }
.terms { margin: 0 0 1rem; padding: 0.6rem 0.75rem; border: 1px solid var(--line); background: var(--box); }
.terms p { margin: 0; }
.options { display: grid; gap: 0.75rem; margin-bottom: 1rem; }
.options button { text-align: start; }
.question { font-size: 1.15rem; font-weight: 700; }
#result:not(:empty) { padding: 0.6rem 0.75rem; border: 2px solid var(--accent); background: var(--box); }
#result p { margin: 0; }
textarea { width: 100%; font: inherit; }
`;

function studentApp(DATA) {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const el = (tag, props, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };
  const parts = DATA.parts;
  const questions = DATA.questions;
  const last = parts.length + questions.length; // 문제까지 끝낸 자리
  let pos = 0; // 0부터 부분, 그다음 문제
  let easy = false;
  let picked = null; // 고른 문장
  let lines = []; // 소리로 읽을 줄 [{ text, node }]

  /* 이어서 하기: 자리만 이 기기에 저장한다 */
  const save = () => {
    try {
      if (pos >= last) localStorage.removeItem(DATA.key);
      else localStorage.setItem(DATA.key, String(pos));
    } catch { $("saved").textContent = "이 브라우저에서는 이어서 하기가 안 돼요. 수업은 계속할 수 있어요."; }
  };
  const load = () => {
    try {
      const old = Number(localStorage.getItem(DATA.key));
      return Number.isInteger(old) && old > 0 && old < last ? old : 0;
    } catch { return 0; }
  };

  /* 듣기 */
  const synth = window.speechSynthesis;
  let listening = false;
  let slow = false;
  let at = 0;
  let token = 0;
  let speech = null;
  const korean = () => synth && synth.getVoices().find((v) => /^ko([-_]|$)/i.test(v.lang));
  const mark = (node) => {
    for (const old of document.querySelectorAll(".reading")) old.classList.remove("reading");
    if (node) node.classList.add("reading");
  };
  const hush = () => {
    token += 1;
    if (synth) synth.cancel();
    mark(null);
  };
  const setListening = (on) => {
    listening = on;
    $("listen").setAttribute("aria-pressed", String(on));
  };
  const read = () => {
    hush();
    const mine = token;
    const fail = (why) => { hush(); setListening(false); $("note").textContent = why; };
    const next = () => {
      if (mine !== token) return;
      if (at >= lines.length) { at = 0; mark(null); setListening(false); return; }
      mark(lines[at].node);
      speech = new SpeechSynthesisUtterance(lines[at].text);
      speech.voice = korean();
      speech.lang = "ko-KR";
      speech.rate = slow ? 0.7 : 1;
      speech.onend = () => { if (mine === token) { at += 1; next(); } };
      speech.onerror = () => { if (mine === token) fail("음성으로 읽지 못했어요. 글로 볼 수 있어요."); };
      synth.speak(speech);
    };
    if (korean()) return next();
    // 음성 목록은 늦게 준비될 수 있어서 잠깐 기다린다
    setTimeout(() => {
      if (mine !== token) return;
      if (korean()) next();
      else fail("이 기기에는 한국어 음성이 없어요. 글로 볼 수 있어요.");
    }, synth ? 1500 : 0);
  };
  const start = (from) => {
    if (!lines.length) return;
    at = from;
    $("note").textContent = "";
    $("player").hidden = false;
    setListening(true);
    read();
  };

  /* 화면 */
  const nameOf = (u) => (u.n ? `${u.n}번 문장` : `${u.after}번 문장 뒤의 정리하는 말`);

  function drawPart(part) {
    lines = [];
    $("text").replaceChildren(...part.units.flatMap((u) => {
      const radio = el("input", { type: "radio", name: "sentence", checked: picked === u });
      radio.onchange = () => { picked = u; $("note").textContent = `${nameOf(u)}을 골랐어요.`; };
      const body = el("span", {}, ...(easy && u.easy ? u.easy : u.text).flatMap((text) => {
        const node = el("span", { textContent: text });
        lines.push({ text, node });
        return [node, " "];
      }));
      return [el("label", {}, radio, body), " "];
    }));
    $("terms").replaceChildren(...part.terms.map((t, i) =>
      el("p", {}, ...(i ? [] : [el("strong", { textContent: "말 풀이 " })]), `${t.term}: ${t.mean}`)));
  }

  function drawQuestion(q) {
    const ask = el("p", { className: "question", textContent: q.q });
    const buttons = q.options.map((text, i) => {
      const b = el("button", { type: "button", textContent: `${i + 1}. ${text}`, onclick: () => answer(i) });
      b.setAttribute("aria-pressed", "false");
      return b;
    });
    $("quiz").replaceChildren(ask, el("div", { className: "options" }, ...buttons));
    lines = [{ text: q.q, node: ask }, ...q.options.map((text, i) => ({ text: `${i + 1}번. ${text}`, node: buttons[i] }))];
  }

  function answer(i) {
    const q = questions[pos - parts.length];
    [...$("quiz").querySelectorAll("button")].forEach((b, k) => b.setAttribute("aria-pressed", String(k === i)));
    const right = i === q.answer;
    const head = el("p", {}, el("strong", { textContent: right ? "정답이에요." : `아니에요. 정답은 ${q.answer + 1}번이에요.` }));
    const why = el("p", { textContent: q.why });
    $("result").replaceChildren(head, why);
    lines = [{ text: head.textContent, node: head }, { text: q.why, node: why }];
    at = 0;
    if (heard) start(0);
  }
  let heard = false; // 듣기를 켠 학생에게는 다음 화면과 해설도 이어서 읽어 준다

  function draw(focus) {
    hush();
    setListening(false);
    at = 0;
    picked = null;
    const part = parts[pos];
    const q = questions[pos - parts.length];
    $("place").textContent = part ? `${pos + 1}부분 / ${parts.length}부분` : q ? `문제 ${pos - parts.length + 1} / ${questions.length}` : "마침";
    for (const id of ["text", "stuck"]) $(id).hidden = !part;
    $("terms").hidden = !part || !part.terms.length;
    $("quiz").hidden = Boolean(part);
    $("easy").hidden = !DATA.hasEasy || !part;
    for (const id of ["note", "result", "saved"]) $(id).replaceChildren();
    $("copied").replaceChildren();
    if (part) drawPart(part);
    else if (q) drawQuestion(q);
    else {
      const done = el("p", { className: "question", textContent: questions.length ? `${questions.length}문제를 모두 풀었어요.` : "수업을 마쳤어요." });
      $("quiz").replaceChildren(done);
      lines = [{ text: done.textContent, node: done }];
    }
    $("prev").hidden = pos === 0;
    $("next").hidden = pos >= last;
    $("next").textContent = pos + 1 < parts.length ? "다음 부분" : pos + 1 === last ? "마치기" : pos < parts.length ? "문제 풀기" : "다음 문제";
    if (focus) { $("place").focus(); window.scrollTo(0, 0); }
  }
  const go = (to) => {
    pos = to;
    draw(true);
    save();
    if (heard) start(0);
  };

  $("listen").onclick = () => {
    if (listening) return;
    heard = true;
    start(at);
  };
  $("stop").onclick = () => { heard = false; hush(); setListening(false); $("note").textContent = "멈췄어요. [듣기]를 누르면 이어서 들어요."; };
  $("again").onclick = () => { heard = true; start(0); };
  $("slow").onclick = () => {
    slow = !slow;
    $("slow").setAttribute("aria-pressed", String(slow));
    if (listening) read();
  };
  const toggle = (id, name) => {
    $(id).onclick = () => $(id).setAttribute("aria-pressed", String(document.documentElement.classList.toggle(name)));
  };
  toggle("big", "big");
  toggle("dark", "dark");
  $("easy").onclick = () => {
    easy = !easy;
    $("easy").setAttribute("aria-pressed", String(easy));
    const again = listening;
    hush();
    at = 0;
    drawPart(parts[pos]);
    $("note").textContent = easy ? "쉬운 말로 바꿨어요. 쉬운 말이 없는 문장은 그대로 보여요." : "";
    if (again) start(0);
  };
  $("prev").onclick = () => go(pos - 1);
  $("next").onclick = () => go(pos + 1);

  $("stuck").onclick = async () => {
    $("copied").replaceChildren();
    if (!picked) {
      $("note").textContent = "이해가 안 되는 문장을 먼저 눌러 주세요.";
      return;
    }
    const message = `[${DATA.title}] ${nameOf(picked)}이 이해가 안 돼요.`;
    try {
      await navigator.clipboard.writeText(message);
      $("note").textContent = `복사했어요. 교수님께 붙여넣어 보내세요: ${message}`;
    } catch {
      const box = el("textarea", { value: message, readOnly: true, rows: 2 });
      box.setAttribute("aria-label", "교수님께 보낼 말");
      $("copied").replaceChildren(box);
      box.focus();
      box.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch { /* 아래에서 직접 복사하라고 알린다 */ }
      $("note").textContent = ok ? "복사했어요. 교수님께 붙여넣어 보내세요." : "아래 글을 직접 복사해서 교수님께 보내세요.";
    }
  };

  // 숫자 1·2·3 키로 답하기
  document.addEventListener("keydown", (e) => {
    const q = questions[pos - parts.length];
    if (!q || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const i = ["1", "2", "3"].indexOf(e.key);
    if (i >= 0 && i < q.options.length) answer(i);
  });
  window.addEventListener("pagehide", hush);

  pos = load();
  draw(false);
  if (pos) $("saved").textContent = "지난번에 하던 곳부터 이어서 해요.";
}

// 쉬운 말은 받은 제안에만 있다. 직접 고친 문장에는 맞지 않을 수 있어 넣지 않는다.
// 정리하는 말은 AI 답 형식(15장)에 쉬운 말이 없어서, 예시 강의에만 있다.
const easyFor = (u) => work.answer.suggestions.find((s) => (s.easy || s.reason !== "긴 설명")
  && s.fix === u.text && (s.after === undefined ? s.n === u.n : s.after === u.after));

// 교수님이 확인한 내용만 모은다
function studentData() {
  const { terms, questions } = work.answer;
  const parts = [{ units: [] }];
  work.units.forEach((u, i) => {
    const s = easyFor(u);
    parts[parts.length - 1].units.push({ n: u.n, after: u.after, text: splitSentences(u.text), easy: s ? splitSentences(s.easy) : null });
    // 정리하는 문장에서 한 부분이 끝난다
    if (RESET.test(u.text) && i < work.units.length - 1) parts.push({ units: [] });
  });
  for (const part of parts) {
    const text = part.units.flatMap((u) => u.text).join(" ");
    part.terms = terms.filter((t) => t.term.split(/[()]/).some((word) => word && text.includes(word)));
  }
  const data = {
    title: work.title.trim() || "학생용 수업",
    parts,
    questions,
    hasEasy: parts.some((p) => p.units.some((u) => u.easy)),
  };
  // 내용이 다르면 다른 수업으로 보고 이어서 하기를 따로 저장한다
  let hash = 0;
  for (const c of JSON.stringify(data)) hash = (hash * 31 + c.codePointAt(0)) >>> 0;
  data.key = `lecture-checker-student:${hash.toString(36)}`;
  return data;
}

function studentHtml(data) {
  // 강의 글에 </script>가 있어도 코드로 읽히지 않게 <를 바꿔 적는다
  const json = JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const plain = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${plain(data.title)}</title>
<style>${STUDENT_CSS}</style>
</head>
<body>
<header><h1>${plain(data.title)}</h1> | <h2 id="place" tabindex="-1"></h2></header>
<main>
<p id="saved" role="status"></p>
<div class="buttons">
<button type="button" id="listen" aria-pressed="false">듣기</button>
<button type="button" id="big" aria-pressed="false">큰 글자</button>
<button type="button" id="dark" aria-pressed="false">진한 화면</button>
<button type="button" id="easy" aria-pressed="false">쉬운 말</button>
</div>
<div class="buttons" id="player" hidden>
<button type="button" id="stop">멈춤</button>
<button type="button" id="again">다시</button>
<button type="button" id="slow" aria-pressed="false">느리게</button>
</div>
<fieldset id="text" aria-label="강의 글. 이해가 안 되는 문장을 고를 수 있어요"></fieldset>
<div class="terms" id="terms"></div>
<div id="quiz"></div>
<div id="result" role="status"></div>
<p id="note" role="status"></p>
<div id="copied"></div>
<div class="buttons"><button type="button" id="stuck">이해가 안 돼요</button></div>
<div class="buttons">
<button type="button" id="prev">이전</button>
<button type="button" id="next" class="main">다음 부분</button>
</div>
</main>
<script>(${studentApp})(${json});</script>
</body>
</html>
`;
}

function downloadStudentFile() {
  const data = studentData();
  const url = URL.createObjectURL(new Blob([studentHtml(data)], { type: "text/html" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `학생용_${data.title.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_").slice(0, 60)}.html`;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return link.download;
}
