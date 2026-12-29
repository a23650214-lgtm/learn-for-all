"use strict";
// 막히는 곳을 찾는 규칙(설계서 13장)과 예시 강의(16~18장)

const LONG_SENTENCE = 60; // 한 문장이 빈칸 포함 60자를 넘으면 "긴 문장"
const CHARS_PER_MINUTE = 300; // 1분 = 300자 (빈칸 포함)
const RESET = /정리하면|여기까지/; // 이 말이 나오면 "긴 설명"을 0부터 다시 센다

// 앞에 다른 한글이 붙어 있으면 다른 말이다. (예: "잘 보이게"의 "이게", "줄이거나"의 "이거")
const START = "(?<![가-힣])";
const WORDS = {
  "안 보임": [
    `${START}(?:여기(?!까지|서)|저기|이거|이게|이걸|이렇게|저렇게|이쪽|저쪽)`,
    "보시면|보시다시피|밑줄|화살표|왼쪽|오른쪽",
  ],
  "색 구분": ["빨간|파란|초록|노란"],
  "안 들림": [`들어\\s*보시면|들리시죠|${START}이\\s*소리|방금\\s*소리|들으신\\s*것처럼`],
  // "감 잡다"는 "감 잡으셨죠"처럼 끝이 바뀌어도 찾는다
  "어려운 말": [
    `${START}(?:발\\s*벗고|한눈에|불\\s*보듯|도마\\s*위|밑\\s*빠진)`,
    `${START}(?:감\\s*잡|발목을\\s*잡|손을\\s*(?:떼|뗀|뗄|뗍|뗐)|귀가\\s*얇)[가-힣]*`,
  ],
};
const WORD_RULES = Object.entries(WORDS).map(([reason, list]) => [reason, new RegExp(list.join("|"), "g")]);

// 설계서 6장. "긴 문장"은 6장에 없어서 "긴 설명"의 대상과 14장 5번의 말을 빌려 썼다.
const REASONS = {
  "안 보임": { who: "시각장애, 이동 중 소리로만 듣는 학생", ask: "무엇을 가리키나요? 이름과 값을 말해 주세요." },
  "색 구분": { who: "색을 구분하기 어려운 학생", ask: "색 말고 이름으로 말해 주세요." },
  "안 들림": { who: "청각장애, 소리를 켤 수 없는 학생", ask: "어떤 소리였는지 글로 적어 주세요." },
  "어려운 말": { who: "외국인 유학생, 처음 배우는 학생", ask: "쉬운 말이나 풀이로 바꿔 주세요." },
  "긴 문장": { who: "일하며 배우는 성인학습자, 집중이 어려운 학생", ask: "한 문장을 60자 이하로 나눠 주세요." },
  "긴 설명": { who: "일하며 배우는 성인학습자, 집중이 어려운 학생", ask: "여기서 한 번 정리해 주세요." },
};

// 글을 문장으로 나눈다. 줄이 바뀌거나, 마침표·물음표·느낌표 뒤에 빈칸이 오면 문장이 끝난 것으로 본다.
function splitSentences(text) {
  const out = [];
  for (const line of text.split(/\r?\n/)) {
    let head = "";
    for (const piece of line.match(/.+?[.?!…]+["'”’)\]]*(?=\s|$)|.+$/g) || []) {
      const s = piece.trim();
      if (!s) continue;
      if (/^\d+\.$/.test(s)) { head += `${s} `; continue; } // "1." 같은 번호는 뒤 문장에 붙인다
      out.push(head + s);
      head = "";
    }
    if (head) out.push(head.trim());
  }
  return out;
}

// 괄호로 풀이하지 않은 영어 약어. ROI(투자수익률)와 투자수익률(ROI)은 풀이한 것으로 본다.
function findAcronyms(text) {
  return [...text.matchAll(/(?<![A-Za-z])[A-Z]{2,}(?![a-z])/g)].filter((m) => {
    const before = text.slice(0, m.index);
    const after = text.slice(m.index + m[0].length);
    return !/^\s*\([^)]*[가-힣][^)]*\)/.test(after) && !(/[가-힣]\s*\([^()]*$/.test(before) && /^[^()]*\)/.test(after));
  });
}

// units: [{ id, text }] → 막히는 곳 [{ id, reason, marks: [[시작, 끝]], size }]
// 한 문장에 같은 이유가 여러 개여도 1개로 센다.
function inspect(units, minutes) {
  const found = [];
  const limit = minutes * CHARS_PER_MINUTE;
  let run = 0;
  for (const { id, text } of units) {
    const all = [[0, text.length]];
    const sentences = splitSentences(text);
    let long = false;
    for (const s of sentences) {
      if (RESET.test(s)) { run = 0; continue; }
      run += s.length;
      if (run >= limit) { long = true; run = 0; }
    }
    if (long) found.push({ id, reason: "긴 설명", marks: all });
    for (const [reason, pattern] of WORD_RULES) {
      const hits = [...text.matchAll(pattern)];
      if (reason === "어려운 말") hits.push(...findAcronyms(text));
      if (hits.length) {
        found.push({ id, reason, marks: hits.map((m) => [m.index, m.index + m[0].length]).sort((a, b) => a[0] - b[0]) });
      }
    }
    const size = Math.max(0, ...sentences.map((s) => s.length));
    if (size > LONG_SENTENCE) found.push({ id, reason: "긴 문장", marks: all, size });
  }
  return found;
}

const EXAMPLE = {
  title: "매출과 남는 돈의 차이",
  minutes: 1,
  text: [
    "안녕하세요, 오늘은 작은 카페의 매출을 함께 살펴보겠습니다.",
    "매출은 물건이나 서비스를 팔아서 받은 돈 전체를 말합니다.",
    "자, 여기 보시면 이게 이렇게 올라가죠?",
    "빨간 부분이 제일 중요하니까 꼭 기억하세요.",
    "6월에는 직원들이 발 벗고 나서서 할인 행사를 준비했습니다.",
    "그 덕분에 ROI도 좋아졌다고 생각하기 쉽습니다.",
    "하지만 할인 행사를 하면 손님이 늘어나는 대신 재료비와 인건비도 함께 늘어나기 때문에 매출이 올랐다고 해서 남는 돈까지 늘었다고 말할 수는 없습니다.",
    "오른쪽 표에 그 차이가 나와 있습니다.",
    "이제 손님의 반응도 확인해 보겠습니다.",
    "방금 소리에서 손님이 무엇을 불편해하는지 아시겠죠?",
    "손님은 기다리는 시간이 길다고 말했습니다.",
    "매출이 올라도 손님이 불편하면 다음 달에는 다시 오지 않을 수 있습니다.",
    "그래서 매출과 남는 돈, 손님의 반응을 함께 봐야 합니다.",
    "이쯤 되면 다들 감 잡으셨죠?",
  ].join("\n"),
  notes: [
    "막대그래프: 3월 매출 100만 원, 6월 매출 300만 원. 6월 막대가 빨간색.",
    "오른쪽 표: 재료비 3월 30만 원, 6월 120만 원.",
    "녹음 속 손님: “주문하고 20분을 기다렸어요.”",
  ].join("\n"),
  // AI가 미리 만든 제안 (17장). after가 있으면 그 문장 뒤에 넣는 말이다.
  suggestions: [
    { n: 3, reason: "안 보임", fix: "매출 막대그래프에서 3월은 100만 원, 6월은 300만 원입니다.", easy: "물건을 팔아 3월에 100만 원, 6월에 300만 원을 받았어요." },
    { n: 4, reason: "색 구분", fix: "가장 중요한 숫자는 6월 매출 300만 원입니다.", easy: "6월 매출 300만 원을 기억하세요." },
    { n: 5, reason: "어려운 말", fix: "6월에는 직원들이 적극적으로 할인 행사를 준비했습니다.", easy: "6월에 직원들이 열심히 할인을 준비했어요." },
    { n: 6, reason: "어려운 말", fix: "그래서 투자수익률(ROI)도 좋아졌다고 생각하기 쉽습니다. 투자수익률은 쓴 돈에 비해 이익이 얼마인지 보는 비율입니다.", easy: "그래서 이익도 많아졌다고 생각하기 쉬워요." },
    { n: 7, reason: "긴 문장", fix: "하지만 할인 행사를 하면 재료비와 인건비도 늘어납니다. 그래서 매출이 올라도 남는 돈은 늘지 않을 수 있습니다.", easy: "할인을 하면 쓰는 돈도 늘어요. 그래서 남는 돈은 늘지 않을 수 있어요." },
    { n: 8, reason: "안 보임", fix: "표를 보면 재료비는 3월 30만 원에서 6월 120만 원으로 늘었습니다.", easy: "재료를 사는 돈이 30만 원에서 120만 원이 됐어요." },
    { n: 10, reason: "긴 설명", after: 7, fix: "여기까지 정리하면, 매출이 올라도 남는 돈은 늘지 않을 수 있습니다.", easy: "많이 팔아도 남는 돈은 늘지 않을 수 있어요." },
    { n: 10, reason: "안 들림", fix: "녹음에서 손님은 “주문하고 20분을 기다렸어요”라고 말했습니다.", easy: "손님은 20분을 기다렸다고 말했어요." },
    { n: 14, reason: "어려운 말", fix: "이제 이해하셨나요?", easy: "이제 알겠나요?" },
  ],
  // 말 풀이와 3문제 (18장). answer는 0부터 센 정답 자리
  terms: [
    { term: "매출", mean: "팔아서 받은 돈 전체" },
    { term: "인건비", mean: "일하는 사람에게 주는 돈" },
    { term: "투자수익률(ROI)", mean: "쓴 돈에 비해 이익이 얼마인지 보는 비율" },
  ],
  questions: [
    { q: "매출은 무엇인가요?", options: ["팔아서 받은 돈 전체", "쓰고 남은 돈", "재료를 사는 데 쓴 돈"], answer: 0, why: "매출은 물건이나 서비스를 팔아서 받은 돈 전체예요." },
    { q: "6월 매출은 3월보다 얼마나 많나요?", options: ["100만 원", "200만 원", "300만 원"], answer: 1, why: "300만 원에서 100만 원을 빼면 200만 원이에요." },
    { q: "매출이 올라도 남는 돈이 늘지 않을 수 있는 이유는?", options: ["손님이 많아져서", "그래프가 높아져서", "재료비와 인건비도 늘 수 있어서"], answer: 2, why: "번 돈이 늘어도 쓰는 돈이 함께 늘 수 있어요." },
  ],
};
