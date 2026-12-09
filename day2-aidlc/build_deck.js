// AI-DLC 없이 vs AI-DLC — 4시간 수업용 PPT 생성 스크립트
// 실행: NODE_PATH=<pptxgenjs가 설치된 node_modules> node build_deck.js
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require(process.env.APPLY_THEME);

const OUT = path.join(__dirname, "AIDLC_없이_vs_AIDLC_수업자료.pptx");

const THEME = {
  name: "Minfinity AIDLC",
  headFontFace: "Malgun Gothic",
  bodyFontFace: "Malgun Gothic",
  colors: {
    dk1: "1C2430", lt1: "FFFFFF", dk2: "2B3A4A", lt2: "EEF2F5",
    accent1: "0E7C6B", // AI-DLC (teal)
    accent2: "D9573F", // 그냥 시키기 (coral)
    accent3: "E8A33D", // 강조 amber
    accent4: "5B6B7C", // muted slate
    accent5: "D7EFEA", // teal tint
    accent6: "FBE3DD", // coral tint
    hlink: "0E7C6B", folHlink: "5B6B7C",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "AI-DLC 없이 vs AI-DLC";
const C = pres.SchemeColor;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "TITLE",
  background: { color: HEX.dk1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.5, w: 8.8, h: 1.5, fontSize: 36, bold: true, color: C.background1, valign: "bottom", margin: 0, align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.15, w: 8.8, h: 0.9, fontSize: 18, color: C.accent5, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SECTION",
  background: { color: HEX.dk2 },
  objects: [
    { placeholder: { options: { name: "num", type: "body", x: 0.6, y: 1.2, w: 3, h: 1.2, fontSize: 60, bold: true, color: C.accent3, margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 2.45, w: 8.8, h: 0.9, fontSize: 34, bold: true, color: C.background1, margin: 0, valign: "top", align: "left" }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.4, w: 8.8, h: 0.8, fontSize: 16, color: C.accent5, margin: 0, valign: "top" }, text: "" } },
  ],
  slideNumber: { x: 9.2, y: 5.2, w: 0.5, h: 0.3, fontSize: 10, color: "9FB0C0" },
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: HEX.lt1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9.0, h: 0.7, fontSize: 26, bold: true, color: C.text1, valign: "middle", margin: 0, align: "left" }, text: "" } },
  ],
  slideNumber: { x: 9.2, y: 5.2, w: 0.5, h: 0.3, fontSize: 10, color: "8A97A5" },
});
pres.defineSlideMaster({
  title: "STATEMENT",
  background: { color: HEX.lt2 },
  objects: [],
  slideNumber: { x: 9.2, y: 5.2, w: 0.5, h: 0.3, fontSize: 10, color: "8A97A5" },
});

// ---------- helpers ----------
const iconCache = {};
async function icon(name, hex) {
  const key = name + hex;
  if (!iconCache[key]) {
    const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(fa[name], { color: "#" + hex, size: 256 }));
    const buf = await sharp(Buffer.from(svg)).png().toBuffer();
    iconCache[key] = "image/png;base64," + buf.toString("base64");
  }
  return iconCache[key];
}
// 아이콘을 원 안에 배치
async function iconCircle(s, name, x, y, d, fill, iconHex) {
  s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { color: fill } });
  const p = d * 0.26;
  s.addImage({ data: await icon(name, iconHex), x: x + p, y: y + p, w: d - 2 * p, h: d - 2 * p });
}
function T(s, text, o) {
  s.addText(text, Object.assign({ isTextBox: true, fontSize: 14, color: C.text1, margin: 0, valign: "top" }, o));
}
function card(s, x, y, w, h, fill, opts = {}) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, Object.assign({
    x, y, w, h, rectRadius: 0.08, fill: { color: fill }, line: { color: opts.line || fill, width: opts.lineW || 0.75 },
  }, opts.shadow ? { shadow: { type: "outer", color: "000000", opacity: 0.12, blur: 6, offset: 2, angle: 90 } } : {}));
}
function code(s, text, x, y, w, h, size = 12) {
  card(s, x, y, w, h, "1C2430");
  s.addText(text, { isTextBox: true, x: x + 0.2, y: y + 0.12, w: w - 0.4, h: h - 0.24, fontFace: "Courier New", fontSize: size, color: "E6EDF3", valign: "top", margin: 0, paraSpaceAfter: 2 });
}
function bullets(items, o = {}) {
  return items.map((t, i) => ({ text: t, options: Object.assign({ bullet: true, breakLine: i < items.length - 1, paraSpaceAfter: 6 }, o) }));
}
function content(title, section, notes) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  return s;
}
function sectionSlide(num, title, sub, section, notes) {
  pres.addSection({ title: section });
  const s = pres.addSlide({ masterName: "SECTION", sectionTitle: section });
  s.addText(num, { placeholder: "num" });
  s.addText(title, { placeholder: "title" });
  s.addText(sub, { placeholder: "body" });
  if (notes) s.addNotes(notes);
  return s;
}
function statement(big, small, section, notes, color = C.text1) {
  const s = pres.addSlide({ masterName: "STATEMENT", sectionTitle: section });
  T(s, big, { x: 0.8, y: 1.4, w: 8.4, h: 1.8, fontSize: 32, bold: true, color, valign: "middle", align: "center" });
  if (small) T(s, small, { x: 1.2, y: 3.35, w: 7.6, h: 0.9, fontSize: 16, color: C.accent4, align: "center" });
  if (notes) s.addNotes(notes);
  return s;
}
// 단계 칩 (번호 원 + 라벨)
function stepChip(s, n, label, x, y, w, fill, active = true) {
  card(s, x, y, w, 0.62, active ? fill : "E3E8EC");
  s.addShape(pres.shapes.OVAL, { x: x + 0.1, y: y + 0.1, w: 0.42, h: 0.42, fill: { color: "FFFFFF" }, line: { color: "FFFFFF" } });
  T(s, String(n), { x: x + 0.1, y: y + 0.1, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: active ? fill : "8A97A5", align: "center", valign: "middle" });
  T(s, label, { x: x + 0.6, y: y, w: w - 0.65, h: 0.62, fontSize: 14, bold: true, color: active ? "FFFFFF" : "8A97A5", valign: "middle" });
}
const STEPS = ["요청정리", "계획", "테스트", "구현", "문서화"];
function stepBar(s, active) {
  const w = 1.7, gap = 0.125;
  STEPS.forEach((l, i) => stepChip(s, i + 1, l, 0.5 + i * (w + gap), 1.12, w, HEX.accent1, i === active));
}

(async () => {
  const S0 = "오프닝", S1 = "1. 그냥 시키면", S2 = "2. AI-DLC", S3 = "3. 비교와 판단", S4 = "4. 실습", S5 = "마무리";

  // =========================== 오프닝 ===========================
  pres.addSection({ title: S0 });
  {
    const s = pres.addSlide({ masterName: "TITLE", sectionTitle: S0 });
    s.addText("같은 일을 두 번 시켜보기", { placeholder: "title" });
    s.addText("AI-DLC 없이 vs AI-DLC — 마이크로인피니티 AX 교육", { placeholder: "body" });
    s.addNotes(
      "인사 후 시작합니다.\n" +
      "오늘은 어제처럼 새로운 도구를 많이 보여드리기보다, 하나의 질문에 집중합니다. " +
      "'AI한테 그냥 시키는 것'과 'AI-DLC라는 절차를 정해서 시키는 것' 중 무엇이 나은지, 같은 과제를 두 방식으로 직접 해보고 비교합니다.\n" +
      "진행: 강의 약 3시간(중간 휴식 포함) + 실습 1시간."
    );
  }
  {
    const s = content("어제 나온 질문들", S0,
      "어제 수업 중에 나온 질문을 여섯 개로 정리했습니다. 하나씩 짧게 읽어 드립니다.\n" +
      "1) 고객사 이름·납품 품목명이 클라우드에 남으면 안 된다. 비식별화해서 보내고 내 PC에서 되돌리면 되지 않나? 그런데 매핑 테이블 자체가 민감 데이터다.\n" +
      "2) 로컬 LLM은 코드 품질이 떨어진다 vs 천만 원 투자하면 사람 몇 명 몫을 아끼나?\n" +
      "3) 국방 용어가 들어가면 상용 모델이 답을 거부한다.\n" +
      "4) 토큰 비용이 계속 오르면? AI 없이도 돌아가는 자동화를 만들어 둬야 하지 않나?\n" +
      "5) 분기마다 같은 엑셀을 다시 채워 내는 반복 업무.\n" +
      "6) MCP로 프로그램을 연결하면 AI가 직접 조작한다.\n" +
      "오늘 이 질문들 중 1, 2, 4, 5번을 'AI-DLC'라는 일하는 방식으로 다시 묶어서 답해 보겠습니다."
    );
    const items = [
      ["FaShieldAlt", "보안", "고객사·품목명이 클라우드에 남으면 안 된다\n→ 비식별화? 매핑표는?"],
      ["FaServer", "로컬 LLM", "품질이 떨어진다 vs\n투자하면 얼마나 아끼나"],
      ["FaBan", "답변 거부", "국방 용어가 들어가면\n상용 모델이 거부"],
      ["FaCoins", "토큰 비용", "비싸지면? AI 없이도\n돌아가는 자동화"],
      ["FaFileExcel", "반복 업무", "분기마다 같은 엑셀을\n다시 채워 제출"],
      ["FaPlug", "MCP", "프로그램을 연결하면\nAI가 직접 조작"],
    ];
    for (let i = 0; i < items.length; i++) {
      const col = i % 3, row = Math.floor(i / 3);
      const x = 0.5 + col * 3.05, y = 1.2 + row * 1.95;
      card(s, x, y, 2.85, 1.75, HEX.lt2);
      await iconCircle(s, items[i][0], x + 0.2, y + 0.2, 0.55, HEX.dk2, "FFFFFF");
      T(s, items[i][1], { x: x + 0.9, y: y + 0.2, w: 1.8, h: 0.55, fontSize: 16, bold: true, valign: "middle" });
      T(s, items[i][2], { x: x + 0.2, y: y + 0.9, w: 2.5, h: 0.75, fontSize: 12, color: C.accent4 });
    }
  }
  statement("AI한테 그냥 시킬까,\n절차를 정해서 시킬까?", "오늘은 같은 과제를 두 방식으로 해보고 직접 비교합니다", S0,
    "오늘의 핵심 질문입니다. 어제 '일반이 좋을까, 하네스가 좋을까'라는 이야기가 나왔는데, 오늘은 이렇게 정리합니다.\n" +
    "- 그냥 시키기: 채팅창에 '이거 만들어줘' 한 줄.\n" +
    "- AI-DLC: 단계를 정하고, 단계마다 사람이 확인하면서 시키기.\n" +
    "정답을 미리 말씀드리지 않겠습니다. 둘 다 해보고 여러분이 판단하시면 됩니다.");
  {
    const s = content("오늘 진행 순서", S0,
      "4시간 진행 순서입니다.\n" +
      "1부: 그냥 시키면 어떤 일이 생기는지 시연으로 봅니다.\n" +
      "2부: AI-DLC가 뭔지 같은 예제로 단계별로 봅니다.\n" +
      "3부: 두 방식 비교, 언제 무엇을 쓸지 기준, 어제 질문에 대한 답.\n" +
      "4부: 실습 1시간. 여러분이 직접 두 방식으로 만들어보고 비교표를 채웁니다.");
    const rows = [
      ["0:00", "15분", "오프닝", "어제 질문 정리", HEX.accent4],
      ["0:15", "40분", "1부  그냥 시키면 생기는 일", "시연: '만들어줘' 한 줄의 결과", HEX.accent2],
      ["0:55", "50분", "2부  AI-DLC 쉽게 이해하기", "같은 예제를 5단계로", HEX.accent1],
      ["1:45", "10분", "휴식", "", "B8C2CC"],
      ["1:55", "55분", "3부  비교와 판단 기준", "언제 무엇을 쓸까 · 어제 질문 답", HEX.dk2],
      ["2:50", "60분", "4부  실습", "직접 두 번 만들고 비교표 채우기", HEX.accent3],
      ["3:50", "10분", "마무리", "정리 · 다음 시간 과제", HEX.accent4],
    ];
    rows.forEach((r, i) => {
      const y = 1.15 + i * 0.56;
      T(s, r[0], { x: 0.5, y, w: 0.7, h: 0.46, fontSize: 13, bold: true, color: C.accent4, valign: "middle" });
      card(s, 1.25, y, 0.1, 0.46, r[4]);
      T(s, r[2], { x: 1.5, y, w: 3.9, h: 0.46, fontSize: 15, bold: true, valign: "middle" });
      T(s, r[3], { x: 5.4, y, w: 3.2, h: 0.46, fontSize: 13, color: C.accent4, valign: "middle" });
      T(s, r[1], { x: 8.6, y, w: 0.9, h: 0.46, fontSize: 13, color: C.accent4, valign: "middle", align: "right" });
    });
  }

  // =========================== 1부 ===========================
  sectionSlide("01", "그냥 시키면 생기는 일", "채팅창에 '만들어줘' 한 줄 — 무엇이 잘 되고 무엇이 빠질까", S1,
    "1부를 시작합니다. 먼저 우리가 평소에 AI를 어떻게 쓰는지부터 봅니다.");
  {
    const s = content("우리가 보통 AI를 쓰는 방식", S1,
      "대부분 이렇게 씁니다. 질문하고, 답 받고, 복사해서 붙여넣고, 안 되면 다시 질문.\n" +
      "이 방식이 나쁜 건 아닙니다. 빠르고 편합니다.\n" +
      "문제는 '무엇을 원하는지'가 내 머릿속에만 있고 AI에게는 한 줄만 전달된다는 점입니다. " +
      "AI는 나머지를 스스로 추측해서 채웁니다.");
    const steps = [["FaCommentDots", "한 줄 요청"], ["FaRobot", "AI가 답"], ["FaCopy", "복사·붙여넣기"], ["FaRedo", "안 되면 다시"]];
    for (let i = 0; i < 4; i++) {
      const x = 0.7 + i * 2.25;
      await iconCircle(s, steps[i][0], x + 0.35, 1.5, 1.1, i === 3 ? HEX.accent2 : HEX.dk2, "FFFFFF");
      T(s, steps[i][1], { x: x - 0.1, y: 2.75, w: 2.0, h: 0.4, fontSize: 15, bold: true, align: "center" });
      if (i < 3) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 1.65, y: 1.9, w: 0.45, h: 0.3, fill: { color: "B8C2CC" }, line: { color: "B8C2CC" } });
    }
    card(s, 0.7, 3.55, 8.6, 1.25, HEX.accent6);
    T(s, [
      { text: "AI가 받은 정보는 한 줄뿐", options: { bold: true, color: C.accent2, breakLine: true } },
      { text: "원하는 조건은 내 머릿속에만 있고, 빈칸은 AI가 추측으로 채운다", options: { color: C.text1 } },
    ], { x: 1.0, y: 3.72, w: 8.0, h: 0.95, fontSize: 16, valign: "middle" });
  }
  {
    const s = content("그냥 시키기가 잘 맞는 일, 안 맞는 일", S1,
      "그냥 시키기가 잘 맞는 일이 분명히 있습니다. 한 번 쓰고 버리는 일, 결과를 눈으로 바로 확인할 수 있는 일입니다. 메일 초안, 회의록 요약 같은 것.\n" +
      "반대로 안 맞는 일은 여러 사람이 계속 쓰는 것, 틀려도 티가 안 나는 것, 숫자나 보안처럼 틀리면 곤란한 것입니다.\n" +
      "오늘 예제는 일부러 '안 맞는 쪽'에 있는 과제를 골랐습니다.");
    card(s, 0.5, 1.2, 4.35, 3.6, HEX.accent5);
    await iconCircle(s, "FaCheckCircle", 0.75, 1.4, 0.55, HEX.accent1, "FFFFFF");
    T(s, "잘 맞는 일", { x: 1.45, y: 1.4, w: 3.2, h: 0.55, fontSize: 18, bold: true, color: C.accent1, valign: "middle" });
    T(s, bullets(["한 번 쓰고 버리는 일", "결과를 눈으로 바로 확인할 수 있는 일", "메일 초안, 회의록 요약, 아이디어"]), { x: 0.8, y: 2.2, w: 3.8, h: 2.4, fontSize: 15 });
    card(s, 5.15, 1.2, 4.35, 3.6, HEX.accent6);
    await iconCircle(s, "FaExclamationTriangle", 5.4, 1.4, 0.55, HEX.accent2, "FFFFFF");
    T(s, "안 맞는 일", { x: 6.1, y: 1.4, w: 3.2, h: 0.55, fontSize: 18, bold: true, color: C.accent2, valign: "middle" });
    T(s, bullets(["여러 사람이 계속 쓰는 것", "틀려도 겉으로 티가 안 나는 것", "숫자·보안처럼 틀리면 곤란한 것"]), { x: 5.45, y: 2.2, w: 3.8, h: 2.4, fontSize: 15 });
  }
  {
    const s = content("오늘의 예제 — 민감어 치환기", S1,
      "오늘의 예제입니다. 어제 나온 보안 숙제를 가장 단순하게 만든 형태입니다.\n" +
      "고객사, 품목, 사람 이름을 [고객사1] 같은 코드로 바꿔서 AI에 보내고, AI가 답을 주면 내 PC에서 원래 이름으로 되돌립니다.\n" +
      "중요: 예제에 나오는 '한빛중공업', '누리전자', 'KX-200', '김철수'는 모두 가짜 이름입니다.\n" +
      "결과가 눈에 바로 보이고, 누구나 따라 할 수 있어서 골랐습니다.");
    const cols = [
      ["원문 (내 PC)", "한빛중공업 납품용\nKX-200 시험 일정 문의", HEX.lt2, C.text1],
      ["AI에 보내는 글", "[고객사1] 납품용\n[품목1] 시험 일정 문의", HEX.accent5, C.accent1],
      ["AI 답변 → 원복 (내 PC)", "한빛중공업의 KX-200\n시료 일정은 12월 20일", HEX.lt2, C.text1],
    ];
    cols.forEach((c, i) => {
      const x = 0.5 + i * 3.1;
      T(s, c[0], { x, y: 1.25, w: 2.8, h: 0.4, fontSize: 14, bold: true, color: C.accent4 });
      card(s, x, 1.7, 2.8, 1.6, c[2]);
      T(s, c[1], { x: x + 0.15, y: 1.85, w: 2.5, h: 1.3, fontSize: 14, color: c[3], valign: "middle" });
      if (i < 2) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.83, y: 2.35, w: 0.24, h: 0.3, fill: { color: "B8C2CC" }, line: { color: "B8C2CC" } });
    });
    card(s, 0.5, 3.65, 9.0, 1.15, HEX.lt1, { line: "D5DCE2" });
    T(s, [
      { text: "매핑표  ", options: { bold: true, color: C.accent1 } },
      { text: "[고객사1]=한빛중공업 · [품목1]=KX-200 · [사람1]=김철수", options: { color: C.text1, breakLine: true } },
      { text: "매핑표는 내 PC에만 저장 — AI에는 코드가 들어간 글만 간다  (예제 이름은 모두 가짜)", options: { color: C.accent4, fontSize: 13 } },
    ], { x: 0.8, y: 3.8, w: 8.4, h: 0.9, fontSize: 15, valign: "middle" });
  }
  {
    const s = content("시연 ① 한 줄로 시키기", S1,
      "[라이브 시연] 새 대화창을 열고 이 한 줄만 입력합니다.\n" +
      "AI가 바로 코드를 만들어 줍니다. 몇 분이면 됩니다.\n" +
      "단어 목록은 오른쪽처럼 그냥 한 줄에 하나씩 적었습니다. 일부러 '한빛'을 '한빛중공업'보다 위에 두었습니다. 실제로도 사람이 목록을 이렇게 적는 경우가 많습니다.\n" +
      "시연이 어려우면 다음 장의 결과(미리 실행해 둔 것)를 보여주세요.");
    T(s, "요청 (이게 전부)", { x: 0.5, y: 1.2, w: 5.4, h: 0.35, fontSize: 14, bold: true, color: C.accent2 });
    code(s, "민감한 단어 목록을 받아서\nA사, B사처럼 바꾸고,\n나중에 원래대로 돌려주는\n도구를 만들어줘.", 0.5, 1.6, 5.4, 1.75, 15);
    T(s, "단어 목록", { x: 6.3, y: 1.2, w: 3.2, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    code(s, "한빛\n한빛중공업\n누리전자\nKX-200\n김철수", 6.3, 1.6, 3.2, 1.75, 15);
    T(s, "원문", { x: 0.5, y: 3.55, w: 9, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    card(s, 0.5, 3.9, 9.0, 1.05, HEX.lt2);
    T(s, "한빛중공업 납품용 KX-200 관성센서 시험 일정 문의드립니다. 한빛 측 담당 김철수 책임께서 kx-200 2차 시료를 요청하셨습니다. 참고로 A사 경쟁 제품 대비 드리프트 사양을 비교해 주세요.", { x: 0.7, y: 3.98, w: 8.6, h: 0.9, fontSize: 13, valign: "middle" });
  }
  {
    const s = content("결과 — 겉으로는 잘 된다", S1,
      "실행 결과입니다. 바뀐 글이 나오고, 원래대로 돌린 글도 나옵니다.\n" +
      "얼핏 보면 원복한 글이 원문과 똑같아 보입니다. '잘 되네' 하고 넘어가기 쉽습니다.\n" +
      "잠깐 시간을 드릴 테니 이상한 점을 찾아보세요. (30초~1분 정도 기다린 뒤 다음 장)");
    T(s, "AI에게 보낼 글", { x: 0.5, y: 1.15, w: 9, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    code(s, "A사중공업 납품용 D사 관성센서 시험 일정 문의드립니다.\nA사 측 담당 E사 책임께서 kx-200 2차 시료를 요청하셨습니다.\n참고로 A사 경쟁 제품 대비 드리프트 사양을 비교해 주세요.", 0.5, 1.5, 9.0, 1.4, 13);
    T(s, "원래대로 돌린 글", { x: 0.5, y: 3.05, w: 9, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    code(s, "한빛중공업 납품용 KX-200 관성센서 시험 일정 문의드립니다.\n한빛 측 담당 김철수 책임께서 kx-200 2차 시료를 요청하셨습니다.\n참고로 한빛 경쟁 제품 대비 드리프트 사양을 비교해 주세요.", 0.5, 3.4, 9.0, 1.4, 13);
  }
  {
    const s = content("그런데 — 숨어 있던 함정 4개", S1,
      "찾으셨나요? 네 가지 문제가 있습니다.\n" +
      "1) '한빛'을 먼저 바꿔서 'A사중공업'이 됐습니다. '중공업'이라는 힌트가 그대로 나갑니다.\n" +
      "2) 소문자 'kx-200'은 못 찾아서 품목명이 그대로 AI에 갔습니다. 보안 사고입니다.\n" +
      "3) 원문에 원래 있던 'A사'는 경쟁사였는데, 원복하니까 '한빛'으로 바뀌었습니다. 뜻이 완전히 달라졌습니다. 가장 위험한 문제입니다. 겉으로 티가 안 나니까요.\n" +
      "4) 사람 이름 김철수가 'E사'가 됐습니다. AI가 사람을 회사로 이해하고 엉뚱한 답을 할 수 있습니다.");
    const traps = [
      ["1", "'A사중공업'", "짧은 이름을 먼저 바꿔서\n'중공업' 힌트가 새어 나감"],
      ["2", "kx-200 그대로", "소문자는 못 찾아서\n품목명이 그대로 AI로 감"],
      ["3", "A사 → 한빛", "원래 있던 경쟁사 'A사'가\n원복 후 고객사로 바뀜"],
      ["4", "김철수 → E사", "사람을 회사처럼 바꿔서\nAI가 잘못 이해"],
    ];
    traps.forEach((t, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 0.5 + col * 4.6, y = 1.2 + row * 1.85;
      card(s, x, y, 4.4, 1.65, i === 2 ? HEX.accent6 : HEX.lt2, i === 2 ? { line: HEX.accent2, lineW: 1.5 } : {});
      s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.22, w: 0.5, h: 0.5, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 } });
      T(s, t[0], { x: x + 0.2, y: y + 0.22, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle" });
      T(s, t[1], { x: x + 0.9, y: y + 0.22, w: 3.3, h: 0.5, fontSize: 17, bold: true, color: C.accent2, valign: "middle" });
      T(s, t[2], { x: x + 0.9, y: y + 0.8, w: 3.3, h: 0.75, fontSize: 13, color: C.text1 });
    });
  }
  statement("AI는 묻지 않으면\n빈칸을 추측으로 채운다", "문제는 AI 성능이 아니라, 조건을 말하지 않은 것", S1,
    "왜 이런 일이 생겼을까요? AI가 멍청해서가 아닙니다.\n" +
    "'짧은 이름이 긴 이름 안에 들어 있으면 어떻게 할까?', '원문에 이미 A사가 있으면?' — 이런 조건을 우리가 말하지 않았습니다. AI는 묻지 않고 가장 단순한 방식으로 추측했습니다.\n" +
    "더 좋은 모델을 써도 이 문제는 줄어들 뿐 사라지지 않습니다. 조건은 우리 머릿속에 있으니까요.\n" +
    "그럼 어떻게 하면 될까? AI가 먼저 물어보게 만들고, 사람이 확인하면서 가면 됩니다. 그게 2부의 AI-DLC입니다.", C.accent2);
  {
    const s = content("1부 정리", S1,
      "1부 정리입니다.\n" +
      "그냥 시키기는 빠릅니다. 대신 함정을 '나중에, 써보다가' 발견합니다. 운이 나쁘면 발견하지 못합니다.\n" +
      "특히 3번처럼 결과가 그럴듯해 보이는 오류가 제일 위험합니다.\n" +
      "질문 있으면 받고 2부로 넘어갑니다.");
    const items = [
      ["FaBolt", "빠르다", "몇 분 만에 그럴듯한 결과", HEX.accent1],
      ["FaEyeSlash", "함정은 늦게 발견", "써보다가, 혹은 사고가 나고 나서", HEX.accent2],
      ["FaQuestionCircle", "그럴듯한 오류가 제일 위험", "원복한 글이 멀쩡해 보여서 넘어간다", HEX.accent2],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 1.3 + i * 1.2;
      await iconCircle(s, items[i][0], 0.7, y, 0.8, items[i][3], "FFFFFF");
      T(s, items[i][1], { x: 1.8, y, w: 7.4, h: 0.42, fontSize: 18, bold: true });
      T(s, items[i][2], { x: 1.8, y: y + 0.45, w: 7.4, h: 0.4, fontSize: 14, color: C.accent4 });
    }
  }

  // =========================== 2부 ===========================
  sectionSlide("02", "AI-DLC 쉽게 이해하기", "AI가 일하고, 사람은 단계마다 확인한다", S2,
    "2부입니다. AI-DLC를 어려운 용어 없이, 방금 본 같은 예제로 설명합니다.");
  {
    const s = content("AI-DLC는 한 줄로", S2,
      "AI-DLC는 AI-Driven Development Life Cycle의 줄임말입니다. AWS가 공개한 개발 방식입니다.\n" +
      "DLC(개발 생명주기)는 '요구 정리 → 설계 → 개발 → 테스트 → 운영'이라는 익숙한 흐름입니다. 여기에 AI를 체계적으로 참여시킨 것이 AI-DLC입니다.\n" +
      "핵심은 한 줄입니다: AI가 계획을 세우고 질문하고 만들고, 사람은 단계마다 확인하고 승인한다.\n" +
      "설치해야 하는 프로그램이 아니라 '일하는 순서와 규칙'입니다. 채팅창에서도 할 수 있습니다.");
    card(s, 0.5, 1.25, 9.0, 1.5, HEX.dk1);
    T(s, [
      { text: "AI가 계획·질문·제작을 맡고,", options: { breakLine: true } },
      { text: "사람은 단계마다 확인하고 승인한다", options: { color: C.accent3 } },
    ], { x: 0.9, y: 1.4, w: 8.2, h: 1.2, fontSize: 24, bold: true, color: C.background1, valign: "middle" });
    const facts = [
      ["이름", "AI-Driven Development Life Cycle"],
      ["만든 곳", "AWS가 공개한 개발 방식"],
      ["정체", "프로그램이 아니라 '일하는 순서와 규칙' — 채팅창에서도 가능"],
    ];
    facts.forEach((f, i) => {
      const y = 3.05 + i * 0.6;
      T(s, f[0], { x: 0.5, y, w: 1.4, h: 0.5, fontSize: 15, bold: true, color: C.accent1, valign: "middle" });
      T(s, f[1], { x: 1.9, y, w: 7.6, h: 0.5, fontSize: 15, valign: "middle" });
    });
  }
  {
    const s = content("누가 무엇을 하나", S2,
      "역할이 이렇게 바뀝니다.\n" +
      "예전에는 사람이 요구를 정리하고, 계획하고, 코드를 쓰고, 테스트했습니다.\n" +
      "AI-DLC에서는 이런 '만드는 일'은 AI가 먼저 초안을 냅니다.\n" +
      "사람에게 남는 일은 세 가지입니다: 무엇을 원하는지 답하기, 계획이 맞는지 판단하기, 결과가 맞는지 확인하기.\n" +
      "즉 사람은 '작성자'에서 '판단하는 사람'으로 바뀝니다.");
    const head = { bold: true, color: C.background1, fill: { color: HEX.dk2 }, fontSize: 15, align: "center", valign: "middle" };
    const cell = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 14, valign: "middle", align: "center" }, o) });
    s.addTable([
      [{ text: "단계", options: head }, { text: "AI가 하는 일", options: head }, { text: "사람이 하는 일", options: head }],
      [cell("요청정리", { bold: true }), cell("모르는 점을 질문, 요구사항 초안"), cell("질문에 답하고 승인", { bold: true, color: C.accent1 })],
      [cell("계획", { bold: true }), cell("작업 순서 체크리스트"), cell("범위가 맞는지 승인", { bold: true, color: C.accent1 })],
      [cell("테스트", { bold: true }), cell("입력→기대결과 표"), cell("빠진 경우 추가")],
      [cell("구현", { bold: true }), cell("코드 작성, 테스트 실행"), cell("결과 확인", { bold: true, color: C.accent1 })],
      [cell("문서화", { bold: true }), cell("사용법 작성"), cell("다른 사람이 따라 해봄")],
    ], { x: 0.5, y: 1.2, w: 9.0, colW: [1.8, 3.6, 3.6], rowH: 0.55, border: { type: "solid", color: "D5DCE2", pt: 0.75 }, fill: { color: HEX.lt1 } });
  }
  {
    const s = content("큰 흐름은 세 덩어리", S2,
      "공식 문서에서는 큰 흐름을 세 덩어리로 설명합니다.\n" +
      "Inception(시작·기획): 무엇을 만들지 정하고 계획합니다.\n" +
      "Construction(만들기): 설계, 코드, 테스트.\n" +
      "Operations(운영): 배포하고 운영합니다.\n" +
      "버전에 따라 단계 이름이나 개수가 조금씩 다르게 나옵니다. 외울 필요는 없고 '기획 → 만들기 → 운영'만 기억하시면 됩니다.\n" +
      "오늘은 기획과 만들기 부분을 5단계로 쪼개서 직접 해봅니다.");
    const phases = [
      ["Inception", "기획", "무엇을 왜 만드나\n요구사항·계획", HEX.accent1, true],
      ["Construction", "만들기", "설계·코드·테스트", HEX.accent1, true],
      ["Operations", "운영", "배포·운영·모니터링", "B8C2CC", false],
    ];
    phases.forEach((p, i) => {
      const x = 0.5 + i * 3.1;
      card(s, x, 1.3, 2.8, 2.3, p[4] ? HEX.accent5 : HEX.lt2);
      T(s, p[0], { x: x + 0.25, y: 1.5, w: 2.3, h: 0.4, fontSize: 14, bold: true, color: p[4] ? C.accent1 : C.accent4 });
      T(s, p[1], { x: x + 0.25, y: 1.9, w: 2.3, h: 0.6, fontSize: 26, bold: true, color: p[4] ? C.text1 : C.accent4 });
      T(s, p[2], { x: x + 0.25, y: 2.6, w: 2.3, h: 0.8, fontSize: 14, color: C.accent4 });
      if (i < 2) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 2.83, y: 2.3, w: 0.24, h: 0.3, fill: { color: "B8C2CC" }, line: { color: "B8C2CC" } });
    });
    card(s, 0.5, 3.9, 5.9, 0.9, HEX.dk1);
    T(s, "오늘 실습 범위 = 기획 + 만들기 → 5단계로 진행", { x: 0.75, y: 3.9, w: 5.5, h: 0.9, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
    T(s, "버전마다 단계 이름·개수가 조금씩 다름.\n외우지 말고 흐름만 기억", { x: 6.7, y: 3.95, w: 2.8, h: 0.85, fontSize: 12, color: C.accent4, valign: "middle" });
  }
  {
    const s = content("오늘 쓸 5단계와 남는 문서", S2,
      "오늘은 이 5단계로 진행합니다. 단계마다 문서가 하나씩 남습니다.\n" +
      "1 요청정리 → requirements.md: 무엇을 만들지, 무엇은 안 만들지.\n" +
      "2 계획 → plan.md: 작업 순서 체크리스트.\n" +
      "3 테스트 → 테스트 표: 이 입력이면 이 결과가 나와야 한다.\n" +
      "4 구현 → 코드와 테스트 실행 결과.\n" +
      "5 문서화 → README: 다른 사람이 보고 따라 할 수 있는 사용법.\n" +
      "'.md'는 메모장으로 열 수 있는 단순 문서 파일이라고 생각하시면 됩니다.");
    const docs = ["requirements.md", "plan.md", "테스트 표", "코드 + 실행 결과", "README (사용법)"];
    const icons = ["FaClipboardList", "FaListOl", "FaVial", "FaCode", "FaBook"];
    for (let i = 0; i < 5; i++) {
      const x = 0.5 + i * 1.825;
      card(s, x, 1.3, 1.65, 3.4, i % 2 ? HEX.lt2 : HEX.accent5);
      await iconCircle(s, icons[i], x + 0.45, 1.55, 0.75, HEX.accent1, "FFFFFF");
      T(s, String(i + 1), { x: x + 0.1, y: 2.45, w: 1.45, h: 0.45, fontSize: 22, bold: true, color: C.accent1, align: "center" });
      T(s, STEPS[i], { x: x + 0.1, y: 2.9, w: 1.45, h: 0.45, fontSize: 17, bold: true, align: "center" });
      T(s, docs[i], { x: x + 0.1, y: 3.5, w: 1.45, h: 0.9, fontSize: 12, color: C.accent4, align: "center" });
    }
  }
  {
    const s = content("규칙 ① 추측하지 말고 먼저 물어보게 한다", S2,
      "AI-DLC의 첫 번째 규칙입니다. AI에게 '모르는 건 추측하지 말고 물어봐'라고 시킵니다.\n" +
      "그러면 AI가 만들기 전에 질문을 던집니다. 오른쪽이 실제로 이 예제에서 나오는 질문들입니다.\n" +
      "보시면 1부의 함정 4개가 전부 질문으로 먼저 나옵니다. 함정을 '나중에 사고로' 발견하는 대신 '처음에 질문으로' 발견하는 겁니다.\n" +
      "혼자 답하기 어려운 질문은 팀이 같이 정하면 됩니다.");
    T(s, "AI가 만들기 전에 던지는 질문", { x: 0.5, y: 1.15, w: 9, h: 0.4, fontSize: 15, bold: true, color: C.accent1 });
    const qs = [
      ["짧은 이름이 긴 이름 안에 있으면? (한빛 / 한빛중공업)", "함정 1"],
      ["영문 대소문자가 다르면? (KX-200 / kx-200)", "함정 2"],
      ["원문에 이미 'A사' 같은 말이 있으면?", "함정 3"],
      ["회사·품목·사람을 구분해서 코드를 붙일까?", "함정 4"],
      ["매핑표는 어디에 저장할까?", "보안"],
    ];
    qs.forEach((q, i) => {
      const y = 1.6 + i * 0.64;
      card(s, 0.5, y, 7.6, 0.54, HEX.lt2);
      T(s, "Q" + (i + 1), { x: 0.65, y, w: 0.6, h: 0.54, fontSize: 15, bold: true, color: C.accent1, valign: "middle" });
      T(s, q[0], { x: 1.25, y, w: 6.8, h: 0.54, fontSize: 14, valign: "middle" });
      card(s, 8.3, y + 0.07, 1.2, 0.4, i < 4 ? HEX.accent6 : HEX.accent5);
      T(s, q[1], { x: 8.3, y: y + 0.07, w: 1.2, h: 0.4, fontSize: 12, bold: true, color: i < 4 ? C.accent2 : C.accent1, align: "center", valign: "middle" });
    });
  }
  {
    const s = content("규칙 ② 단계마다 사람이 '승인'한다", S2,
      "두 번째 규칙: AI가 단계를 마치면 멈추고 사람의 승인을 기다리게 합니다.\n" +
      "승인 지점은 최소 세 군데입니다. 요구사항이 맞는지, 계획 범위가 맞는지, 결과가 맞는지.\n" +
      "이게 왜 중요하냐면, AI가 한 번에 끝까지 달려가면 잘못된 가정 위에 코드가 계속 쌓입니다. 중간에 멈춰서 확인하면 고치는 비용이 작습니다.\n" +
      "어제 '사람은 언젠가 꼭 실수한다'는 이야기가 있었는데, 승인 지점은 사람 실수와 AI 실수를 둘 다 걸러내는 장치이기도 합니다.");
    const flow = ["요청정리", "계획", "테스트", "구현", "문서화"];
    const gates = { 0: "승인 1\n요구사항이 맞나", 1: "승인 2\n범위가 맞나", 3: "승인 3\n결과가 맞나" };
    flow.forEach((f, i) => {
      const x = 0.5 + i * 1.85;
      card(s, x, 1.5, 1.5, 0.75, HEX.accent1);
      T(s, f, { x, y: 1.5, w: 1.5, h: 0.75, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle" });
      if (i < 4) s.addShape(pres.shapes.RIGHT_ARROW, { x: x + 1.53, y: 1.72, w: 0.3, h: 0.3, fill: { color: "B8C2CC" }, line: { color: "B8C2CC" } });
      if (gates[i] !== undefined) {
        s.addShape(pres.shapes.LINE, { x: x + 1.68, y: 2.3, w: 0, h: 0.45, line: { color: HEX.accent3, width: 2, dashType: "dash" } });
        card(s, x + 0.93, 2.8, 1.5, 0.95, "FFF3DF", { line: HEX.accent3 });
        T(s, gates[i], { x: x + 0.93, y: 2.8, w: 1.5, h: 0.95, fontSize: 12, bold: true, color: C.text1, align: "center", valign: "middle" });
      }
    });
    await iconCircle(s, "FaUserCheck", 0.5, 4.05, 0.7, HEX.accent3, "FFFFFF");
    T(s, "AI가 한 번에 끝까지 달리지 않게 멈춰 세운다 — 잘못된 가정 위에 코드가 쌓이기 전에", { x: 1.4, y: 4.05, w: 8.1, h: 0.7, fontSize: 15, bold: true, valign: "middle" });
  }
  {
    const s = content("규칙 ③ 모든 결정은 문서로 남긴다", S2,
      "세 번째 규칙: 결정한 것은 대화창이 아니라 문서로 남깁니다.\n" +
      "대화창에만 있으면 창을 닫는 순간 사라지고, 다른 사람이 이어받을 수 없습니다.\n" +
      "문서로 남기면 세 가지가 좋아집니다. 내일 다른 사람이 이어받을 수 있고, 같은 문서로 다시 시키면 비슷한 결과가 나오고, 나중에 '왜 이렇게 만들었지?'에 답할 수 있습니다.\n" +
      "참고로 문서가 있으면 모델을 바꿔도(상용 → 로컬) 같은 기준으로 다시 시킬 수 있습니다. 3부에서 다시 이야기합니다.");
    card(s, 0.5, 1.25, 5.2, 2.4, HEX.lt2);
    T(s, "남는 문서", { x: 0.75, y: 1.35, w: 4.7, h: 0.4, fontSize: 14, bold: true, color: C.accent4 });
    T(s, bullets(["요구사항 — 무엇을 만들고, 무엇은 안 만드나", "계획 — 작업 체크리스트", "테스트 표 — 이 입력이면 이 결과", "사용법 — 다른 사람이 따라 하는 법"], { paraSpaceAfter: 4 }), { x: 0.75, y: 1.8, w: 4.8, h: 1.8, fontSize: 14 });
    const goods = [["FaUsers", "다른 사람이 이어받는다"], ["FaRedo", "다시 시켜도 같은 기준"], ["FaSearch", "'왜 이렇게?'에 답할 수 있다"]];
    for (let i = 0; i < 3; i++) {
      const y = 1.3 + i * 0.8;
      await iconCircle(s, goods[i][0], 6.0, y, 0.6, HEX.accent1, "FFFFFF");
      T(s, goods[i][1], { x: 6.75, y, w: 2.75, h: 0.6, fontSize: 14, bold: true, valign: "middle" });
    }
    card(s, 0.5, 3.95, 9.0, 0.85, HEX.accent6);
    T(s, "대화창에만 남은 결정은 창을 닫는 순간 사라진다", { x: 0.8, y: 3.95, w: 8.4, h: 0.85, fontSize: 16, bold: true, color: C.accent2, valign: "middle" });
  }
  {
    const s = content("규칙 ④ 믿지 말고 테스트로 확인한다", S2,
      "네 번째 규칙: AI 결과를 '믿는' 게 아니라 '확인'합니다.\n" +
      "테스트라고 하면 어렵게 들리지만, 사실 '이 입력을 넣으면 이 결과가 나와야 한다'는 표입니다. 개발자가 아니어도 만들 수 있습니다.\n" +
      "중요한 순서: 테스트 표를 코드보다 먼저 만듭니다. 코드를 먼저 보면 그 코드가 정답처럼 느껴지기 때문입니다.\n" +
      "엑셀을 잘 다루시는 분들이 'AI가 뭘 근거로 했는지 모르겠다'며 안 쓰시는 경우가 많은데, 이 표가 바로 그 근거가 됩니다.");
    const head = { bold: true, color: C.background1, fill: { color: HEX.accent1 }, fontSize: 14, valign: "middle" };
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 13, valign: "middle" }, o) });
    s.addTable([
      [{ text: "입력", options: head }, { text: "기대 결과", options: head }, { text: "확인하는 것", options: head }],
      [c("한빛중공업 납품"), c("[고객사1] 납품"), c("긴 이름 먼저")],
      [c("kx-200 시료"), c("[품목1] 시료"), c("대소문자 무시")],
      [c("A사 경쟁 제품"), c("A사 경쟁 제품 (그대로)"), c("원래 있던 말 보존")],
      [c("[고객사1] 문서 참고"), c("중단하고 경고"), c("코드 충돌 방지")],
    ], { x: 0.5, y: 1.2, w: 6.0, colW: [2.0, 2.2, 1.8], rowH: 0.5, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
    card(s, 6.8, 1.2, 2.7, 2.5, HEX.dk1);
    T(s, [
      { text: "순서가 중요", options: { bold: true, color: C.accent3, breakLine: true, fontSize: 16 } },
      { text: "테스트 표를\n코드보다 먼저", options: { bold: true, color: C.background1, fontSize: 20, breakLine: true } },
      { text: "코드를 먼저 보면 그게 정답처럼 보인다", options: { color: "C9D4DE", fontSize: 12 } },
    ], { x: 7.0, y: 1.35, w: 2.3, h: 2.2, valign: "middle" });
    T(s, "테스트 = '이 입력이면 이 결과'라는 표. 개발자가 아니어도 만들 수 있다", { x: 0.5, y: 4.0, w: 9.0, h: 0.5, fontSize: 15, bold: true, color: C.accent1 });
  }
  {
    const s = content("시연 ② AI-DLC로 시작하는 법", S2,
      "[라이브 시연] 새 대화창에 이 '시작 규칙'을 붙여넣습니다. 이것만으로 AI-DLC가 시작됩니다.\n" +
      "규칙 4줄이 방금 설명한 규칙 ①~④입니다. 단계 순서, 승인 받기, 추측 말고 질문, 문서로 남기기.\n" +
      "이 문구는 실습 안내문에 그대로 있으니 실습 때 복사해서 쓰시면 됩니다.");
    code(s,
      "지금부터 AI-DLC 방식으로 진행해줘.\n" +
      "규칙:\n" +
      "1. ①요청정리 ②계획 ③테스트 ④구현 ⑤문서화 순서로 진행한다.\n" +
      "2. 각 단계가 끝나면 내 \"승인\"을 받기 전에는 다음 단계로 가지 않는다.\n" +
      "3. 모르는 것은 추측하지 말고 나에게 질문한다.\n" +
      "4. 각 단계 결과는 문서(requirements.md, plan.md 등)로 정리한다.\n\n" +
      "만들 것: 민감한 단어 목록을 받아 코드로 바꾸고,\n" +
      "AI 답변을 원래대로 돌려주는 도구.", 0.5, 1.2, 9.0, 3.0, 13);
    T(s, "이 문구만 붙여넣으면 시작 — 실습 안내문에 그대로 있음", { x: 0.5, y: 4.35, w: 9.0, h: 0.45, fontSize: 13, color: C.accent4 });
  }
  {
    const s = content("1단계 요청정리 — 질문에 답하면 요구사항이 된다", S2,
      "1단계 결과물 예시입니다. AI가 던진 질문에 우리가 답한 것이 그대로 요구사항이 됩니다.\n" +
      "예를 들어 '원문에 이미 A사가 있으면?'에 대해 '코드를 [고객사1]처럼 대괄호 모양으로 만들어서 겹치지 않게 하자'로 정했습니다.\n" +
      "꼭 들어가야 하는 것: '이번에 안 하는 것(제외 범위)'. 사전에 없는 단어 자동 탐지, 매핑표 암호화는 이번에 안 한다고 적어 둡니다. 범위가 커지는 것을 막아줍니다.\n" +
      "이 문서를 읽고 맞으면 '승인'이라고 답합니다.");
    stepBar(s, 0);
    T(s, "requirements.md (요약)", { x: 0.5, y: 1.95, w: 5.5, h: 0.35, fontSize: 13, bold: true, color: C.accent4 });
    card(s, 0.5, 2.3, 5.6, 2.55, HEX.lt2);
    T(s, bullets([
      "R1 사전의 단어를 [종류N] 코드로 바꾼다",
      "R2 긴 이름부터 바꾼다",
      "R3 별칭(한빛)은 대표이름과 같은 코드",
      "R4 영문은 대소문자 구분 없이 찾는다",
      "R5 원문에 이미 코드 모양이 있으면 중단",
      "R6 모르는 코드는 그대로 두고 알린다",
    ], { paraSpaceAfter: 3 }), { x: 0.7, y: 2.4, w: 5.3, h: 2.4, fontSize: 13 });
    card(s, 6.4, 2.3, 3.1, 1.25, HEX.accent6);
    T(s, [
      { text: "이번에 안 하는 것", options: { bold: true, color: C.accent2, breakLine: true } },
      { text: "사전에 없는 단어 자동 탐지\n매핑표 암호화 (후속 과제)", options: { fontSize: 12 } },
    ], { x: 6.6, y: 2.4, w: 2.8, h: 1.1, fontSize: 14, valign: "middle" });
    card(s, 6.4, 3.7, 3.1, 1.15, HEX.accent5);
    T(s, [
      { text: "완료 조건", options: { bold: true, color: C.accent1, breakLine: true } },
      { text: "테스트 8개 통과\n원복 후 뜻이 그대로", options: { fontSize: 12 } },
    ], { x: 6.6, y: 3.8, w: 2.8, h: 0.95, fontSize: 14, valign: "middle" });
  }
  {
    const s = content("2단계 계획 · 3단계 테스트", S2,
      "2단계는 계획입니다. 작업을 작은 체크리스트로 나눕니다. 너무 크면 '더 작게 나눠줘'라고 요청합니다.\n" +
      "3단계는 테스트 표입니다. 요구사항마다 '입력 → 기대 결과'를 만듭니다. 이 예제는 8개입니다.\n" +
      "여기서 중요한 지시: '아직 구현하지 마.' 테스트를 먼저 확정하고 나서 코드를 만들게 합니다.\n" +
      "테스트 표에 빠진 경우가 있는지 사람이 보고 추가합니다. 이게 사람이 하는 가장 가치 있는 일입니다.");
    stepBar(s, 1);
    T(s, "plan.md", { x: 0.5, y: 1.95, w: 4.3, h: 0.35, fontSize: 13, bold: true, color: C.accent4 });
    card(s, 0.5, 2.3, 4.3, 2.55, HEX.lt2);
    T(s, [
      "☑ 단어목록 형식 정하기",
      "☑ 테스트 8개 먼저 작성",
      "☑ 치환: 긴 이름 우선·대소문자 무시",
      "☑ 원복: 모르는 코드 알림",
      "☑ 예제 글로 치환→원복 확인",
      "☑ 사용법 작성",
    ].map((t, i, a) => ({ text: t, options: { breakLine: i < a.length - 1, paraSpaceAfter: 4 } })), { x: 0.7, y: 2.45, w: 4.0, h: 2.3, fontSize: 13 });
    T(s, "3단계에 붙일 한 줄", { x: 5.2, y: 1.95, w: 4.3, h: 0.35, fontSize: 13, bold: true, color: C.accent4 });
    code(s, "요구사항마다 \"입력 → 기대 결과\"\n표로 테스트를 만들어줘.\n아직 구현하지 마.", 5.2, 2.3, 4.3, 1.3, 13);
    card(s, 5.2, 3.75, 4.3, 1.1, "FFF3DF", { line: HEX.accent3 });
    T(s, "사람의 일: 표에서 빠진 경우를 찾아 추가하기", { x: 5.4, y: 3.75, w: 3.9, h: 1.1, fontSize: 14, bold: true, valign: "middle" });
  }
  {
    const s = content("4단계 구현 — 실제로 돌려본 결과", S2,
      "4단계는 구현입니다. '승인한 계획대로 구현하고 테스트를 실제로 실행한 결과를 보여줘'라고 요청합니다.\n" +
      "왼쪽: 미리 만들어 둔 테스트 표 8개를 실제로 돌려봤더니 모두 통과했습니다.\n" +
      "오른쪽은 같은 원문을 넣은 결과입니다. 1부와 비교해 보세요.\n" +
      "- 한빛중공업, 한빛 모두 [고객사1]로 바뀌었습니다.\n" +
      "- 소문자 kx-200도 [품목1]로 바뀌었습니다.\n" +
      "- 원래 있던 경쟁사 'A사'는 그대로 남아 있습니다.\n" +
      "- 김철수는 [사람1]로, 사람이라는 정보가 유지됩니다.\n" +
      "주의: AI에게 '실제로 실행했는지'를 꼭 물어보세요. 실행하지 않고 '통과할 것'이라고 말하는 경우가 있습니다.");
    stepBar(s, 3);
    card(s, 0.5, 1.95, 3.9, 2.9, HEX.dk1);
    T(s, "8 / 8", { x: 0.5, y: 2.25, w: 3.9, h: 1.2, fontSize: 60, bold: true, color: C.accent3, align: "center", valign: "middle" });
    T(s, "테스트 표 8개 모두 통과", { x: 0.5, y: 3.5, w: 3.9, h: 0.5, fontSize: 17, bold: true, color: C.background1, align: "center" });
    T(s, "(실제로 실행해서 확인한 결과)", { x: 0.5, y: 4.0, w: 3.9, h: 0.4, fontSize: 12, color: "C9D4DE", align: "center" });
    T(s, "같은 원문을 넣으면", { x: 4.7, y: 1.95, w: 4.8, h: 0.35, fontSize: 13, bold: true, color: C.accent4 });
    card(s, 4.7, 2.3, 4.8, 1.75, HEX.accent5);
    T(s, "[고객사1] 납품용 [품목1] 관성센서 시험 일정 문의드립니다. [고객사1] 측 담당 [사람1] 책임께서 [품목1] 2차 시료를 요청하셨습니다. 참고로 A사 경쟁 제품 대비 드리프트 사양을 비교해 주세요.", { x: 4.9, y: 2.4, w: 4.4, h: 1.55, fontSize: 13, valign: "middle" });
    T(s, "함정 4개 모두 해결 · '실제로 실행했는지' 꼭 확인", { x: 4.7, y: 4.2, w: 4.8, h: 0.6, fontSize: 14, bold: true, color: C.accent1, valign: "middle" });
  }
  {
    const s = content("5단계 문서화 — 다른 사람이 따라 할 수 있나", S2,
      "마지막 5단계는 문서화입니다. '다른 사람이 이 문서만 보고 쓸 수 있게 사용법을 써줘.'\n" +
      "확인 방법은 간단합니다. 옆 사람에게 문서만 주고 따라 해보게 합니다. 막히는 곳이 있으면 문서를 고칩니다.\n" +
      "이렇게 다섯 단계를 거치면 손에 남는 것: 요구사항 문서, 계획, 테스트 표, 동작하는 도구, 사용법. 대화창을 닫아도 다 남습니다.");
    stepBar(s, 4);
    card(s, 0.5, 1.95, 5.6, 2.9, HEX.lt2);
    T(s, "사용법 예시", { x: 0.75, y: 2.05, w: 5.1, h: 0.4, fontSize: 14, bold: true, color: C.accent4 });
    T(s, ["민감어 목록에 이름 등록", "원문을 넣으면 바뀐 글이 나옴", "바뀐 글만 AI에 보내기", "AI 답변을 넣으면 원래 이름으로 복원"].map((t, i, a) => ({ text: (i + 1) + ")  " + t, options: { breakLine: i < a.length - 1, paraSpaceAfter: 6 } })), { x: 0.75, y: 2.5, w: 5.2, h: 2.2, fontSize: 15 });
    card(s, 6.4, 1.95, 3.1, 2.9, HEX.lt2);
    await iconCircle(s, "FaUserFriends", 7.5, 2.15, 0.85, HEX.accent1, "FFFFFF");
    T(s, "확인 방법", { x: 6.6, y: 3.1, w: 2.7, h: 0.4, fontSize: 15, bold: true, color: C.accent1, align: "center" });
    T(s, "옆 사람에게 문서만 주고\n따라 해보게 한다", { x: 6.6, y: 3.5, w: 2.7, h: 0.8, fontSize: 13, align: "center" });
  }

  // =========================== 3부 ===========================
  sectionSlide("03", "비교와 판단 기준", "무엇이 다른가 · 언제 무엇을 쓸까 · 어제 질문에 다시 답하기", S3,
    "휴식 후 3부입니다. 두 방식을 비교하고, 우리 업무에 언제 무엇을 쓸지 기준을 만들어 봅니다. 그리고 어제 질문에 다시 답합니다.");
  {
    const s = content("같은 과제, 두 가지 결과", S3,
      "같은 과제를 두 방식으로 했을 때의 차이입니다.\n" +
      "그냥 시키기는 첫 결과가 빠릅니다. 대신 함정은 써보다가 늦게 발견하고, 결과는 눈으로 대충 확인하고, 대화창을 닫으면 아무것도 안 남습니다.\n" +
      "AI-DLC는 첫 결과까지 느립니다. 질문에 답하고 승인하는 시간이 듭니다. 대신 함정을 처음에 질문으로 발견하고, 테스트 표로 확인하고, 문서가 남습니다.\n" +
      "구체적인 시간 차이는 오늘 실습에서 여러분이 직접 재보시면 됩니다. 비교표에 적는 칸이 있습니다.");
    const head = (t, color) => ({ text: t, options: { bold: true, color: C.background1, fill: { color }, fontSize: 15, align: "center", valign: "middle" } });
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 14, valign: "middle" }, o) });
    s.addTable([
      [head("", HEX.dk2), head("그냥 시키기", HEX.accent2), head("AI-DLC", HEX.accent1)],
      [c("첫 결과까지", { bold: true }), c("빠르다 (몇 분)"), c("느리다 (질문·승인 시간)")],
      [c("함정 발견", { bold: true }), c("써보다가 늦게, 또는 못 찾음"), c("처음에 질문으로")],
      [c("결과 확인", { bold: true }), c("눈으로 대충"), c("테스트 표로")],
      [c("다시 만들면", { bold: true }), c("매번 다른 결과"), c("같은 문서 → 같은 기준")],
      [c("다른 사람이 이어받기", { bold: true }), c("대화창에만 남음"), c("문서로 이어받음")],
    ], { x: 0.5, y: 1.2, w: 9.0, colW: [2.4, 3.3, 3.3], rowH: 0.56, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
    T(s, "정확한 시간 차이는 실습에서 직접 재서 비교표에 적어보기", { x: 0.5, y: 4.7, w: 9.0, h: 0.35, fontSize: 12, color: C.accent4 });
  }
  {
    const s = content("언제 그냥 시키고, 언제 AI-DLC를 쓸까", S3,
      "그럼 언제 무엇을 쓸까요? 두 가지만 물어보면 됩니다.\n" +
      "가로축: 결과를 눈으로 바로 확인할 수 있나? 세로축: 한 번 쓰고 끝인가, 반복하거나 팀이 같이 쓰나?\n" +
      "왼쪽 아래(확인 쉬움 + 1회성): 그냥 시키세요. 메일 초안, 요약.\n" +
      "오른쪽 위(확인 어려움 + 반복·팀): AI-DLC. 오늘 예제, 보고서 자동화, 시험 데이터 처리.\n" +
      "나머지 두 칸은 상황에 따라 판단합니다. 그냥 시키되 테스트 표만 만들어도 많이 좋아집니다.\n" +
      "결론: AI-DLC가 항상 좋은 게 아닙니다. 맞는 일에 쓰는 겁니다.");
    const gx = 1.6, gy = 1.2, cw = 3.85, ch = 1.75;
    const cells = [
      [0, 0, "상황 따라", "반복하지만 확인 쉬움\n→ 테스트 표만이라도", HEX.lt2, C.text1],
      [1, 0, "AI-DLC", "보고서 자동화 · 오늘 예제\n시험 데이터 처리", HEX.accent1, C.background1],
      [0, 1, "그냥 시키기", "메일 초안 · 회의록 요약\n아이디어 내기", HEX.accent6, C.text1],
      [1, 1, "상황 따라", "1회성이지만 확인 어려움\n→ 결과 검증 질문 추가", HEX.lt2, C.text1],
    ];
    cells.forEach(([cx, cy, t, d, fill, color]) => {
      const x = gx + cx * (cw + 0.15), y = gy + cy * (ch + 0.15);
      card(s, x, y, cw, ch, fill);
      T(s, t, { x: x + 0.25, y: y + 0.2, w: cw - 0.5, h: 0.5, fontSize: 20, bold: true, color });
      T(s, d, { x: x + 0.25, y: y + 0.8, w: cw - 0.5, h: 0.8, fontSize: 13, color });
    });
    T(s, "반복·팀", { x: 0.4, y: gy + 0.6, w: 1.1, h: 0.5, fontSize: 13, bold: true, color: C.accent4, align: "right" });
    T(s, "1회성", { x: 0.4, y: gy + ch + 0.75, w: 1.1, h: 0.5, fontSize: 13, bold: true, color: C.accent4, align: "right" });
    T(s, "← 결과 확인 쉬움              결과 확인 어려움 →", { x: gx, y: 4.95, w: 2 * cw + 0.15, h: 0.3, fontSize: 12, bold: true, color: C.accent4, align: "center" });
  }
  {
    const s = content("우리 업무에 대어보기", S3,
      "[토론 10분] 어제 나온 업무들을 이 기준에 대어봤습니다.\n" +
      "분기마다 같은 엑셀 다시 채우기 — 반복이고, 숫자가 틀리면 곤란하고, 매번 다른 사람이 할 수 있습니다. AI-DLC로 '도구'를 만들 후보입니다. 한 번 만들어 두면 매번 AI를 부를 필요도 없습니다.\n" +
      "로그·패킷 분석 스크립트 — 반복해서 쓰고 결과가 맞는지 확인이 필요합니다. AI-DLC.\n" +
      "메일 초안, 회의록 요약 — 그냥 시키기로 충분합니다.\n" +
      "이제 여러분 업무 중에 하나씩 골라서 어느 칸에 들어가는지 옆 사람과 이야기해 보세요. 두세 분 발표를 받습니다.");
    const rows = [
      ["분기마다 같은 엑셀 다시 채우기", "AI-DLC", "반복 · 숫자 틀리면 곤란 · 담당자 바뀜", HEX.accent1],
      ["로그·패킷 분석 스크립트", "AI-DLC", "반복 사용 · 결과 검증 필요", HEX.accent1],
      ["시험 결과 보고서 초안", "상황 따라", "형식은 반복, 내용은 사람이 확인", HEX.accent4],
      ["메일 초안 · 회의록 요약", "그냥 시키기", "1회성 · 눈으로 바로 확인", HEX.accent2],
    ];
    rows.forEach((r, i) => {
      const y = 1.2 + i * 0.72;
      card(s, 0.5, y, 9.0, 0.6, i % 2 ? HEX.lt1 : HEX.lt2);
      T(s, r[0], { x: 0.7, y, w: 3.9, h: 0.6, fontSize: 15, bold: true, valign: "middle" });
      card(s, 4.6, y + 0.1, 1.5, 0.4, r[3]);
      T(s, r[1], { x: 4.6, y: y + 0.1, w: 1.5, h: 0.4, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
      T(s, r[2], { x: 6.3, y, w: 3.1, h: 0.6, fontSize: 12, color: C.accent4, valign: "middle" });
    });
    card(s, 0.5, 4.2, 9.0, 0.65, "FFF3DF", { line: HEX.accent3 });
    T(s, "토론 10분 — 내 업무 하나를 골라 어느 칸인지 옆 사람과 이야기해 보기", { x: 0.75, y: 4.2, w: 8.5, h: 0.65, fontSize: 15, bold: true, valign: "middle" });
  }
  {
    const s = content("어제 질문 다시 ① 보안 — 비식별화와 매핑표", S3,
      "어제 보안 질문에 대한 답입니다. 오늘 만든 도구가 어제 이야기한 '비식별화해서 보내고 내 PC에서 되돌리기'의 가장 단순한 형태입니다.\n" +
      "할 수 있는 것: 사전에 등록한 이름은 AI(클라우드)로 가지 않습니다. 실수로 그냥 붙여넣는 사고를 줄여줍니다.\n" +
      "한계도 분명히 말씀드려야 합니다.\n" +
      "1) 사전에 없는 단어는 못 막습니다. 사전 관리가 계속 필요합니다.\n" +
      "2) 매핑표는 여전히 민감 데이터입니다. 어제 지적하신 그대로입니다. 그래서 내 PC에만 두고, 회사 보안 폴더나 DRM이 걸린 곳에 두는 것이 현실적입니다. 암호화는 후속 과제로 남겼습니다.\n" +
      "3) 이름을 숨겨도 문맥으로 추정될 수 있습니다. '관성센서를 납품하는 방산 고객'이라고만 해도 짐작이 가능할 수 있습니다.\n" +
      "결론: 회사 보안 정책을 대체하는 게 아니라 실수를 줄이는 보조 도구입니다. 무엇을 올려도 되는지는 회사 보안 기준이 최종 판단합니다.\n" +
      "그리고 이 한계들을 '이번에 안 하는 것'에 적어 둔 것 자체가 AI-DLC의 장점입니다. 모르고 넘어가지 않습니다.");
    card(s, 0.5, 1.2, 4.35, 2.6, HEX.accent5);
    await iconCircle(s, "FaCheckCircle", 0.75, 1.4, 0.55, HEX.accent1, "FFFFFF");
    T(s, "할 수 있는 것", { x: 1.45, y: 1.4, w: 3.2, h: 0.55, fontSize: 17, bold: true, color: C.accent1, valign: "middle" });
    T(s, bullets(["사전에 등록한 이름은 AI로 가지 않음", "붙여넣기 실수를 줄여줌", "답변은 내 PC에서 원복"]), { x: 0.8, y: 2.1, w: 3.9, h: 1.6, fontSize: 14 });
    card(s, 5.15, 1.2, 4.35, 2.6, HEX.accent6);
    await iconCircle(s, "FaExclamationTriangle", 5.4, 1.4, 0.55, HEX.accent2, "FFFFFF");
    T(s, "한계", { x: 6.1, y: 1.4, w: 3.2, h: 0.55, fontSize: 17, bold: true, color: C.accent2, valign: "middle" });
    T(s, bullets(["사전에 없는 단어는 못 막음", "매핑표는 여전히 민감 → 내 PC·보안 폴더", "문맥으로 추정될 수 있음"]), { x: 5.45, y: 2.1, w: 3.9, h: 1.6, fontSize: 14 });
    card(s, 0.5, 4.05, 9.0, 0.8, HEX.dk1);
    T(s, "보안 정책을 대체하지 않는다 — 실수를 줄이는 보조 도구", { x: 0.8, y: 4.05, w: 8.4, h: 0.8, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
  }
  {
    const s = content("어제 질문 다시 ② 로컬 LLM과 토큰 비용", S3,
      "두 번째, 로컬 LLM과 비용 질문입니다. AI-DLC 관점에서 두 가지를 말씀드릴 수 있습니다.\n" +
      "1) 테스트 표는 모델 비교의 공정한 기준이 됩니다. 어제 '로컬 LLM은 코드가 엉망이 된다'와 '투자하면 되는 거냐'가 부딪혔는데, 같은 요구사항과 같은 테스트 표를 상용 모델과 로컬 모델에 똑같이 주고 몇 개 통과하는지 보면 감이 아니라 숫자로 판단할 수 있습니다. 투자 판단 자료가 됩니다.\n" +
      "2) 문서가 남으면 모델을 바꿔도 이어서 할 수 있습니다. 특정 AI 회사에 덜 묶입니다.\n" +
      "3) 결과를 코드(도구)로 남기면 매번 AI를 부르지 않습니다. 어제 '사람이 코딩해서 AI를 떼어놓는 시스템'이라는 의견이 있었는데 같은 이야기입니다. 오늘 만든 치환기도 한 번 만들면 AI 없이 돌아갑니다.\n" +
      "로컬 LLM을 도입하라 말라는 답은 아닙니다. 판단하는 방법을 드리는 겁니다.");
    const items = [
      ["FaBalanceScale", "테스트 표 = 모델 비교 기준", "같은 요구사항·테스트를 상용과 로컬에 똑같이 주고 통과 수를 비교 → 감이 아니라 숫자로 투자 판단"],
      ["FaExchangeAlt", "문서가 남으면 모델을 바꿔도 된다", "requirements·plan·테스트는 어떤 모델에도 다시 줄 수 있다"],
      ["FaCogs", "결과를 코드로 남기면 AI를 덜 부른다", "한 번 만든 도구는 AI 없이 반복 실행 → 토큰 비용 절감"],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 1.2 + i * 1.2;
      card(s, 0.5, y, 9.0, 1.05, i % 2 ? HEX.lt1 : HEX.lt2);
      await iconCircle(s, items[i][0], 0.7, y + 0.18, 0.7, HEX.accent1, "FFFFFF");
      T(s, items[i][1], { x: 1.65, y: y + 0.1, w: 7.7, h: 0.42, fontSize: 16, bold: true });
      T(s, items[i][2], { x: 1.65, y: y + 0.52, w: 7.7, h: 0.45, fontSize: 13, color: C.accent4 });
    }
    T(s, "도입하라 말라가 아니라, 판단하는 방법", { x: 0.5, y: 4.85, w: 9.0, h: 0.3, fontSize: 12, color: C.accent4 });
  }
  {
    const s = content("팀 공통 기준 — 초안 5줄", S3,
      "마지막으로 팀이 같이 쓸 수 있는 기준 초안입니다. 오늘 내용을 다섯 줄로 줄였습니다.\n" +
      "이건 정답이 아니라 출발점입니다. 실습하면서 '이건 우리 팀에 안 맞는다' 싶은 줄이 있으면 고쳐 주세요. 다음 시간에 같이 다듬겠습니다.");
    const rules = [
      "반복하거나, 팀이 같이 쓰거나, 틀리면 곤란한 일은 AI-DLC로 한다",
      "시작할 때 '추측하지 말고 질문해' 규칙을 붙인다",
      "요청정리 · 계획 · 결과, 세 번은 사람이 승인한다",
      "'입력 → 기대 결과' 표가 없으면 완료가 아니다",
      "민감 정보는 치환하고 입력, 매핑표는 내 PC에만 둔다",
    ];
    rules.forEach((r, i) => {
      const y = 1.2 + i * 0.72;
      s.addShape(pres.shapes.OVAL, { x: 0.5, y: y + 0.03, w: 0.55, h: 0.55, fill: { color: HEX.accent1 }, line: { color: HEX.accent1 } });
      T(s, String(i + 1), { x: 0.5, y: y + 0.03, w: 0.55, h: 0.55, fontSize: 17, bold: true, color: C.background1, align: "center", valign: "middle" });
      T(s, r, { x: 1.3, y, w: 8.2, h: 0.62, fontSize: 16, valign: "middle" });
    });
    T(s, "정답이 아니라 출발점 — 실습하며 우리 팀에 맞게 고치기", { x: 0.5, y: 4.85, w: 9.0, h: 0.3, fontSize: 12, color: C.accent4 });
  }

  // =========================== 4부 실습 ===========================
  sectionSlide("04", "실습 — 같은 일을 두 번", "실습 A 그냥 시키기 15분 → 실습 B AI-DLC 35분 → 결과 공유 10분", S4,
    "이제 실습입니다. 60분. 안내문을 나눠 드렸습니다. 화면을 따라오시거나 안내문을 보시면 됩니다.");
  {
    const s = content("실습 준비", S4,
      "준비물입니다.\n" +
      "Claude는 채팅(claude.ai)이든 Claude Code든 상관없습니다.\n" +
      "sample.txt(원문)와 words.txt(민감어 목록)를 첨부하거나 내용을 붙여넣으세요.\n" +
      "Python이 없는 분은 'HTML 파일 하나로 만들어줘'라고 하면 브라우저에서 바로 열어 쓸 수 있습니다.\n" +
      "다시 한 번: 실제 고객 이름이나 회사 정보는 절대 넣지 마세요. 예제 이름은 모두 가짜입니다.");
    const items = [
      ["FaRobot", "Claude", "채팅 또는 Claude Code"],
      ["FaFileAlt", "sample.txt · words.txt", "가짜 원문 · 가짜 민감어 목록"],
      ["FaGlobe", "Python이 없다면", "'HTML 파일 하나로 만들어줘'"],
    ];
    for (let i = 0; i < 3; i++) {
      const x = 0.5 + i * 3.05;
      card(s, x, 1.25, 2.85, 2.4, HEX.lt2);
      await iconCircle(s, items[i][0], x + 1.0, 1.45, 0.85, HEX.dk2, "FFFFFF");
      T(s, items[i][1], { x: x + 0.15, y: 2.45, w: 2.55, h: 0.45, fontSize: 15, bold: true, align: "center" });
      T(s, items[i][2], { x: x + 0.15, y: 2.9, w: 2.55, h: 0.6, fontSize: 13, color: C.accent4, align: "center" });
    }
    card(s, 0.5, 3.95, 9.0, 0.85, HEX.accent6);
    await iconCircle(s, "FaBan", 0.7, 4.07, 0.6, HEX.accent2, "FFFFFF");
    T(s, "실제 고객 이름·회사 정보는 넣지 않는다 (예제 이름은 모두 가짜)", { x: 1.5, y: 3.95, w: 7.8, h: 0.85, fontSize: 16, bold: true, color: C.accent2, valign: "middle" });
  }
  {
    const s = content("실습 A — 그냥 시키기 (15분)", S4,
      "실습 A입니다. 새 대화에서 왼쪽 한 줄만 입력합니다. 다른 말은 덧붙이지 마세요.\n" +
      "만들어진 도구에 sample.txt를 넣어보고 오른쪽 체크리스트 4개를 확인합니다.\n" +
      "모델이 좋아서 일부 함정을 피하는 경우도 있습니다. 그것도 그대로 기록하세요. 몇 개를 피했는지가 비교 자료입니다.\n" +
      "시작 시간과 끝난 시간을 적어 두세요.");
    T(s, "새 대화에 이 한 줄만", { x: 0.5, y: 1.2, w: 4.2, h: 0.35, fontSize: 14, bold: true, color: C.accent2 });
    code(s, "민감한 단어 목록을 받아서\nA사, B사처럼 바꾸고,\n나중에 원래대로 돌려주는\n도구를 만들어줘.", 0.5, 1.6, 4.2, 1.9, 15);
    T(s, "시작·끝 시간을 적어 두기", { x: 0.5, y: 3.7, w: 4.2, h: 0.4, fontSize: 14, bold: true, color: C.accent4 });
    T(s, "함정 체크리스트", { x: 5.0, y: 1.2, w: 4.5, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    const checks = ["'한빛중공업'이 통째로 바뀌었나?", "소문자 'kx-200'도 바뀌었나?", "원래 있던 'A사'가 원복 후에도 'A사'인가?", "김철수가 '회사'처럼 바뀌지 않았나?"];
    checks.forEach((c, i) => {
      const y = 1.6 + i * 0.78;
      card(s, 5.0, y, 4.5, 0.66, HEX.lt2);
      s.addShape(pres.shapes.RECTANGLE, { x: 5.18, y: y + 0.19, w: 0.28, h: 0.28, fill: { color: "FFFFFF" }, line: { color: HEX.accent4, width: 1.25 } });
      T(s, c, { x: 5.65, y, w: 3.75, h: 0.66, fontSize: 13, valign: "middle" });
    });
  }
  {
    const s = content("실습 B — AI-DLC로 시키기 (35분)", S4,
      "실습 B입니다. 반드시 새 대화에서 시작하세요. 실습 A의 대화를 이어서 하면 비교가 안 됩니다.\n" +
      "시작 규칙을 붙여넣고 단계별로 진행합니다. 단계마다 AI가 멈추면 결과를 읽고 '승인' 또는 수정 요청을 합니다.\n" +
      "시간 배분: 요청정리 10분, 계획 5분, 테스트 8분, 구현 7분, 문서화 5분.\n" +
      "요청정리에서 AI 질문에 답하기 어려우면 '네가 추천하는 방식과 이유를 알려줘'라고 하세요.\n" +
      "단계별로 붙일 문장은 안내문에 있습니다.");
    const plan = [
      ["요청정리", "10분", "AI 질문에 답하기\n모르면 '추천과 이유'"],
      ["계획", "5분", "체크리스트 확인\n크면 '더 작게'"],
      ["테스트", "8분", "'아직 구현하지 마'\n필수 테스트 8개 확인"],
      ["구현", "7분", "'실제로 실행한\n결과 보여줘'"],
      ["문서화", "5분", "'다른 사람이\n따라 할 수 있게'"],
    ];
    plan.forEach((p, i) => {
      const x = 0.5 + i * 1.825;
      card(s, x, 1.2, 1.65, 0.75, HEX.accent1);
      T(s, p[0], { x, y: 1.22, w: 1.65, h: 0.4, fontSize: 15, bold: true, color: C.background1, align: "center" });
      T(s, p[1], { x, y: 1.57, w: 1.65, h: 0.33, fontSize: 12, color: C.accent5, align: "center" });
      card(s, x, 2.05, 1.65, 1.35, HEX.lt2);
      T(s, p[2], { x: x + 0.1, y: 2.1, w: 1.45, h: 1.25, fontSize: 12, align: "center", valign: "middle" });
    });
    card(s, 0.5, 3.65, 9.0, 1.15, "FFF3DF", { line: HEX.accent3 });
    T(s, [
      { text: "꼭 새 대화에서 시작", options: { bold: true, breakLine: true } },
      { text: "시작 규칙 붙여넣기 → 단계마다 읽고 '승인' → 다음 단계 (문장은 안내문 참고)", options: { fontSize: 13 } },
    ], { x: 0.8, y: 3.7, w: 8.4, h: 1.05, fontSize: 16, valign: "middle" });
  }
  {
    const s = content("필수 테스트 8개 — 이걸로 채점", S4,
      "3단계 테스트에서 이 8개가 들어 있는지 확인하세요. 빠졌으면 추가해 달라고 요청합니다.\n" +
      "번호는 words.txt 순서 기준입니다. AI가 다른 코드 모양을 제안했다면 그 모양으로 바꿔서 확인하면 됩니다.\n" +
      "같은 표로 실습 A의 결과도 채점해 보세요. 그게 비교입니다.");
    const head = { bold: true, color: C.background1, fill: { color: HEX.dk2 }, fontSize: 13, valign: "middle" };
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 12, valign: "middle" }, o) });
    const rows = [
      ["1", "누리전자 견적", "[고객사2] 견적"],
      ["2", "한빛중공업 납품", "[고객사1] 납품"],
      ["3", "한빛중공업과 한빛", "[고객사1]과 [고객사1]"],
      ["4", "kx-200 시료", "[품목1] 시료"],
      ["5", "[고객사1] 문서를 참고", "중단하고 경고"],
      ["6", "A사 경쟁 제품", "A사 경쟁 제품 (그대로)"],
      ["7", "치환 → 원복", "원래 이름으로 돌아옴"],
      ["8", "원복할 글에 [고객사9]", "그대로 두고 '모르는 코드' 알림"],
    ];
    s.addTable([
      [{ text: "#", options: Object.assign({ align: "center" }, head) }, { text: "입력", options: head }, { text: "기대 결과", options: head }, { text: "A", options: Object.assign({ align: "center" }, head) }, { text: "B", options: Object.assign({ align: "center" }, head) }],
      ...rows.map((r) => [c(r[0], { align: "center", bold: true }), c(r[1]), c(r[2]), c(""), c("")]),
    ], { x: 0.5, y: 1.15, w: 9.0, colW: [0.5, 3.3, 3.8, 0.7, 0.7], rowH: 0.4, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
  }
  {
    const s = content("결과 공유 — 비교표 채우기 (10분)", S4,
      "마지막 10분은 결과 공유입니다. 조별로 이 표를 채우고 한두 조가 발표합니다.\n" +
      "마지막 질문이 제일 중요합니다. '다음에 또 쓴다면 어느 쪽? 이유는?' 정답은 없습니다. 일의 성격에 따라 답이 다를 겁니다.\n" +
      "발표를 들으면서 3부의 '언제 무엇을 쓸까' 기준과 맞는지 같이 확인합니다.");
    const head = (t, color) => ({ text: t, options: { bold: true, color: C.background1, fill: { color }, fontSize: 14, align: "center", valign: "middle" } });
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 13, valign: "middle" }, o) });
    const rows = ["걸린 시간", "AI가 나에게 한 질문 수", "함정 체크리스트 통과 (4개 중)", "필수 테스트 통과 (8개 중)", "내일 다른 사람이 이어받을 수 있나?", "다음에 또 쓴다면? 이유는?"];
    s.addTable([
      [head("항목", HEX.dk2), head("A. 그냥 시키기", HEX.accent2), head("B. AI-DLC", HEX.accent1)],
      ...rows.map((r, i) => [c(r, { bold: i === 5 }), c(""), c("")]),
    ], { x: 0.5, y: 1.2, w: 9.0, colW: [3.8, 2.6, 2.6], rowH: 0.5, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
  }

  // =========================== 마무리 ===========================
  pres.addSection({ title: S5 });
  {
    const s = content("오늘 정리", S5,
      "오늘 정리입니다. 세 줄만 기억하세요.\n" +
      "1) AI는 묻지 않으면 추측한다. 그래서 먼저 물어보게 한다.\n" +
      "2) 단계마다 사람이 승인하고, 결정은 문서로 남긴다.\n" +
      "3) 믿지 말고 테스트 표로 확인한다.\n" +
      "그리고 AI-DLC가 항상 정답은 아닙니다. 반복하고, 같이 쓰고, 틀리면 곤란한 일에 쓰는 겁니다.");
    const lines = [
      ["FaQuestionCircle", "AI는 묻지 않으면 추측한다", "그래서 먼저 물어보게 한다"],
      ["FaUserCheck", "단계마다 사람이 승인한다", "결정은 대화창이 아니라 문서로"],
      ["FaVial", "믿지 말고 확인한다", "'입력 → 기대 결과' 표"],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 1.25 + i * 1.1;
      await iconCircle(s, lines[i][0], 0.6, y, 0.8, HEX.accent1, "FFFFFF");
      T(s, lines[i][1], { x: 1.7, y: y + 0.02, w: 7.8, h: 0.42, fontSize: 19, bold: true });
      T(s, lines[i][2], { x: 1.7, y: y + 0.45, w: 7.8, h: 0.35, fontSize: 14, color: C.accent4 });
    }
    T(s, "AI-DLC는 항상 정답이 아니다 — 반복·공유·틀리면 곤란한 일에 쓴다", { x: 0.6, y: 4.6, w: 8.9, h: 0.4, fontSize: 14, bold: true, color: C.accent2 });
  }
  {
    const s = content("다음 시간까지 — 내 업무 하나, 1단계까지", S5,
      "다음 시간 과제입니다.\n" +
      "각자 업무 중 반복되는 일 하나를 고릅니다. 3부의 기준으로 'AI-DLC' 칸에 들어가는 일이면 좋습니다.\n" +
      "오늘 시작 규칙을 붙여넣고 1단계 요청정리까지만 해 옵니다. 즉 AI 질문에 답해서 requirements.md를 만들어 오는 것입니다.\n" +
      "실제 고객사·품목·사람 이름은 빼거나 오늘 만든 치환기로 바꿔서 하세요.\n" +
      "다음 시간에 몇 분의 requirements.md를 같이 보면서 2단계 이후를 진행합니다. 혼자 정하기 어려운 질문은 부서원과 같이 답해 보세요.");
    const steps = [
      ["1", "반복 업무 하나 고르기", "'AI-DLC' 칸에 들어가는 일"],
      ["2", "시작 규칙 붙여넣기", "실습 안내문의 문구"],
      ["3", "AI 질문에 답하기", "어려운 질문은 부서원과 같이"],
      ["4", "requirements.md 가져오기", "실명·고객 정보는 빼거나 치환"],
    ];
    steps.forEach((st, i) => {
      const x = 0.5 + i * 2.3;
      card(s, x, 1.3, 2.1, 2.6, i === 3 ? HEX.accent5 : HEX.lt2);
      T(s, st[0], { x: x + 0.2, y: 1.45, w: 1.7, h: 0.7, fontSize: 32, bold: true, color: C.accent1 });
      T(s, st[1], { x: x + 0.2, y: 2.2, w: 1.7, h: 0.75, fontSize: 15, bold: true });
      T(s, st[2], { x: x + 0.2, y: 3.0, w: 1.7, h: 0.75, fontSize: 12, color: C.accent4 });
    });
    card(s, 0.5, 4.15, 9.0, 0.7, HEX.dk1);
    T(s, "다음 시간: 가져온 requirements.md로 2단계부터 같이 진행", { x: 0.8, y: 4.15, w: 8.4, h: 0.7, fontSize: 16, bold: true, color: C.background1, valign: "middle" });
  }
  {
    const s = pres.addSlide({ masterName: "TITLE", sectionTitle: S5 });
    s.addText("질문 받겠습니다", { placeholder: "title" });
    s.addText("실습 안내문과 예제 파일은 나눠 드린 자료에 있습니다", { placeholder: "body" });
    s.addNotes("질문을 받습니다. 개인적으로 묻기 어려운 질문은 메일이나 단체방으로 받습니다.");
  }

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
