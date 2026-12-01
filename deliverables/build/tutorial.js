// 4일·16시간 실습 튜토리얼 덱
const path = require("path");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");
const { THEME, HEX, makePres, gate, codeBox, numDot, card, bullets, table } = require("./lib");

const OUT = path.join(__dirname, "..", "마이크로인피니티_AI-DLC_4일실습_튜토리얼.pptx");
const { pres, C } = makePres({ title: "AI-DLC 4일 실습 튜토리얼", footer: "마이크로인피니티 AX 교육 · AI-DLC 4일 실습 튜토리얼" });
const T = (text, o) => ({ text, options: o || {} });
let section = null;
function sec(title) { pres.addSection({ title }); section = title; }
function content(kicker, title) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(kicker, { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  return s;
}
// 라벨 + 본문 묶음
function labelBlock(s, x, y, w, h, label, body, { size = 14, labelColor } = {}) {
  s.addText([T(label, { bold: true, color: labelColor || C.accent1, breakLine: true }), ...(Array.isArray(body) ? body : [T(body, { color: C.text1 })])], { x, y, w, h, fontSize: size, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 4 });
}
// 실습 장 공통 하단: 기대 결과 / 막히면
function expectBar(s, expect, trouble) {
  card(pres, s, 0.6, 6.05, 7.0, 0.8, { fill: C.background2 });
  s.addText([T("기대 결과  ", { bold: true, color: C.accent6 }), T(expect, { color: C.text1 })], { x: 0.8, y: 6.05, w: 6.6, h: 0.8, fontSize: 13, valign: "middle", margin: 0, isTextBox: true });
  card(pres, s, 7.8, 6.05, 4.9, 0.8, { fill: C.background2 });
  s.addText([T("막히면  ", { bold: true, color: C.accent5 }), T(trouble, { color: C.text1 })], { x: 8.0, y: 6.05, w: 4.5, h: 0.8, fontSize: 13, valign: "middle", margin: 0, isTextBox: true });
}
function promptCard(s, x, y, w, h, text, title = "AI 요청문") {
  card(pres, s, x, y, w, h, { fill: C.background1, line: C.accent1 });
  s.addText(title, { x: x + 0.2, y: y + 0.12, w: w - 0.4, h: 0.3, fontSize: 12, bold: true, color: C.accent1, margin: 0, isTextBox: true });
  s.addText(text, { x: x + 0.2, y: y + 0.45, w: w - 0.4, h: h - 0.55, fontSize: 15, color: C.text1, valign: "top", margin: 0, isTextBox: true });
}

const DAYS = [
  { n: 1, title: "요청·기존 코드 이해", goal: "요청을 요구사항으로 바꾸고, 바꿀 곳과 영향 범위를 근거와 함께 찾음", out: "requirements.md · impact.md · 조별 CLAUDE.md",
    rows: [[0, 30, "AI-DLC 흐름 · 역할 배정", "설명"], [30, 60, "기준 코드 실행 · 장애 재현 · 규칙 파일", "실습"], [60, 120, "요구사항 정리", "실습"], [120, 180, "기존 코드 · 변경 영향 분석", "실습"], [180, 225, "근거 검토 · 누락 확인", "검토"], [225, 240, "결과 정리", "정리"]] },
  { n: 2, title: "계획·시험 먼저", goal: "요구마다 시험을 연결하고, 구현 전에 '미구현이라서' 실패함을 증명함", out: "plan.md · 추가 시험 · 실패 실행 기록",
    rows: [[0, 30, "요구사항 동료 검토", "검토"], [30, 75, "작업 계획 · 요구-시험 연결", "실습"], [75, 150, "정상 · 오류 · 경계 시험 작성", "실습"], [150, 195, "수정 전 실패 실행", "실습"], [195, 225, "기대값 독립 검토", "검토"], [225, 240, "계획 확인", "정리"]] },
  { n: 3, title: "구현·오류 분석", goal: "계획 범위 안에서 구현하고, 자동 검증과 재현 근거로 결과를 확인함", out: "수정 코드 · 회귀 시험 · verification.md",
    rows: [[0, 30, "계획 · 실패 재확인", "검토"], [30, 105, "작은 변경 구현", "실습"], [105, 150, "전체 시험 · 검증 자동화", "실습"], [150, 195, "로그 가설 검증 · 회귀 시험", "실습"], [195, 225, "코드 리뷰", "검토"], [225, 240, "결과 · 한계 기록", "정리"]] },
  { n: 4, title: "문서화·팀 기준", goal: "다른 사람이 문서만으로 재현하게 만들고, 4일 경험을 팀 공통 기준으로 남김", out: "README · CHANGES · 팀 기준 v0 · 후속 파일럿",
    rows: [[0, 30, "기록 누락 확인", "검토"], [30, 90, "실행 안내 · 변경 설명", "실습"], [90, 150, "다른 조가 문서만 보고 실행", "검토"], [150, 195, "팀 공통 기준 작성", "실습"], [195, 225, "실제 업무 후속 파일럿 선정", "실습"], [225, 240, "발표 · 회고", "정리"]] },
];
const KIND = { 설명: C.accent3, 실습: C.accent1, 검토: C.accent2, 정리: C.text2 };

function dayDivider(d) {
  sec(`DAY ${d.n} · ${d.title}`);
  const s = pres.addSlide({ masterName: "DIVIDER", sectionTitle: section });
  s.addText(`DAY ${d.n}`, { placeholder: "kicker" });
  s.addText(d.title, { placeholder: "title" });
  s.addText(d.goal, { x: 0.8, y: 3.35, w: 5.2, h: 1.2, fontSize: 17, color: C.accent4, valign: "top", margin: 0, isTextBox: true });
  s.addText([T("제출물", { bold: true, color: C.accent2, breakLine: true }), T(d.out, { color: C.background1, bold: true })], { x: 0.8, y: 4.9, w: 5.2, h: 1.0, fontSize: 15, valign: "top", margin: 0, isTextBox: true });
  // 시간표
  s.addText("시간표 (분, 휴식 별도)", { x: 6.9, y: 1.0, w: 5.8, h: 0.4, fontSize: 14, bold: true, color: C.accent4, margin: 0, isTextBox: true });
  d.rows.forEach(([a, b, t, k], i) => {
    const y = 1.55 + i * 0.82;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.9, y, w: 5.8, h: 0.68, rectRadius: 0.08, fill: { color: C.text1 }, line: { color: C.text1 } });
    s.addText(`${a}–${b}`, { x: 7.05, y, w: 1.15, h: 0.68, fontSize: 14, bold: true, color: C.accent2, valign: "middle", margin: 0, isTextBox: true, fontFace: "Courier New" });
    s.addText(t, { x: 8.2, y, w: 3.4, h: 0.68, fontSize: 15, color: C.background1, valign: "middle", margin: 0, isTextBox: true });
    if (k === "검토") gate(pres, s, 12.15, y + 0.15, 0.38);
    else s.addText(k, { x: 11.6, y, w: 1.0, h: 0.68, fontSize: 12, color: C.accent4, align: "right", valign: "middle", margin: 0, isTextBox: true });
  });
  return s;
}

// ═════════════ 표지·공통 ═════════════
sec("시작");
{
  const s = pres.addSlide({ masterName: "COVER", sectionTitle: section });
  s.addText("마이크로인피니티 AX 교육 · 4일 16시간 실습", { placeholder: "kicker" });
  s.addText("AI-DLC 실습\n튜토리얼", { placeholder: "title" });
  s.addText("요청 정리부터 문서화까지, AI 에이전트와 실제 코드를 바꾸고 증명하는 4일", { placeholder: "body" });
  s.addText("교육용 예제 코드 기반 · 고객 허용 시 실제 코드로 교체 가능", { x: 0.8, y: 6.5, w: 7.5, h: 0.35, fontSize: 13, color: C.accent3, margin: 0, isTextBox: true });
  ["DAY 1  요청·기존 코드 이해", "DAY 2  계획·시험 먼저", "DAY 3  구현·오류 분석", "DAY 4  문서화·팀 기준"].forEach((t, i) => {
    const y = 1.5 + i * 1.15;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.9, y, w: 3.75, h: 0.8, rectRadius: 0.1, fill: { color: C.text2 }, line: { color: C.accent1, width: 1 } });
    s.addText([T(t.slice(0, 5), { color: C.accent2, bold: true }), T(t.slice(5), { color: C.background1, bold: true })], { x: 9.15, y, w: 3.4, h: 0.8, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
  });
  s.addNotes("강사용 노트 포함 자료. 화면에는 수강생이 해야 할 일과 기대 결과만 두고, 진행 멘트·시간 조절·흔한 문제는 각 장의 발표자 노트와 실습 패키지 instructor/answers.md에 있음.");
}
{
  const s = content("4일 한눈에", "매일 240분, 실습 중심으로 진행함");
  const x0 = 1.9, x1 = 12.7, scale = (x1 - x0) / 240, y0 = 2.25, rh = 0.82;
  [0, 60, 120, 180, 240].forEach((m) => {
    const x = x0 + m * scale;
    s.addShape(pres.shapes.LINE, { x, y: y0 - 0.1, w: 0, h: rh * 4 + 0.1, line: { color: HEX.accent4, width: 0.75, dashType: "dash" } });
    s.addText(`${m}분`, { x: x - 0.4, y: y0 - 0.45, w: 0.8, h: 0.3, fontSize: 11, color: C.accent3, align: "center", margin: 0, isTextBox: true });
  });
  DAYS.forEach((d, i) => {
    const y = y0 + i * rh;
    s.addText([T(`DAY ${d.n}`, { bold: true, color: C.accent1, breakLine: true }), T(d.title, { color: C.text1 })], { x: 0.6, y, w: 1.3, h: rh - 0.12, fontSize: 12, valign: "middle", margin: 0, isTextBox: true });
    d.rows.forEach(([a, b, t, k]) => {
      const x = x0 + a * scale + 0.02, w = (b - a) * scale - 0.04;
      s.addShape(pres.shapes.RECTANGLE, { x, y, w, h: rh - 0.12, fill: { color: KIND[k] }, line: { color: KIND[k] } });
      const short = b - a <= 15 ? (k === "정리" ? (d.n === 4 ? "발표" : "정리") : "") : t;
      s.addText(short, { x: x + 0.05, y, w: w - 0.1, h: rh - 0.12, fontSize: b - a <= 30 ? 10 : 12, color: C.background1, bold: true, align: "center", valign: "middle", margin: 0, isTextBox: true, fit: "shrink" });
    });
  });
  // 범례
  Object.entries({ 설명: "개념 설명", 실습: "AI와 직접 작업", 검토: "사람 확인 (동료·강사 검토)", 정리: "정리·발표" }).forEach(([k, d], i) => {
    const x = 0.6 + i * 3.05;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 5.75, w: 0.3, h: 0.3, fill: { color: KIND[k] }, line: { color: KIND[k] } });
    s.addText(d, { x: x + 0.42, y: 5.7, w: 2.6, h: 0.4, fontSize: 13, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("총 16시간 = 240분 × 4일 (휴식·점심 별도). 각 일차 마지막 15분은 지연을 흡수하는 버퍼로도 씀. 2~3인 1조, 구현자·검토자 역할을 일차마다 교대.", { x: 0.6, y: 6.3, w: 12.1, h: 0.55, fontSize: 13, color: C.accent3, margin: 0, isTextBox: true });
  s.addNotes("전체 일정표. 실습(청록) 비중이 가장 크고, 호박색 블록은 사람이 AI 산출물을 확인하는 시간임. 시간은 순수 학습 기준이며 휴식 포함 여부는 고객과 확인해야 함. 하루 4시간이면 오전 또는 오후 반일 운영을 가정함.");
}
{
  const s = content("실습 규칙", "AI가 빨리 쓰는 것보다 사람이 확인할 수 있게 남기는 것이 우선");
  const gates = [["범위·계획 확인", "requirements.md, plan.md가 승인되기 전에는 코드를 고치지 않음"], ["변경·결과 확인", "AI가 '통과'라고 말해도 검토자가 check를 직접 실행해 확인함"], ["반영 확인", "리뷰 체크리스트를 통과한 변경만 커밋함"]];
  s.addText("사람 확인 지점", { x: 0.6, y: 1.8, w: 5.6, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  gates.forEach(([g, d], i) => {
    const y = 2.35 + i * 1.25;
    gate(pres, s, 0.6, y + 0.05, 0.45);
    labelBlock(s, 1.25, y, 4.9, 1.1, g, d, { size: 14, labelColor: C.text1 });
  });
  s.addText("지켜야 할 4가지", { x: 6.7, y: 1.8, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  const rules = [["기록으로 넘긴다", "말로 전달하지 않고 docs/ 문서로 다음 단계·다음 사람에게 넘김"], ["실행 증거를 붙인다", "실행한 명령과 실제 출력만 적고, 안 한 것은 '미실행'으로 표시"], ["시험을 건드리지 않는다", "통과시키려고 시험 삭제·건너뛰기·기대값 변경 금지"], ["범위를 지킨다", "계획에 없는 파일은 수정하지 않음 (git diff --stat으로 확인)"]];
  rules.forEach(([t, d], i) => {
    const y = 2.35 + i * 0.92;
    numDot(pres, s, 6.7, y + 0.04, i + 1, { size: 0.42 });
    labelBlock(s, 7.3, y, 5.4, 0.85, t, d, { size: 14, labelColor: C.text1 });
  });
  card(pres, s, 0.6, 6.05, 12.1, 0.8, { fill: C.background2 });
  s.addText([T("역할  ", { bold: true, color: C.text2 }), T("구현자: AI 에이전트와 작업하고 기록함 · 검토자: 확인 지점에서 승인/반려함 · 일차마다 교대", { color: C.text1 })], { x: 0.85, y: 6.05, w: 11.6, h: 0.8, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("첫날 30분 안에 설명. 중급 이상 대상이므로 프롬프트 요령보다 '무엇을 확인하고 무엇을 남기는가'에 집중함. 이 규칙은 starter/CLAUDE.md(AGENTS.md)에 이미 들어 있어 AI 에이전트도 같은 규칙을 따르게 됨.");
}
{
  const s = content("실습 환경", "실습 패키지와 첫 실행");
  codeBox(pres, s, 0.6, 1.8, 5.6, 4.05, [
    { text: "practice/", color: HEX.accent2, bold: true },
    { text: "├─ starter/        수강생 작업 폴더" },
    { text: "│  ├─ analyzer.py   수정 대상" },
    { text: "│  ├─ test_analyzer.py" },
    { text: "│  ├─ cli.py        실행 도구(수정X)" },
    { text: "│  ├─ CLAUDE.md / AGENTS.md" },
    { text: "│  ├─ docs/         양식 4종" },
    { text: "│  ├─ samples/      dev.log 등" },
    { text: "│  └─ scripts/      check·pre-commit" },
    { text: "├─ incident/       3일차 장애 과제" },
    { text: "├─ prompts.md      요청문 카드" },
    { text: "├─ team-standard-template.md" },
    { text: "└─ instructor/     강사용(배포X)", color: "F2B8A0" },
  ], { fontSize: 13, title: "폴더 구성" });
  codeBox(pres, s, 6.5, 1.8, 6.2, 2.45, [
    { text: "$ cp -r starter team-a && cd team-a", color: HEX.accent4 },
    { text: "$ git init && git add . && git commit -m baseline", color: HEX.accent4 },
    { text: "$ bash scripts/check.sh", color: HEX.accent4 },
    { text: "Ran 1 test in 0.000s" },
    { text: "OK", color: "9FD8B0", bold: true },
  ], { fontSize: 12, title: "첫 실행 (Windows: powershell -File scripts/check.ps1)" });
  labelBlock(s, 6.5, 4.45, 6.2, 1.4, "준비물", bullets(["Python 3.10 이상, Git", "고객이 허용한 AI 코딩 에이전트 1종 (예: Claude Code, Codex)", "설치 방법은 교육 직전 각 도구의 최신 공식 문서로 재확인"], { gap: 3 }), { size: 14 });
  expectBar(s, "시험 1개 통과(OK). 조별 폴더가 Git 커밋 1개 상태로 준비됨", "python 없음 → Windows는 py, macOS/Linux는 python3");
  s.addNotes("사전 진단 결과에 따라 실습 PC 환경을 맞춤. 외부 AI 도구 사용이 제한되면 고객 허용 도구로 대체하고, 요청문 카드는 그대로 사용 가능. instructor/ 폴더는 배포하지 않음. Claude Code 설치는 code.claude.com/docs/en/setup 최신 안내 확인.");
}
{
  const s = content("공통 과제", "4일 동안 요청 1건을 끝까지 처리함");
  card(pres, s, 0.6, 1.8, 5.9, 1.45, { fill: C.text2 });
  s.addText([T("요청자 원문", { bold: true, color: C.accent2, breakLine: true }), T("\"개발용 로그 분석기가 잘못된 한 줄 때문에 종료됨. 오류 줄은 기록하고 계속 처리하되 기존 정상 분석 결과는 유지해 주세요.\"", { color: C.background1 })], { x: 0.85, y: 1.8, w: 5.4, h: 1.45, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  labelBlock(s, 0.6, 3.45, 5.9, 2.5, "입력·결과 계약 (1일차에 함께 확정)", bullets([
    "한 줄 = 시각,수준,메시지 · split(\",\", 2)라 메시지 안 쉼표 허용",
    "필드 앞뒤 공백 제거 · 수준은 INFO 또는 ERROR",
    "시각·메시지 빈 값은 오류 줄 · 빈 줄도 오류 줄",
    "결과: total · errors · invalid · invalid_lines(1부터)",
    "제외: 파일 I/O 변경, GUI, 배포, 날짜 형식 검사",
  ], { gap: 4 }), { size: 13 });
  codeBox(pres, s, 6.8, 1.8, 5.9, 1.85, [
    { text: "# samples/dev.log", color: HEX.accent2 },
    { text: "2026-01-01T09:00:00,INFO,start" },
    { text: "2026-01-01T09:00:01,ERROR,connection failed, retry 1" },
    { text: "broken", color: "F2B8A0" },
    { text: "2026-01-01T09:00:03,INFO,done" },
  ], { fontSize: 12 });
  codeBox(pres, s, 6.8, 3.85, 5.9, 2.1, [
    { text: "# 지금 (출발 코드)", color: HEX.accent2 },
    { text: "ValueError: not enough values to unpack", color: "F2B8A0" },
    { text: "" },
    { text: "# 완료 후 (목표)", color: HEX.accent2 },
    { text: "{\"total\": 3, \"errors\": 1," },
    { text: " \"invalid\": 1, \"invalid_lines\": [3]}", color: "9FD8B0" },
  ], { fontSize: 12 });
  card(pres, s, 0.6, 6.15, 12.1, 0.7, { fill: C.background2 });
  s.addText("왜 이 예제인가: 언어·장비 없이 30분 안에 실행되고, 요구 정리·영향·시험·장애·문서 5단계를 모두 담을 만큼 작음. 고객 허용 시 같은 흐름을 실제 코드에 적용함.", { x: 0.85, y: 6.15, w: 11.6, h: 0.7, fontSize: 13, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("목표 출력은 실습 패키지의 강사용 정답을 실제로 실행해 확인한 값임. 수강생에게는 계약을 '정답'으로 주지 말고, 1일차 요구 정리 결과와 비교해 함께 확정하는 방식으로 진행함(가정·미확정 질문을 스스로 찾게 하기 위함). Python 단위 시험은 임베디드·실장비 검증을 대신하지 않음.");
}

// ═════════════ DAY 1 ═════════════
dayDivider(DAYS[0]).addNotes("1일차 목표: '코드를 고치기 전에' 무엇을 바꿀지 합의하는 습관. 0~30분은 운영방안의 AI-DLC 흐름과 사람 확인 지점, 조·역할 배정. 마지막 15분은 지연 흡수 버퍼.");
{
  const s = content("Lab 1-1 · 30–60분", "기준 코드를 실행하고, 장애를 직접 재현함");
  const steps = [["조별 폴더 준비", "cp -r starter team-a → git 초기 커밋"], ["기준 시험 실행", "bash scripts/check.sh → 1개 통과 확인"], ["장애 재현", "python cli.py samples/dev.log → ValueError 확인"], ["규칙 파일 읽기", "CLAUDE.md를 AI 에이전트가 읽는지 확인 (\"이 프로젝트 규칙을 요약해줘\")"]];
  steps.forEach(([t, d], i) => {
    const y = 1.85 + i * 0.95;
    numDot(pres, s, 0.6, y + 0.03, i + 1, { size: 0.42 });
    labelBlock(s, 1.2, y, 5.3, 0.9, t, d, { size: 14, labelColor: C.text1 });
  });
  codeBox(pres, s, 6.8, 1.85, 5.9, 3.95, [
    { text: "$ python cli.py samples/clean.log", color: HEX.accent4 },
    { text: "{\"total\": 2, \"errors\": 1}" },
    { text: "" },
    { text: "$ python cli.py samples/dev.log", color: HEX.accent4 },
    { text: "Traceback (most recent call last):" },
    { text: "  ..." },
    { text: "  File \"analyzer.py\", line 5, in summarize" },
    { text: "    timestamp, level, message = ..." },
    { text: "ValueError: not enough values to unpack", color: "F2B8A0" },
    { text: "(expected 3, got 1)", color: "F2B8A0" },
  ], { fontSize: 12, title: "실제 출력" });
  expectBar(s, "정상 로그는 분석됨, dev.log 3번째 줄 'broken'에서 종료됨을 직접 확인", "ModuleNotFoundError → team-a 폴더 안에서 실행했는지 확인");
  s.addNotes("수강생이 AI에게 묻기 전에 직접 실행해서 현재 상태를 눈으로 보게 함. 4번 단계에서 에이전트가 CLAUDE.md(또는 AGENTS.md)를 읽고 '요구 정리 전에는 코드 수정 금지' 등을 요약하면 정상. 요약하지 못하면 도구별 프로젝트 규칙 파일 위치를 확인함.");
}
{
  const s = content("Lab 1-1 · 규칙 파일", "AI 에이전트에게 팀 규칙을 파일로 줌");
  codeBox(pres, s, 0.6, 1.8, 6.6, 4.05, [
    { text: "# 프로젝트 규칙 (CLAUDE.md 발췌)", color: HEX.accent2, bold: true },
    { text: "## 작업 순서" },
    { text: "1. 바로 코드를 고치지 않음." },
    { text: "   docs/requirements.md 정리 후 사람 확인" },
    { text: "2. 영향 분석은 docs/impact.md," },
    { text: "   주장마다 파일·함수 근거, 미확인 표시" },
    { text: "3. 구현 전 plan.md와 실패 시험 먼저" },
    { text: "4. 변경 후 scripts/check.sh 실행" },
    { text: "## 금지" },
    { text: "- 계획 밖 파일 수정 (cli.py, samples/)" },
    { text: "- 시험 삭제·건너뛰기·기대값 변경" },
    { text: "- 실행 안 한 명령을 실행했다고 기록" },
  ], { fontSize: 14 });
  labelBlock(s, 7.6, 1.8, 5.1, 1.3, "왜 파일로 주나", "매번 요청문에 같은 말을 반복하지 않아도 되고, 사람과 AI가 같은 기준을 봄. 4일차 팀 기준의 출발점이 됨.", { size: 14 });
  labelBlock(s, 7.6, 3.2, 5.1, 2.6, "조별 과제 (10분)", bullets(["규칙 1줄 이상 추가 (예: '결과 형식 변경 시 사용처를 impact.md에 적음')", "추가 이유를 커밋 메시지에 남김", "Codex 등 다른 도구는 같은 내용을 AGENTS.md로 유지"], { gap: 4 }), { size: 14 });
  expectBar(s, "조별 규칙 파일 커밋 1개, 추가한 규칙과 이유가 기록됨", "AI가 규칙을 무시 → 파일 위치·이름, 도구가 읽는 파일명 확인");
  s.addNotes("AI-DLC에서 규칙·문서는 개발 과정을 일관되게 진행하기 위한 수단임. Claude Code는 CLAUDE.md, Codex 등은 AGENTS.md를 프로젝트 규칙으로 읽음(도구별 최신 문서 확인). 고객이 다른 도구를 쓰면 해당 도구의 규칙 파일 위치로 바꿈.");
}
{
  const s = content("Lab 1-2 · 60–120분", "요청을 요구사항 · 가정 · 미확정 질문으로 나눔");
  promptCard(s, 0.6, 1.8, 5.6, 2.35, "아래 요청을 docs/requirements.md 양식에 맞춰 요구사항·가정·미확정 질문으로 나눠줘. 요구사항마다 확인 가능한 완료 조건을 쓰고 제외 범위도 적어줘. 아직 코드는 수정하지 마.");
  labelBlock(s, 0.6, 4.35, 5.6, 1.6, "검토자가 확인할 것", bullets(["완료 조건이 '시험으로 확인 가능한' 문장인가", "AI가 정한 가정이 요구사항에 섞이지 않았나", "질문이 실제로 요청자에게 물어야 할 내용인가"], { gap: 3 }), { size: 14, labelColor: C.accent2 });
  table(pres, s, [
    ["ID", "요구사항 (예시)", "완료 조건"],
    ["R1", "잘못된 줄이 있어도 끝까지 처리", "T2 · T4 · T6"],
    ["R2", "invalid 수 · 줄 번호(1부터) 반환", "T2 · T4 · T6"],
    ["R3", "유효한 줄 total · errors 기존과 동일", "T1 · T5"],
    ["R4", "빈 입력은 모두 0, 목록 []", "T3"],
    ["R5", "호출마다 독립 집계", "T7"],
  ], { x: 6.5, y: 1.8, w: 6.2, colW: [0.7, 3.9, 1.6], fontSize: 13, rowH: 0.42 });
  labelBlock(s, 6.5, 4.5, 6.2, 1.45, "좋은 미확정 질문 예", bullets(["cli.py 말고 summarize를 쓰는 곳이 더 있나?", "잘못된 줄의 내용 자체도 저장해야 하나?"], { gap: 3 }), { size: 14 });
  expectBar(s, "requirements.md에 요구·가정·질문·제외 범위가 분리됨 → 검토자 승인", "AI가 코드를 고침 → git checkout으로 되돌리고 규칙 파일 보완");
  s.addNotes("예시 표는 강사용 답안(instructor/answers.md)과 같은 내용. 화면에 처음부터 띄우지 말고, 조별 결과 발표 후 비교용으로 공개하는 것을 권장. T1~T8은 2일차 요구-시험 연결표의 시험 번호임. 흔한 문제: AI가 날짜 형식 검사까지 요구로 넣음 → 제외 범위에 명시하도록 지도.");
}
{
  const s = content("Lab 1-3 · 120–225분", "바꿀 곳과 영향 범위를 근거와 함께 찾음");
  promptCard(s, 0.6, 1.8, 5.6, 2.1, "승인된 requirements.md를 기준으로 관련 파일·함수·시험과 영향 범위를 조사해서 docs/impact.md에 써줘. 주장마다 파일명과 함수명 근거를 붙이고, 확인 못 한 것은 '미확인'으로 표시해. 코드는 바꾸지 마.");
  labelBlock(s, 0.6, 4.1, 5.6, 1.85, "180–225분 · 근거 검토", bullets(["AI가 적은 위치를 검토자가 직접 열어 확인", "근거 없는 주장 · 틀린 줄 번호에 표시", "'미확인'이 빠진 항목이 없는지 확인"], { gap: 3 }), { size: 14, labelColor: C.accent2 });
  table(pres, s, [
    ["대상", "영향", "근거", "상태"],
    ["summarize", "반환 키 2개 추가", { text: "analyzer.py", mono: true }, "확인"],
    ["언패킹 예외", "잘못된 줄에서 종료", { text: "analyzer.py:5", mono: true }, "확인"],
    ["BaselineTest", "개별 키 비교라 유지", { text: "test_analyzer.py", mono: true }, "확인"],
    ["cli.py", "JSON 출력만, 영향 없음", { text: "cli.py:10", mono: true }, "확인"],
    ["저장소 밖 사용처", "키 집합 비교 시 영향", "—", { text: "미확인", color: HEX.accent5, bold: true }],
  ], { x: 6.5, y: 1.8, w: 6.2, colW: [1.75, 2.05, 1.55, 0.85], fontSize: 12, rowH: 0.5 });
  labelBlock(s, 6.5, 5.0, 6.2, 0.95, "실무 연결", "고객 실제 코드에서는 호출처 검색(grep, IDE 참조 찾기) 결과를 근거로 붙이게 함.", { size: 13 });
  expectBar(s, "impact.md 모든 행에 근거 위치 또는 '미확인' 표시. 225–240분 결과 공유", "AI가 없는 함수를 언급 → 근거 위치 확인 후 삭제, 오류 사례로 기록");
  s.addNotes("120~180분 영향 분석, 180~225분 근거 검토, 225~240분 결과 정리. 중급 이상 수강생에게 강조할 점: AI가 그럴듯한 근거를 만들어내는 경우를 실제로 찾아보는 것이 이 실습의 핵심. 발견한 오류 사례는 4일차 팀 기준의 '사람이 확인할 것'에 반영.");
}
{
  const s = content("1일차 완료 확인", "제출 전 체크리스트");
  const checks = ["requirements.md: 요구 · 가정 · 미확정 질문 · 제외 범위가 분리됨", "요구사항마다 시험으로 확인 가능한 완료 조건이 있음", "impact.md: 모든 주장에 파일 · 함수 근거 또는 '미확인'", "조별 CLAUDE.md / AGENTS.md에 규칙 1개 이상 추가", "검토자 서명(확인자 · 일시 · 승인/수정 요청)이 문서에 있음", "아직 analyzer.py는 바뀌지 않았음 (git diff로 확인)"];
  checks.forEach((t, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * 6.15, y = 1.9 + row * 1.25;
    card(pres, s, x, y, 5.95, 1.05, { fill: C.background2 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.25, y: y + 0.32, w: 0.4, h: 0.4, rectRadius: 0.05, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.5 } });
    s.addText(t, { x: x + 0.85, y, w: 4.95, h: 1.05, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  card(pres, s, 0.6, 5.75, 12.1, 1.05, { fill: C.text2 });
  gate(pres, s, 0.85, 6.05, 0.45);
  s.addText([T("사람 확인 · 범위 확인  ", { bold: true, color: C.accent2 }), T("강사가 조별 requirements.md를 보고 공통 계약을 확정함. 확정된 계약으로 2일차를 시작함.", { color: C.background1 })], { x: 1.5, y: 5.75, w: 11.0, h: 1.05, fontSize: 15, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("1일차 마지막 15분. 조별 요구사항이 서로 다르면 차이를 비교하는 것 자체가 좋은 학습 거리임. 강사는 공통 계약(공통 과제 장의 입력·결과 계약)으로 정리해 2일차 시험 기대값이 조별로 엇갈리지 않게 함.");
}

// ═════════════ DAY 2 ═════════════
dayDivider(DAYS[1]).addNotes("2일차 핵심은 '시험 먼저'. 구현이 없는 상태에서 시험이 실패해야 시험이 요구를 실제로 검증한다는 증거가 됨. 0~30분은 다른 조의 requirements.md를 교차 검토.");
{
  const s = content("Lab 2-1 · 30–75분", "요구마다 시험을 연결함");
  table(pres, s, [
    ["시험", "입력", "기대값", "요구", "종류"],
    ["T1", "정상 INFO · ERROR 2줄", { text: "total 2 · errors 1 · invalid 0 · []", mono: false }, "R3", "정상"],
    ["T2", "정상 · broken · 정상", "total 2 · errors 1 · invalid 1 · [2]", "R1 R2", "오류"],
    ["T3", "빈 입력 []", "모든 수 0 · []", "R4", "경계"],
    ["T4", "오류 2줄", "total 0 · invalid 2 · [1, 2]", "R1 R2", "오류"],
    ["T5", "메시지 안 쉼표", "정상 처리 (total 1 · errors 1)", "R3", "경계"],
    ["T6", "빈 줄 · WARN · 빈 메시지 · 빈 시각", "invalid 4 · [1, 2, 3, 4]", "R1 R2", "오류"],
    ["T7", "같은 입력 2번 호출", "두 결과 동일 (누적 없음)", "R5", "경계"],
  ], { x: 0.6, y: 1.8, w: 12.1, colW: [0.8, 3.6, 4.6, 1.5, 1.6], fontSize: 13, rowH: 0.44 });
  labelBlock(s, 0.6, 5.5, 12.1, 0.4, "plan.md에 이 표와 수정 범위(analyzer.py만), 수정하지 않을 파일(cli.py, samples/)을 적고 검토자 승인을 받음", "", { size: 14, labelColor: C.text1 });
  expectBar(s, "plan.md의 요구-시험 연결표에서 모든 R이 시험 1개 이상과 연결됨", "R에 시험이 없음 → 시험 추가 또는 요구가 모호한지 1일차 문서로 돌아감");
  s.addNotes("T8(공백 포함 수준)은 일부러 표에서 뺐음. 3일차 장애 분석에서 '기존 시험이 놓친 경우'로 등장함. 수강생이 스스로 T8 같은 경우를 찾아내면 칭찬하고, 3일차에 연결해 줌.");
}
{
  const s = content("Lab 2-2 · 75–150분", "구현을 보지 말고 요구에서 시험을 씀");
  promptCard(s, 0.6, 1.8, 5.4, 2.4, "plan.md의 요구-시험 연결표에 있는 시험을 test_analyzer.py에 추가해줘. 현재 구현을 정답으로 가정하지 말고 요구사항의 기대값을 따르고, analyzer.py는 바꾸지 마.");
  labelBlock(s, 0.6, 4.4, 5.4, 1.55, "주의", bullets(["AI는 현재 코드 동작을 기대값으로 베끼기 쉬움", "기대값은 요구사항 표에서만 가져옴"], { gap: 3 }), { size: 14, labelColor: C.accent5 });
  codeBox(pres, s, 6.3, 1.8, 6.4, 4.15, [
    { text: "class InvalidLineTest(unittest.TestCase):", color: HEX.accent2 },
    { text: "    def test_mixed_records(self):  # T2" },
    { text: "        result = summarize([" },
    { text: "            \"2026-01-01T09:00:00,INFO,start\"," },
    { text: "            \"broken\"," },
    { text: "            \"2026-01-01T09:00:02,ERROR,failed\"," },
    { text: "        ])" },
    { text: "        self.assertEqual(result, {" },
    { text: "            \"total\": 2, \"errors\": 1," },
    { text: "            \"invalid\": 1, \"invalid_lines\": [2]," },
    { text: "        })" },
    { text: "" },
    { text: "    def test_empty_input(self):  # T3" },
    { text: "        self.assertEqual(summarize([]), EMPTY)" },
  ], { fontSize: 12, title: "test_analyzer.py (일부)" });
  expectBar(s, "T1~T7이 시험 코드로 추가됨. analyzer.py는 그대로", "시험이 0개 실행 → 메서드 이름이 test_로 시작하는지");
  s.addNotes("전체 시험 코드는 instructor/solution/test_analyzer.py. 조별 진도가 크게 늦으면 이 파일의 시험만 먼저 배포해 따라잡게 함(정답 구현은 3일차 이후 공개). 기존 BaselineTest를 전체 딕셔너리 비교로 바꿀지 토론: 요구사항(결과 키 추가)에 근거가 있으면 허용.");
}
{
  const s = content("Lab 2-3 · 150–195분", "수정 전에 실패하는 것을 확인함");
  codeBox(pres, s, 0.6, 1.8, 6.6, 4.05, [
    { text: "$ bash scripts/check.sh", color: HEX.accent4 },
    { text: "== 단위 시험" },
    { text: "ERROR: test_all_invalid" },
    { text: "ERROR: test_invalid_kinds" },
    { text: "ERROR: test_mixed_records" },
    { text: "ERROR: test_no_accumulation" },
    { text: "FAIL:  test_valid_records" },
    { text: "FAIL:  test_comma_in_message" },
    { text: "FAIL:  test_empty_input" },
    { text: "Ran 7 tests" },
    { text: "FAILED (failures=3, errors=4)", color: "F2B8A0", bold: true },
  ], { fontSize: 12, title: "실제 출력 (T1~T7, 출발 코드)" });
  labelBlock(s, 7.6, 1.8, 5.1, 0.4, "실패 이유를 분류함", "", { size: 15, labelColor: C.text1 });
  const rows = [["ERROR (ValueError)", "잘못된 줄 처리 미구현", C.accent6, "정상적인 실패"], ["FAIL (키 없음)", "invalid 키 미구현", C.accent6, "정상적인 실패"], ["ImportError · 문법 오류", "환경 · 시험 코드 문제", C.accent5, "먼저 고쳐야 함"]];
  rows.forEach(([a, b, col, v], i) => {
    const y = 2.35 + i * 1.05;
    card(pres, s, 7.6, y, 5.1, 0.9, { fill: C.background2 });
    s.addText([T(a, { bold: true, color: C.text1, breakLine: true }), T(b, { color: C.accent3 })], { x: 7.8, y, w: 3.1, h: 0.9, fontSize: 13, valign: "middle", margin: 0, isTextBox: true });
    s.addText(v, { x: 10.9, y, w: 1.65, h: 0.9, fontSize: 13, bold: true, color: col, align: "right", valign: "middle", margin: 0, isTextBox: true });
  });
  labelBlock(s, 7.6, 5.5, 5.1, 0.45, "verification.md '수정 전 실패 증거'에 붙임", "", { size: 13, labelColor: C.text1 });
  expectBar(s, "모든 실패가 '미구현' 때문임을 설명할 수 있음", "통과하는 새 시험이 있음 → 요구를 검증 못 하는 시험인지 검토");
  s.addNotes("출력은 출발 코드에 T1~T7 시험을 넣고 실제로 실행한 결과(실패 3, 오류 4). T1(test_valid_records)이 실패하는 것은 전체 딕셔너리 비교로 바꿨기 때문이며, 결과 형식 변경이라는 요구 때문이므로 정상. 조별로 시험 작성 방식이 다르면 실패 수가 다를 수 있음 — 숫자가 아니라 '이유'를 확인함.");
}
{
  const s = content("2일차 완료 확인 · 195–240분", "기대값은 구현자가 아닌 사람이 검토함");
  labelBlock(s, 0.6, 1.8, 6.0, 3.9, "기대값 독립 검토 (검토자)", bullets([
    "시험 코드를 보기 전에 요구사항 표만 보고 기대값을 직접 계산",
    "계산값과 시험 코드의 기대값을 하나씩 비교",
    "줄 번호가 1부터인지, 빈 줄이 오류로 세어지는지",
    "같은 입력 재실행 시험이 실제로 두 번 호출하는지",
    "다른 점이 있으면 시험이 틀렸는지, 요구가 모호한지 구분",
  ], { gap: 12 }), { size: 16, labelColor: C.accent2 });
  card(pres, s, 7.0, 1.8, 5.7, 3.9, { fill: C.text2 });
  s.addText([T("제출물", { bold: true, color: C.accent2, breakLine: true }), T("plan.md (연결표 · 범위 · 승인)", { color: C.background1, breakLine: true }), T("test_analyzer.py 추가 시험", { color: C.background1, breakLine: true }), T("verification.md 수정 전 실패 증거", { color: C.background1, breakLine: true }), T(" ", { breakLine: true }), T("완료 조건", { bold: true, color: C.accent2, breakLine: true }), T("실패가 환경 문제가 아니라 새 요구 미구현 때문임을 확인", { color: C.background1 })], { x: 7.3, y: 2.05, w: 5.2, h: 3.5, fontSize: 17, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 6 });
  gate(pres, s, 0.6, 5.98, 0.45);
  s.addText([T("사람 확인 · 계획 승인  ", { bold: true, color: C.text1 }), T("검토자가 plan.md에 서명해야 3일차 구현을 시작함.", { color: C.text1 })], { x: 1.25, y: 5.9, w: 11.4, h: 0.6, fontSize: 15, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("195~225분 기대값 독립 검토, 225~240분 계획 확인. 실무 연결: 고객 팀에서도 '시험 기대값은 구현자와 다른 사람이 요구에서 계산' 규칙을 팀 기준 후보로 제안할 수 있음.");
}

// ═════════════ DAY 3 ═════════════
dayDivider(DAYS[2]).addNotes("3일차는 실제 구현과 오류 분석. 0~30분에 plan.md와 실패 결과를 다시 확인한 뒤 시작함. 고객 니즈 중 '오류 로그 분석'을 직접 다루는 날.");
{
  const s = content("Lab 3-1 · 30–105분", "계획 범위 안에서 작게 구현함");
  promptCard(s, 0.6, 1.8, 5.2, 2.4, "승인된 plan.md 범위 안에서 analyzer.py만 수정해서 실패 시험을 통과시켜줘. 시험 파일은 수정하지 마. 끝나면 scripts/check.sh를 실행하고 결과를 그대로 보여줘.");
  labelBlock(s, 0.6, 4.4, 5.2, 1.55, "검토자가 직접 확인", bullets(["git diff --stat → analyzer.py만 바뀜", "check.sh를 검토자가 다시 실행"], { gap: 3 }), { size: 14, labelColor: C.accent2 });
  codeBox(pres, s, 6.1, 1.8, 6.6, 4.15, [
    { text: "+def _parse(line):", color: "9FD8B0" },
    { text: "+    parts = line.rstrip(\"\\n\").split(\",\", 2)", color: "9FD8B0" },
    { text: "+    if len(parts) != 3:", color: "9FD8B0" },
    { text: "+        return None", color: "9FD8B0" },
    { text: "+    timestamp, level, message = (p.strip() ...)", color: "9FD8B0" },
    { text: "     ..." },
    { text: "-        raise ValueError(\"invalid record\")", color: "F2B8A0" },
    { text: "+        record = _parse(line)", color: "9FD8B0" },
    { text: "+        if record is None:", color: "9FD8B0" },
    { text: "+            invalid_lines.append(number)", color: "9FD8B0" },
    { text: "" },
    { text: "$ bash scripts/check.sh", color: HEX.accent4 },
    { text: "Ran 7 tests ... OK", bold: true },
  ], { fontSize: 12, title: "git diff (요약) · 실행 결과" });
  expectBar(s, "T1~T7 모두 통과, analyzer.py 외 변경 없음", "AI가 시험을 고침 → 되돌리고 규칙 위반 사례로 기록");
  s.addNotes("정답 구현은 instructor/solution/analyzer.py(약 30줄). 구현 방식은 조마다 달라도 됨 — 판단 기준은 시험 통과와 범위 준수. 흔한 문제: AI가 '개선'이라며 cli.py에 예외 처리를 추가함 → 계획 밖 변경이므로 되돌림.");
}
{
  const s = content("Lab 3-2 · 105–150분", "검증을 사람 기억이 아닌 자동화로 강제함");
  codeBox(pres, s, 0.6, 1.8, 6.0, 1.6, [
    { text: "# scripts/check.sh", color: HEX.accent2 },
    { text: "echo \"== 문법 검사\"; python -m py_compile analyzer.py" },
    { text: "echo \"== 단위 시험\"; python -m unittest -v" },
    { text: "echo \"== 확인 완료\"" },
  ], { fontSize: 12 });
  codeBox(pres, s, 0.6, 3.6, 6.0, 2.3, [
    { text: "$ cp scripts/pre-commit .git/hooks/pre-commit", color: HEX.accent4 },
    { text: "$ git commit -m \"시험이 실패하는 상태\"", color: HEX.accent4 },
    { text: "FAILED (failures=3, errors=4)" },
    { text: "검증 실패: 커밋을 중단함", color: "F2B8A0", bold: true },
  ], { fontSize: 13, title: "커밋 전 자동 검사 (실제 출력)" });
  const lv = [["1", "공통 스크립트", "사람·AI 모두 같은 명령 하나로 검증"], ["2", "커밋 전 검사", "실패하면 커밋 자체가 막힘"], ["3", "에이전트 훅 (선택)", "AI 도구의 훅 기능으로 편집 직후 자동 실행 — 도구별 최신 문서 확인"], ["4", "CI (고객 환경)", "기존 빌드 서버가 있으면 같은 스크립트를 연결"]];
  lv.forEach(([n, t, d], i) => {
    const y = 1.85 + i * 1.02;
    numDot(pres, s, 7.0, y + 0.03, n, { size: 0.42 });
    labelBlock(s, 7.6, y, 5.1, 0.95, t, d, { size: 14, labelColor: C.text1 });
  });
  expectBar(s, "시험이 실패한 상태로는 커밋되지 않음을 직접 확인", "훅이 안 돎 → .git/hooks/pre-commit 실행 권한(chmod +x)");
  s.addNotes("중급 이상 대상 심화 포인트: 프롬프트로 '시험 돌려줘'라고 부탁하는 수준에서, 검증을 자동으로 강제하는 수준으로 넘어감. pre-commit 출력은 실습 패키지에서 실제로 확인한 결과. Claude Code hooks 등 에이전트 훅 설정은 버전마다 바뀌므로 교육 직전 공식 문서로 확인함. 고객 CI가 있으면 사전 진단에서 연결 가능 여부 확인.");
}
{
  const s = content("Lab 3-3 · 150–195분", "장애 로그는 가설 → 재현 → 원인 순서로 분석함");
  card(pres, s, 0.6, 1.8, 4.0, 1.55, { fill: C.text2 });
  s.addText([T("장애 보고 (incident/report.md)", { bold: true, color: C.accent2, breakLine: true }), T("\"리팩터링 배포 후 ERROR가 있는데 오류 건수가 0으로 나옴\"", { color: C.background1 })], { x: 0.8, y: 1.8, w: 3.6, h: 1.55, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  codeBox(pres, s, 0.6, 3.55, 4.0, 2.4, [
    { text: "# field.log 2번째 줄", color: HEX.accent2 },
    { text: "2026-01-05T10:15:02," },
    { text: "   ERROR ,device timeout" },
    { text: "$ python run_incident.py", color: HEX.accent4 },
    { text: "{\"total\": 2, \"errors\": 0," },
    { text: " \"invalid\": 1,", color: "F2B8A0" },
    { text: " \"invalid_lines\": [2]}", color: "F2B8A0" },
  ], { fontSize: 12 });
  const steps = [["가설 받기", "AI에게 원인 가설 3개 이상, 코드는 아직 고치지 않음"], ["가설마다 재현 시험", "\" ERROR \" 처럼 공백 낀 수준을 넣은 최소 입력으로 시험 작성"], ["원인 확정", "시험이 실패한 가설만 채택: level에 rstrip()만 적용 → 앞 공백 남음"], ["회귀 시험 추가", "T8을 기존 시험 파일에 추가 → 수정 → 전체 통과"]];
  steps.forEach(([t, d], i) => {
    const y = 1.85 + i * 1.02;
    numDot(pres, s, 4.95, y + 0.03, i + 1, { size: 0.42, fill: i === 2 ? C.accent2 : C.accent1 });
    labelBlock(s, 5.55, y, 7.15, 0.95, t, d, { size: 14, labelColor: C.text1 });
  });
  expectBar(s, "incident 코드는 T1~T7 통과, T8만 실패 → 기존 시험이 놓친 결함임을 확인", "원인을 추측으로 적음 → 재현 입력·결과가 없으면 '가설'로 남김");
  s.addNotes("incident/analyzer.py는 정답 구현에서 level만 rstrip()으로 바꾼 '리팩터링 결함' 버전. 실제 확인 결과: field.log 분석 시 errors 0, invalid 1, invalid_lines [2]. 전체 8개 시험 중 T8(test_level_with_surrounding_spaces)만 실패. 원인 문장은 verification.md '오류 분석' 칸(관찰·가설·재현 입력·재현 결과·원인·회귀 시험)에 기록. 고객 실무에서는 익명화한 실제 오류 로그로 같은 절차를 반복할 수 있음.");
}
{
  const s = content("Lab 3-4 · 195–240분", "AI 리뷰와 사람 리뷰를 함께 씀");
  promptCard(s, 0.6, 1.8, 5.8, 2.3, "git diff를 리뷰해줘. 요구사항 누락, 경계값, 기존 동작 변경, 시험이 실제로 요구를 검증하는지 확인해서 문제마다 위치·이유·제안을 적어줘. 직접 수정하지는 마.", "AI 리뷰 요청문");
  labelBlock(s, 0.6, 4.3, 5.8, 1.65, "3일차 제출물", bullets(["수정 코드 · 회귀 시험 T8", "verification.md (실행 기록 · 오류 분석 · 미실행 시험)"], { gap: 3 }), { size: 14 });
  s.addText("사람 리뷰 체크리스트", { x: 6.8, y: 1.8, w: 5.9, h: 0.4, fontSize: 15, bold: true, color: C.text1, margin: 0, isTextBox: true });
  ["요구 ID마다 시험이 있음", "시험 삭제 · 기대값 임의 변경 없음", "계획 밖 파일 변경 없음", "verification.md 기록이 실제 출력과 일치", "미확인 항목 · 남은 위험이 적혀 있음"].forEach((t, i) => {
    const y = 2.35 + i * 0.7;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.8, y: y + 0.08, w: 0.36, h: 0.36, rectRadius: 0.05, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.5 } });
    s.addText(t, { x: 7.35, y, w: 5.3, h: 0.52, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  expectBar(s, "check 전체 통과(8개), 리뷰 지적 사항 처리 후 커밋", "AI 지적이 틀림 → 근거와 함께 '반영 안 함' 기록");
  s.addNotes("195~225분 리뷰, 225~240분 결과·한계 기록. 체크리스트는 4일차 팀 기준의 리뷰 항목으로 그대로 옮겨 감. AI 리뷰 결과 중 틀린 지적을 찾아 기록하는 것도 학습 목표임 — 'AI 리뷰는 참고, 판정은 사람'.");
}

// ═════════════ DAY 4 ═════════════
dayDivider(DAYS[3]).addNotes("4일차는 결과를 남기는 날. 0~30분 기록 누락 확인(1~3일차 문서의 서명·미확인 표시). 문서 품질은 '다른 조가 문서만으로 재실행할 수 있는가'로 판정함.");
{
  const s = content("Lab 4-1 · 30–150분", "문서를 쓰고, 다른 조가 문서만 보고 재실행함");
  promptCard(s, 0.6, 1.8, 5.8, 2.3, "코드와 verification.md의 실제 시험 결과에 근거해서 README 실행 안내와 CHANGES.md 변경 설명을 써줘. 처음 받는 개발자가 재현할 환경·명령·기대 결과·제약을 넣고, 확인 안 된 내용은 쓰지 마.");
  labelBlock(s, 0.6, 4.3, 5.8, 1.65, "30–90분 · 문서화", bullets(["README: 환경 · 실행 명령 · 기대 출력", "CHANGES: 무엇을 왜 바꿨는지, 요구 ID와 연결"], { gap: 3 }), { size: 14 });
  s.addText("90–150분 · 교차 재실행 판정표", { x: 6.8, y: 1.8, w: 5.9, h: 0.4, fontSize: 15, bold: true, color: C.text1, margin: 0, isTextBox: true });
  table(pres, s, [
    ["확인 항목", "결과"],
    ["문서만 보고 환경 준비 완료", "성공 / 질문 필요"],
    ["check 실행 결과가 문서와 일치", "일치 / 불일치"],
    ["dev.log 출력이 문서와 일치", "일치 / 불일치"],
    ["변경 이유를 요구 ID로 추적", "가능 / 불가"],
    ["막힌 지점 (질문 내용 기록)", "자유 기술"],
  ], { x: 6.8, y: 2.3, w: 5.9, colW: [3.8, 2.1], fontSize: 13, rowH: 0.52 });
  expectBar(s, "다른 조가 질문 없이 재실행 성공. 막힌 지점은 문서에 반영", "문서와 실제 결과 불일치 → 문서가 아닌 실제 실행 결과를 기준으로 수정");
  s.addNotes("교차 재실행 때 원 작성 조는 질문에 말로 답하지 않고, 질문 내용을 기록만 함. 질문 하나하나가 문서의 빈 곳. 고객 니즈 '개발문서 작성'을 재현성으로 검증하는 실습임.");
}
{
  const s = content("Lab 4-2 · 150–195분", "4일 경험을 팀 공통 기준 v0로 만듦");
  table(pres, s, [
    ["단계", "AI 적용 수준", "사람 확인 항목", "남길 기록"],
    ["요구사항 분석", "A · B · C 중 선택", "조별 실습에서 놓친 것", "requirements.md"],
    ["변경 영향 검토", "", "AI가 틀린 근거 사례", "impact.md"],
    ["시험 작성", "", "기대값 독립 검토 방식", "plan.md · 시험"],
    ["구현", "", "범위 · 자동 검증", "diff · verification.md"],
    ["오류 로그 분석", "", "재현 근거 기준", "verification.md"],
    ["개발문서 작성", "", "교차 재실행 결과", "README · CHANGES"],
  ], { x: 0.6, y: 1.8, w: 7.6, colW: [1.9, 1.75, 2.15, 1.8], fontSize: 13, rowH: 0.52 });
  labelBlock(s, 8.6, 1.8, 4.1, 3.9, "함께 정할 것 (team-standard-template.md)", bullets(["AI에게 맡기지 않는 것 (예: 실장비 판정, 배포 승인)", "반드시 통과할 자동 검증", "AI 도구에 넣으면 안 되는 자료", "리뷰 체크리스트", "파일럿 전후 측정 항목"], { gap: 6 }), { size: 14 });
  expectBar(s, "팀 기준 v0 문서 1개. 각 칸에 실습에서 나온 근거 사례가 붙음", "의견이 갈림 → '파일럿에서 확인할 질문'으로 남김");
  s.addNotes("A: AI 초안→사람 확정, B: AI 수행→사람 검토, C: 사람 주도·AI 보조. 운영방안 3장의 제안 수준과 비교해 팀이 조정. 중요한 점: 기준의 각 칸은 4일 동안 실제로 겪은 사례(놓친 요구, AI가 틀린 근거, 시험 기대값 오류 등)를 근거로 함. 고객 책임자가 참석해 리뷰하는 것을 권장.");
}
{
  const s = content("Lab 4-3 · 195–240분", "실제 업무에서 다음 파일럿 1건을 고름");
  s.addText("파일럿 후보 조건", { x: 0.6, y: 1.8, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  const conds = [["작다", "변경 1건이 1~3일 안에 끝남"], ["검증된다", "빌드·시험을 개발 PC에서 실행 가능"], ["반복된다", "비슷한 요청이 자주 들어오는 업무"], ["허용된다", "코드·로그를 AI 도구에 넣어도 되는지 확인됨"]];
  conds.forEach(([t, d], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * 3.15, y = 2.35 + row * 1.6;
    card(pres, s, x, y, 2.95, 1.4, { fill: C.background2 });
    s.addText([T(t, { bold: true, color: C.accent1, breakLine: true }), T(d, { color: C.text1 })], { x: x + 0.2, y: y + 0.1, w: 2.6, h: 1.2, fontSize: 14, valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("예시 유형 (고객 업무로 교체)", { x: 7.1, y: 1.8, w: 5.6, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  s.addText(bullets(["데이터 파싱·변환 함수의 예외 처리 보완", "설정값 검증 로직 추가", "자주 나는 오류 로그의 원인 분석 절차화", "기존 모듈의 시험 보강 + 문서화"], { gap: 8 }), { x: 7.1, y: 2.35, w: 5.6, h: 2.4, fontSize: 14, color: C.text1, valign: "top", margin: 0, isTextBox: true });
  card(pres, s, 7.1, 4.75, 5.6, 1.05, { fill: C.text2 });
  s.addText([T("225–240분 발표  ", { bold: true, color: C.accent2 }), T("조별 3분: 팀 기준 핵심 1가지 + 고른 파일럿과 이유", { color: C.background1 })], { x: 7.3, y: 4.75, w: 5.2, h: 1.05, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  expectBar(s, "후속 파일럿 1건 선정, 대상·담당·측정 항목이 적힘", "실제 코드를 못 정함 → 고객 기술 담당자와 사전 진단 후보 목록에서 선택");
  s.addNotes("예시 유형은 일반적인 SW 업무 예시이며 고객 실제 업무로 확인된 것이 아님. 고객 기술 담당자와 함께 사전 진단에서 뽑은 후보 중 고르게 함. 임베디드·실장비 의존 변경은 호스트에서 실행 가능한 범위(시뮬레이터·단위 시험)까지만 AI-DLC 흐름으로 다루고, 실장비 검증은 기존 절차를 따름.");
}

// ═════════════ 강사·마무리 ═════════════
sec("강사 운영");
{
  const s = content("강사 운영 메모", "시간이 밀리거나 막힐 때");
  table(pres, s, [
    ["상황", "대응"],
    ["조별 진도 차이가 큼", "늦은 조에 instructor/solution의 시험 파일만 먼저 배포 (정답 구현은 3일차 이후)"],
    ["AI 도구 접속·계정 문제", "다른 조원 PC로 페어 진행, 요청문 카드는 동일하게 사용"],
    ["AI가 규칙을 계속 어김", "규칙 파일 위치·문구 점검 → 위반 사례를 팀 기준 근거로 기록"],
    ["시간 초과", "각 일차 마지막 15분 정리 시간을 버퍼로 사용, 발표는 다음 날 첫 10분으로 이동"],
    ["실제 고객 코드로 진행", "30분 내 빌드·시험 실행, 변경 1건 하루 이내, 반출 허용 확인 후에만"],
  ], { x: 0.6, y: 1.8, w: 12.1, colW: [3.2, 8.9], fontSize: 14, rowH: 0.62 });
  card(pres, s, 0.6, 5.85, 12.1, 0.95, { fill: C.background2 });
  s.addText([T("검증된 값  ", { bold: true, color: C.accent6 }), T("이 자료의 실행 출력은 모두 실습 패키지를 직접 실행해 확인함. 전체 목록과 예시 답안은 instructor/answers.md.", { color: C.text1 })], { x: 0.85, y: 5.85, w: 11.6, h: 0.95, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("강사 전용 장. 수강생 배포본에서는 이 장을 숨기거나 삭제해도 됨.");
}
{
  const s = pres.addSlide({ masterName: "COVER", sectionTitle: section });
  s.addText("4일 뒤 팀에 남는 것", { x: 0.8, y: 0.9, w: 11, h: 0.8, fontSize: 32, bold: true, color: C.background1, margin: 0, isTextBox: true });
  const items = [["실제로 바꾸고 증명한 경험", "요청 1건을 요구 → 시험 → 구현 → 분석 → 문서까지"], ["팀 공통 기준 v0", "단계별 AI 적용 수준 · 확인 항목 · 금지 사항"], ["바로 쓰는 도구", "규칙 파일 · 양식 4종 · 요청문 카드 · 자동 검증"], ["다음 파일럿 1건", "실제 업무에서 같은 흐름을 반복할 대상"]];
  items.forEach(([t, d], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.8 + col * 6.0, y = 2.1 + row * 1.85;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.7, h: 1.6, rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 } });
    numDot(pres, s, x + 0.3, y + 0.3, i + 1, { size: 0.48, fill: C.accent2 });
    s.addText([T(t, { bold: true, color: C.background1, breakLine: true }), T(d, { color: C.accent4 })], { x: x + 1.0, y: y + 0.2, w: 4.5, h: 1.25, fontSize: 16, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 4 });
  });
  s.addText("실습 패키지: practice/ (README.md부터 시작)", { x: 0.8, y: 6.2, w: 11, h: 0.4, fontSize: 14, color: C.accent4, margin: 0, isTextBox: true });
  s.addNotes("마무리. 4일 결과물을 다시 짚고, 파일럿 일정은 고객과 별도 협의함을 안내.");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
