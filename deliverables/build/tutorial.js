// 4회·16시간 튜토리얼 덱 (1일 연습 + 3일 실전)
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
  { n: 1, short: "연습", title: "연습 · AI-DLC 한 바퀴", goal: "예제 1건으로 요구→시험→구현→분석→문서를 하루에 모두 돌려 보고, 사람 확인 지점을 몸에 익힘", out: "예제 완성본 · 실습 기록 · 실전 준비물",
    rows: [[0, 20, "AI-DLC 흐름 · 역할", "설명"], [20, 40, "환경 · 장애 재현", "실습"], [40, 80, "요구 정리 · 영향 확인", "실습"], [80, 130, "시험 먼저 · 실패 확인", "실습"], [130, 175, "구현 · 자동 검증", "실습"], [175, 210, "오류 로그 분석", "실습"], [210, 240, "리뷰 · 회고", "검토"]] },
  { n: 2, short: "실전 ①", title: "실전 · 요구·영향 분석", goal: "조별 실제 업무 과제의 요청을 요구사항으로 바꾸고, 팀 코드에서 바꿀 곳을 근거와 함께 찾음", out: "requirements.md · impact.md · plan.md · 팀 규칙 파일",
    rows: [[0, 30, "실전 과제 확인 · 빌드 실행", "실습"], [30, 60, "팀 코드용 규칙 파일", "실습"], [60, 120, "실제 요청 요구 정리", "실습"], [120, 180, "변경 영향 분석", "실습"], [180, 225, "근거 검토 · 계획 승인", "검토"], [225, 240, "정리", "정리"]] },
  { n: 3, short: "실전 ②", title: "실전 · 시험·구현·분석", goal: "실제 코드에서 시험을 먼저 쓰고, 계획 범위만 구현하고, 실제 오류 로그를 재현 근거로 분석함", out: "변경 코드 · 시험 · verification.md",
    rows: [[0, 20, "계획 재확인", "검토"], [20, 80, "시험 먼저 · 실패 확인", "실습"], [80, 145, "계획 범위 구현 · 자동 검증", "실습"], [145, 195, "실제 오류 로그 분석", "실습"], [195, 225, "코드 리뷰", "검토"], [225, 240, "정리", "정리"]] },
  { n: 4, short: "실전 ③", title: "실전 · 문서화·팀 기준", goal: "다른 조가 문서만으로 재현하게 만들고, 3일 실전 경험을 팀 공통 기준으로 남김", out: "README · CHANGES · 팀 기준 v0 · 발표",
    rows: [[0, 60, "문서 · 변경 설명", "실습"], [60, 105, "교차 재실행", "검토"], [105, 165, "팀 공통 기준 v0", "실습"], [165, 215, "결과 발표", "정리"], [215, 240, "회고 · 다음 업무", "정리"]] },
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
  s.addText("마이크로인피니티 AX 교육 · 4회 16시간", { placeholder: "kicker" });
  s.addText("AI-DLC 실습\n튜토리얼", { placeholder: "title" });
  s.addText("1회 연습으로 AI-DLC 흐름을 익히고, 3회는 조별 실제 업무에 바로 적용하는 4일", { placeholder: "body" });
  s.addText("1일차 교육용 예제 · 2~4일차 조별 실제 업무 과제", { x: 0.8, y: 6.5, w: 7.5, h: 0.35, fontSize: 13, color: C.accent3, margin: 0, isTextBox: true });
  ["DAY 1  연습 · AI-DLC", "DAY 2  실전 · 요구·영향", "DAY 3  실전 · 시험·구현", "DAY 4  실전 · 문서·기준"].forEach((t, i) => {
    const y = 1.5 + i * 1.15;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.9, y, w: 3.75, h: 0.8, rectRadius: 0.1, fill: { color: C.text2 }, line: { color: C.accent1, width: 1 } });
    s.addText([T(t.slice(0, 5), { color: C.accent2, bold: true }), T(t.slice(5), { color: C.background1, bold: true })], { x: 9.15, y, w: 3.4, h: 0.8, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
  });
}
{
  const s = content("4일 한눈에", "1일 연습, 3일 실전 · 매일 240분");
  const x0 = 1.9, x1 = 12.7, scale = (x1 - x0) / 240, y0 = 2.25, rh = 0.82;
  [0, 60, 120, 180, 240].forEach((m) => {
    const x = x0 + m * scale;
    s.addShape(pres.shapes.LINE, { x, y: y0 - 0.1, w: 0, h: rh * 4 + 0.1, line: { color: HEX.accent4, width: 0.75, dashType: "dash" } });
    s.addText(`${m}분`, { x: x - 0.4, y: y0 - 0.45, w: 0.8, h: 0.3, fontSize: 11, color: C.accent3, align: "center", margin: 0, isTextBox: true });
  });
  DAYS.forEach((d, i) => {
    const y = y0 + i * rh;
    s.addText([T(`DAY ${d.n}`, { bold: true, color: C.accent1, breakLine: true }), T(d.short, { color: C.text1 })], { x: 0.6, y, w: 1.3, h: rh - 0.12, fontSize: 12, valign: "middle", margin: 0, isTextBox: true });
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
  s.addText("총 16시간 = 240분 × 4일 (휴식·점심 별도). 1일차는 교육용 예제, 2~4일차는 조별 실제 업무 과제. 2~3인 1조, 구현자·검토자 역할을 일차마다 교대.", { x: 0.6, y: 6.3, w: 12.1, h: 0.55, fontSize: 13, color: C.accent3, margin: 0, isTextBox: true });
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
}
{
  const s = content("1일차 연습 과제", "요청 1건을 하루 안에 끝까지 처리함");
  card(pres, s, 0.6, 1.8, 5.9, 1.45, { fill: C.text2 });
  s.addText([T("요청자 원문", { bold: true, color: C.accent2, breakLine: true }), T("\"개발용 로그 분석기가 잘못된 한 줄 때문에 종료됨. 오류 줄은 기록하고 계속 처리하되 기존 정상 분석 결과는 유지해 주세요.\"", { color: C.background1 })], { x: 0.85, y: 1.8, w: 5.4, h: 1.45, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  labelBlock(s, 0.6, 3.45, 5.9, 2.5, "입력·결과 계약 (연습 2에서 함께 확정)", bullets([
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
  s.addText("왜 이 예제인가: 장비 없이 바로 실행되고, 5단계를 하루에 모두 돌릴 만큼 작음. 2~4일차에는 같은 흐름을 조별 실제 업무 과제에 적용함.", { x: 0.85, y: 6.15, w: 11.6, h: 0.7, fontSize: 13, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
}

// ═════════════ DAY 1 연습 ═════════════
dayDivider(DAYS[0]);
{
  const s = content("연습 1 · 20–40분", "기준 코드를 실행하고, 장애를 직접 재현함");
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
}
{
  const s = content("연습 2 · 40–80분", "요청을 요구사항 · 가정 · 질문으로 나눔");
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
  expectBar(s, "requirements.md에 요구·가정·질문·제외 범위가 분리됨 → 검토자 승인", "남는 시간에 impact.md 요청(prompts.md 2번)까지 진행");
}
{
  const s = content("연습 3 · 80–130분", "요구마다 시험을 연결하고 먼저 작성함");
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
  labelBlock(s, 0.6, 5.5, 12.1, 0.4, "이 표를 plan.md에 옮기고, prompts.md 3번 요청문으로 T1~T7 시험 코드를 추가함 (analyzer.py는 수정 금지)", "", { size: 14, labelColor: C.text1 });
  expectBar(s, "plan.md의 요구-시험 연결표에서 모든 R이 시험 1개 이상과 연결됨", "R에 시험이 없음 → 시험 추가 또는 요구가 모호한지 1일차 문서로 돌아감");
}
{
  const s = content("연습 3 · 실패 확인", "수정 전에 실패하는 것을 확인함");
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
}
{
  const s = content("연습 4 · 130–175분", "계획 범위 안에서 작게 구현함");
  promptCard(s, 0.6, 1.8, 5.2, 2.4, "승인된 plan.md 범위 안에서 analyzer.py만 수정해서 실패 시험을 통과시켜줘. 시험 파일은 수정하지 마. 끝나면 scripts/check.sh를 실행하고 결과를 그대로 보여줘.");
  labelBlock(s, 0.6, 4.4, 5.2, 1.55, "검토자가 직접 확인", bullets(["git diff --stat → analyzer.py만 바뀜", "pre-commit 설치 후 커밋 (실패 시 차단)"], { gap: 3 }), { size: 14, labelColor: C.accent2 });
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
}
{
  const s = content("연습 5 · 175–210분", "장애 로그는 가설 → 재현 → 원인 순서로 분석함");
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
}
{
  const s = content("연습 6 · 210–240분", "리뷰하고, 내일 실전에 가져갈 것을 정함");
  labelBlock(s, 0.6, 1.8, 5.8, 2.2, "리뷰 (20분)", bullets(["AI 리뷰 요청문(prompts.md 6번)으로 diff 리뷰", "사람 체크리스트: 시험 삭제·기대값 변경 없음, 범위 준수, 기록 일치", "문서 요청문(prompts.md 7번)으로 README 초안"], { gap: 6 }), { size: 14, labelColor: C.accent2 });
  labelBlock(s, 0.6, 4.1, 5.8, 1.85, "회고 질문 (10분)", bullets(["AI가 틀렸던 순간은 어디였나", "사람 확인 지점이 무엇을 막았나", "실전 과제에서 바꿔야 할 규칙은"], { gap: 6 }), { size: 14 });
  card(pres, s, 6.8, 1.8, 5.9, 4.15, { fill: C.text2 });
  s.addText([T("내일 실전 준비물 (조별)", { bold: true, color: C.accent2, breakLine: true }), T(" ", { breakLine: true }), T("① 실전 과제의 요청 원문", { color: C.background1, breakLine: true }), T("② 과제 코드 저장소와 작업 브랜치", { color: C.background1, breakLine: true }), T("③ 빌드 · 시험 명령 1개", { color: C.background1, breakLine: true }), T("④ 익명화한 오류 로그 (있으면)", { color: C.background1, breakLine: true }), T(" ", { breakLine: true }), T("준비 안 된 조는 강사가 예제 확장 과제를 배정", { color: C.accent4 })], { x: 7.1, y: 2.0, w: 5.3, h: 3.8, fontSize: 16, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 6 });
  expectBar(s, "예제 1건이 요구→시험→구현→분석→문서까지 끝나고 커밋됨", "시간 부족 → 문서는 생략하고 리뷰·회고를 우선");
}

// ═════════════ DAY 2 실전 ═════════════
dayDivider(DAYS[1]);
{
  const s = content("실전 1 · 0–60분", "실전 과제를 실행 가능한 상태로 만들고, 팀 규칙을 붙임");
  const steps = [["요청 원문 붙이기", "docs/requirements.md '요청 원문' 칸에 그대로"], ["빌드·시험 실행 확인", "팀 명령 1개로 실행되는지 확인 (안 되면 범위 축소)"], ["양식·스크립트 복사", "starter의 CLAUDE.md · docs/ · scripts/를 작업 브랜치에"], ["규칙 파일 수정", "오른쪽 예처럼 팀 코드에 맞는 규칙 추가"]];
  steps.forEach(([t, d], i) => {
    const y = 1.85 + i * 0.98;
    numDot(pres, s, 0.6, y + 0.03, i + 1, { size: 0.42 });
    labelBlock(s, 1.2, y, 5.3, 0.92, t, d, { size: 14, labelColor: C.text1 });
  });
  codeBox(pres, s, 6.8, 1.8, 5.9, 4.05, [
    { text: "## 이 저장소 규칙 (추가 예)", color: HEX.accent2, bold: true },
    { text: "- 빌드: <팀 빌드 명령>" },
    { text: "- 시험: <팀 시험 명령>" },
    { text: "- 수정 금지: <하드웨어 설정 · 배포" },
    { text: "  스크립트 등 팀이 정한 파일>" },
    { text: "- 실장비 동작은 판정하지 말고" },
    { text: "  '미확인'으로 기록" },
    { text: "- AI 도구에 넣으면 안 되는 자료:" },
    { text: "  <고객 보안 규칙>" },
  ], { fontSize: 13 });
  expectBar(s, "과제 저장소에서 빌드·시험이 실행되고, 팀 규칙 파일이 커밋됨", "빌드가 안 됨 → 시험 가능한 모듈 단위로 과제를 줄임");
}
{
  const s = content("실전 2 · 60–120분", "실제 요청을 요구사항 · 가정 · 질문으로 나눔");
  promptCard(s, 0.6, 1.8, 5.6, 2.3, "docs/requirements.md의 요청 원문을 요구사항·가정·미확정 질문으로 나눠줘. 완료 조건은 이 저장소의 시험 명령으로 확인할 수 있게 쓰고, 제외 범위도 적어줘. 코드는 수정하지 마.");
  labelBlock(s, 0.6, 4.3, 5.6, 1.65, "1일차 연습과 다른 점", bullets(["미확정 질문은 실제 요청자에게 확인함", "확인 전 가정은 구현 범위에 넣지 않음"], { gap: 4 }), { size: 14, labelColor: C.accent2 });
  codeBox(pres, s, 6.5, 1.8, 6.2, 4.15, [
    { text: "# requirements.md", color: HEX.accent2, bold: true },
    { text: "## 요구사항" },
    { text: "| ID | 내용 | 완료 조건(시험) |" },
    { text: "| R1 | ...  | <시험 이름 · 명령> |" },
    { text: "## 가정" },
    { text: "- A1: ... (요청자 확인 전)" },
    { text: "## 미확정 질문" },
    { text: "- Q1: ... → 답변: ____", color: HEX.accent2 },
    { text: "## 제외 범위" },
    { text: "## 사람 확인" },
    { text: "- 확인자 ____  결과: 승인/수정" },
  ], { fontSize: 13 });
  expectBar(s, "요구·가정·질문이 분리되고, 질문은 요청자 답변 또는 '대기'로 표시됨", "요청이 너무 큼 → R 1~3개로 줄여 이번 과제 범위를 정함");
}
{
  const s = content("실전 3 · 120–225분", "팀 코드에서 바꿀 곳과 영향 범위를 근거로 찾음");
  promptCard(s, 0.6, 1.8, 5.6, 2.1, "승인된 requirements.md를 기준으로 관련 파일·함수·시험과 호출처를 조사해 docs/impact.md에 써줘. 주장마다 파일:줄 근거를 붙이고, 확인 못 한 것은 '미확인'으로 표시해. 코드는 바꾸지 마.");
  labelBlock(s, 0.6, 4.1, 5.6, 1.85, "180–225분 · 근거 검토와 계획 승인", bullets(["AI가 말한 호출처를 grep · IDE 참조 찾기로 교차 확인", "plan.md에 수정 범위 · 요구-시험 연결표 작성", "검토자가 plan.md 승인"], { gap: 4 }), { size: 14, labelColor: C.accent2 });
  table(pres, s, [
    ["대상", "영향", "근거", "상태"],
    ["<함수·모듈>", "<무엇이 바뀌나>", { text: "file:line", mono: true }, "확인"],
    ["<호출처>", "<깨질 수 있는 곳>", { text: "file:line", mono: true }, "확인"],
    ["<기존 시험>", "<그대로 / 수정 필요>", { text: "test file", mono: true }, "확인"],
    ["<저장소 밖 사용처>", "<외부 연동 등>", "—", { text: "미확인", color: HEX.accent5, bold: true }],
  ], { x: 6.5, y: 1.8, w: 6.2, colW: [1.85, 2.0, 1.45, 0.9], fontSize: 12, rowH: 0.55 });
  labelBlock(s, 6.5, 4.8, 6.2, 1.15, "형식 예시", "칸 이름은 양식 그대로 쓰고, 내용은 조별 실제 코드로 채움. 1일차 예시 답안은 instructor/answers.md 참고.", { size: 13 });
  expectBar(s, "impact.md 모든 행에 근거 또는 '미확인', plan.md가 승인됨", "AI가 없는 함수를 언급 → 근거 확인 후 삭제, 사례로 기록");
}
{
  const s = content("실전 · 2일차 완료 확인", "3일차로 넘어가기 전 체크리스트");
  const checks = ["requirements.md 승인 · 질문은 답변 또는 '대기' 표시", "완료 조건이 팀 시험 명령으로 확인 가능함", "impact.md: 모든 주장에 file:line 또는 '미확인'", "팀 코드용 규칙 파일이 커밋됨", "plan.md: 수정 범위 · 요구-시험 연결표 · 승인", "아직 구현 코드는 바뀌지 않았음 (git diff로 확인)"];
  checks.forEach((t, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * 6.15, y = 1.9 + row * 1.25;
    card(pres, s, x, y, 5.95, 1.05, { fill: C.background2 });
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.25, y: y + 0.32, w: 0.4, h: 0.4, rectRadius: 0.05, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.5 } });
    s.addText(t, { x: x + 0.85, y, w: 4.95, h: 1.05, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  card(pres, s, 0.6, 5.75, 12.1, 1.05, { fill: C.text2 });
  gate(pres, s, 0.85, 6.05, 0.45);
  s.addText([T("사람 확인 · 계획 승인  ", { bold: true, color: C.accent2 }), T("검토자가 plan.md를 승인해야 3일차 시험·구현을 시작함. 막힌 조는 강사와 범위를 줄여 다시 정함.", { color: C.background1 })], { x: 1.5, y: 5.75, w: 11.0, h: 1.05, fontSize: 15, valign: "middle", margin: 0, isTextBox: true });
}

// ═════════════ DAY 3 실전 ═════════════
dayDivider(DAYS[2]);
{
  const s = content("실전 4 · 0–80분", "실제 코드에서도 시험을 먼저 쓰고 실패를 확인함");
  const steps = [["연결표대로 시험 추가", "prompts.md 3번 요청문 · 구현 코드는 수정 금지"], ["실행하고 실패 이유 분류", "미구현 때문인 실패만 정상 · 환경 오류는 먼저 해결"], ["기대값 독립 검토", "검토자가 요구사항만 보고 기대값을 직접 계산해 비교"]];
  steps.forEach(([t, d], i) => {
    const y = 1.85 + i * 1.05;
    numDot(pres, s, 0.6, y + 0.03, i + 1, { size: 0.42 });
    labelBlock(s, 1.2, y, 5.3, 1.0, t, d, { size: 14, labelColor: C.text1 });
  });
  card(pres, s, 6.8, 1.8, 5.9, 4.1, { fill: C.background2 });
  s.addText([T("임베디드 · 장비 의존 코드일 때", { bold: true, color: C.text2, breakLine: true }), T(" ", { breakLine: true })], { x: 7.05, y: 1.95, w: 5.4, h: 0.5, fontSize: 15, margin: 0, isTextBox: true });
  s.addText(bullets(["장비 접근부와 계산·판단 로직을 나눠, 호스트에서 시험 가능한 부분부터", "모의 객체 · 시뮬레이터는 팀이 이미 쓰는 방식을 따름", "실장비 확인이 필요한 항목은 verification.md에 '미실행'으로 남김", "실장비 검증은 기존 절차로 진행 (AI 결과로 대체하지 않음)"], { gap: 8 }), { x: 7.05, y: 2.5, w: 5.4, h: 3.3, fontSize: 14, color: C.text1, valign: "top", margin: 0, isTextBox: true });
  expectBar(s, "추가한 시험이 '미구현' 때문에 실패함을 설명할 수 있음", "시험 환경이 없음 → 강사와 시험 가능한 범위로 과제 재조정");
}
{
  const s = content("실전 5 · 80–145분", "계획 범위만 구현하고, 팀 명령으로 검증을 자동화함");
  promptCard(s, 0.6, 1.8, 5.6, 2.2, "승인된 plan.md 범위 안에서만 구현해서 실패 시험을 통과시켜줘. 시험 파일은 수정하지 마. 끝나면 scripts/check.sh를 실행하고 실제 출력을 그대로 보여줘.");
  labelBlock(s, 0.6, 4.2, 5.6, 1.75, "검토자가 직접 확인", bullets(["git diff --stat → 계획한 파일만 바뀜", "check를 검토자가 다시 실행", "pre-commit 설치로 실패 상태 커밋 차단"], { gap: 4 }), { size: 14, labelColor: C.accent2 });
  codeBox(pres, s, 6.5, 1.8, 6.2, 4.15, [
    { text: "# scripts/check.sh (팀 버전 예)", color: HEX.accent2, bold: true },
    { text: "#!/usr/bin/env bash" },
    { text: "set -euo pipefail" },
    { text: "echo \"== 빌드\"" },
    { text: "<팀 빌드 명령>" },
    { text: "echo \"== 시험\"" },
    { text: "<팀 시험 명령>" },
    { text: "echo \"== 정적 분석 (있으면)\"" },
    { text: "<팀 정적 분석 명령>" },
    { text: "" },
    { text: "$ cp scripts/pre-commit .git/hooks/", color: HEX.accent4 },
  ], { fontSize: 13 });
  expectBar(s, "추가 시험과 기존 시험이 모두 통과, 계획 밖 변경 없음", "AI가 시험을 고침 → 되돌리고 규칙 위반 사례로 기록");
}
{
  const s = content("실전 6 · 145–195분", "실제 오류 로그도 연습 때와 같은 순서로 분석함");
  const steps = [["관찰 적기", "익명화한 로그와 증상을 그대로 붙임"], ["가설 받기", "AI에게 가설 3개 이상, 코드는 아직 수정 금지"], ["가설마다 재현", "최소 입력으로 시험 · 실행해 확인 또는 배제"], ["원인 · 회귀 시험", "재현된 원인만 채택하고 회귀 시험 추가"]];
  steps.forEach(([t, d], i) => {
    const y = 1.85 + i * 0.98;
    numDot(pres, s, 0.6, y + 0.03, i + 1, { size: 0.42, fill: i === 3 ? C.accent2 : C.accent1 });
    labelBlock(s, 1.2, y, 5.3, 0.92, t, d, { size: 14, labelColor: C.text1 });
  });
  codeBox(pres, s, 6.8, 1.8, 5.9, 4.05, [
    { text: "# verification.md · 오류 분석", color: HEX.accent2, bold: true },
    { text: "- 관찰: <로그 · 증상>" },
    { text: "- 가설: H1 ... / H2 ... / H3 ..." },
    { text: "- 재현 입력: <최소 입력>" },
    { text: "- 재현 결과: <실제 출력>" },
    { text: "- 원인: <근거 위치 file:line>" },
    { text: "- 회귀 시험: <시험 이름>" },
    { text: "- 미확인: <장비에서만 볼 수 있는 것>", color: HEX.accent2 },
  ], { fontSize: 13 });
  expectBar(s, "원인 주장마다 재현 근거가 있고, 회귀 시험이 추가됨", "로그가 없음 → 이 시간은 자동 검증 보강에 사용");
}
{
  const s = content("실전 7 · 195–240분", "AI 리뷰와 사람 리뷰를 함께 씀");
  promptCard(s, 0.6, 1.8, 5.8, 2.3, "git diff를 리뷰해줘. 요구사항 누락, 경계값, 기존 동작 변경, 시험이 실제로 요구를 검증하는지 확인해서 문제마다 위치·이유·제안을 적어줘. 직접 수정하지는 마.", "AI 리뷰 요청문");
  labelBlock(s, 0.6, 4.3, 5.8, 1.65, "3일차 제출물", bullets(["변경 코드 · 추가 시험 · 회귀 시험", "verification.md (실행 기록 · 오류 분석 · 미실행 시험)"], { gap: 3 }), { size: 14 });
  s.addText("사람 리뷰 체크리스트", { x: 6.8, y: 1.8, w: 5.9, h: 0.4, fontSize: 15, bold: true, color: C.text1, margin: 0, isTextBox: true });
  ["요구 ID마다 시험이 있음", "시험 삭제 · 기대값 임의 변경 없음", "계획 밖 파일 변경 없음", "verification.md 기록이 실제 출력과 일치", "미확인 항목 · 남은 위험이 적혀 있음"].forEach((t, i) => {
    const y = 2.35 + i * 0.7;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.8, y: y + 0.08, w: 0.36, h: 0.36, rectRadius: 0.05, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.5 } });
    s.addText(t, { x: 7.35, y, w: 5.3, h: 0.52, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  expectBar(s, "check 전체 통과, 리뷰 지적 사항 처리 후 커밋", "AI 지적이 틀림 → 근거와 함께 '반영 안 함' 기록");
}

// ═════════════ DAY 4 실전 ═════════════
dayDivider(DAYS[3]);
{
  const s = content("실전 8 · 0–105분", "문서를 쓰고, 다른 조가 문서만 보고 재실행함");
  promptCard(s, 0.6, 1.8, 5.8, 2.3, "코드와 verification.md의 실제 시험 결과에 근거해서 README 실행 안내와 CHANGES.md 변경 설명을 써줘. 처음 받는 개발자가 재현할 환경·명령·기대 결과·제약을 넣고, 확인 안 된 내용은 쓰지 마.");
  labelBlock(s, 0.6, 4.3, 5.8, 1.65, "0–60분 · 문서화", bullets(["README: 환경 · 실행 명령 · 기대 출력", "CHANGES: 무엇을 왜 바꿨는지, 요구 ID와 연결"], { gap: 3 }), { size: 14 });
  s.addText("60–105분 · 교차 재실행 판정표", { x: 6.8, y: 1.8, w: 5.9, h: 0.4, fontSize: 15, bold: true, color: C.text1, margin: 0, isTextBox: true });
  table(pres, s, [
    ["확인 항목", "결과"],
    ["문서만 보고 환경 준비 완료", "성공 / 질문 필요"],
    ["check 실행 결과가 문서와 일치", "일치 / 불일치"],
    ["핵심 기능 실행 결과가 문서와 일치", "일치 / 불일치"],
    ["변경 이유를 요구 ID로 추적", "가능 / 불가"],
    ["막힌 지점 (질문 내용 기록)", "자유 기술"],
  ], { x: 6.8, y: 2.3, w: 5.9, colW: [3.8, 2.1], fontSize: 13, rowH: 0.52 });
  expectBar(s, "다른 조가 질문 없이 재실행 성공. 막힌 지점은 문서에 반영", "문서와 실제 결과 불일치 → 문서가 아닌 실제 실행 결과를 기준으로 수정");
}
{
  const s = content("실전 9 · 105–165분", "실전 경험을 팀 공통 기준 v0로 만듦");
  table(pres, s, [
    ["단계", "AI 적용 수준", "사람 확인 항목", "남길 기록"],
    ["요구사항 분석", "A · B · C 중 선택", "실전에서 놓친 요구", "requirements.md"],
    ["변경 영향 검토", "", "AI가 틀린 근거 사례", "impact.md"],
    ["시험 작성", "", "기대값 독립 검토 방식", "plan.md · 시험"],
    ["구현", "", "범위 · 자동 검증", "diff · verification.md"],
    ["오류 로그 분석", "", "재현 근거 기준", "verification.md"],
    ["개발문서 작성", "", "교차 재실행 결과", "README · CHANGES"],
  ], { x: 0.6, y: 1.8, w: 7.6, colW: [1.9, 1.75, 2.15, 1.8], fontSize: 13, rowH: 0.52 });
  labelBlock(s, 8.6, 1.8, 4.1, 3.9, "함께 정할 것 (team-standard-template.md)", bullets(["AI에게 맡기지 않는 것 (예: 실장비 판정, 배포 승인)", "반드시 통과할 자동 검증", "AI 도구에 넣으면 안 되는 자료", "리뷰 체크리스트", "실전 과제 측정 항목"], { gap: 6 }), { size: 14 });
  expectBar(s, "팀 기준 v0 문서 1개. 각 칸에 실습에서 나온 근거 사례가 붙음", "의견이 갈림 → '다음 업무에서 확인할 질문'으로 남김");
}
{
  const s = content("실전 10 · 165–240분", "결과를 발표하고, 다음에 적용할 업무를 정함");
  s.addText("조별 발표 5분", { x: 0.6, y: 1.8, w: 6, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  [["과제와 변경 요약", "무엇을 요청받았고 무엇을 바꿨나"], ["단계별 소요 시간", "verification.md 기록 기준"], ["AI가 틀린 사례", "사람 확인 지점에서 잡은 것"], ["팀 기준에 넣을 규칙 1개", "근거가 된 사례와 함께"], ["다음 적용 업무", "같은 흐름을 반복할 실제 업무 1건"]].forEach(([t, d], i) => {
    const y = 2.3 + i * 0.75;
    numDot(pres, s, 0.6, y + 0.03, i + 1, { size: 0.4 });
    s.addText([T(t + "  ", { bold: true, color: C.text1 }), T(d, { color: C.accent3 })], { x: 1.15, y, w: 5.6, h: 0.5, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  });
  card(pres, s, 7.1, 1.8, 5.6, 4.1, { fill: C.text2 });
  s.addText([T("215–240분 · 회고", { bold: true, color: C.accent2, breakLine: true }), T(" ", { breakLine: true }), T("기존 방식 대비 어느 단계가 나아졌나", { color: C.background1, breakLine: true }), T("어느 단계는 AI 없이 하는 게 나았나", { color: C.background1, breakLine: true }), T("팀 기준 v0에서 먼저 시험할 항목은", { color: C.background1, breakLine: true }), T(" ", { breakLine: true }), T("설문 결과는 성과 측정의 '참여자 체감'으로 씀", { color: C.accent4 })], { x: 7.4, y: 2.0, w: 5.0, h: 3.8, fontSize: 15, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 6 });
  expectBar(s, "조별 결과 발표, 다음 적용 업무 1건과 담당이 정해짐", "실전 과제가 미완료 → 남은 단계와 막힌 이유를 그대로 발표");
}

// ═════════════ 강사·마무리 ═════════════
sec("강사 운영");
{
  const s = content("강사 운영 메모", "시간이 밀리거나 막힐 때");
  table(pres, s, [
    ["상황", "대응"],
    ["실전 과제가 준비 안 된 조", "예제 확장 과제 배정 (예: WARN 수준 지원 추가, 잘못된 줄 내용도 함께 반환)"],
    ["1일차 진도 차이", "늦은 조에 instructor/solution의 시험 파일만 먼저 배포 (정답 구현은 연습 4 이후)"],
    ["AI 도구 접속 · 계정 문제", "다른 조원 PC로 페어 진행, 요청문 카드는 동일하게 사용"],
    ["실전 코드 빌드가 오래 걸림", "시험 가능한 모듈 단위로 과제 범위를 줄이고, 전체 빌드는 쉬는 시간에"],
    ["AI가 규칙을 계속 어김", "규칙 파일 위치 · 문구 점검 → 위반 사례를 팀 기준 근거로 기록"],
  ], { x: 0.6, y: 1.8, w: 12.1, colW: [3.2, 8.9], fontSize: 14, rowH: 0.62 });
  card(pres, s, 0.6, 5.85, 12.1, 0.95, { fill: C.background2 });
  s.addText([T("검증된 값  ", { bold: true, color: C.accent6 }), T("이 자료의 실행 출력은 모두 실습 패키지를 직접 실행해 확인함. 전체 목록과 예시 답안은 instructor/answers.md.", { color: C.text1 })], { x: 0.85, y: 5.85, w: 11.6, h: 0.95, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
}
{
  const s = pres.addSlide({ masterName: "COVER", sectionTitle: section });
  s.addText("4일 뒤 팀에 남는 것", { x: 0.8, y: 0.9, w: 11, h: 0.8, fontSize: 32, bold: true, color: C.background1, margin: 0, isTextBox: true });
  const items = [["실제 업무 코드의 변경 1건", "요구 → 시험 → 구현 → 분석 → 문서까지 기록과 함께"], ["팀 공통 기준 v0", "단계별 AI 적용 수준 · 확인 항목 · 금지 사항"], ["바로 쓰는 도구", "규칙 파일 · 양식 4종 · 요청문 카드 · 자동 검증"], ["다음 적용 업무 1건", "같은 흐름을 반복할 실제 업무"]];
  items.forEach(([t, d], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.8 + col * 6.0, y = 2.1 + row * 1.85;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 5.7, h: 1.6, rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 } });
    numDot(pres, s, x + 0.3, y + 0.3, i + 1, { size: 0.48, fill: C.accent2 });
    s.addText([T(t, { bold: true, color: C.background1, breakLine: true }), T(d, { color: C.accent4 })], { x: x + 1.0, y: y + 0.2, w: 4.5, h: 1.25, fontSize: 16, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 4 });
  });
  s.addText("실습 패키지: practice/ (README.md부터 시작)", { x: 0.8, y: 6.2, w: 11, h: 0.4, fontSize: 14, color: C.accent4, margin: 0, isTextBox: true });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
