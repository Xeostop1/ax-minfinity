// 운영방안 덱 (표지 포함 10장)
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

// 1. 표지 ─────────────────────────────────────────────
{
  const s = pres.addSlide({ masterName: "COVER" });
  s.addText("마이크로인피니티 AX 교육 운영방안 · 협의용 초안", { placeholder: "kicker" });
  s.addText("AI-DLC 기반\nSW 개발 프로세스 AX", { placeholder: "title" });
  s.addText("개인의 AI 활용을 팀 공통 개발 프로세스로 전환하는 진단·실습·파일럿 운영안", { placeholder: "body" });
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
  s.addNotes("표지. 이 자료는 협의용 초안이며, 일정·인원·비용·도구·자료 취급은 사전 진단 후 확정함을 먼저 밝힘. 오른쪽 흐름은 이후 모든 장에서 반복되는 '요청 정리 → 코드 분석 → 수정 → 시험·분석 → 문서화'와 호박색 마름모(사람 확인 지점)임.");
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
  s.addNotes("고객이 제시한 니즈를 그대로 정리한 장. 핵심은 '도구 사용법'이 아니라 '팀 단위 적용 기준과 프로세스'임. 하단 5개 업무는 이후 4일 실습의 각 단계·산출물로 하나씩 연결됨(7장 참고). 회사 공개자료상 MEMS 센서·IMU·항법 분야이나, 실제 개발 언어·도구·코드 환경은 아직 확인 전이므로 사전 진단에서 확인함.");
}

// 3. AI-DLC 개념 ───────────────────────────────────────
{
  const s = content("02  해결 방식", "AI-DLC: AI가 수행하고, 사람이 단계마다 확인함");
  const steps = [
    ["요청 정리", "요구·가정·질문 분리", "requirements.md"],
    ["코드 분석", "관련 파일·영향 범위 탐색", "impact.md"],
    ["수정", "시험 먼저 작성 후 구현", "plan.md + tests"],
    ["시험·분석", "실행 결과·재현 근거 확보", "verification.md"],
    ["문서화", "실행 결과 기반 문서", "README + CHANGES"],
  ];
  const bw = 1.95, gx = 0.5, x0 = 0.6, y0 = 2.35;
  // 단계 묶음 표시 (Inception / Construction)
  s.addText("Inception · 무엇을 바꿀지 정함", { x: x0, y: 1.78, w: bw * 2 + gx, h: 0.4, fontSize: 13, bold: true, color: C.accent1, align: "center", fill: { color: C.background2 }, margin: 0, isTextBox: true });
  s.addText("Construction · 바꾸고 증명함", { x: x0 + 2 * (bw + gx), y: 1.78, w: bw * 3 + gx * 2, h: 0.4, fontSize: 13, bold: true, color: C.accent1, align: "center", fill: { color: C.background2 }, margin: 0, isTextBox: true });
  steps.forEach(([name, ai, out], i) => {
    const x = x0 + i * (bw + gx);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: y0, w: bw, h: 2.15, rectRadius: 0.08, fill: { color: C.background1 }, line: { color: C.accent4, width: 1.25 }, shadow: { type: "outer", blur: 4, offset: 1.5, angle: 90, color: "000000", opacity: 0.12 } });
    numDot(pres, s, x + 0.18, y0 + 0.2, i + 1, { size: 0.42 });
    s.addText(name, { x: x + 0.7, y: y0 + 0.2, w: bw - 0.8, h: 0.42, fontSize: 16, bold: true, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
    s.addText([T("AI", { bold: true, color: C.accent1, breakLine: true }), T(ai, { color: C.text1 })], { x: x + 0.18, y: y0 + 0.8, w: bw - 0.3, h: 0.75, fontSize: 13, valign: "top", margin: 0, isTextBox: true });
    s.addText(out, { x: x + 0.18, y: y0 + 1.6, w: bw - 0.3, h: 0.4, fontSize: 11, color: C.accent3, fontFace: "Courier New", valign: "top", margin: 0, isTextBox: true });
    if (i < 4) {
      const isGate = i === 1 || i === 3;
      if (isGate) gate(pres, s, x + bw + 0.02, y0 + 0.86, 0.42);
      else s.addShape(pres.shapes.RIGHT_ARROW, { x: x + bw + 0.1, y: y0 + 0.93, w: 0.26, h: 0.28, fill: { color: C.accent4 }, line: { color: C.accent4 } });
    }
  });
  gate(pres, s, x0 + 5 * bw + 4 * gx + 0.05, y0 + 0.86, 0.42);
  // 사람 확인 지점 설명
  const gates = [["범위·계획 확인", "요구사항과 수정 계획을 승인한 뒤에만 구현"], ["변경·결과 확인", "AI 보고가 아닌 실제 실행 결과로 판단"], ["반영 확인", "리뷰 체크리스트 통과 후 기존 절차로 반영"]];
  gates.forEach(([g, d], i) => {
    const x = 0.6 + i * 4.1;
    gate(pres, s, x, 4.85, 0.36);
    s.addText([T(g, { bold: true, color: C.text1, breakLine: true }), T(d, { color: C.accent3 })], { x: x + 0.5, y: 4.78, w: 3.45, h: 0.8, fontSize: 13, valign: "top", margin: 0, isTextBox: true });
  });
  // 규칙·문서
  card(pres, s, 0.6, 5.8, 12.1, 0.95, { fill: C.background2 });
  s.addText([T("규칙과 문서가 단계를 이어줌  ", { bold: true, color: C.text2 }), T("프로젝트 규칙 파일(CLAUDE.md · AGENTS.md)과 단계별 문서가 있어 다음 사람·다음 AI가 같은 맥락에서 이어서 작업함. 특정 도구 설치·클라우드 환경은 필수 조건이 아님.", { color: C.text1 })], { x: 0.85, y: 5.8, w: 11.6, h: 0.95, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("DLC는 Development Life Cycle(개발 생명주기), AI-DLC는 AI-Driven Development Life Cycle로 개발 과정 전체에 AI를 체계적으로 참여시키는 방식임. AWS는 큰 흐름을 Inception(무엇을 만들지)·Construction(어떻게 만들고 검증할지)·Operations(운영)로 설명함. 다만 AWS Labs의 실행 도구(aidlc-workflows) 문서는 버전에 따라 Initialization·Ideation 등 세부 단계를 다르게 구성하므로 '반드시 3단계'라고 단정하지 않음. 이번 교육은 원리를 고객 업무 흐름에 적용하는 것이 목적이며 aidlc 도구 설치는 선택 사항임. Operations(배포 후 운영)는 교육 범위 밖이며 파일럿에서 기존 반영 절차와 연결함. 참고: github.com/awslabs/aidlc-workflows");
}

// 4. 단계별 적용 기준 ─────────────────────────────────
{
  const s = content("03  팀 공통 기준", "업무별로 AI에게 맡길 범위를 미리 정함");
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
  s.addNotes("고객의 핵심 질문 '어느 단계까지 AI를 적용하는 것이 효과적인가'에 대한 답의 틀. 업무마다 AI가 하는 일·사람이 확인할 것·남는 기록을 정해 두면 개인 차이가 줄어듦. A/B/C는 시작 제안이며, 4일차 '팀 공통 기준 작성' 실습에서 고객 팀이 직접 조정함. 실장비·하드웨어 연동 판정과 배포 승인은 AI 결과로 대체하지 않음.");
}

// 5. 실제 진행 장면 ───────────────────────────────────
{
  const s = content("04  실제 진행 장면", "교육에서는 요청 1건을 실제로 끝까지 처리함");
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
    codeBox(pres, s, x, 2.35, cw, 3.15, lines, { fontSize: 13 });
    if (i === 1 || i === 3) gate(pres, s, x + cw - 0.45, 1.79, 0.4);
  });
  card(pres, s, 0.6, 5.75, 12.1, 1.0, { fill: C.background2 });
  s.addText([T("이렇게 쓰는 이유  ", { bold: true, color: C.text2 }), T("고객이 요청한 '적용 가능성 검토'가 아닌 실제 변경·시험 실행을 하루 단위로 수행함. 위 결과는 실습 패키지를 직접 실행해 얻은 실제 출력임. 예제는 교육용 Python 코드이며, 고객이 허용하면 실제 코드로 교체함.", { color: C.text1 })], { x: 0.85, y: 5.75, w: 11.6, h: 1.0, fontSize: 14, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("4일 실습에서 수강생이 실제로 보게 되는 화면. ① 요청과 장애 재현 ② AI가 요구·가정·질문을 분리하고 사람이 승인 ③ 요구에서 나온 시험 7개를 먼저 작성해 '구현이 없어서' 실패함을 확인 ④ 구현 후 공통 검증 스크립트로 전체 통과 확인, 실제 출력에 근거한 문서 작성. 화면의 출력은 실습 패키지를 Python 3에서 실행해 확인한 값임. 교육용 예제는 언어·장비 의존성을 줄이려고 Python으로 만들었으며, Python 단위 시험이 임베디드·실장비 검증을 대신한다는 뜻은 아님.");
}

// 6. 운영 구조 ─────────────────────────────────────────
{
  const s = content("05  운영 구조", "진단 → 4일 실습 → 현업 파일럿 → 팀 기준 확정");
  const phases = [
    ["사전 진단", "교육 전 · 기간 협의", ["개발 언어·IDE·형상관리·빌드·시험 환경", "현재 AI 활용 수준 설문", "허용 AI 도구·자료 반출 규칙", "실습 대상 코드 후보 선정"], "진단 요약 · 측정 기준선"],
    ["4일 실습", "16시간 · 하루 240분", ["공통 예제로 5단계 흐름을 직접 수행", "매일 단계별 산출물 제출", "4일차 팀 공통 기준 v0 작성"], "팀 기준 v0 · 양식 · 규칙 파일"],
    ["현업 파일럿", "제안: 2~4주 · 협의", ["실제 작은 변경 1~2건에 기준 적용", "같은 양식으로 기록 수집", "막힌 지점·예외 사례 기록"], "파일럿 기록 · 측정값"],
    ["기준 확정", "파일럿 종료 후", ["측정 결과·기록 공동 리뷰", "적용 수준·체크리스트 보완", "다음 적용 업무 선정"], "팀 기준 v1 · 확산 계획"],
  ];
  const cw = 2.85, gx = 0.233, y = 1.85;
  phases.forEach(([name, when, items, out], i) => {
    const x = 0.6 + i * (cw + gx);
    const hl = i === 1;
    card(pres, s, x, y, cw, 4.35, { fill: hl ? C.text2 : C.background2 });
    numDot(pres, s, x + 0.25, y + 0.25, i + 1, { size: 0.45, fill: hl ? C.accent2 : C.accent1 });
    s.addText(name, { x: x + 0.82, y: y + 0.25, w: cw - 0.95, h: 0.45, fontSize: 18, bold: true, color: hl ? C.background1 : C.text1, valign: "middle", margin: 0, isTextBox: true });
    s.addText(when, { x: x + 0.25, y: y + 0.85, w: cw - 0.4, h: 0.32, fontSize: 12, bold: true, color: hl ? C.accent2 : C.accent1, margin: 0, isTextBox: true });
    s.addText(bullets(items, { gap: 6 }), { x: x + 0.25, y: y + 1.28, w: cw - 0.45, h: 2.0, fontSize: 13, color: hl ? C.background1 : C.text1, valign: "top", margin: 0, isTextBox: true });
    s.addShape(pres.shapes.LINE, { x: x + 0.25, y: y + 3.4, w: cw - 0.5, h: 0, line: { color: hl ? C.accent1 : C.accent4, width: 1 } });
    s.addText([T("산출물", { bold: true, color: hl ? C.accent2 : C.accent3, breakLine: true }), T(out, { color: hl ? C.background1 : C.text1, bold: true })], { x: x + 0.25, y: y + 3.5, w: cw - 0.45, h: 0.75, fontSize: 13, valign: "top", margin: 0, isTextBox: true });
    if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + cw + 0.02, y: y + 1.95, w: 0.2, h: 0.32, fill: { color: C.accent1 }, line: { color: C.accent1 } });
  });
  s.addText("파일럿 기간·사전 진단 기간은 제안값이며 고객 일정과 협의해 확정함.", { x: 0.6, y: 6.4, w: 12.1, h: 0.35, fontSize: 12, color: C.accent3, margin: 0, isTextBox: true });
  s.addNotes("교육만으로 끝나면 개인 경험으로 남기 쉬움. 그래서 교육 전 진단으로 실제 환경과 기준선을 확인하고, 교육 후 실제 업무의 작은 변경 1~2건에 같은 기준을 적용해 본 뒤 기준을 보완·확정하는 구조로 제안함. 파일럿 2~4주는 초안 제안이며 확정 사항 아님.");
}

// 7. 4일 실습 개요 ─────────────────────────────────────
{
  const s = content("06  교육 운영", "4일 실습: 하루 한 단계씩, 매일 산출물을 남김");
  const days = [
    ["DAY 1", "요청·기존 코드 이해", ["기준 코드 실행·장애 재현", "AI 규칙 파일 작성", "요구사항 정리", "변경 영향 분석"], "requirements.md\nimpact.md", "요구사항 분석 · 영향 검토"],
    ["DAY 2", "계획·시험 먼저", ["요구-시험 연결표", "정상·오류·경계 시험 작성", "수정 전 실패 확인", "기대값 독립 검토"], "plan.md\n시험 코드·실패 기록", "테스트케이스·코드"],
    ["DAY 3", "구현·오류 분석", ["계획 범위 내 구현", "검증 자동화(커밋 전 검사)", "장애 로그 가설·재현", "AI + 사람 코드 리뷰"], "수정 코드·회귀 시험\nverification.md", "오류 로그 분석"],
    ["DAY 4", "문서화·팀 기준", ["실행 안내·변경 설명", "다른 조가 문서만 보고 재실행", "팀 공통 기준 v0", "후속 파일럿 선정"], "README · 팀 기준\n후속 과제", "개발문서 · 팀 기준"],
  ];
  const cw = 2.85, gx = 0.233, y = 1.8;
  days.forEach(([d, t, items, out, need], i) => {
    const x = 0.6 + i * (cw + gx);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: cw, h: 0.95, rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 } });
    s.addText([T(d, { color: C.accent2, bold: true, breakLine: true }), T(t, { color: C.background1, bold: true })], { x: x + 0.2, y, w: cw - 0.4, h: 0.95, fontSize: 16, valign: "middle", margin: 0, isTextBox: true });
    s.addText(bullets(items, { gap: 7 }), { x: x + 0.1, y: y + 1.1, w: cw - 0.2, h: 1.75, fontSize: 14, color: C.text1, valign: "top", margin: 0, isTextBox: true });
    card(pres, s, x, y + 2.95, cw, 0.95, { fill: C.background2 });
    s.addText(out, { x: x + 0.2, y: y + 2.95, w: cw - 0.4, h: 0.95, fontSize: 12, bold: true, color: C.text2, valign: "middle", margin: 0, isTextBox: true });
    s.addText([T("고객 니즈  ", { color: C.accent1, bold: true }), T(need, { color: C.text1 })], { x, y: y + 4.0, w: cw, h: 0.35, fontSize: 12, margin: 0, isTextBox: true });
    gate(pres, s, x + cw - 0.48, y + 2.72, 0.4);
  });
  card(pres, s, 0.6, 6.25, 12.1, 0.6, { fill: C.background2 });
  s.addText([T("시간 기준  ", { bold: true, color: C.text2 }), T("하루 240분 순수 실습 × 4일 = 16시간 (휴식·점심 별도) · 2~3인 1조, 조별 구현자·검토자 역할 교대 · 인원·조 편성은 협의", { color: C.text1 })], { x: 0.85, y: 6.25, w: 11.6, h: 0.6, fontSize: 13, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("고객의 5가지 반복 업무를 4일에 배분함. 매일 끝에 사람 확인 지점(호박색 마름모)이 있고, 그날 산출물을 검토자가 승인해야 다음 날로 넘어감. 상세 시간표·실습 단계·기대 결과는 별도 '4일 실습 튜토리얼' 자료와 실습 패키지에 있음. 16시간은 순수 실습 시간 기준이며 휴식 포함 여부는 고객과 확인 필요.");
}

// 8. 역할과 확인 지점 ─────────────────────────────────
{
  const s = content("07  역할", "누가 무엇을 확인하는지 미리 정함");
  table(pres, s, [
    ["역할", "교육 전", "교육 중", "파일럿"],
    ["고객 책임자", "목표·범위 승인", "4일차 팀 기준 리뷰", "측정 결과 리뷰·확정"],
    ["고객 기술 담당자", "환경·코드·허용 도구 준비", "환경 문제 지원", "대상 업무 선정"],
    ["강사", "진단·실습 자료 준비", "진행·코칭·검수", "기록 리뷰·보완 제안"],
    ["수강생 · 구현자", "사전 설문", "AI와 작업 수행·기록", "실제 변경에 적용"],
    ["수강생 · 검토자", "—", "요구·시험·diff 검토", "체크리스트로 검토"],
    ["기존 반영 승인자", "—", "—", "실제 반영은 기존 절차"],
  ], { x: 0.6, y: 1.8, w: 7.75, colW: [2.0, 1.9, 1.9, 1.95], fontSize: 13, rowH: 0.62 });
  const gates = [["범위·계획 확인", "검토자", "requirements.md · plan.md 승인 전 구현 금지"], ["변경·결과 확인", "검토자", "check 결과를 직접 실행해 확인, 시험 삭제·기대값 임의 변경 없음"], ["반영 확인", "기존 승인자", "리뷰 체크리스트 통과 → 기존 형상관리 절차로 반영"]];
  s.addText("사람 확인 지점 3곳", { x: 8.6, y: 1.8, w: 4.1, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  gates.forEach(([g, who, d], i) => {
    const y = 2.35 + i * 1.45;
    card(pres, s, 8.6, y, 4.1, 1.3, { fill: C.background2 });
    gate(pres, s, 8.8, y + 0.18, 0.42);
    s.addText([T(g, { bold: true, color: C.text1 }), T("  " + who, { bold: true, color: C.accent1 })], { x: 9.35, y: y + 0.15, w: 3.25, h: 0.45, fontSize: 15, valign: "middle", margin: 0, isTextBox: true });
    s.addText(d, { x: 9.35, y: y + 0.6, w: 3.25, h: 0.65, fontSize: 12, color: C.accent3, valign: "top", margin: 0, isTextBox: true });
  });
  s.addNotes("AI 산출물에 대한 판단 책임은 사람에게 있음. 실습에서는 조 안에서 구현자·검토자를 교대해 확인 지점을 몸에 익힘. 실제 반영은 교육이 새 절차를 만드는 것이 아니라 고객의 기존 형상관리·승인 절차를 그대로 따름.");
}

// 9. 산출물·성과 측정 ─────────────────────────────────
{
  const s = content("08  산출물과 성과", "교육 후 남는 것, 그리고 같은 방식으로 재는 것");
  s.addText("남는 산출물", { x: 0.6, y: 1.8, w: 4.6, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  const outs = [["팀 AI 활용 기준 v0", "단계별 적용 수준·금지 항목·리뷰 체크리스트"], ["단계별 양식 4종", "requirements · impact · plan · verification"], ["프로젝트 규칙 파일", "CLAUDE.md · AGENTS.md 팀 버전"], ["검증 자동화", "공통 검사 스크립트 · 커밋 전 검사"], ["후속 파일럿 과제", "실제 업무 변경 1~2건 선정"]];
  outs.forEach(([t, d], i) => {
    const y = 2.3 + i * 0.85;
    numDot(pres, s, 0.6, y + 0.05, i + 1, { size: 0.4 });
    s.addText([T(t, { bold: true, color: C.text1, breakLine: true }), T(d, { color: C.accent3 })], { x: 1.15, y, w: 4.2, h: 0.75, fontSize: 13, valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("측정 항목 (파일럿 전후 비교)", { x: 5.8, y: 1.8, w: 6.9, h: 0.4, fontSize: 16, bold: true, color: C.text1, margin: 0, isTextBox: true });
  table(pres, s, [
    ["항목", "측정 방법"],
    ["분석·구현·검토 시간", "작업 기록의 단계별 시작·종료 시각"],
    ["리뷰 지적·재작업", "리뷰 지적 건수, 재수정 횟수"],
    ["요구 누락", "검토·시험 단계에서 발견된 누락 건수"],
    ["결함", "반영 후 발견된 결함 건수"],
    ["문서 재현성", "다른 개발자가 문서만으로 재실행 성공 여부"],
  ], { x: 5.8, y: 2.3, w: 6.9, colW: [2.4, 4.5], fontSize: 13, rowH: 0.56 });
  card(pres, s, 5.8, 5.85, 6.9, 0.9, { fill: C.background2 });
  s.addText("목표 수치는 제시하지 않음. 사전 진단에서 기준선을 정하고 파일럿 결과로 판단함. 타사 생산성 사례는 참고일 뿐 이번 교육의 보장 효과가 아님.", { x: 6.0, y: 5.85, w: 6.5, h: 0.9, fontSize: 13, color: C.text1, valign: "middle", margin: 0, isTextBox: true });
  s.addNotes("성과는 '얼마나 빨라졌다'는 약속이 아니라 같은 방법으로 전후를 비교하는 구조로 제안함. 기준선은 사전 진단에서 고객과 함께 정함. 측정 부담을 줄이기 위해 별도 도구 없이 실습에서 쓰는 양식(verification.md 등)에 시각·건수를 함께 기록하는 방식을 권장함.");
}

// 10. 준비·협의·다음 단계 ─────────────────────────────
{
  const s = pres.addSlide({ masterName: "COVER" });
  s.addText("09  준비와 다음 단계", { x: 0.8, y: 0.55, w: 8, h: 0.4, fontSize: 14, bold: true, color: C.accent2, margin: 0, isTextBox: true });
  s.addText("확정 전에 함께 정할 것", { x: 0.8, y: 0.95, w: 11, h: 0.7, fontSize: 30, bold: true, color: C.background1, margin: 0, isTextBox: true });
  const colsData = [
    ["고객 준비", ["실습 대상: 실제 코드(허용 시) 또는 교육용 예제", "기존 시험·빌드 실행 방법", "익명화한 요청·오류 로그 예시", "허용 AI 도구와 계정", "자료 반출·보안 규칙, 실습 PC 권한"]],
    ["별도 협의", ["인원·조 편성", "일정·장소·휴식 포함 여부", "도구·라이선스 비용", "실장비·임베디드 시험 포함 범위", "파일럿 기간·후속 지원 범위"]],
  ];
  colsData.forEach(([t, items], i) => {
    const x = 0.8 + i * 4.6;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.95, w: 4.3, h: 3.3, rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 } });
    s.addText(t, { x: x + 0.3, y: 2.1, w: 3.8, h: 0.45, fontSize: 17, bold: true, color: C.accent2, margin: 0, isTextBox: true });
    s.addText(bullets(items, { gap: 10 }), { x: x + 0.3, y: 2.7, w: 3.8, h: 2.45, fontSize: 15, color: C.background1, valign: "top", margin: 0, isTextBox: true });
  });
  s.addText("다음 단계", { x: 10.3, y: 1.95, w: 2.4, h: 0.45, fontSize: 17, bold: true, color: C.accent2, margin: 0, isTextBox: true });
  ["사전 진단 설문 회신", "실습 대상 코드 확정", "일정·인원 확정"].forEach((t, i) => {
    const y = 2.6 + i * 1.0;
    numDot(pres, s, 10.3, y, i + 1, { size: 0.45, fill: C.accent2 });
    s.addText(t, { x: 10.9, y: y - 0.05, w: 2.0, h: 0.6, fontSize: 14, bold: true, color: C.background1, valign: "middle", margin: 0, isTextBox: true });
  });
  s.addText("별첨: 4일 실습 튜토리얼 · 실습 패키지(출발 코드, 양식, 요청문 카드, 강사용 답안)", { x: 0.8, y: 6.2, w: 12, h: 0.4, fontSize: 13, color: C.accent4, margin: 0, isTextBox: true });
  s.addNotes("교육 품질은 실습 대상 코드와 환경 준비에 가장 크게 좌우됨. 고객 실제 코드를 쓰려면 30분 안에 빌드·시험이 실행되고 변경 1건이 하루 안에 끝나는 범위여야 하며, 외부 AI 도구 사용 가능 여부(자료 반출 규칙)를 먼저 확인해야 함. 실제 코드를 쓰기 어려우면 교육용 예제로 진행하고 파일럿에서 실제 코드에 적용함.");
}

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
