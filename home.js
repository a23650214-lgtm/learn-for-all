/* 옆자리 AI: 들어가는 화면과 내 강의실.
   app.js 다음에 불러온다. app.js의 상태(state)와 함수(say, openWeek ...)를 그대로 쓴다.
   여기서 고른 도움은 내 강의실을 거쳐 강의까지 이어진다 */
"use strict";
(() => {
  const W = {
    ai: ["옆자리 AI", "AI next to you", "AI cạnh bạn"],
    demo: ["온라인 강의실(시범)", "Online class (demo)", "Lớp học online (thử)"],
    hello: ["강의 들으러 오셨어요?", "Here for a lecture?", "Bạn đến học à?"],
    hello2: ["들어가는 길부터 끝날 때까지 옆에서 도와드릴게요.", "I'll help you from here until the end.", "Tôi sẽ giúp bạn từ đây đến cuối."],
    need: ["어떤 도움이 필요하세요?", "What help do you need?", "Bạn cần giúp gì?"],
    needSub: ["필요한 것만 누르세요. 여러 개도 되고, 안 골라도 돼요.", "Press what you need. More than one is fine, or none.", "Nhấn những gì bạn cần. Có thể chọn nhiều hoặc không chọn."],
    enter: ["다 골랐어요. 로그인하러 가기", "Done. Go to log in", "Xong. Đi đăng nhập"],
    login: ["로그인", "Log in", "Đăng nhập"],
    id: ["학번", "Student ID", "Mã số sinh viên"],
    pw: ["비밀번호", "Password", "Mật khẩu"],
    show: ["보기", "Show", "Hiện"],
    hide: ["숨기기", "Hide", "Ẩn"],
    noLogin: ["시범 학번과 비밀번호(1234)가 들어 있어요. 진짜 학번과 비밀번호는 넣지 마세요.", "A demo ID and password (1234) are filled in. Do not type your real ones.", "Mã số và mật khẩu thử (1234) đã có sẵn. Đừng nhập thông tin thật."],
    wrong: ["시범 번호는 1234예요. 다시 넣어 드렸어요. [로그인]을 누르세요.", "The demo number is 1234. I filled it in again. Press Log in.", "Số thử là 1234. Tôi đã điền lại. Hãy nhấn Đăng nhập."],
    ask: ["로그인이 어려우세요?", "Need help logging in?", "Bạn khó đăng nhập?"],
    askWhat: ["옆자리 AI가 여기부터 도와드려요", "AI next to you helps from here", "AI cạnh bạn giúp từ đây"],
    space: ["화면이 안 보이면 Space를 누르세요. 말로 안내해요.", "Can't see the screen? Press Space for a spoken guide.", "Không nhìn thấy màn hình? Nhấn Space để nghe hướng dẫn."],
    back: ["로그인으로 돌아가기", "Back to log in", "Quay lại đăng nhập"],
    c0: ["분홍색 [로그인]을 누르세요.", "Press the pink Log in button.", "Nhấn nút Đăng nhập màu hồng."],
    phone: ["전화로 도움받을 때는 번호만 따라 누르세요. H를 누르면 이 화면을 읽어 드려요.", "On the phone with support? Just press the numbers. Press H to hear this page.", "Khi được hỗ trợ qua điện thoại, chỉ cần nhấn số. Nhấn H để nghe trang này."],
    tryIt: ["30초만 체험해 볼게요", "Try it for 30 seconds", "Thử trong 30 giây"],
    room: ["내 강의실", "My classroom", "Lớp học của tôi"],
    lecture: ["강의", "Lecture", "Bài giảng"],
    door: ["처음", "Start", "Đầu"],
    course: ["작은 카페로 배우는 매출과 남는 돈", "Sales and money left, with a small café", "Doanh thu và tiền còn lại qua quán cà phê nhỏ"],
    cards: ["들을 수 있는 강의", "Lectures you can take", "Bài giảng có thể học"],
    todo: ["이번 주 할 일", "To do this week", "Việc cần làm tuần này"],
    allDone: ["강의를 모두 들었어요!", "You finished all the lectures!", "Bạn đã học hết các bài!"],
    video: ["동영상", "Video", "Video"],
    s0: ["아직 안 들음", "Not started", "Chưa học"],
    s1: ["듣던 중", "In progress", "Đang học"],
    s2: ["다 들음", "Done", "Đã học xong"],
    next: ["다음에 들을 강의예요", "Your next lecture", "Bài tiếp theo của bạn"],
    here: ["여기를 누르세요", "Press here", "Nhấn vào đây"],
    go: ["이 강의 들으러 가기", "Go to this lecture", "Vào bài này"],
    which: ["뭘 들어야 해요?", "Which one first?", "Học bài nào trước?"],
    whichA: ["1주차부터 차례대로 들으면 돼요. 앞 강의를 알아야 다음 강의가 쉬워요. 노란 테두리가 지금 들을 강의예요.", "Start from week 1 and go in order. The yellow border shows your next lecture.", "Hãy học lần lượt từ tuần 1. Khung vàng là bài bạn nên học bây giờ."],
    how: ["어떻게 들어가요?", "How do I start?", "Bắt đầu thế nào?"],
    howA: ["강의 그림을 한 번 누르세요. 강의 화면이 나오면 노란 [강의 시작]을 누르면 돼요.", "Press a lecture card once. Then press the yellow Start button.", "Nhấn vào thẻ bài giảng một lần. Sau đó nhấn nút Bắt đầu màu vàng."],
    read: ["이 화면 읽어 주세요", "Read this page", "Đọc trang này"],
    on: ["켜진 도움", "Help on", "Đang bật"],
    none: ["없음", "none", "không có"],
    change: ["바꾸기", "Change", "Thay đổi"],
    change2: ["누르면 바꿀 수 있어요", "Press to change", "Nhấn để thay đổi"],
    nextUp: ["다음 강의 들으러 가기", "Go to the next lecture", "Vào bài tiếp theo"],
    off: ["옆자리 AI 끄기", "Turn off", "Tắt"],
    week: ["{n}주차", "Week {n}", "Tuần {n}"],
    unrev: ["번역 검토 전", "Translation not checked yet", "Bản dịch chưa kiểm tra"],
    c1: ["노란 [강의 시작]을 누르세요.", "Press the yellow Start button.", "Nhấn nút Bắt đầu màu vàng."],
    c2: ["잘하셨어요! 말이 어려우면 [쉽게]를 누르세요.", "Well done! If it's hard, press Easy words.", "Tốt lắm! Nếu khó hiểu, hãy nhấn Dễ hiểu."],
    c3: ["이렇게 물어보면 돼요. 이제 편하게 들으세요!", "That's how to ask. Enjoy the lecture!", "Cứ hỏi như vậy nhé. Chúc bạn học tốt!"],
    cx: ["안내 그만 보기", "Stop the guide", "Tắt hướng dẫn"],
    tryDone: ["이렇게 옆에서 도와드려요. 다른 버튼도 눌러 보세요!", "This is how I help. Try the other buttons too!", "Tôi giúp bạn như vậy. Hãy thử các nút khác nhé!"],
  };
  // 들어가는 화면에서 고르는 도움. 누르면 state가 바뀌고 강의까지 그대로 간다
  const PICKS = [
    { name: ["화면이 잘 안 보여요", "I can't see the screen well", "Tôi khó nhìn màn hình"], what: ["말로 안내하고 그래프도 설명해요", "Spoken guide and graphs explained", "Hướng dẫn bằng giọng nói"], is: () => state.screen, set: (v) => { state.screen = v; } },
    { name: ["글씨가 작아요", "The text is too small", "Chữ nhỏ quá"], what: ["글씨와 판서를 크게 보여요", "Bigger text and slides", "Phóng to chữ và bảng"], is: () => state.big, set: (v) => { state.big = v; state.size = v ? 3 : 1; } },
    { name: ["소리를 듣기 어려워요", "It's hard to hear", "Tôi khó nghe"], what: ["녹음 소리까지 글로 보여요", "Every sound shown as text", "Mọi âm thanh hiện bằng chữ"], is: () => state.sound, set: (v) => { state.sound = v; } },
    { name: ["English"], tag: "en", what: ["I need English subtitles"], is: () => state.lang === 1, set: (v) => { state.lang = v ? 1 : 0; } },
    { name: ["Tiếng Việt"], tag: "vi", what: ["Tôi cần phụ đề tiếng Việt"], is: () => state.lang === 2, set: (v) => { state.lang = v ? 2 : 0; } },
    { name: ["온라인 강의가 처음이에요", "I'm new to online lectures", "Lần đầu tôi học online"], what: ["누를 곳을 하나씩 알려 드려요", "I'll show you where to press", "Tôi sẽ chỉ chỗ cần nhấn"], is: () => first, set: (v) => { first = v; } },
  ];
  const LENGTH = ["1분 15초", "41초", "41초", "47초"];
  const ART = [
    '<path d="M70 120V84h34v36zM128 120V44h34v76zM56 120h122" />',
    '<path d="M84 34h72v88H84zM96 46h48v18H96zM98 78h8M116 78h8M134 78h8M98 94h8M116 94h8M134 94h8M98 110h8M116 110h26" />',
    '<path d="M52 112l32-34 26 16 30-52 24 40 24-14M52 124h140" />',
    '<path d="M76 66h22l28-22v72l-28-22H76zM142 62q16 18 0 36M158 48q30 32 0 64" />',
  ];
  // 이 두 화면에서는 고른 언어를 크게, 한국어를 작게 보여준다. 강의에서는 한국어가 크고 번역이 작다
  const both = (words) => (lang() && words[lang()] ? [el("span", { lang: LANGS[lang()], textContent: words[lang()] }), el("span", { className: "tr", lang: "ko", textContent: words[0] })] : [words[0]]);
  const el2 = (words) => (lang() ? words[lang()] : words[0]);
  const STORE = "next-seat-home";
  let first = false;
  let known = false;
  try { const saved = JSON.parse(localStorage.getItem(STORE)); known = Boolean(saved); first = Boolean(saved.first); } catch { /* 처음 온 사람 */ }
  // 처음 왔는데 브라우저가 한국어가 아니면 그 언어로 연다. 베트남어가 아니면 영어로 연다
  const mother = (navigator.language || "ko").slice(0, 2);
  if (!known && !state.lang && mother !== "ko") Object.assign(state, { on: true, lang: mother === "vi" ? 2 : 1 });
  const wanted = Number(new URLSearchParams(location.search).get("week")); // 문자로 받은 ?week=2 주소
  let where = "door"; // door(들어가는 화면), room(내 강의실), lecture(강의)
  let answer = null; // 내 강의실에서 물어본 것의 답
  let trial = null; // 30초 체험 전의 상태
  let watching = 0;

  const keep = () => { save(); try { localStorage.setItem(STORE, JSON.stringify({ first })); } catch { /* 저장이 안 되어도 쓸 수 있다 */ } };
  const w = (key, n) => W[key].map((s) => s.replace("{n}", n));
  const txt = (tag, key, props = {}, n) => el(tag, props, ...both(w(key, n)));
  const btn = (key, onclick, props = {}) => el("button", { type: "button", onclick, ...props }, ...both(w(key)));
  const anyHelp = () => state.screen || state.big || state.sound || state.lang > 0 || first;
  const status = (n) => (weeks[n].ended ? 2 : weeks[n].at ? 1 : 0);
  const nextWeek = () => (whole(wanted, 1, 4) && !weeks[wanted].ended ? wanted : [1, 2, 3, 4].find((n) => status(n) === 1) || [1, 2, 3, 4].find((n) => !status(n)));
  const talk = (text) => say([["ai", text]]);

  const home = el("div", { id: "home" });
  const coach = el("div", { id: "coach", hidden: true, role: "status" });
  document.body.append(home, coach);
  const behind = [document.querySelector("header"), $("class"), $("footer")];

  /* ---------- 왼쪽 띠: 내 강의실에서도 강의에서도 같은 자리에 있다 ---------- */
  const rail = el("div", { id: "rail", role: "navigation", "aria-label": "바로 가기" });
  document.body.prepend(rail);
  function drawRail() {
    const item = (key, icon, spot, press) => {
      const b = btn(key, press, { className: icon });
      if (where === spot) b.setAttribute("aria-current", "page");
      return b;
    };
    rail.hidden = where === "door";
    rail.replaceChildren(item("room", "i-room", "room", goRoom), item("lecture", "i-lecture", "lecture", () => goLecture(state.week)), item("door", "i-door", "door", () => goDoor()));
  }

  /* ---------- 언어: 어느 화면에서든 오른쪽 위에 있다 ---------- */
  function langBar() {
    return el("div", { className: "lang-bar", role: "group", "aria-label": "언어 Language Ngôn ngữ" },
      ...[["한국어", "ko"], ["English", "en"], ["Tiếng Việt", "vi"]].map(([name, code], n) => el("button", { type: "button", lang: code, textContent: name, "aria-pressed": String(lang() === n), onclick: () => {
        state.lang = n;
        state.on = n > 0 || anyHelp();
        keep();
        drawHelps();
        answer = null;
        if (where === "room") drawRoom();
        else drawDoor("home-title");
        home.querySelectorAll(".lang-bar button")[n].focus({ preventScroll: true });
      } })));
  }

  /* ---------- 들어가는 화면: 로그인이 먼저 나오고, [옆자리 AI]를 누르면 도움을 고른다 ----------
     아무 데도 로그인하지 않는 시범이다. 네 글자까지만 들어가고, 적은 것은 저장하거나 보내지 않는다 */
  const DEMO = "1234";
  let picking = false;
  function drawDoor(focus) {
    const card = picking ? pickCard() : loginCard();
    home.replaceChildren(el("main", { className: "door" },
      el("div", { className: "hello" },
        el("p", { className: "brand" }, el("img", { src: "logo-icon.svg", alt: "", width: 44, height: 44 }), el("span", {}, ...both(W.ai))),
        el("img", { className: "chair", src: "character-hello.svg", alt: "" }),
        txt("h1", "hello", { tabIndex: -1, id: "home-title" }), txt("p", "hello2"),
        btn("tryIt", trialRun, { className: "try" })), card, langBar()));
    const spot = focus === undefined ? $("home-title") : typeof focus === "number" ? home.querySelectorAll(".pick")[focus] : $(focus);
    spot.focus({ preventScroll: focus === undefined });
  }
  function loginCard() {
    const field = (id, key, type) => {
      const input = el("input", { id, type, value: DEMO, maxLength: 4, inputMode: "numeric", autocomplete: "off", spellcheck: false });
      input.setAttribute("data-lpignore", "true");
      input.onfocus = () => { input.select(); if (guided()) talk(FIELD[id]()); };
      input.oninput = () => { if (state.on && state.screen) talk(input.value ? `${id === "pw" ? "" : `${input.value.at(-1)}. `}${input.value.length}글자 들어갔어요.` : "비었어요."); };
      input.onkeydown = (e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        $(id === "sid" ? "pw" : "login").focus();
      };
      return el("div", { className: "field" }, el("label", { htmlFor: id }, ...both(W[key])), input);
    };
    const pw = field("pw", "pw", "password");
    const eye = btn("show", () => {
      const plain = $("pw").type === "password";
      $("pw").type = plain ? "text" : "password";
      eye.replaceChildren(...both(W[plain ? "hide" : "show"]));
    }, { className: "eye", "aria-label": lang() ? "" : "비밀번호 보기 또는 숨기기" });
    pw.append(eye);
    const go = btn("login", tryLogin, { id: "login" });
    go.onfocus = () => { if (guided()) talk("로그인 버튼이에요. Enter를 누르면 내 강의실로 들어가요."); };
    return el("section", { className: "ticket", "aria-labelledby": "need" },
      txt("p", "demo", { className: "demo" }), txt("h2", "login", { id: "need" }),
      field("sid", "id", "text"), pw, go, el("p", { id: "login-note", role: "alert" }),
      txt("p", "noLogin", { className: "small" }),
      el("button", { type: "button", id: "helper", "aria-keyshortcuts": "Alt+A", onclick: () => openPicks() }, el("img", { src: "logo-icon.svg", alt: "", width: 52, height: 52 }),
        el("span", { className: "pw" }, ...(PICKS.some((p) => p.is() && !p.tag)
          ? [el("b", {}, ...both(W.on)), el("span", { className: "what" }, PICKS.filter((p) => p.is()).map((p) => (p.name.length > 1 ? el2(p.name) : p.name[0])).join(", ")), el("span", { className: "what" }, ...both(W.change2))]
          : [el("b", {}, ...both(W.ask)), el("span", { className: "what" }, ...both(W.askWhat))]))),
      txt("p", "space", { className: "small" }), ...(lang() ? [txt("p", "unrev", { className: "small" })] : []));
  }
  const guided = () => state.on && (state.screen || first);
  const FIELD = {
    sid: () => "학번 칸이에요. 시범 학번이 이미 들어 있어요. Enter를 누르면 비밀번호 칸으로 가요.",
    pw: () => "비밀번호 칸이에요. 시범 비밀번호도 들어 있어요. Enter를 누르면 로그인 버튼으로 가요.",
  };
  function tryLogin() {
    if ($("sid").value === DEMO && $("pw").value === DEMO) return goRoom();
    $("sid").value = $("pw").value = DEMO;
    $("login-note").replaceChildren(...both(W.wrong));
    if (guided()) talk(W.wrong[0]);
  }
  function openPicks(speak) {
    coachOff();
    picking = true;
    drawDoor("need");
    home.scrollTop = 0;
    if (speak || guided()) talk(doorWords());
  }
  function toLogin() {
    picking = false;
    drawDoor(guided() ? "sid" : "login");
    home.scrollTop = 0;
    if (first && state.on) coachOn("c0", $("login"), false);
  }
  function pickCard() {
    const picks = PICKS.map((p, i) => {
      const words = p.tag ? [el("b", { lang: p.tag, textContent: p.name[0] }), el("span", { className: "what", lang: p.tag, textContent: p.what[0] })]
        : [el("b", {}, ...both(p.name)), el("span", { className: "what" }, ...both(p.what))];
      return el("button", { type: "button", className: "pick", "aria-pressed": String(p.is()), onclick: () => pick(i) }, el("span", { className: "n", textContent: i + 1 }), el("span", { className: "pw" }, ...words), el("span", { className: "check", "aria-hidden": "true" }));
    });
    return el("section", { className: "ticket", "aria-labelledby": "need" },
      txt("p", "ai", { className: "demo" }), txt("h2", "need", { id: "need", tabIndex: -1 }), txt("p", "needSub", { className: "sub" }),
      el("div", { className: "picks" }, ...picks), btn("enter", toLogin, { id: "enter" }),
      txt("p", "phone", { className: "small" }), ...(lang() ? [txt("p", "unrev", { className: "small" })] : []));
  }
  function pick(i, byKey) {
    const v = !PICKS[i].is();
    PICKS[i].set(v);
    state.on = Boolean(anyHelp());
    keep();
    drawHelps();
    home.classList.toggle("big", use("big"));
    drawDoor(byKey ? "enter" : i);
    if (state.screen || (first && i === 5)) talk(`${PICKS[i].name[0]}, ${v ? "켰어요" : "껐어요"}. ${byKey ? "Enter를" : "아래 노란 버튼을"} 누르면 로그인으로 가요.`);
    else hush();
  }

  /* ---------- 내 강의실 ---------- */
  const title = (n) => both(WEEKS[n].titles);
  function drawRoom(speakNow) {
    const now = nextWeek();
    const cards = [1, 2, 3, 4].map((n) => {
      const art = el("span", { className: `art a${n}`, "aria-hidden": "true" });
      art.innerHTML = `<svg viewBox="0 0 240 150"><circle cx="200" cy="10" r="95"/><circle cx="30" cy="150" r="80"/><g>${ART[n - 1]}</g></svg>`;
      return el("li", {}, el("button", { type: "button", className: `card${n === now ? " now" : ""}`, onclick: () => goLecture(n) }, art,
        el("span", { className: "body" }, el("span", { className: "n", textContent: n }),
          el("span", { className: "meta" }, ...both(w("week", n)), ` · ${lang() ? LENGTH[n - 1].replace("분", "m").replace("초", "s") : LENGTH[n - 1]}`),
          el("b", {}, ...title(n)), el("span", { className: `state s${status(n)}` }, ...both(W[`s${status(n)}`])),
          ...(n === now ? [el("span", { className: "flag" }, ...both(first ? W.here : W.next))] : []))));
    });
    const rows = [1, 2, 3, 4].filter((n) => status(n) < 2).map((n) => el("li", {}, el("button", { type: "button", className: "row", onclick: () => goLecture(n) },
      el("span", { className: "w" }, ...both(w("week", n))), el("span", { className: "name" }, ...title(n)), el("span", { className: "kind" }, ...both(W.video)), el("span", { className: `state s${status(n)}` }, ...both(W[`s${status(n)}`])))));
    const used = [...PICKS.filter((p) => p.is()).map((p) => p.name)];
    const bubble = answer || (now ? null : W.allDone);
    const panel = !state.on ? null : el("aside", { id: "guide", "aria-labelledby": "guide-title" },
      el("div", { className: "ai-top" }, el("img", { src: "logo-icon.svg", alt: "", width: 28, height: 28 }), txt("h2", "ai", { id: "guide-title" }), btn("off", () => { state.on = false; keep(); hush(); drawHelps(); drawRoom(); })),
      el("div", { className: "ai" }, ...(bubble ? [el("p", { className: "say" }, ...both(bubble))]
        : [el("p", {}, ...both(W.next)), el("p", { className: "say" }, `${now}. `, ...title(now))]),
      ...(now ? [btn("go", () => goLecture(now), { className: "go" })] : [])),
      el("div", { className: "asks" }, btn("which", () => reply("whichA")), btn("how", () => reply("howA")), btn("read", () => talk(roomWords()))),
      el("div", { className: "used" }, el("p", {}, `${el2(W.on)}: ${used.map((u) => (u.length > 1 ? el2(u) : u[0])).join(", ") || el2(W.none)}`), btn("change", () => goDoor(true))),
      ...(lang() ? [txt("p", "unrev", { className: "small" })] : []));
    const knob = state.on ? null : el("button", { type: "button", id: "guide-on", "aria-label": "옆자리 AI 켜기", onclick: () => { state.on = true; keep(); drawHelps(); drawRoom(true); } }, el("img", { src: "logo-icon.svg", alt: "", width: 32, height: 32 }), "옆자리 ", el("span", { textContent: "AI" }));
    home.replaceChildren(el("div", { className: `room${state.on ? " with" : ""}` },
      el("header", {}, el("p", {}, ...both(W.demo)), txt("h1", "room", { tabIndex: -1, id: "home-title" }), langBar()),
      el("main", {}, txt("p", "course", { className: "course" }), txt("h2", "cards"), el("ol", { className: "cards" }, ...cards),
        txt("h2", "todo"), rows.length ? el("ul", { className: "rows" }, ...rows) : txt("p", "allDone")),
      ...(panel ? [panel] : [knob])));
    const target = home.querySelector(".card.now");
    (state.on && target ? target : $("home-title")).focus({ preventScroll: true });
    home.scrollTop = 0;
    if (speakNow && state.on && (state.screen || first)) talk(roomWords());
  }
  function roomWords() {
    const now = nextWeek();
    if (!now) return "내 강의실이에요. 강의 네 개를 모두 들었어요. 다시 듣고 싶은 강의의 숫자를 누르세요.";
    return `내 강의실이에요. 강의가 네 개 있어요. 다음에 들을 강의는 ${now}주차, ${WEEKS[now].title}${(WEEKS[now].title.charCodeAt(WEEKS[now].title.length - 1) - 0xac00) % 28 ? "이" : ""}예요. ${first ? "노란 테두리 그림을 누르거나 " : ""}Enter를 누르면 들어가요. 다른 강의는 숫자 1부터 4를 누르세요.`;
  }
  function reply(key) {
    answer = W[key];
    const at = [...home.querySelectorAll("button")].indexOf(document.activeElement);
    drawRoom();
    const again = home.querySelectorAll("button")[at];
    if (again) again.focus({ preventScroll: true });
    talk(answer[0]);
  }

  /* ---------- 화면 옮기기 ---------- */
  function cover(on) {
    home.hidden = !on;
    behind.forEach((node) => { node.inert = on; });
    document.documentElement.classList.toggle("at-home", on);
    document.documentElement.classList.toggle("at-door", where === "door");
    home.classList.toggle("big", use("big"));
    document.title = `${where === "door" ? "들어가기" : where === "room" ? "내 강의실" : `${state.week}주차 ${lesson.title}`} - 온라인 강의실(시범)`;
    drawRail();
  }
  function leaveLecture() {
    clearInterval(watching);
    coachOff();
    if (where === "lecture") { pause(); hush(); save(); }
    if (!trial) return;
    // 체험에서 켠 도움과 들은 곳은 남기지 않는다
    const { week, own, on, screen } = trial;
    trial = null;
    openWeek(week);
    Object.assign(state, own, { on, screen });
    save();
  }
  function goDoor(picks) { leaveLecture(); hush(); where = "door"; answer = null; picking = picks === true; cover(true); drawDoor(picking ? "need" : undefined); home.scrollTop = 0; }
  function goRoom() { leaveLecture(); picking = false; hush(); where = "room"; answer = null; keep(); cover(true); drawRoom(true); }
  function goLecture(n) {
    hush();
    where = "lecture";
    if (n === state.week) openLesson();
    else openWeek(n);
    cover(false);
    if (state.on) open = false; // 도움은 이미 골랐으니 목록을 접어 둔다. [바꾸기]로 펼친다
    drawHelps();
    draw();
    fit();
    window.scrollTo(0, 0);
    if (state.ended) return;
    $("start").focus();
    if (first && state.on) guideStart();
    else if (use("screen")) announce(`${n}주차 강의예요. Enter를 누르면 시작해요.`);
  }

  /* ---------- 처음 온 사람 안내: 누를 곳을 하나씩 ---------- */
  function coachOn(key, target, aloud = true) {
    document.querySelectorAll(".press-me").forEach((x) => x.classList.remove("press-me"));
    if (target) target.classList.add("press-me");
    coach.replaceChildren(el("img", { src: "logo-icon.svg", alt: "", width: 48, height: 48 }), el("p", {}, ...both(W[key])), btn("cx", coachOff));
    coach.hidden = false;
    if (aloud) announce(W[key][0].replace(/[[\]]/g, ""));
  }
  function coachOff() {
    clearInterval(watching);
    coach.hidden = true;
    document.querySelectorAll(".press-me").forEach((x) => x.classList.remove("press-me"));
  }
  function guideStart() {
    coachOn("c1", $("start"));
    let step = 1;
    clearInterval(watching);
    watching = setInterval(() => {
      if (where !== "lecture") return coachOff();
      if (step === 1 && playing && video.currentTime > line().time[0] + 0.3) {
        step = 2;
        coachOn("c2", $("easy"), false);
      } else if (step === 2 && help && help.kind === "easy") {
        step = 3;
        first = false;
        keep();
        coachOn("c3", null, false);
        clearInterval(watching);
        setTimeout(() => { if (step === 3) coachOff(); }, 7000);
      }
    }, 250);
  }

  /* ---------- 30초 체험: "이게 이렇게 올라가죠?" 장면 ---------- */
  function trialRun() {
    save();
    trial = { week: state.week, own: { ...weeks[state.week], at: state.at, ended: state.ended }, on: state.on, screen: state.screen };
    hush();
    where = "lecture";
    openWeek(1);
    Object.assign(state, { on: true, screen: true, ended: false });
    if (screenNow() === "after") show("lecture");
    told = 0;
    cover(false);
    drawHelps();
    fit();
    goTo(2, true);
    $("play").focus();
    clearInterval(watching);
    watching = setInterval(() => {
      if (where !== "lecture") return clearInterval(watching);
      if (told < 3 || !playing || speaking) return;
      clearInterval(watching);
      pause();
      coachOn("tryDone", null);
    }, 120);
  }

  /* ---------- 강의가 끝나면 다음 강의로 ---------- */
  new MutationObserver(() => {
    const after = $("after");
    if (after.hidden || !state.ended || !after.firstChild || $("to-room")) return;
    const n = nextWeek();
    after.append(el("div", { className: "buttons" }, ...(n ? [el("button", { type: "button", className: "main", id: "to-next", onclick: () => goLecture(n) }, ...both(W.nextUp.map((x, i) => `${x}: ${WEEKS[n].titles[i]}`)))] : []), btn("room", goRoom, { id: "to-room" })));
  }).observe($("after"), { childList: true, attributes: true, attributeFilter: ["hidden"] });

  /* ---------- 키보드: 이 두 화면에서는 강의 단축키를 쓰지 않는다 ---------- */
  window.addEventListener("keydown", (e) => {
    if (where === "lecture") return;
    if (e.target.matches("input")) { // 글자를 적는 동안에는 단축키를 쓰지 않는다. Enter는 다음 칸으로 간다
      if (e.key !== "Enter") return;
      e.stopPropagation();
      return e.target.onkeydown(e);
    }
    e.stopPropagation();
    if (where === "door" && e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyA") { e.preventDefault(); return openPicks(true); }
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
    // 아무 버튼에도 있지 않을 때 Space를 누르면 말로 안내하며 도움을 연다
    if (where === "door" && !picking && e.code === "Space" && !e.target.matches("button, a")) { e.preventDefault(); return openPicks(true); }
    if (!state.keys) return;
    const digit = /^(?:Digit|Numpad)([1-6])$/.exec(e.code);
    const act = digit ? (where === "door" ? (picking ? () => pick(digit[1] - 1, true) : null) : digit[1] <= 4 ? () => goLecture(Number(digit[1])) : null)
      : { KeyH: () => talk(where === "room" ? roomWords() : picking ? doorWords() : "로그인 화면이에요. 옆자리 AI의 도움을 받으려면 Space를 누르세요."), KeyS: hush }[e.code];
    if (!act) return;
    e.preventDefault();
    act();
  }, true);
  const doorWords = () => `옆자리 AI예요. 로그인부터 도와드릴게요. 필요한 도움의 번호를 누르세요. ${PICKS.map((p, i) => `${i + 1}번, ${i === 3 ? "영어 자막" : i === 4 ? "베트남어 자막" : p.name[0]}.`).join(" ")} 다 골랐으면 Enter를 누르세요. 로그인으로 가요.`;

  // 강의 화면의 언어 버튼에도 [한국어]를 둔다
  const korean = el("button", { type: "button", id: "lang-ko", lang: "ko", textContent: "한국어", onclick: () => { if (lang()) pressLang(state.lang); mark(); } });
  $("langs").prepend(korean);
  const mark = () => korean.setAttribute("aria-pressed", String(!lang()));
  new MutationObserver(mark).observe($("lang-vi"), { attributes: true, attributeFilter: ["aria-pressed"] });
  new MutationObserver(mark).observe($("lang-en"), { attributes: true, attributeFilter: ["aria-pressed"] });
  mark();

  hush();
  goDoor();
})();
