const pptxgen = require("pptxgenjs");
const { applyTheme } = require(process.env.APPLY_THEME || "./apply_theme.js");

const THEME = {
  name: "Day1 Lab",
  headFontFace: "Noto Sans KR",
  bodyFontFace: "Noto Sans KR",
  colors: {
    dk1: "1E2A32", lt1: "FFFFFF", dk2: "0F3D3E", lt2: "EEF3F3",
    accent1: "1B7F79", accent2: "E9A23B", accent3: "C8553D", accent4: "5B6C75",
    accent5: "D7E6E4", accent6: "F4F6F7", hlink: "1B7F79", folHlink: "5B6C75",
  },
};
const HEX = THEME.colors;
const MONO = "Roboto Mono";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "1일차 실습";
const C = pres.SchemeColor;
const W = 13.333;

pres.defineSlideMaster({
  title: "TITLE",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.1, w: 11.7, h: 1.4, fontSize: 54, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.7, w: 11.7, h: 1.0, fontSize: 22, color: C.accent5, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "DIVIDER",
  background: { color: C.text2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.3, w: 11.7, h: 1.3, fontSize: 44, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.8, w: 11.7, h: 0.9, fontSize: 22, color: C.accent5, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.3, fontSize: 11, color: C.accent5, align: "right" },
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.75, fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.3, fontSize: 11, color: C.accent4, align: "right" },
});

// ---------- helpers ----------
let n = 0;
const id = (p) => `${p}-${++n}`;

function chip(slide, text, x, y, color = C.accent2, w = 2.6) {
  slide.addText(text, {
    x, y, w, h: 0.32, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08,
    fill: { color }, color: C.text1, fontSize: 11, bold: true, align: "center", valign: "middle", margin: 0,
    isTextBox: true, objectName: id("chip"),
  });
}

function promptBox(slide, text, x, y, w, h, opts = {}) {
  chip(slide, opts.label || "프롬프트 · 그대로 복사해서 붙여넣기", x, y, C.accent2, opts.labelW || 3.4);
  slide.addText(text, {
    x, y: y + 0.4, w, h: h - 0.4, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06,
    fill: { color: C.accent6 }, line: { color: C.accent5, width: 1 },
    color: C.text1, fontSize: opts.fontSize || 15, valign: "top", margin: 0.18, paraSpaceAfter: 4,
    isTextBox: true, objectName: id("prompt"),
  });
}

function cmdBox(slide, lines, x, y, w, opts = {}) {
  const lineH = 0.42;
  const h = 0.4 + lines.length * lineH + 0.25;
  chip(slide, opts.label || "터미널 · 한 줄씩 실행", x, y, C.accent5, opts.labelW || 2.6);
  slide.addText(lines.map((t, i) => ({ text: t, options: { breakLine: i < lines.length - 1 } })), {
    x, y: y + 0.4, w, h: h - 0.4, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06,
    fill: { color: C.text1 }, color: C.background1, fontFace: MONO, fontSize: opts.fontSize || 15, valign: "top", margin: 0.18,
    paraSpaceAfter: 6, isTextBox: true, objectName: id("cmd"),
  });
  return y + h;
}

function body(slide, items, x, y, w, h, opts = {}) {
  const runs = items.map((t, i) => {
    const o = { bullet: opts.bullet === false ? false : true, breakLine: i < items.length - 1 };
    if (typeof t === "string") return { text: t, options: o };
    return { text: t.text, options: { ...o, ...t.options } };
  });
  slide.addText(runs, {
    x, y, w, h, fontSize: opts.fontSize || 17, color: C.text1, valign: "top", margin: 0,
    paraSpaceAfter: opts.space || 10, isTextBox: true, objectName: id("body"),
  });
}

function sos(slide, text, x, y, w, h = 0.75) {
  slide.addText([{ text: "막히면  ", options: { bold: true, color: C.accent3 } }, { text }], {
    x, y, w, h, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06,
    fill: { color: "FBEDEA" }, color: C.text1, fontSize: 14, valign: "middle", margin: 0.15,
    isTextBox: true, objectName: id("sos"),
  });
}

function stepCircle(slide, num, x, y, color = C.accent1, size = 0.5) {
  slide.addText(String(num), {
    x, y, w: size, h: size, shape: pres.shapes.OVAL, fill: { color }, color: C.background1,
    fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: id("num"),
  });
}

function card(slide, title, text, x, y, w, h, opts = {}) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.08, fill: { color: opts.fill || C.background2 }, line: { color: opts.fill || C.background2 },
    objectName: id("card"),
  });
  slide.addText(title, { x: x + 0.25, y: y + 0.2, w: w - 0.5, h: 0.45, fontSize: opts.titleSize || 18, bold: true, color: opts.titleColor || C.text2, margin: 0, valign: "top", isTextBox: true, objectName: id("cardt") });
  slide.addText(text, { x: x + 0.25, y: y + 0.75, w: w - 0.5, h: h - 0.95, fontSize: opts.size || 14, color: C.text1, margin: 0, valign: "top", isTextBox: true, objectName: id("cardb") });
}

function table(slide, rows, x, y, w, colW, opts = {}) {
  const head = rows[0].map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 } } }));
  const rest = rows.slice(1).map((r, i) => r.map((t, j) => ({
    text: t, options: { fill: { color: i % 2 ? C.background1 : C.background2 }, bold: opts.boldFirst && j === 0 },
  })));
  slide.addTable([head, ...rest], {
    x, y, w, colW, fontSize: opts.fontSize || 14, color: C.text1, valign: "middle",
    border: { type: "solid", pt: 0.5, color: HEX.accent5 }, margin: [0.06, 0.12, 0.06, 0.12],
    rowH: opts.rowH, objectName: id("table"),
  });
}

function arrow(slide, x, y, w = 0.5) {
  slide.addText("→", { x, y, w, h: 0.5, fontSize: 24, bold: true, color: C.accent4, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: id("arrow") });
}

function flow(slide, labels, x, y, boxW, gap, opts = {}) {
  labels.forEach((t, i) => {
    const bx = x + i * (boxW + gap);
    slide.addText(t, {
      x: bx, y, w: boxW, h: opts.h || 0.9, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08,
      fill: { color: (opts.fills && opts.fills[i]) || C.accent1 }, color: C.background1, fontSize: opts.size || 15, bold: true,
      align: "center", valign: "middle", margin: 0.08, isTextBox: true, objectName: id("flow"),
    });
    if (i < labels.length - 1) arrow(slide, bx + boxW, y + ((opts.h || 0.9) - 0.5) / 2, gap);
  });
}

function slideContent(section, title) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  return s;
}

// =====================================================================
// 도입
pres.addSection({ title: "도입" });

let s = pres.addSlide({ masterName: "TITLE", sectionTitle: "도입" });
s.addText("1일차 실습", { placeholder: "title" });
s.addText("실습 1  주간보고 타임라인   ·   실습 2  표준 사양표 자동 변환기", { placeholder: "body" });
s.addText("14:00 ~ 18:00   ·   모든 실습은 AI-DLC로 진행", {
  x: 0.8, y: 5.6, w: 11.7, h: 0.5, fontSize: 16, color: C.accent2, margin: 0, isTextBox: true, objectName: "cover-time",
});
s.addNotes("표지. 강사 소개 없이 바로 오늘 일정으로 넘어간다.");

// 일정
s = slideContent("도입", "오늘 일정");
table(s, [
  ["시간", "구분", "내용"],
  ["14:00 ~ 14:10", "시작", "오늘 할 두 실습 소개, 실습 파일 받기"],
  ["14:10 ~ 15:30", "실습 1  주간보고 타임라인", "업무 자동화 · AI 하나로 AI-DLC 순서 따라가기 (80분)"],
  ["15:30 ~ 15:40", "휴식", ""],
  ["15:40 ~ 17:20", "실습 2  표준 사양표 자동 변환기", "다중 AI · 작성 AI와 평가 AI가 사람 없이 자동 반복 (100분)"],
  ["17:20 ~ 18:00", "2일차 준비", "내 업무 정하기 (30분) → 마무리 (10분)"],
], 0.6, 1.5, 12.1, [2.2, 3.9, 6.0], { fontSize: 16, rowH: 0.62, boldFirst: true });
s.addText("2일차에는 오늘 배운 순서 그대로 각자 자기 업무로 실습합니다.", {
  x: 0.6, y: 6.0, w: 12.1, h: 0.5, fontSize: 16, color: C.accent1, bold: true, margin: 0, isTextBox: true, objectName: "sched-note",
});
s.addNotes("실습 1이 늦어지면 실습 1 돌아보기를 강사 화면으로 대신한다. 실습 2 시간은 줄이지 않는다(투표 공동 1위 주제).");

// AI-DLC express
s = slideContent("도입", "오늘 쓰는 방법: AI-DLC express");
s.addText("AI가 만들고, 사람이 단계마다 승인한다", { x: 0.6, y: 1.3, w: 12.1, h: 0.5, fontSize: 20, color: C.accent1, bold: true, margin: 0, isTextBox: true, objectName: "dlc-sub" });
flow(s, ["요구사항 분석", "코드 생성", "빌드·테스트"], 0.9, 2.3, 3.3, 0.9, { h: 1.2, size: 22, fills: [HEX.accent1, HEX.accent1, HEX.accent1] });
chip(s, "사람 승인", 1.75, 3.7, C.accent2, 1.6);
chip(s, "사람 승인", 10.15, 3.7, C.accent2, 1.6);
card(s, "시작하는 법", "Claude Code 안에서 /aidlc --scope express 뒤에\n만들 것을 문장으로 적는다", 0.9, 4.5, 5.6, 1.7);
card(s, "남는 것", "요구사항, 코드 계획, 테스트 결과가 단계별로 기록된다\n→ 왜 이렇게 만들었는지 나중에도 추적할 수 있다", 6.85, 4.5, 5.6, 1.7);
s.addNotes("express는 AI-DLC에서 가장 가벼운 범위. 질문이 많아 늦어지면 '나머지는 추천값으로 진행해줘'라고 답하게 한다.");

// 시작 전 확인
s = slideContent("도입", "시작 전 확인");
promptBox(s, "내 PC에 AI-DLC(aidlc 명령)와 Codex(codex 명령)가 설치되어 있는지 확인해줘.\n없으면 내 운영체제에 맞는 설치 방법을 단계별로 알려주고, 설치 후 다시 확인해줘.", 0.6, 1.35, 12.1, 1.75);
s.addText("Claude Code에 붙여넣는다. 아래 두 줄은 Claude와 Codex가 터미널에서 동작하는지 확인한다.", { x: 0.6, y: 3.3, w: 12.1, h: 0.4, fontSize: 15, color: C.accent4, margin: 0, isTextBox: true, objectName: "pre-note" });
cmdBox(s, [
  "claude -p \"준비됐으면 '준비됨'이라고만 답해줘\"",
  "codex exec --skip-git-repo-check \"준비됐으면 '준비됨'이라고만 답해줘\"",
], 0.6, 3.85, 12.1);
s.addText("둘 다 '준비됨'이 나오면 통과. 필요한 것은 Claude Code, Codex, AI-DLC 세 가지뿐이다.", { x: 0.6, y: 5.85, w: 12.1, h: 0.4, fontSize: 15, color: C.text1, margin: 0, isTextBox: true, objectName: "pre-note2" });
s.addNotes("수업 전 단톡방 공지로 미리 하게 한다. Python은 필요 없다. AI-DLC 설치(출처 검증 서버 tuf-repo.github.com, tuf-repo-cdn.sigstore.dev)가 막히면 설치가 실패한다. 끝내 설치되지 않으면 강사 화면을 보며 진행한다.");

// 실습 파일 받기
s = slideContent("도입", "실습 파일 받기");
stepCircle(s, 1, 0.6, 1.4);
s.addText("단톡방 링크에서 aidlc-lab.zip을 내려받는다", { x: 1.25, y: 1.4, w: 6.0, h: 0.5, fontSize: 17, bold: true, margin: 0, valign: "middle", isTextBox: true, objectName: "dl-1" });
stepCircle(s, 2, 0.6, 2.15);
s.addText("Claude Code에 붙여넣는다", { x: 1.25, y: 2.15, w: 6.0, h: 0.5, fontSize: 17, bold: true, margin: 0, valign: "middle", isTextBox: true, objectName: "dl-2" });
promptBox(s, "내려받은 aidlc-lab.zip 파일을 내 홈 폴더에 압축 해제해줘.\n그다음 aidlc-lab/weekly 폴더와 aidlc-lab/converter 폴더에서 각각 git init 하고 첫 커밋을 해줘.\n끝나면 aidlc-lab 폴더 구조를 보여줘.", 0.6, 2.85, 7.0, 2.75, { fontSize: 15 });
s.addText([
  { text: "aidlc-lab/", options: { bold: true, breakLine: true } },
  { text: "├─ weekly/        실습 1", options: { breakLine: true } },
  { text: "│   └─ reports/   주간보고 엑셀 3개", options: { breakLine: true } },
  { text: "└─ converter/     실습 2", options: { breakLine: true } },
  { text: "    ├─ datasheets/ 데이터시트 3종", options: { breakLine: true } },
  { text: "    ├─ standard/   표준 양식", options: { breakLine: true } },
  { text: "    └─ harness/    자동 반복 절차" },
], { x: 8.0, y: 1.4, w: 4.7, h: 3.2, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: C.background2 }, fontFace: MONO, fontSize: 13, color: C.text1, valign: "middle", margin: 0.2, isTextBox: true, objectName: "tree" });
s.addText("모든 자료는 교육용 가상 자료입니다. 완성본(aidlc-lab-solutions.zip)은 막혔을 때와 정답 비교 때 링크를 드립니다. 받으면 aidlc-lab 폴더 안에 압축을 풉니다.", { x: 8.0, y: 4.8, w: 4.7, h: 1.4, fontSize: 13, color: C.accent4, margin: 0, valign: "top", isTextBox: true, objectName: "dl-note" });
s.addNotes("완성본을 처음부터 같이 주면 AI-DLC가 '이미 있는 결과물'로 보고 분석부터 시작해 오래 걸린다. 수강생용과 완성본을 꼭 나눠 배포한다.");

// =====================================================================
// 실습 1
pres.addSection({ title: "실습 1" });
s = pres.addSlide({ masterName: "DIVIDER", sectionTitle: "실습 1" });
s.addText("실습 1  주간보고 타임라인", { placeholder: "title" });
s.addText("업무 자동화 · 80분 · AI 하나로 AI-DLC 순서 따라가기", { placeholder: "body" });

s = slideContent("실습 1", "실습 1 목표: 양식이 다른 엑셀 → 타임라인 대시보드");
flow(s, ["엑셀 3개\n(양식이 다 다름)", "표준 형식\n으로 변환", "업무 뽑기", "주차 연결", "대시보드"], 0.6, 1.4, 2.0, 0.53, { h: 1.0, size: 14, fills: [HEX.accent4, HEX.accent1, HEX.accent1, HEX.accent1, HEX.text2] });
card(s, "A과제", "표 형식\n상태와 진행률이 다른 칸", 0.6, 2.8, 3.85, 1.45, { size: 14 });
card(s, "B과제", "■ 구역 블록 형식\n진척 칸에 '완료', '70%'", 4.73, 2.8, 3.85, 1.45, { size: 14 });
card(s, "C과제", "칸 하나에 여러 줄로 서술", 8.85, 2.8, 3.85, 1.45, { size: 14 });
table(s, [
  ["단계", "시작", "요구사항 분석", "코드 생성", "빌드·테스트", "돌아보기"],
  ["시간", "5분", "20분", "35분", "15분", "5분"],
], 0.6, 4.55, 12.1, [1.6, 1.6, 2.4, 2.4, 2.4, 1.7], { fontSize: 15, rowH: 0.5, boldFirst: true });
s.addText("결과물은 HTML 파일 하나. 엑셀을 끌어다 놓으면 대시보드가 나오고, 칸을 누르면 엑셀 원본 위치가 보인다.", { x: 0.6, y: 5.85, w: 12.1, h: 0.5, fontSize: 16, color: C.accent1, bold: true, margin: 0, isTextBox: true, objectName: "p1-goal" });
s.addNotes("고객 문제 [1] '같은 문서, 다른 양식'을 실습 1에서 먼저 겪게 한다. 사람 눈에는 같은 주간보고지만 프로그램에는 전혀 다른 문서다.");

// 1단계 시작
s = slideContent("실습 1", "1단계  시작 (5분)");
cmdBox(s, ["cd ~/aidlc-lab/weekly", "aidlc config --harness claude", "claude"], 0.6, 1.35, 7.2);
s.addText([
  { text: "Claude가 열리면 입력", options: { bold: true, breakLine: true } },
  { text: "/aidlc --doctor", options: { fontFace: MONO, color: C.accent1, bold: true, breakLine: true } },
  { text: "연결이 정상인지 확인한다" },
], { x: 8.2, y: 1.75, w: 4.5, h: 1.6, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: C.background2 }, fontSize: 16, color: C.text1, valign: "middle", margin: 0.2, paraSpaceAfter: 6, isTextBox: true, objectName: "doctor" });
card(s, "기다리는 동안", "reports 폴더의 엑셀 3개를 열어 과제마다 양식이 어떻게 다른지 1분만 훑어본다.", 0.6, 4.0, 12.1, 1.3, { size: 16 });
sos(s, "aidlc config나 /aidlc --doctor가 실패하면 강사 화면을 보며 진행하고, 다음 단계 프롬프트는 /aidlc 없이 일반 대화로 보낸다.", 0.6, 5.6, 12.1, 0.8);

// 2단계 요구사항 분석
s = slideContent("실습 1", "2단계  요구사항 분석 (20분)");
promptBox(s,
  "/aidlc --scope express reports 폴더의 가상 주간보고 엑셀 3개(과제별 파일, 주차별 시트 4개)로 과제별 타임라인 대시보드를 만든다.\n" +
  "결과물은 dashboard.html 파일 하나다. 브라우저로 열고 엑셀 파일을 끌어다 놓으면 대시보드가 나온다. 서버나 추가 설치는 쓰지 않는다.\n" +
  "먼저 엑셀을 표준 형식으로 바꾼다. 과제마다 엑셀 양식이 다르지만 결과 형식은 하나로 같게 하고, 항목마다 원본 위치(파일·시트·셀)를 남긴다. 바꾼 결과도 화면에서 볼 수 있게 한다.\n" +
  "매주 업무가 어떻게 이어지는지 추적한다. 표현이 바뀐 업무도 같은 업무로 잇는다.\n" +
  "지난주 계획에 있었는데 이번 주 실적에 없는 업무는 '누락 의심'으로 표시한다.\n" +
  "대시보드 칸을 누르면 원문 근거(엑셀 원본 위치와 문장)가 보인다.\n" +
  "엑셀에 있는데 대시보드에 안 들어간 항목이 있으면 화면 맨 위에 경고로 보여준다.",
  0.6, 1.3, 12.1, 4.6, { fontSize: 15 });
s.addText("AI-DLC가 질문을 하면 다음 장의 추천 답을 쓴다.", { x: 0.6, y: 6.15, w: 12.1, h: 0.4, fontSize: 15, color: C.accent4, margin: 0, isTextBox: true, objectName: "p1-req-note" });
s.addNotes("질문이 많아 20분을 넘기면 '나머지는 추천값으로 진행해줘'라고 답하게 한다.");

s = slideContent("실습 1", "2단계  AI-DLC 질문에 답하기");
table(s, [
  ["질문이 이런 내용이면", "이렇게 답한다"],
  ["엑셀 양식이 서로 다름", "양식마다 읽는 방법을 따로 두고, 결과는 같은 형식(금주 실적·차주 계획·이슈·리스크)으로 통일한다"],
  ["진척 칸의 '70%' 같은 값", "진행 70%로 본다"],
  ["추적할 항목", "과제, 업무, 상태(완료·진행·지연·이월), 진행률, 다음 주 계획, 이슈"],
  ["같은 업무 판단", "업무 목록(별칭 포함)을 HTML 안에 두고, 애매하면 '확인 필요'로 표시해 사람이 본다"],
  ["상태 표시가 없는 문장", "\"넘김·연기\"는 이월, 판단이 안 되면 '확인 필요'"],
  ["엑셀 읽는 방법", "외부 라이브러리 없이 브라우저 기능만으로 읽는다"],
  ["테스트", "사람이 브라우저에서 확인할 체크리스트로 한다"],
], 0.6, 1.3, 12.1, [3.4, 8.7], { fontSize: 14, rowH: 0.52, boldFirst: true });
s.addText([
  { text: "승인 전에 사람이 확인  ", options: { bold: true, color: C.accent3 } },
  { text: "엑셀 양식 3가지가 어떻게 다른지, '규칙으로 정하기 어려운 사례'가 원본 위치와 함께 적혀 있는지 본다." },
], { x: 0.6, y: 5.75, w: 12.1, h: 0.75, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: C.background2 }, fontSize: 15, color: C.text1, valign: "middle", margin: 0.15, isTextBox: true, objectName: "p1-approve" });

// 3단계 코드 생성
s = slideContent("실습 1", "3단계  코드 생성 (35분)");
body(s, [
  "승인하면 AI-DLC가 코드 계획을 쓰고 dashboard.html을 만든다",
  "기다리는 동안 코드 계획 파일을 읽어 본다",
  { text: "만들어지면 브라우저로 열고 엑셀 3개를 끌어다 놓는다", options: { bold: true } },
  "'표준 형식으로 바꾼 결과'를 펼쳐 세 과제가 같은 모양인가?",
  "항목마다 엑셀 원본 위치가 붙었나?",
], 0.6, 1.4, 6.0, 3.6, { fontSize: 17 });
s.addText([
  { text: "변환 결과 예시", options: { bold: true, breakLine: true, fontFace: THEME.bodyFontFace } },
  { text: "## 금주 실적", options: { breakLine: true } },
  { text: "- [진행 60%] 센서 데이터 수집 모듈 개발", options: { breakLine: true } },
  { text: "  (원본 PRJ-A-weekly.xlsx#1주차!B10)", options: { color: C.accent1 } },
], { x: 6.9, y: 1.4, w: 5.8, h: 2.3, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: C.background2 }, fontFace: MONO, fontSize: 13, color: C.text1, valign: "middle", margin: 0.2, paraSpaceAfter: 4, isTextBox: true, objectName: "conv-ex" });
sos(s, "완성본을 받아 aidlc-lab 안에 압축을 풀고 aidlc-lab/solutions/weekly/dashboard.html을 브라우저로 열어 4단계 체크리스트를 진행한다.", 0.6, 5.2, 12.1, 0.9);
s.addNotes("AI가 Python이나 엑셀 라이브러리 설치를 시도하면 '추가 설치 없이 HTML 파일 하나로, 브라우저 기능만으로 엑셀을 읽어줘'라고 답하게 한다. 15:20까지 대시보드가 안 나오면 완성본으로 넘어간다.");

// 4단계 빌드·테스트
s = slideContent("실습 1", "4단계  빌드·테스트 (15분)");
s.addText("브라우저에서 대시보드를 보며 직접 찾아본다.", { x: 0.6, y: 1.3, w: 12.1, h: 0.45, fontSize: 17, margin: 0, isTextBox: true, objectName: "p1-test-sub" });
const checks = [
  "칸을 눌렀을 때 나온 원본 위치를 엑셀에서 열어 같은 문장인지",
  "표현이 바뀌었는데 같은 줄로 이어진 업무",
  "'누락 의심' 칸: 계획에 있었는데 다음 주에 말없이 사라진 업무",
  "진행률이 그대로인 업무",
  "B과제 4주차 실적이 제대로 들어왔는지 (4주차 시트의 구역 제목이 다르다)",
  "화면 맨 위 경고: 엑셀에서 빠진 항목이 없는지",
];
checks.forEach((t, i) => {
  const y = 1.9 + i * 0.6;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: y + 0.08, w: 0.38, h: 0.38, rectRadius: 0.05, fill: { color: C.background1 }, line: { color: C.accent1, width: 2 }, objectName: id("box") });
  s.addText(t, { x: 1.15, y, w: 11.5, h: 0.55, fontSize: 17, color: C.text1, valign: "middle", margin: 0, isTextBox: true, objectName: id("chk") });
});
s.addText("문제가 없으면 승인. 문제가 있으면 \"변경 요청\"으로 무엇이 틀렸는지 말한다.", { x: 0.6, y: 5.55, w: 12.1, h: 0.4, fontSize: 16, bold: true, color: C.accent1, margin: 0, isTextBox: true, objectName: "p1-approve2" });
sos(s, "완성본의 solutions/weekly/dashboard.html을 브라우저로 열어 위 체크리스트를 진행한다.", 0.6, 6.05, 12.1, 0.6);
s.addNotes("정답: 표현 변경(A-03 통신 규격, C-02, C-03), 누락 의심 B-02 3주차, 진척 없음 C-01 3주차, 신규 A-05·C-04, 병합 항목 B-03·B-04, 확인 필요 C-04 2주차, B 4주차 구역 제목 '■ 금주 진행 사항'. 완성본은 이 경우에도 빠진 항목 0이 나온다.");

// 5단계 돌아보기
s = slideContent("실습 1", "5단계  돌아보기 (5분)");
body(s, [
  "aidlc/spaces/default/intents/ 아래를 열어 본다",
  "요구사항 → 코드 계획 → 테스트 결과가 단계별로 남아 있다",
  "나중에 누가 봐도 왜 이렇게 만들었는지 추적할 수 있다",
], 0.6, 1.4, 12.1, 2.0, { fontSize: 18 });
s.addText([
  { text: "B과제 4주차나 빠진 항목 경고를 놓쳤다면?", options: { breakLine: true, fontSize: 18, color: C.accent5 } },
  { text: "만든 AI는 자기 실수를 잘 못 찾는다", options: { fontSize: 32, bold: true, color: C.background1, breakLine: true } },
  { text: "→ 실습 2에서는 평가하는 AI를 따로 둔다", options: { fontSize: 18, color: C.accent2 } },
], { x: 0.6, y: 3.6, w: 12.1, h: 2.7, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: C.text2 }, valign: "middle", margin: 0.4, paraSpaceAfter: 8, isTextBox: true, objectName: "bridge" });

// =====================================================================
// 실습 2
pres.addSection({ title: "실습 2" });
s = pres.addSlide({ masterName: "DIVIDER", sectionTitle: "실습 2" });
s.addText("실습 2  표준 사양표 자동 변환기", { placeholder: "title" });
s.addText("다중 AI · 100분 · 작성 AI와 평가 AI가 사람 없이 자동 반복", { placeholder: "body" });

s = slideContent("실습 2", "왜 AI를 둘로 나누나");
s.addText("자기가 만든 것을 자기가 평가하면 믿기 어렵다", { x: 0.6, y: 1.3, w: 12.1, h: 0.55, fontSize: 22, bold: true, color: C.accent1, margin: 0, isTextBox: true, objectName: "why-sub" });
[["1", "따로 실행", "평가 AI는 작성 AI가 어떻게 생각했는지 모른다. 결과물과 원문만 받는다."],
 ["2", "고칠 권한 없음", "평가 AI는 지적만 한다. 고치는 건 작성 AI의 일이다."],
 ["3", "근거를 붙인다", "지적할 때는 원문 위치(파일:줄번호)를 꼭 붙인다. 근거 없는 지적은 하지 않는다."],
].forEach(([num, t, d], i) => {
  const x = 0.6 + i * 4.13;
  card(s, "", "", x, 2.2, 3.85, 3.6);
  stepCircle(s, num, x + 0.3, 2.5, C.accent1, 0.6);
  s.addText(t, { x: x + 0.3, y: 3.3, w: 3.3, h: 0.5, fontSize: 20, bold: true, color: C.text2, margin: 0, isTextBox: true, objectName: id("why-t") });
  s.addText(d, { x: x + 0.3, y: 3.9, w: 3.3, h: 1.7, fontSize: 15, color: C.text1, margin: 0, valign: "top", isTextBox: true, objectName: id("why-d") });
});
s.addNotes("고객 요청 원문: '자기가 만든 것을 자기가 평가하면 신뢰성이 없기 때문'. 신뢰성을 높이는 건 AI의 개수가 아니라 독립성이다. 그래서 둘이면 충분하다.");

s = slideContent("실습 2", "만들 때와 돌아갈 때");
card(s, "만들 때  ·  AI-DLC", "", 0.6, 1.35, 5.7, 4.4);
s.addText("사람이 단계마다 승인한다", { x: 0.85, y: 4.95, w: 5.2, h: 0.5, fontSize: 16, bold: true, color: C.accent3, margin: 0, isTextBox: true, objectName: "mk-note" });
card(s, "돌아갈 때  ·  자동 반복", "", 6.9, 1.35, 5.8, 4.4, { fill: HEX.text2, titleColor: C.accent2 });
s.addText("사람 없음 · 최대 5회", { x: 7.15, y: 4.95, w: 5.3, h: 0.5, fontSize: 16, bold: true, color: C.accent2, margin: 0, isTextBox: true, objectName: "run-note" });
s.addText("승인되면 표준 사양표 완성 · 5회 안에 안 끝나면 '사람 확인 필요'로 멈춘다", { x: 0.6, y: 6.0, w: 12.1, h: 0.45, fontSize: 16, color: C.text1, bold: true, margin: 0, isTextBox: true, objectName: "loop-end" });
s.addNotes("고객이 말한 '사람 승인 없이 자동화'는 돌아갈 때의 이야기다. 만들 때는 AI-DLC로 사람이 승인한다. 둘은 부딪히지 않는다.");
const makeSteps = ["요구사항 분석", "코드 생성", "빌드·테스트"];
makeSteps.forEach((t, i) => {
  const y = 2.05 + i * 0.95;
  s.addText(t, { x: 1.4, y, w: 4.0, h: 0.7, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: C.accent1 }, color: C.background1, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: id("mk") });
});
const loopSteps = [["작성 AI (Claude)", HEX.accent2], ["평가 AI (Codex)", HEX.accent2], ["지적 → 다시 작성", HEX.accent5]];
loopSteps.forEach(([t, col], i) => {
  const y = 2.05 + i * 0.95;
  s.addText(t, { x: 7.75, y, w: 4.1, h: 0.7, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: col }, color: C.text1, fontSize: 16, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: id("lp") });
});
s.addText("↻", { x: 11.95, y: 2.6, w: 0.6, h: 1.2, fontSize: 36, bold: true, color: C.accent2, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "loop-icon" });

// 실습 2 목표·시간
s = slideContent("실습 2", "실습 2 목표: 데이터시트 3종 → 표준 사양표");
card(s, "A사", "영문 표", 0.6, 1.35, 2.6, 1.3, { size: 15 });
card(s, "B사", "국문 표", 0.6, 2.85, 2.6, 1.3, { size: 15 });
card(s, "C사", "영문 문장", 0.6, 4.35, 2.6, 1.3, { size: 15 });
arrow(s, 3.3, 3.25, 0.7);
s.addText([
  { text: "표준 사양표 (11개 항목)", options: { bold: true, fontSize: 18, color: C.background1, breakLine: true } },
  { text: "용어 · 단위 통일", options: { fontSize: 15, color: C.accent5, breakLine: true } },
  { text: "예) 1.8×10⁻³ °/s → 6.48 °/h", options: { fontSize: 15, color: C.accent2, breakLine: true } },
  { text: "칸마다 원문 위치를 근거로 남김", options: { fontSize: 15, color: C.accent5 } },
], { x: 4.1, y: 1.35, w: 3.6, h: 4.3, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.08, fill: { color: C.text2 }, valign: "middle", margin: 0.3, paraSpaceAfter: 8, isTextBox: true, objectName: "spec-box" });
table(s, [
  ["순서", "시간"],
  ["왜 AI를 둘로 나누나 (설명)", "10분"],
  ["시작", "5분"],
  ["AI-DLC 요구사항 분석", "20분"],
  ["AI-DLC 코드 생성", "15분"],
  ["AI-DLC 빌드·테스트", "15분"],
  ["자동 반복 실행", "15분"],
  ["정답표와 비교", "15분"],
  ["내 업무로 옮기는 법", "5분"],
], 8.1, 1.35, 4.6, [3.4, 1.2], { fontSize: 14, rowH: 0.46 });
s.addText("가상 회사 · 가상 제품의 교육용 자료입니다.", { x: 0.6, y: 6.0, w: 7.1, h: 0.4, fontSize: 14, color: C.accent4, margin: 0, isTextBox: true, objectName: "p2-virtual" });

// 시작
s = slideContent("실습 2", "1단계  시작 (5분)");
cmdBox(s, ["cd ~/aidlc-lab/converter", "aidlc config --harness claude", "claude"], 0.6, 1.35, 7.2);
s.addText([
  { text: "Claude가 열리면 입력", options: { bold: true, breakLine: true } },
  { text: "/aidlc --doctor", options: { fontFace: MONO, color: C.accent1, bold: true, breakLine: true } },
  { text: "연결이 정상인지 확인한다" },
], { x: 8.2, y: 1.75, w: 4.5, h: 1.6, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: C.background2 }, fontSize: 16, color: C.text1, valign: "middle", margin: 0.2, paraSpaceAfter: 6, isTextBox: true, objectName: "doctor2" });
card(s, "폴더 안에 있는 것", "datasheets/  가상 데이터시트 3종 (A사 영문 표, B사 국문 표, C사 영문 문장)\nstandard/schema.json  표준 사양표 양식 (11개 항목과 단위)\nharness/  자동 반복 절차(LOOP.md)와 task 폴더 형식(CONTRACT.md). 수정하지 않는다", 0.6, 4.0, 12.1, 2.2, { size: 15 });

// 요구사항 분석
s = slideContent("실습 2", "2단계  요구사항 분석 (20분)");
promptBox(s,
  "/aidlc --scope express harness/LOOP.md(수정 금지)로 자동 반복할 task 폴더를 만든다. task 폴더 형식은 harness/CONTRACT.md를 따른다.\n" +
  "업무: datasheets 폴더의 가상 IMU 데이터시트 3종을 standard/schema.json 표준 양식으로 바꾼다.\n" +
  "task 폴더에는 task.md, author.md(작성 AI 역할), reviewer.md(평가 AI 역할) 세 파일만 둔다. 코드는 만들지 않는다.\n" +
  "작성 AI는 원문에 없는 값을 지어내지 않고 '미기재'로 둔다. 값마다 원문 근거(파일경로:줄번호)를 남긴다.\n" +
  "평가 AI는 고치지 않고 지적만 한다. 빠진 항목, 근거 줄에 값이 실제로 있는지, 단위 변환 계산, 비슷하지만 다른 용어, 1σ·typ·max 같은 기준 누락을 본다.\n" +
  "작성 AI 모델은 haiku, 평가 AI는 codex, 최대 회차는 5로 한다.",
  0.6, 1.3, 12.1, 3.9, { fontSize: 15 });
s.addText("AI-DLC가 질문을 하면 다음 장의 추천 답을 쓴다.", { x: 0.6, y: 5.45, w: 12.1, h: 0.4, fontSize: 15, color: C.accent4, margin: 0, isTextBox: true, objectName: "p2-req-note" });

s = slideContent("실습 2", "2단계  AI-DLC 질문에 답하기");
table(s, [
  ["질문이 이런 내용이면", "이렇게 답한다"],
  ["표준 항목·단위", "standard/schema.json 그대로. 바꾸지 않는다"],
  ["단위 변환 규칙", "데이터시트에 나온 단위를 모두 표준 단위로 바꿀 수 있게 한다"],
  ["애매한 항목", "같은 뜻인지 확실하지 않으면 '확인 필요' + 이유"],
  ["코드나 테스트", "만들지 않는다. task 폴더는 글로만 만든다"],
  ["그 밖의 질문", "추천값으로 진행해줘"],
], 0.6, 1.3, 12.1, [3.4, 8.7], { fontSize: 15, rowH: 0.6, boldFirst: true });
s.addText([
  { text: "승인 전에 사람이 확인  ", options: { bold: true, color: C.accent3 } },
  { text: "요구사항 문서에 '평가 AI가 특히 볼 것'이 적혀 있는지 본다." },
], { x: 0.6, y: 5.3, w: 12.1, h: 0.8, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, fill: { color: C.background2 }, fontSize: 15, color: C.text1, valign: "middle", margin: 0.15, isTextBox: true, objectName: "p2-approve" });

// 코드 생성·빌드·테스트
s = slideContent("실습 2", "3·4단계  코드 생성 (15분) · 빌드·테스트 (15분)");
card(s, "코드 생성", "AI-DLC가 task 폴더를 만든다 (코드 없이 글 3개)\n\ntask.md  업무 설정 (모델, 최대 회차)\nauthor.md  작성 AI 역할\nreviewer.md  평가 AI 역할", 0.6, 1.35, 5.9, 3.3, { size: 15 });
card(s, "빌드·테스트", "CONTRACT.md 형식에 맞는지 확인하고 승인\n\n· task.md: haiku, codex, 최대 5회\n· author.md: 지어내지 않기, 근거 줄번호\n· reviewer.md: 지적만, 근거 붙이기", 6.8, 1.35, 5.9, 3.3, { size: 15 });
promptBox(s, "aidlc-lab/solutions/converter/answers/task 폴더를 지금 폴더에 task라는 이름으로 복사해줘.", 0.6, 4.9, 12.1, 1.2, { label: "막혔을 때 프롬프트 · 완성본 task로 넘어가기", labelW: 4.0, fontSize: 15 });
s.addText("완성본을 aidlc-lab 폴더 안에 압축 해제한 뒤 붙여넣는다. 그다음 자동 반복 단계로 넘어간다.", { x: 0.6, y: 6.2, w: 12.1, h: 0.4, fontSize: 14, color: C.accent4, margin: 0, isTextBox: true, objectName: "p2-sos" });

// 자동 반복
s = slideContent("실습 2", "5단계  자동 반복 돌리기 (15분)");
s.addText("Claude를 끄고(/exit) 새 터미널에서 실행한다. 실행 중에는 아무것도 하지 않는다.", { x: 0.6, y: 1.3, w: 12.1, h: 0.45, fontSize: 17, bold: true, color: C.accent1, margin: 0, isTextBox: true, objectName: "loop-sub" });
cmdBox(s, ["cd ~/aidlc-lab/converter", "claude \"harness/LOOP.md의 절차대로 task 폴더를 끝까지 실행해줘.\" --permission-mode acceptEdits --allowedTools \"Bash(codex exec *)\""], 0.6, 1.9, 12.1, { fontSize: 12 });
s.addText([
  { text: "끝나면 runs/run-1/report.md를 열어 찾는다", options: { bold: true, breakLine: true } },
  { text: "평가 AI가 지적한 것 (파일, 항목, 근거 줄)", options: { bullet: true, breakLine: true } },
  { text: "몇 회차에 승인됐는지, '사람 확인 필요'로 멈췄는지", options: { bullet: true, breakLine: true } },
  { text: "round-1-review-input.md: 평가 AI가 받은 지시에 작성 AI의 설명이 없는지", options: { bullet: true } },
], { x: 0.6, y: 3.7, w: 7.4, h: 1.8, fontSize: 15, color: C.text1, valign: "top", margin: 0, paraSpaceAfter: 6, isTextBox: true, objectName: "loop-find" });
s.addText("작성 AI는 일부러 작은 모델(haiku)로 둔다. 실수가 나와야 평가 AI의 역할이 보인다.", { x: 8.3, y: 3.7, w: 4.4, h: 1.4, fontSize: 14, color: C.accent4, margin: 0, valign: "top", isTextBox: true, objectName: "loop-why" });
sos(s, "Codex가 안 되면 task/task.md의 평가 AI를 claude로 바꾸고 다시 실행한다.", 0.6, 5.75, 12.1, 0.7);
s.addNotes("진행자(Claude Code)는 판단하지 않고 LOOP.md 규칙만 적용한다. 실제 실행 예: 1회차에 평가 AI가 'C사 within 300 ppm은 max 기준인데 기준이 비었다'를 잡고 2회차에 승인됐다. 결과는 매번 달라서 1회차에 바로 승인될 수도 있다. 그때는 완성본 answers/sample-run/report.md를 화면에 띄운다.");

// 정답 비교
s = slideContent("실습 2", "6단계  정답표와 비교 (15분)");
s.addText("완성본의 grade.html을 브라우저로 열고, output/spec.json을 끌어다 놓는다.", { x: 0.6, y: 1.3, w: 12.1, h: 0.45, fontSize: 17, margin: 0, isTextBox: true, objectName: "grade-sub" });
cmdBox(s, ["aidlc-lab/solutions/converter/answers/grade.html"], 0.6, 1.9, 12.1, { label: "브라우저로 열 파일", labelW: 2.4 });
card(s, "확인할 질문 1", "33칸 중 몇 칸이 맞았나?\n틀린 칸은 작성 AI와 평가 AI가 둘 다 놓친 것. 마지막은 누가 확인해야 할까?", 0.6, 3.5, 5.9, 2.3, { size: 16 });
card(s, "확인할 질문 2", "C사 '자이로 바이어스 안정도'는 무엇으로 되어 있나?\n정답은 미기재. '확인 필요'와 무엇이 다른가?", 6.8, 3.5, 5.9, 2.3, { size: 16 });
s.addNotes("함정 10개 정답은 강사 노트 참고. 사전 실행 두 번 모두 32/33: C사 바이어스 안정도를 작성 AI가 확인 필요로 두고 평가 AI도 통과시켰다. AI 둘이 서로 검사해도 둘 다 놓칠 수 있고, 마지막은 사람이 본다는 메시지로 마무리한다.");

// 옮기는 법
s = slideContent("실습 2", "7단계  내 업무로 옮기려면 (5분)");
card(s, "그대로 둔다", "harness/\n자동 반복 절차는 어떤 업무에도 그대로 쓴다", 0.6, 1.4, 5.9, 2.2, { size: 16 });
card(s, "새로 만든다", "/aidlc로 내 업무용 task 폴더\n오늘과 같은 순서로 만든다", 6.8, 1.4, 5.9, 2.2, { size: 16 });
table(s, [
  ["오늘 요청문의 이 부분을", "이렇게 바꾼다"],
  ["datasheets", "내 문서 폴더"],
  ["standard/schema.json", "내 결과 양식"],
  ["평가 AI가 볼 것", "내 업무에서 자주 틀리는 것"],
], 0.6, 3.85, 12.1, [6.05, 6.05], { fontSize: 16, rowH: 0.5 });
s.addText("2일차 하네스 강의에서 이 부분을 자세히 다룹니다.", { x: 0.6, y: 6.0, w: 12.1, h: 0.4, fontSize: 15, color: C.accent1, bold: true, margin: 0, isTextBox: true, objectName: "move-note" });

// =====================================================================
// 마무리
pres.addSection({ title: "마무리" });
s = slideContent("마무리", "2일차 준비: 내 업무 정하기 (30분)");
promptBox(s,
  "2일차에 AI로 자동화할 내 업무를 정리하려고 해.\n" +
  "아래 세 가지를 바탕으로 입력 자료, 처리 단계, 결과 양식, 사람이 꼭 확인할 지점을 표로 정리해줘.\n" +
  "자료를 파일로 준비하기 어려운 업무라면 범위를 줄이는 방법도 제안해줘.\n" +
  "1. 자동화하고 싶은 업무: (예: 매주 팀원 주간보고 취합)\n" +
  "2. 넣을 자료: (예: 팀원별 엑셀 주간보고)\n" +
  "3. 받고 싶은 결과: (예: 과제별 요약표)",
  0.6, 1.3, 7.4, 4.6, { fontSize: 15 });
card(s, "2일차에 가져올 것", "자동화하고 싶은 업무 1개\n익명화한 자료 2~3건\n받고 싶은 결과 양식", 8.3, 1.3, 4.4, 2.2, { size: 15 });
card(s, "자료가 없다면", "1. 공개된 시판 부품 데이터시트\n2. AI에게 비슷한 가상 문서 만들게 하기\n3. 실습 1 주간보고를 우리 팀 양식으로", 8.3, 3.7, 4.4, 2.2, { size: 14 });
s.addText("실제 사내 자료는 꼭 익명화한 다음 사용합니다.", { x: 0.6, y: 6.15, w: 12.1, h: 0.4, fontSize: 15, bold: true, color: C.accent3, margin: 0, isTextBox: true, objectName: "anon" });
s.addNotes("괄호 안 예시를 자기 업무로 바꿔 보내게 한다. 시스템 접속이 꼭 필요한 업무는 '파일로 내보낸 다음부터'로 범위를 줄이게 안내한다.");

(async () => {
  await pres.writeFile({ fileName: "day1.pptx" });
  await applyTheme("day1.pptx", THEME);
  console.log("written");
})();
