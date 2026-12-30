"use strict";
// 옆자리 AI의 목소리. 미리 만든 녹음(voice 폴더)이 있으면 그것을 틀고, 없으면 브라우저 음성을 쓴다.
// app.js보다 먼저 읽는다. app.js는 이것을 브라우저 음성처럼 쓰면 된다
(() => {
  const LIST = window.VOICE_LIST || {};
  const native = window.speechSynthesis;
  const RealUtterance = window.SpeechSynthesisUtterance;
  const player = new Audio();
  player.preload = "auto";
  const SILENT = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=";
  let now = null; // 지금 읽는 글
  const cut = (text) => text.split(/(?<=[.?!]["”']?)\s+|(?<=\d번,)\s+/).map((s) => s.trim()).filter(Boolean);
  const file = (s) => LIST[s] || LIST[`${s}.`] || LIST[s.replace(/\.$/, "")];
  const nativeKorean = () => {
    const list = native ? native.getVoices().filter((v) => /^ko([-_]|$)/i.test(v.lang)) : [];
    return list.find((v) => v.localService) || list[0];
  };
  // 휴대폰은 한 번 누른 다음에만 소리를 낸다. 처음 눌렀을 때 소리 없는 파일을 틀어 둔다
  const wake = () => {
    removeEventListener("pointerdown", wake, true);
    removeEventListener("keydown", wake, true);
    if (now) return;
    player.src = SILENT;
    player.play().catch(() => {});
  };
  addEventListener("pointerdown", wake, true);
  addEventListener("keydown", wake, true);

  function speak(u) {
    cancel();
    const job = { u, list: cut(u.text), gap: 0 };
    now = job;
    const next = () => {
      if (now !== job) return;
      if (!job.list.length) { now = null; if (u.onend) u.onend({}); return; }
      const s = job.list.shift();
      const src = file(s);
      if (src) return play(s, src);
      byBrowser(s);
    };
    const play = (s, src) => {
      let over = false;
      const once = (f) => () => { if (!over && now === job) { over = true; f(); } };
      player.onended = once(() => { job.gap = setTimeout(next, /번,$/.test(s) ? 40 : 160); });
      player.onerror = once(() => byBrowser(s));
      player.src = `voice/${src}`;
      player.playbackRate = u.rate || 1;
      player.preservesPitch = true;
      player.play().catch((e) => { if (e.name !== "AbortError") once(() => byBrowser(s))(); });
      const after = job.list[0] && file(job.list[0]);
      if (after) fetch(`voice/${after}`).catch(() => {}); // 다음 말을 미리 받아 둔다
    };
    const byBrowser = (s) => {
      const voice = nativeKorean();
      if (!native || !RealUtterance || !voice) { now = null; if (u.onerror) u.onerror({}); return; }
      const v = new RealUtterance(s);
      Object.assign(v, { voice, lang: "ko-KR", rate: u.rate || 1, pitch: 1.1, onend: next, onerror: () => { if (now === job) { now = null; if (u.onerror) u.onerror({}); } } });
      native.speak(v);
    };
    next();
  }
  function cancel() {
    const job = now;
    now = null;
    if (job) clearTimeout(job.gap);
    player.onended = player.onerror = null;
    player.pause();
    if (native) native.cancel();
  }
  const voices = [{ lang: "ko-KR", name: "옆자리 AI", localService: true }];
  const mine = {
    speak, cancel, pause() {}, resume() {}, getVoices: () => voices, addEventListener() {}, removeEventListener() {},
    get speaking() { return Boolean(now); }, get pending() { return false; },
  };
  window.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
  Object.defineProperty(window, "speechSynthesis", { value: mine, configurable: true });
})();
