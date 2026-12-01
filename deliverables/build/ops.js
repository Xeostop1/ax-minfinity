// 운영방안 덱
const path = require("path");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");
const { THEME, HEX, makePres, gate, codeBox, numDot, card, bullets, table } = require("./lib");

const OUT = path.join(__dirname, "..", "마이크로인피니티_AI-DLC_운영방안.pptx");
const { pres, C } = makePres({ title: "AI-DLC 기반 SW 개발 프로세스 AX 운영방안", footer: "마이크로인피니티 AX 교육 · AI-DLC 운영방안 (협의용 초안)" });

function content(kicker, title) {
  const s = pres.addSlide({ masterName: "CONTENT" });
  s.addText(kicker, { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  return s;
}
const T = (text, o) => ({ text, options: o || {} });
const ico = (s, name, color, x, y, size) => s.addImage({ path: path.join(__dirname, "icons", `${name}-${color}.png`), x, y, w: size, h: size });

// 1. 표지 ─────────────────────────────────────────────
{
  const s = pres.addSlide({ masterName: "COVER" });
  s.addText("마이크로인피니티 AX 교육 운영방안 · 협의용 초안", { placeholder: "kicker" });
  s.addText("AI-DLC 기반\nSW 개발 프로세스 AX", { placeholder: "title" });
  s.addText("개인의 AI 활용을 팀 공통 개발 프로세스로 전환하는 4회 교육 운영안 (1회 연습 + 3회 실전)", { placeholder: "body" });
  s.addText("2026. 12  |  일정·인원·비용·도구는 별도 협의", { x: 0.8, y: 6.5, w: 7, h: 0.35, fontSize: 13, color: C.accent3, margin: 0, isTextBox: true });
  // 오른쪽 상징: 5단계 흐름 + 사람 확인 마름모
  const steps = ["요청 정리", "코드 분석", "수정", "시험·분석", "문서화"];
  const x0 = 9.3, y0 = 1.25, gap = 1.05;
  steps.forEach((t, i) => {
    const y = y0 + i * gap;
    pres; s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x0, y, w: 2.9, h: 0.62, rectRadius: 0.1, fill: { color: C.text2 }, line: { color: C.accent1, width: 1 } });
    s.addText([T(String(i + 1).padStart(2, "0") + "  ", { color: C.accent2, bold: true }), T(t, { color: C.background1, bold: true })], { x: x0 + 0.25, y, w: 2.5, h: 0.62, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
    if ([1, 3, 4].includes(i)) gate(pres, s, x0 + 3.1, y + 0.1, 0.42);
  });
  s.addText("◆ 사람 확인 지점", { x: x0 + 0.25, y: y0 + 5 * gap + 0.05, w: 3.5, h: 0.3, fontSize: 12, color: C.accent2, margin: 0, isTextBox: true });
}

// 2. 고객 상황 ─────────────────────────────────────────
{
  const s = content("01  고객 상황", "AI는 이미 쓰고 있음, 팀 공통 기준이 없음");
  // 현재 → 목표 비교
  card(pres, s, 0.6, 1.8, 5.5, 2.75, { fill: C.background2 });
  s.addText("지금", { x: 0.9, y: 1.95, w: 4, h: 0.4, fontSize: 18, bold: true, color: C.accent3, margin: 0, isTextBox: true });
  s.addText(bullets(["개발자마다 필요할 때 생성형 AI를 개별 사용", "어느 단계까지 AI에 맡길지 공통 기준 없음", "결과 확인·기록 방식이 사람마다 다름"], { gap: 14 }), { x: 0.9, y: 2.5, w: 5.0, h: 1.9, fontSize: 18, color: C.text1, valign: "top", margin: 0, isTextBox: true });
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.27, y: 2.88, w: 0.75, h: 0.6, fill: { color: C.accent1 }, line: { color: C.accent1 } });
  card(pres, s, 7.2, 1.8, 5.5, 2.75, { fill: C.text2 });
  s.addText("교육 후", { x: 7.5, y: 1.95, w: 4, h: 0.4, fontSize: 18, bold: true, color: C.accent2, margin: 0, isTextBox: true });
  s.addText(bullets(["같은 순서로 요청 · 확인 · 기록", "단계별 AI 적용 수준을 팀이 합의", "실제 코드에서 변경·시험까지 수행해 확인"], { gap: 14 }), { x: 7.5, y: 2.5, w: 5.0, h: 1.9, fontSize: 18, color: C.background1, valign: "top", margin: 0, isTextBox: true });
  // 반복 업무 5개
  s.addText("AI를 적용할 반복 업무 5가지", { x: 0.6, y: 5.15, w: 6, h: 0.35, fontSize: 15, bold: true, color: C.text1, margin: 0, isTextBox: true });
  const tasks = ["요구사항 분석", "변경 영향 검토", "테스트 작성", "오류 로그 분석", "개발문서 작성"];
  const cw = 2.3, gapx = 0.15;
  tasks.forEach((t, i) => {
    const x = 0.6 + i * (cw + gapx);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 5.6, w: cw, h: 0.62, rectRadius: 0.1, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.25 } });
    s.addText([T(`${i + 1}  `, { color: C.accent1, bold: true }), T(t, { color: C.text1, bold: true })], { x: x + 0.1, y: 5.6, w: cw - 0.2, h: 0.62, fontSize: 14, align: "center", valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("요청 조건: 적용 가능성 검토가 아닌 실제 코드·개발 환경 실습 · 중급 이상(기초 프롬프트 제외) · 도구 사용법보다 팀 프로세스 정립", { x: 0.6, y: 6.4, w: 12.1, h: 0.4, fontSize: 12, color: C.accent3, margin: 0, isTextBox: true });
}

// 3. 왜 AI-DLC가 필요한가 ───────────────────────────────
{
  const s = content("02  왜 필요한가", "AI를 각자 쓰면 빨라지지만, 팀의 결과로 쌓이지 않음");
  // 왼쪽: 지금
  card(pres, s, 0.6, 1.8, 5.9, 3.85, { fill: C.background2 });
  s.addText("지금 · 각자 AI와 대화", { x: 0.85, y: 1.95, w: 5.4, h: 0.4, fontSize: 17, bold: true, color: C.accent3, margin: 0, isTextBox: true });
  [["\"이거 고쳐줘\"", "코드만 받고 끝"], ["\"테스트 만들어줘\"", "기대값은 확인 안 함"], ["\"로그 좀 봐줘\"", "원인은 추측으로 남음"]].forEach(([req, res], i) => {
    const y = 2.5 + i * 0.72;
    s.addShape(pres.shapes.OVAL, { x: 0.85, y, w: 0.55, h: 0.55, fill: { color: C.background1 }, line: { color: C.accent3, width: 1 } });
    ico(s, "FaUser", "slate", 0.98, y + 0.12, 0.3);
    s.addShape(pres.shapes.WEDGE_ROUND_RECT_CALLOUT || "wedgeRoundRectCallout", { x: 1.6, y: y + 0.02, w: 2.15, h: 0.5, fill: { color: C.background1 }, line: { color: C.accent4, width: 1 }, rectRadius: 0.1 });
    s.addText(req, { x: 1.65, y: y + 0.02, w: 2.05, h: 0.5, fontSize: 13, color: C.text1, align: "center", valign: "middle", margin: 0, isTextBox: true });
    ico(s, "FaRobot", "slate", 3.9, y + 0.1, 0.34);
    s.addText(res, { x: 4.35, y, w: 2.0, h: 0.55, fontSize: 13, color: C.accent5, valign: "middle", margin: 0, isTextBox: true });
  });
  [["FaLock", "맥락이 개인 대화창에 갇힘"], ["FaCircleQuestion", "검증 기준이 사람마다 다름"], ["FaLinkSlash", "다음 사람이 이어받기 어려움"]].forEach(([ic, t], i) => {
    const x = 0.85 + i * 1.88;
    ico(s, ic, "slate", x, 4.75, 0.36);
    s.addText(t, { x: x + 0.45, y: 4.65, w: 1.38, h: 0.75, fontSize: 12, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  // 가운데 화살표
  s.addShape(pres.shapes.RIGHT_ARROW, { x: 6.6, y: 3.45, w: 0.4, h: 0.5, fill: { color: C.accent1 }, line: { color: C.accent1 } });
  // 오른쪽: AI-DLC
  card(pres, s, 7.1, 1.8, 5.6, 3.85, { fill: C.text2 });
  s.addText("AI-DLC · 팀이 같은 길로", { x: 7.35, y: 1.95, w: 5.1, h: 0.4, fontSize: 17, bold: true, color: C.accent2, margin: 0, isTextBox: true });
  // 트랙
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.4, y: 3.42, w: 5.0, h: 0.1, rectRadius: 0.05, fill: { color: C.accent1 }, line: { color: C.accent1 } });
  ico(s, "FaUser", "white", 7.4, 2.62, 0.48);
  ico(s, "FaRobot", "amber", 7.95, 2.62, 0.5);
  s.addText("사람 + AI", { x: 7.3, y: 3.62, w: 1.3, h: 0.3, fontSize: 12, color: C.accent4, align: "center", margin: 0, isTextBox: true });
  [["FaFileLines", "요구", 9.0], ["FaVial", "시험", 10.15], ["FaBook", "문서", 11.3]].forEach(([ic, t, x]) => {
    ico(s, ic, "white", x, 2.68, 0.42);
    s.addText(t, { x: x - 0.3, y: 3.62, w: 1.02, h: 0.3, fontSize: 12, color: C.accent4, align: "center", margin: 0, isTextBox: true });
  });
  gate(pres, s, 9.62, 3.29, 0.36);
  gate(pres, s, 10.77, 3.29, 0.36);
  gate(pres, s, 12.05, 3.29, 0.36);
  [["FaListCheck", "같은 순서 · 같은 기록"], ["FaVial", "실행 결과로 검증"], ["FaArrowsRotate", "누가 이어받아도 재현"]].forEach(([ic, t], i) => {
    const x = 7.35 + i * 1.78;
    ico(s, ic, "amber", x, 4.75, 0.36);
    s.addText(t, { x: x + 0.45, y: 4.65, w: 1.3, h: 0.75, fontSize: 12, color: C.background1, valign: "middle", margin: 0, isTextBox: true });
  });
  card(pres, s, 0.6, 5.9, 12.1, 0.9, { fill: C.background2 });
  s.addText([T("목적  ", { bold: true, color: C.text2 }), T("AI가 코드를 더 빨리 쓰게 하는 것이 아니라, 팀이 AI 결과를 믿고 이어 쓸 수 있게 만드는 것", { color: C.text1, bold: true })], { x: 0.85, y: 5.9, w: 11.6, h: 0.9, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
}

// 4. AI-DLC란 (순환 그림) ───────────────────────────────
{
  const s = content("03  AI-DLC란", "개발의 모든 단계에 AI가 참여하고, 사람이 확인함");
  const cx = 4.75, cy = 4.3, R = 1.8, nd = 0.95;
  s.addShape(pres.shapes.OVAL, { x: cx - R, y: cy - R, w: R * 2, h: R * 2, fill: { color: C.background1 }, line: { color: C.accent4, width: 3 } });
  // 가운데: 사람 + AI
  s.addShape(pres.shapes.OVAL, { x: cx - 0.85, y: cy - 0.75, w: 1.7, h: 1.5, fill: { color: C.background2 }, line: { color: C.background2 } });
  ico(s, "FaUserTie", "dark", cx - 0.55, cy - 0.5, 0.48);
  ico(s, "FaRobot", "teal", cx + 0.07, cy - 0.5, 0.5);
  s.addText("사람 + AI", { x: cx - 0.85, y: cy + 0.1, w: 1.7, h: 0.35, fontSize: 13, bold: true, color: C.text1, align: "center", margin: 0, isTextBox: true });
  const steps = [["FaClipboardList", "요청 정리", "requirements.md"], ["FaMagnifyingGlass", "코드 분석", "impact.md"], ["FaCode", "수정", "plan.md · 시험 · 코드"], ["FaVial", "시험 · 분석", "verification.md"], ["FaBook", "문서화", "README · CHANGES"]];
  const pos = steps.map((_, i) => { const a = (-90 + i * 72) * Math.PI / 180; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  // 사람 확인 지점: 2→3, 4→5, 5→1 사이
  [1, 3, 4].forEach((i) => {
    const a = (-90 + i * 72 + 36) * Math.PI / 180;
    gate(pres, s, cx + R * Math.cos(a) - 0.2, cy + R * Math.sin(a) - 0.2, 0.4);
  });
  steps.forEach(([ic, name, out], i) => {
    const [x, y] = pos[i];
    s.addShape(pres.shapes.OVAL, { x: x - nd / 2, y: y - nd / 2, w: nd, h: nd, fill: { color: C.accent1 }, line: { color: C.background1, width: 3 } });
    ico(s, ic, "white", x - 0.24, y - 0.24, 0.48);
    const right = i <= 2;
    const lx = right ? x + nd / 2 + 0.12 : x - nd / 2 - 0.12 - 1.75;
    s.addText([T(`${i + 1}. ${name}`, { bold: true, color: C.text1, breakLine: true }), T(out, { color: C.accent3, fontSize: 11 })], { x: lx, y: y - 0.32, w: 1.75, h: 0.64, fontSize: 14, align: right ? "left" : "right", valign: "middle", margin: 0, isTextBox: true });
  });
  // 오른쪽 설명
  const px = 9.0;
  s.addText([T("DLC", { bold: true, color: C.accent1 }), T("  개발 생명주기 (Development Life Cycle)", { color: C.text1, breakLine: true }), T("AI-DLC", { bold: true, color: C.accent1 }), T("  그 생명주기의 단계마다 AI가 일하고, 사람이 확인하는 개발 방식", { color: C.text1 })], { x: px, y: 1.8, w: 3.7, h: 1.4, fontSize: 13, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 6 });
  [["FaUserTie", "dark", "사람", "무엇을, 어디까지 할지 정하고 승인"], ["FaRobot", "teal", "AI 에이전트", "조사 · 작성 · 실행을 맡음"], ["FaFolderOpen", "amber", "기록", "규칙 · 요구 · 시험 · 결과를 파일로 남겨 다음 단계로 넘김"]].forEach(([ic, col, t, d], i) => {
    const y = 3.35 + i * 1.0;
    s.addShape(pres.shapes.OVAL, { x: px, y, w: 0.6, h: 0.6, fill: { color: C.background2 }, line: { color: C.background2 } });
    ico(s, ic, col, px + 0.14, y + 0.14, 0.32);
    s.addText([T(t, { bold: true, color: C.text1, breakLine: true }), T(d, { color: C.accent3 })], { x: px + 0.75, y: y - 0.05, w: 2.95, h: 0.9, fontSize: 13, valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("◆ 사람 확인: 범위 · 결과 · 반영", { x: px, y: 6.35, w: 3.7, h: 0.35, fontSize: 12, color: C.accent2, bold: true, margin: 0, isTextBox: true });
  s.addText("AWS는 큰 흐름을 Inception(무엇을) · Construction(어떻게) · Operations로 설명함. 실행 도구는 버전마다 세부 단계가 다르며, 특정 도구 설치는 필수가 아님.", { x: 0.6, y: 6.45, w: 8.1, h: 0.4, fontSize: 11, color: C.accent3, margin: 0, isTextBox: true });
}

// 5. 무엇이 달라지나 ──────────────────────────────────
{
  const s = content("04  무엇이 달라지나", "AI에게 묻는 방식에서, AI와 함께 일하는 순서로");
  const hl = (t) => ({ text: t, fill: HEX.lt2, bold: true, color: HEX.dk2 });
  table(pres, s, [
    ["", "개인별 AI 사용", "AI-DLC"],
    ["누가 먼저", "사람이 묻고, AI가 답함", hl("AI가 계획과 질문을 먼저 내고, 사람이 결정함")],
    ["작업 크기", "큰 변경을 한 번에 요청", hl("몇 시간~며칠 안에 끝나는 작은 단위로 나눔")],
    ["요구 정리", "각자 요청을 해석", hl("팀이 함께 AI의 질문에 답하며 정리함")],
    ["맥락", "개인 대화창에 남음", hl("저장소의 규칙 파일 · 단계별 문서에 남음")],
    ["검증", "AI 답변을 그대로 믿음", hl("시험 · 실행 결과 · 근거 위치로 확인함")],
    ["책임", "누가 확인했는지 불분명", hl("단계마다 사람이 승인하고 기록함")],
  ], { x: 0.6, y: 1.8, w: 12.1, colW: [2.0, 4.2, 5.9], fontSize: 15, rowH: 0.58 });
  card(pres, s, 0.6, 6.0, 12.1, 0.8, { fill: C.background2 });
  s.addText([T("AWS 용어로는  ", { bold: true, color: C.text2 }), T("작은 작업 단위를 Bolt, 팀이 함께 AI와 요구를 정리하는 방식을 Mob Elaboration이라 부름. 이름보다 순서와 확인 지점이 핵심임.", { color: C.text1 })], { x: 0.85, y: 6.0, w: 11.6, h: 0.8, fontSize: 13, valign: "middle", margin: 0, isTextBox: true });
}

// 6. 3단계 상세 ──────────────────────────────────────
{
  const s = content("05  큰 흐름", "AI-DLC는 정하기 → 만들기 → 운영하기, 세 단계로 움직임");
  const cols = [
    ["Inception", "무엇을 바꿀지 정함", "FaLightbulb", ["요청을 요구 · 가정 · 질문으로 분리", "기존 코드의 영향 범위 분석", "작은 작업 단위로 나누고 계획"], "AI 질문에 답하고 범위 · 계획 승인", "requirements · impact · plan", "교육 범위"],
    ["Construction", "만들고 증명함", "FaCode", ["요구에서 시험을 먼저 작성", "계획 범위 안에서 구현", "오류 로그 분석 · 코드 리뷰"], "기대값 · 실행 결과 · 변경 내용 확인", "시험 · 코드 · verification", "교육 범위"],
    ["Operations", "반영하고 운영함", "FaRocket", ["배포 · 반영", "운영 중 오류 대응", "운영 기록을 다음 요구로 연결"], "반영 승인 (고객 기존 절차)", "배포 기록 · 운영 로그", "기존 절차와 연결"],
  ];
  const cw = 3.75, gx = 0.425, y = 1.8, h = 4.3;
  cols.forEach(([en, ko, ic, items, human, out, badge], i) => {
    const x = 0.6 + i * (cw + gx), dark = i < 2;
    card(pres, s, x, y, cw, h, { fill: dark ? C.text2 : C.background2 });
    s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: y + 0.25, w: 0.75, h: 0.75, fill: { color: dark ? C.accent1 : C.background1 }, line: { color: dark ? C.accent1 : C.accent4 } });
    ico(s, ic, dark ? "white" : "slate", x + 0.43, y + 0.43, 0.39);
    s.addText([T(en, { bold: true, color: dark ? C.accent2 : C.accent3, breakLine: true }), T(ko, { bold: true, color: dark ? C.background1 : C.text1 })], { x: x + 1.15, y: y + 0.22, w: cw - 1.3, h: 0.8, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
    s.addText(bullets(items, { gap: 6 }), { x: x + 0.25, y: y + 1.2, w: cw - 0.45, h: 1.35, fontSize: 14, color: dark ? C.background1 : C.text1, valign: "top", margin: 0, isTextBox: true });
    gate(pres, s, x + 0.25, y + 2.72, 0.34);
    s.addText(human, { x: x + 0.7, y: y + 2.62, w: cw - 0.9, h: 0.55, fontSize: 13, bold: true, color: dark ? C.accent2 : C.text1, valign: "middle", margin: 0, isTextBox: true });
    s.addText([T("산출물  ", { bold: true, color: dark ? C.accent4 : C.accent3 }), T(out, { color: dark ? C.background1 : C.text1 })], { x: x + 0.25, y: y + 3.3, w: cw - 0.45, h: 0.4, fontSize: 13, margin: 0, isTextBox: true });
    s.addText(badge, { x: x + 0.25, y: y + 3.78, w: 1.9, h: 0.34, fontSize: 12, bold: true, color: dark ? C.text1 : C.background1, fill: { color: dark ? C.accent2 : C.accent3 }, align: "center", valign: "middle", margin: 0, isTextBox: true });
    if (i < 2) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + cw + 0.07, y: y + 1.9, w: 0.28, h: 0.4, fill: { color: C.accent1 }, line: { color: C.accent1 } });
  });
  s.addText("AWS가 설명하는 큰 흐름 기준. AWS Labs의 실행 도구(aidlc-workflows)는 버전에 따라 앞에 준비 단계를 더해 세분화하지만 원리는 같음.", { x: 0.6, y: 6.3, w: 12.1, h: 0.45, fontSize: 12, color: C.accent3, margin: 0, isTextBox: true });
}

// 7. 한 사이클 (대화 그림) ───────────────────────────
{
  const s = content("06  한 사이클", "AI가 계획하고 묻고, 사람이 정하고, AI가 실행해 증거를 남김");
  const msgs = [
    ["h", "요청", "잘못된 한 줄 때문에 분석기가 종료돼요. 계속 처리하게 해 주세요."],
    ["a", "계획 · 질문", "요구 R1~R4로 정리했습니다. 확인할 것: 빈 줄도 오류로 셀까요? 잘못된 줄 내용도 저장할까요?"],
    ["h", "결정 · 승인", "빈 줄은 오류로 셈. 내용 저장은 이번 범위에서 제외. 계획 승인."],
    ["a", "실행 · 증거", "시험 7개 작성 → 실패 확인 → 구현 → Ran 7 tests OK. 기록은 verification.md에 남김."],
  ];
  msgs.forEach(([who, tag, text], i) => {
    const y = 1.8 + i * 1.18, human = who === "h";
    const bx = human ? 1.35 : 2.35, bw = 5.6;
    const iconX = human ? 0.6 : 8.1;
    s.addShape(pres.shapes.OVAL, { x: iconX, y: y + 0.12, w: 0.62, h: 0.62, fill: { color: human ? C.background2 : C.accent1 }, line: { color: human ? C.accent4 : C.accent1 } });
    ico(s, human ? "FaUserTie" : "FaRobot", human ? "dark" : "white", iconX + 0.15, y + 0.27, 0.32);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: bx, y, w: bw, h: 0.98, rectRadius: 0.12, fill: { color: human ? C.background2 : C.text2 }, line: { color: human ? C.accent4 : C.text2 } });
    s.addText([T(tag, { bold: true, color: human ? C.accent1 : C.accent2, breakLine: true }), T(text, { color: human ? C.text1 : C.background1 })], { x: bx + 0.2, y: y + 0.05, w: bw - 0.4, h: 0.88, fontSize: 13, valign: "middle", margin: 0, isTextBox: true });
    if (human && i > 0) gate(pres, s, bx + bw + 0.15, y + 0.29, 0.4);
  });
  // 오른쪽 원리
  card(pres, s, 9.1, 1.8, 3.6, 4.6, { fill: C.background2 });
  s.addText("핵심 원리", { x: 9.35, y: 1.95, w: 3.1, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  [["FaRobot", "teal", "AI가 먼저 계획하고 모르는 것을 물음"], ["FaUserTie", "dark", "사람은 답하고, 범위를 정하고, 승인함"], ["FaFolderOpen", "amber", "결과는 파일로 남아 다음 단위로 이어짐"]].forEach(([ic, col, t], i) => {
    const y = 2.55 + i * 1.2;
    s.addShape(pres.shapes.OVAL, { x: 9.35, y, w: 0.55, h: 0.55, fill: { color: C.background1 }, line: { color: C.accent4 } });
    ico(s, ic, col, 9.48, y + 0.13, 0.29);
    s.addText(t, { x: 10.05, y: y - 0.1, w: 2.5, h: 0.8, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("한 사이클이 끝나면 다음 작은 단위로 반복함 · 위 대화는 1일차 연습 예제의 흐름을 줄여 보여 준 예시", { x: 0.6, y: 6.55, w: 12.1, h: 0.3, fontSize: 12, color: C.accent3, margin: 0, isTextBox: true });
}

// 8. 써야 하는 이유 ───────────────────────────────────
{
  const s = content("07  써야 하는 이유", "AI-DLC를 쓰면 팀이 얻는 것 세 가지");
  const cards3 = [
    ["FaShieldHalved", "AI 결과를 믿을 수 있음", "시험 · 실행 결과 · 근거 위치가 함께 남아, 검토자가 '맞다'를 직접 확인할 수 있음", "변경 영향 검토 · 오류 원인 분석"],
    ["FaUsers", "개인 요령이 팀 자산이 됨", "잘 된 요청문 · 규칙 · 양식이 저장소에 쌓여, 누가 해도 같은 수준에서 시작함", "어느 단계까지 AI에 맡길지 공통 기준"],
    ["FaGaugeHigh", "빠르지만 통제됨", "작은 단위로 자주 끝내고 단계마다 사람이 승인해, 잘못돼도 되돌리기 쉬움", "요구 누락 · 재작업 감소"],
  ];
  const cw = 3.85, gx = 0.275;
  cards3.forEach(([ic, t, d, need], i) => {
    const x = 0.6 + i * (cw + gx), y = 1.8;
    card(pres, s, x, y, cw, 3.95, { fill: C.background2 });
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: y + 0.3, w: 1.0, h: 1.0, fill: { color: C.accent1 }, line: { color: C.accent1 } });
    ico(s, ic, "white", x + 0.55, y + 0.55, 0.5);
    s.addText(t, { x: x + 0.3, y: y + 1.5, w: cw - 0.6, h: 0.5, fontSize: 18, bold: true, color: C.text1, margin: 0, isTextBox: true });
    s.addText(d, { x: x + 0.3, y: y + 2.05, w: cw - 0.6, h: 1.1, fontSize: 14, color: C.text1, valign: "top", margin: 0, isTextBox: true });
    s.addText([T("고객 니즈  ", { bold: true, color: C.accent1 }), T(need, { color: C.text1 })], { x: x + 0.3, y: y + 3.25, w: cw - 0.6, h: 0.55, fontSize: 12, valign: "top", margin: 0, isTextBox: true });
  });
  card(pres, s, 0.6, 6.0, 12.1, 0.8, { fill: C.text2 });
  s.addText([T("도구가 바뀌어도 유지됨  ", { bold: true, color: C.accent2 }), T("Claude Code, Codex 등 어떤 AI 도구를 써도 같은 규칙 파일과 양식을 쓰면 흐름과 기록은 그대로임", { color: C.background1 })], { x: 0.85, y: 6.0, w: 11.6, h: 0.8, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
}

// 4. 단계별 적용 기준 ─────────────────────────────────
{
  const s = content("08  팀 공통 기준", "업무별로 AI에게 맡길 범위를 미리 정함");
  const A = (t) => ({ text: t, bold: true, align: "center", color: HEX.accent1 });
  const Cc = (t) => ({ text: t, bold: true, align: "center", color: HEX.accent3 });
  table(pres, s, [
    ["반복 업무", "AI가 하는 일", "사람이 확인할 것", "남는 기록", "시작 수준"],
    ["요구사항 분석", "요청을 요구·가정·질문으로 분리", "누락·범위·완료 조건", { text: "requirements.md", mono: true }, A("A")],
    ["변경 영향 검토", "관련 파일·호출처·시험 탐색", "근거 위치를 직접 열어 확인", { text: "impact.md", mono: true }, A("B")],
    ["테스트 작성", "정상·오류·경계 시험 생성, 실패 실행", "기대값이 요구와 일치하는지", { text: "plan.md · test_*", mono: true }, A("B")],
    ["오류 로그 분석", "원인 가설 제시, 재현 시험 작성", "재현 근거가 있는 원인만 채택", { text: "verification.md", mono: true }, A("B")],
    ["개발문서 작성", "코드·실행 결과 기반 초안", "동료가 문서만으로 재현 가능한지", { text: "README · CHANGES", mono: true }, A("A")],
    ["실장비 판정 · 배포 승인", "자료 정리 보조", "사람이 판정·승인", "기존 절차", Cc("C")],
  ], { x: 0.6, y: 1.8, w: 12.1, colW: [2.35, 3.35, 3.1, 2.1, 1.2], fontSize: 14, rowH: 0.5 });
  // 수준 범례
  const lv = [["A", "AI 초안 → 사람 확정"], ["B", "AI 수행 → 사람 검토"], ["C", "사람 주도 · AI 보조"]];
  lv.forEach(([k, d], i) => {
    const x = 0.6 + i * 3.4;
    numDot(pres, s, x, 5.75, k, { size: 0.42, fill: k === "C" ? C.accent3 : C.accent1 });
    s.addText(d, { x: x + 0.55, y: 5.75, w: 2.8, h: 0.42, fontSize: 14, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("시작 수준은 제안값임. 4일차에 팀이 실습 결과를 근거로 직접 조정해 팀 기준 v0로 확정함.", { x: 0.6, y: 6.35, w: 12.1, h: 0.4, fontSize: 12, color: C.accent3, margin: 0, isTextBox: true });
}

// 5. 실제 진행 장면 ───────────────────────────────────
{
  const s = content("09  1일차 연습", "1일차: 예제 1건으로 전체 흐름을 한 번 돌려봄");
  const cols = [
    ["요청", "1", [
      { text: "\"잘못된 한 줄 때문에" },
      { text: " 로그 분석기가 종료됨." },
      { text: " 오류 줄은 기록하고" },
      { text: " 계속 처리해 주세요.\"" },
      { text: "" },
      { text: "$ python cli.py dev.log", color: HEX.accent4 },
      { text: "ValueError: not enough", color: "F2B8A0" },
      { text: " values to unpack", color: "F2B8A0" },
    ]],
    ["요구 정리", "2", [
      { text: "R1 잘못된 줄이 있어도" },
      { text: "   끝까지 처리" },
      { text: "R2 invalid 수·줄 번호" },
      { text: "R3 기존 total·errors 유지" },
      { text: "R4 빈 입력 → 모두 0" },
      { text: "" },
      { text: "Q 잘못된 줄 내용도", color: HEX.accent2 },
      { text: "  저장해야 하나?", color: HEX.accent2 },
    ]],
    ["시험 먼저", "3", [
      { text: "$ bash scripts/check.sh", color: HEX.accent4 },
      { text: "ERROR: test_mixed_records" },
      { text: "FAIL:  test_empty_input" },
      { text: "..." },
      { text: "Ran 7 tests" },
      { text: "FAILED (failures=3," , color: "F2B8A0" },
      { text: "        errors=4)", color: "F2B8A0" },
      { text: "→ 미구현 때문에 실패", color: HEX.accent2 },
    ]],
    ["구현·검증·문서", "4", [
      { text: "$ bash scripts/check.sh", color: HEX.accent4 },
      { text: "Ran 7 tests" },
      { text: "OK", color: "9FD8B0", bold: true },
      { text: "" },
      { text: "$ python cli.py dev.log", color: HEX.accent4 },
      { text: "{\"total\": 3," },
      { text: " \"errors\": 1," },
      { text: " \"invalid\": 1," },
      { text: " \"invalid_lines\": [3]}" },
    ]],
  ];
  const cw = 2.85, gx = 0.233;
  cols.forEach(([name, n, lines], i) => {
    const x = 0.6 + i * (cw + gx);
    numDot(pres, s, x, 1.8, n, { size: 0.4 });
    s.addText(name, { x: x + 0.5, y: 1.8, w: cw - 0.5, h: 0.4, fontSize: 16, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
    codeBox(pres, s, x, 2.35, cw, 3.15, lines, { fontSize: 12 });
    if (i === 1 || i === 3) gate(pres, s, x + cw - 0.45, 1.79, 0.4);
  });
  card(pres, s, 0.6, 5.75, 12.1, 1.0, { fill: C.background2 });
  s.addText([T("왜 연습부터  ", { bold: true, color: C.text2 }), T("작은 예제로 흐름과 사람 확인 지점을 먼저 손에 익힌 뒤, 2일차부터 같은 순서를 실제 업무 코드에 그대로 적용함. 위 화면은 실습 패키지를 직접 실행해 얻은 실제 출력임.", { color: C.text1 })], { x: 0.85, y: 5.75, w: 11.6, h: 1.0, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
}

// 8. 2~4일차 실전 ─────────────────────────────────────
{
  const s = content("10  2~4일차 실전", "실전 과제는 작고, 검증되고, 반복되고, 허용된 것으로 고름");
  [["FaFeather", "작다", "변경 1건이 2~3회 안에 끝남"], ["FaVial", "검증된다", "빌드 · 시험을 개발 PC에서 실행"], ["FaArrowsRotate", "반복된다", "비슷한 요청이 자주 들어옴"], ["FaShieldHalved", "허용된다", "코드 · 로그를 AI 도구에 넣어도 됨"]].forEach(([ic, t, d], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.6 + col * 2.75, y = 1.8 + row * 1.85;
    card(pres, s, x, y, 2.55, 1.65, { fill: C.background2 });
    s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.2, w: 0.55, h: 0.55, fill: { color: C.accent1 }, line: { color: C.accent1 } });
    ico(s, ic, "white", x + 0.33, y + 0.33, 0.29);
    s.addText(t, { x: x + 0.9, y: y + 0.2, w: 1.55, h: 0.55, fontSize: 16, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
    s.addText(d, { x: x + 0.2, y: y + 0.85, w: 2.2, h: 0.7, fontSize: 13, color: C.text1, valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("1일차 연습과 달라지는 점", { x: 6.3, y: 1.8, w: 6.4, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  table(pres, s, [
    ["항목", "1일차 연습", "2~4일차 실전"],
    ["코드", "교육용 Python 예제", "조별 실제 업무 코드"],
    ["요청", "주어진 요청 1건", "조가 가져온 실제 요청"],
    ["시험", "준비된 단위 시험", "팀 기존 빌드 · 시험 (실장비 검증은 기존 절차)"],
    ["오류 로그", "준비된 장애 로그", "익명화한 실제 오류 로그"],
    ["판정", "강사 정답과 비교", "동료 리뷰 · 교차 재실행"],
  ], { x: 6.3, y: 2.3, w: 6.4, colW: [1.3, 2.1, 3.0], fontSize: 13, rowH: 0.52 });
  card(pres, s, 0.6, 5.65, 12.1, 1.15, { fill: C.text2 });
  s.addText([T("조건  ", { bold: true, color: C.accent2 }), T("실전 과제는 교육 전에 조별 1건씩 정해 두어야 함. 준비되지 않은 조는 2일차부터 예제 확장 과제로 진행하고, 같은 흐름을 교육 후 실제 업무에 적용함.", { color: C.background1 })], { x: 0.85, y: 5.65, w: 11.6, h: 1.15, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
}

// 9. 산출물·성과 측정 ─────────────────────────────────
{
  const s = content("11  산출물과 성과", "4회 뒤 남는 것, 그리고 실전 과제로 재는 것");
  s.addText("남는 산출물", { x: 0.6, y: 1.8, w: 4.6, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  const outs = [["팀 AI 활용 기준 v0", "단계별 적용 수준·금지 항목·리뷰 체크리스트"], ["단계별 양식 4종", "requirements · impact · plan · verification"], ["프로젝트 규칙 파일", "CLAUDE.md · AGENTS.md 팀 버전"], ["검증 자동화", "공통 검사 스크립트 · 커밋 전 검사"], ["실전 과제 결과물", "실제 업무 코드의 변경 · 시험 · 문서"]];
  outs.forEach(([t, d], i) => {
    const y = 2.3 + i * 0.85;
    numDot(pres, s, 0.6, y + 0.05, i + 1, { size: 0.4 });
    s.addText([T(t, { bold: true, color: C.text1, breakLine: true }), T(d, { color: C.accent3 })], { x: 1.15, y, w: 4.2, h: 0.75, fontSize: 13, valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("측정 항목 (2~4일차 실전 과제 기준)", { x: 5.8, y: 1.8, w: 6.9, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  table(pres, s, [
    ["항목", "측정 방법"],
    ["단계별 소요 시간", "verification.md에 단계별 시작 · 종료 시각 기록"],
    ["리뷰 지적·재작업", "리뷰 지적 건수, 재수정 횟수"],
    ["요구 누락", "검토·시험 단계에서 발견된 누락 건수"],
    ["참여자 체감", "4일차 설문: 기존 방식 대비 어느 단계가 나아졌나"],
    ["문서 재현성", "다른 개발자가 문서만으로 재실행 성공 여부"],
  ], { x: 5.8, y: 2.3, w: 6.9, colW: [2.4, 4.5], fontSize: 13, rowH: 0.56 });
  card(pres, s, 5.8, 5.85, 6.9, 0.9, { fill: C.background2 });
  s.addText("목표 수치는 제시하지 않음. 비슷한 과거 작업의 소요 시간을 고객이 알려주면 비교 기준으로 씀. 타사 생산성 사례는 이번 교육의 보장 효과가 아님.", { x: 6.0, y: 5.85, w: 6.5, h: 0.9, fontSize: 13, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
}

// 10. 준비·협의·다음 단계 ─────────────────────────────
{
  const s = pres.addSlide({ masterName: "COVER" });
  s.addText("12  준비와 다음 단계", { x: 0.8, y: 0.55, w: 8, h: 0.4, fontSize: 14, bold: true, color: C.accent2, margin: 0, isTextBox: true });
  s.addText("확정 전에 함께 정할 것", { x: 0.8, y: 0.95, w: 11, h: 0.7, fontSize: 30, bold: true, color: C.background1, margin: 0, isTextBox: true });
  const colsData = [
    ["고객 준비", ["조별 실전 과제 1건 (실제 요청)", "그 코드의 빌드 · 시험 실행 방법", "익명화한 실제 오류 로그", "허용 AI 도구와 계정", "자료 반출 · 보안 규칙, 실습 PC 권한"]],
    ["별도 협의", ["인원·조 편성", "일정·장소·휴식 포함 여부", "도구·라이선스 비용", "실장비·임베디드 시험 포함 범위", "교육 후 지원 범위"]],
  ];
  colsData.forEach(([t, items], i) => {
    const x = 0.8 + i * 4.6;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.95, w: 4.3, h: 3.3, rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 } });
    s.addText(t, { x: x + 0.3, y: 2.1, w: 3.8, h: 0.45, fontSize: 17, bold: true, color: C.accent2, margin: 0, isTextBox: true });
    s.addText(bullets(items, { gap: 10 }), { x: x + 0.3, y: 2.7, w: 3.8, h: 2.45, fontSize: 15, color: C.background1, valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("다음 단계", { x: 10.3, y: 1.95, w: 2.4, h: 0.45, fontSize: 17, bold: true, color: C.accent2, margin: 0, isTextBox: true });
  ["실전 과제 후보 회신", "도구 · 환경 확인", "일정 · 인원 확정"].forEach((t, i) => {
    const y = 2.6 + i * 1.0;
    numDot(pres, s, 10.3, y, i + 1, { size: 0.45, fill: C.accent2 });
    s.addText(t, { x: 10.9, y: y - 0.05, w: 2.0, h: 0.6, fontSize: 14, bold: true, color: C.background1, valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("별첨: 4일 실습 튜토리얼 · 실습 패키지(출발 코드, 양식, 요청문 카드, 강사용 답안)", { x: 0.8, y: 6.2, w: 12, h: 0.4, fontSize: 13, color: C.accent4, margin: 0, isTextBox: true });
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
