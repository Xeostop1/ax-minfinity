// AI-DLC 없이 vs AI-DLC — 수업용 슬라이드 생성 스크립트 (구글 슬라이드로 변환해 사용)
// 실행: NODE_PATH=<pptxgenjs가 설치된 node_modules> node build_deck.js
const path = require("path");
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");
const { applyTheme } = require(process.env.APPLY_THEME);

const OUT = process.env.OUT || path.join(__dirname, "deck.pptx");

const THEME = {
  name: "Minfinity AIDLC",
  headFontFace: "Noto Sans KR",
  bodyFontFace: "Noto Sans KR",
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
  s.addText(text, { isTextBox: true, x: x + 0.2, y: y + 0.12, w: w - 0.4, h: h - 0.24, fontFace: "Noto Sans KR", fontSize: size, color: "E6EDF3", valign: "top", margin: 0, paraSpaceAfter: 2 });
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

// 실습 안내 슬라이드: 왼쪽 단계 목록 + 오른쪽 붙여넣을 문장
function practiceSteps(s, steps, x, y, w, rowH, color) {
  steps.forEach((st, i) => {
    const yy = y + i * rowH;
    card(s, x, yy, w, rowH - 0.1, i % 2 ? HEX.lt1 : HEX.lt2, { line: "E3E8EC" });
    T(s, st[0], { x: x + 0.15, y: yy, w: 0.75, h: rowH - 0.1, fontSize: 13, bold: true, color, valign: "middle" });
    T(s, st[1], { x: x + 0.9, y: yy, w: w - 1.0, h: rowH - 0.1, fontSize: 14, bold: true, valign: "middle" });
    if (st[2]) T(s, st[2], { x: x + w - 1.05, y: yy, w: 0.9, h: rowH - 0.1, fontSize: 13, color: C.accent4, valign: "middle", align: "right" });
  });
}
function timer(s, text, color) {
  card(s, 7.9, 0.38, 1.6, 0.52, color);
  T(s, text, { x: 7.9, y: 0.38, w: 1.6, h: 0.52, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle" });
}

// ---------- 세부 설명용 슬라이드 도우미 ----------
// 이 블록에서 확인할 것 (번호 카드 3개)
function goals(section, title, items, notes, color = HEX.accent1) {
  const s = content(title, section, notes);
  items.forEach((it, i) => {
    const y = 1.2 + i * 1.2;
    card(s, 0.5, y, 9.0, 1.05, i % 2 ? HEX.lt1 : HEX.lt2, { line: "E3E8EC" });
    s.addShape(pres.shapes.OVAL, { x: 0.75, y: y + 0.24, w: 0.58, h: 0.58, fill: { color }, line: { color } });
    T(s, String(i + 1), { x: 0.75, y: y + 0.24, w: 0.58, h: 0.58, fontSize: 18, bold: true, color: C.background1, align: "center", valign: "middle" });
    T(s, it[0], { x: 1.6, y: y + 0.12, w: 7.7, h: 0.45, fontSize: 17, bold: true, valign: "middle" });
    T(s, it[1], { x: 1.6, y: y + 0.55, w: 7.7, h: 0.4, fontSize: 13, color: C.accent4, valign: "middle" });
  });
  return s;
}
// 왼쪽 예시 문서(어두운 상자) + 오른쪽 볼 점
function exampleDoc(section, title, label, doc, sideTitle, side, notes, size = 11, color = HEX.accent1) {
  const s = content(title, section, notes);
  T(s, label, { x: 0.5, y: 1.05, w: 5.9, h: 0.32, fontSize: 13, bold: true, color: C.accent4 });
  code(s, doc, 0.5, 1.37, 5.9, 3.75, size);
  card(s, 6.65, 1.37, 2.85, 3.75, HEX.lt2);
  T(s, sideTitle, { x: 6.85, y: 1.5, w: 2.5, h: 0.4, fontSize: 15, bold: true, color: color === HEX.accent1 ? C.accent1 : C.text1 });
  T(s, side.map((t, i) => ({ text: t, options: { bullet: true, breakLine: i < side.length - 1, paraSpaceAfter: 8 } })), { x: 6.85, y: 2.0, w: 2.5, h: 3.0, fontSize: 13 });
  return s;
}
// 막혔을 때: 상황 → 붙일 문장
function tips(section, title, rows, notes) {
  const s = content(title, section, notes);
  const h = rows.length > 4 ? 0.68 : 0.82;
  T(s, "이럴 때", { x: 0.5, y: 1.05, w: 3.4, h: 0.3, fontSize: 12, bold: true, color: C.accent4 });
  T(s, "이렇게 붙여넣기", { x: 4.1, y: 1.05, w: 5.4, h: 0.3, fontSize: 12, bold: true, color: C.accent4 });
  rows.forEach((r, i) => {
    const y = 1.4 + i * (h + 0.08);
    card(s, 0.5, y, 3.45, h, "FFF3DF", { line: HEX.accent3 });
    T(s, r[0], { x: 0.65, y, w: 3.2, h, fontSize: 13, bold: true, valign: "middle" });
    code(s, r[1], 4.1, y, 5.4, h, 12);
  });
  return s;
}
// 좌우 비교 (나쁜 예 / 좋은 예)
function compare(section, title, left, right, notes, bottom) {
  const s = content(title, section, notes);
  const cols = [[left, HEX.accent6, C.accent2, "FaTimesCircle", HEX.accent2], [right, HEX.accent5, C.accent1, "FaCheckCircle", HEX.accent1]];
  return (async () => {
    for (let i = 0; i < 2; i++) {
      const [c, fill, tc, ic, icHex] = cols[i];
      const x = 0.5 + i * 4.65, hh = bottom ? 2.95 : 3.6;
      card(s, x, 1.2, 4.35, hh, fill);
      await iconCircle(s, ic, x + 0.2, 1.35, 0.5, icHex, "FFFFFF");
      T(s, c[0], { x: x + 0.85, y: 1.35, w: 3.35, h: 0.5, fontSize: 16, bold: true, color: tc, valign: "middle" });
      T(s, c[1].map((t, j) => ({ text: t, options: { bullet: true, breakLine: j < c[1].length - 1, paraSpaceAfter: 8 } })), { x: x + 0.25, y: 2.0, w: 3.9, h: hh - 0.9, fontSize: 14 });
    }
    if (bottom) {
      card(s, 0.5, 4.3, 9.0, 0.6, HEX.dk1);
      T(s, bottom, { x: 0.8, y: 4.3, w: 8.4, h: 0.6, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
    }
    return s;
  })();
}
// 번호 목록 (질문 예시 등)
function numbered(section, title, items, notes, foot, color = HEX.accent1) {
  const s = content(title, section, notes);
  const h = items.length > 5 ? 0.5 : 0.62;
  items.forEach((it, i) => {
    const y = 1.15 + i * (h + 0.08);
    card(s, 0.5, y, 9.0, h, i % 2 ? HEX.lt1 : HEX.lt2, { line: "E3E8EC" });
    T(s, String(i + 1), { x: 0.6, y, w: 0.5, h, fontSize: 15, bold: true, color: color === HEX.accent1 ? C.accent1 : C.accent2, align: "center", valign: "middle" });
    T(s, it[0], { x: 1.2, y, w: it[1] ? 4.6 : 8.2, h, fontSize: 14, bold: true, valign: "middle" });
    if (it[1]) T(s, it[1], { x: 5.9, y, w: 3.5, h, fontSize: 12, color: C.accent4, valign: "middle" });
  });
  if (foot) T(s, foot, { x: 0.5, y: 4.85, w: 9.0, h: 0.32, fontSize: 13, bold: true, color: color === HEX.accent1 ? C.accent1 : C.accent2 });
  return s;
}

(async () => {
  const S0 = "오프닝", S1 = "블록 1 · 그냥 시키기", S2 = "블록 2 · AI-DLC", S3 = "블록 3 · 바뀌면·이어받기", S4 = "블록 4 · 어려운 예제", S5 = "블록 5 · 내 업무", S6 = "블록 6 · 코드 이어받기", S7 = "마무리";

  // =========================== 오프닝 (10분) ===========================
  pres.addSection({ title: S0 });
  {
    const s = pres.addSlide({ masterName: "TITLE", sectionTitle: S0 });
    s.addText("같은 일을 두 번 시켜보기", { placeholder: "title" });
    s.addText("AI-DLC 없이 vs AI-DLC — 마이크로인피니티 AX 교육", { placeholder: "body" });
    s.addNotes(
      "인사 후 시작합니다.\n" +
      "오늘은 설명은 짧게 하고 대부분 직접 해봅니다.\n" +
      "같은 과제를 'AI한테 그냥 시키기'와 'AI-DLC라는 절차로 시키기' 두 가지로 직접 만들어 보고 비교합니다.\n" +
      "실습은 6개입니다. 1 그냥 시키기, 2 AI-DLC로 다시, 3 바뀌면·이어받기, 4 더 어려운 예제, 5 내 업무에 적용, 6 남이 만든 코드 이어받기. 모두 각자 개인으로 합니다.\n" +
      "실습마다 걸린 시간, AI 질문 수, '고쳐줘' 횟수, 테스트 통과 수를 메모해 두세요.\n" +
      "(강사용 시간 — 화면에는 안 나옴: 오프닝 10 / 블록1 40 / 블록2 65 / 휴식 10 / 블록3 50 / 블록4 95 / 휴식 10 / 블록5 55 / 휴식 10 / 블록6 90 / 마무리 10 = 약 7시간 25분)"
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
      "오늘 실습 과제는 1번 보안 질문에서 가져왔습니다. 나머지는 마지막에 다시 답합니다."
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
      card(s, x, y, 2.85, 1.75, i === 0 ? HEX.accent5 : HEX.lt2);
      await iconCircle(s, items[i][0], x + 0.2, y + 0.2, 0.55, i === 0 ? HEX.accent1 : HEX.dk2, "FFFFFF");
      T(s, items[i][1], { x: x + 0.9, y: y + 0.2, w: 1.8, h: 0.55, fontSize: 16, bold: true, valign: "middle" });
      T(s, items[i][2], { x: x + 0.2, y: y + 0.9, w: 2.5, h: 0.75, fontSize: 12, color: C.accent4 });
    }
  }
  statement("AI한테 그냥 시킬까,\n절차를 정해서 시킬까?", "같은 과제를 두 방식으로 직접 만들어 보고 비교합니다", S0,
    "오늘의 핵심 질문입니다.\n" +
    "- 그냥 시키기: 채팅창에 '이거 만들어줘' 한 줄.\n" +
    "- AI-DLC: 단계를 정하고, 단계마다 사람이 확인하면서 시키기.\n" +
    "정답을 미리 말씀드리지 않겠습니다. 둘 다 해보고 여러분이 판단하시면 됩니다.");
  // =========================== 블록 1 ===========================
  sectionSlide("01", "그냥 시켜보기", "평소처럼 한 줄로", S1,
    "블록 1입니다. (강사용: 설명 약 5분 + 실습 약 35분) 먼저 평소처럼 AI한테 한 줄로 시켜 봅니다.");
  goals(S1, "블록 1에서 확인할 것", [
    ["AI에게 한 줄로 시키면 어떤 결과가 나오는지", "평소 하던 방식 그대로 — 아무 조건도 붙이지 않는다"],
    ["겉으로 잘 되는 결과 속 함정 찾기", "함정 체크리스트 4개로 직접 확인"],
    ["'고쳐줘'를 몇 번 해야 다 고쳐지는지", "횟수를 세어 두면 실습 2와 비교할 수 있다"],
  ], "블록 1에서 확인할 것 세 가지입니다.\n" +
    "첫째, 평소처럼 한 줄로 시키면 어떤 결과가 나오는지 봅니다. 일부러 아무 조건도 붙이지 않습니다.\n" +
    "둘째, 결과가 겉으로는 잘 돼 보여도 함정이 숨어 있는지 체크리스트로 확인합니다.\n" +
    "셋째, 틀린 걸 '고쳐줘'로 고치려면 몇 번이나 요청해야 하는지 셉니다. 이 숫자를 실습 2와 비교합니다.", HEX.accent2);
  {
    const s = content("오늘의 예제 — 민감어 치환기", S1,
      "실습 1~3에서 쓸 예제입니다. 어제 나온 보안 숙제를 가장 단순하게 만든 형태입니다.\n" +
      "고객사, 품목, 사람 이름을 [고객사1] 같은 코드로 바꿔서 AI에 보내고, AI가 답을 주면 내 PC에서 원래 이름으로 되돌립니다.\n" +
      "예제에 나오는 '한빛중공업', '누리전자', 'KX-200', '김철수'는 모두 가짜 이름입니다.");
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
    const s = content("예제 파일 3개 — 복사해서 쓰기", S1,
      "실습에 쓸 예제 파일 세 개입니다. 슬라이드 링크를 공유해 드리면 여기서 복사해서 쓰시면 됩니다.\n" +
      "sample.txt는 원문, words.txt는 민감어 목록입니다. words.txt는 '종류,대표이름|별칭' 형식입니다. 한빛은 한빛중공업의 별칭입니다.\n" +
      "sample2.txt는 실습 3에서 씁니다. 전화번호와 메일 주소가 들어 있습니다.\n" +
      "모든 이름, 번호, 메일은 가짜입니다.");
    T(s, "sample.txt (원문)", { x: 0.5, y: 1.1, w: 5.6, h: 0.32, fontSize: 13, bold: true, color: C.accent4 });
    code(s, "한빛중공업 납품용 KX-200 관성센서 시험 일정 문의드립니다.\n한빛 측 담당 김철수 책임께서 kx-200 2차 시료를\n12월 20일까지 요청하셨습니다.\n참고로 A사 경쟁 제품 대비 드리프트 사양을 비교해 주세요.\n누리전자 건은 다음 주로 미룹니다.", 0.5, 1.42, 5.6, 1.6, 11);
    T(s, "words.txt (민감어 목록)", { x: 6.4, y: 1.1, w: 3.1, h: 0.32, fontSize: 13, bold: true, color: C.accent4 });
    code(s, "고객사,한빛중공업|한빛\n고객사,누리전자\n품목,KX-200\n사람,김철수", 6.4, 1.42, 3.1, 1.6, 12);
    T(s, "sample2.txt (실습 3용)", { x: 0.5, y: 3.15, w: 9.0, h: 0.32, fontSize: 13, bold: true, color: C.accent4 });
    code(s, "누리전자 박영희 과장님(010-2345-6789, park@nuri.example) 요청으로 KX-200 시험 성적서를 보냅니다.\n회신은 김철수 책임(010-9876-5432) 또는 kim@hanbit.example 로 부탁드립니다.\n시료 반납은 12월 20일까지이며, 급한 건은 010-2345-6789 로 연락 주세요.", 0.5, 3.47, 9.0, 1.25, 11);
    T(s, "모든 이름·번호·메일은 가짜", { x: 0.5, y: 4.8, w: 9.0, h: 0.3, fontSize: 11, color: C.accent4 });
  }
  numbered(S1, "실습 1 따라하기 — 채팅창에서 이렇게", [
    ["새 대화 열기", "이전 대화가 섞이면 비교가 안 됨"],
    ["한 줄 요청 붙여넣기", "다른 말은 덧붙이지 않기"],
    ["sample.txt, words.txt 내용 붙여넣기", "파일 첨부 대신 내용 복사도 됨"],
    ["\"이 파일로 직접 실행해서 결과를 보여줘\"", "실행 결과를 눈으로 확인"],
    ["함정 체크 4개 확인 → 틀리면 '고쳐줘'", "몇 번 요청했는지 세기"],
  ], "채팅창에서 실제로 하는 순서입니다.\n" +
    "1) 반드시 새 대화를 엽니다.\n" +
    "2) 다음 장의 한 줄 요청만 붙여넣습니다. '꼼꼼하게' 같은 말도 덧붙이지 마세요. 평소 방식 그대로가 비교 기준입니다.\n" +
    "3) AI가 도구를 만들면 예제 파일 슬라이드의 sample.txt와 words.txt 내용을 복사해서 붙여넣습니다.\n" +
    "4) '이 파일로 직접 실행해서 결과를 보여줘'라고 하면 AI가 실행 결과를 보여줍니다.\n" +
    "5) 함정 체크리스트로 확인하고, 틀리면 '고쳐줘'라고 하면서 횟수를 셉니다.",
    "AI가 실행까지 해 주면 코드를 몰라도 결과를 확인할 수 있다", HEX.accent2);
  {
    const s = content("실습 1 — 그냥 시키기", S1,
      "실습 1입니다. 35분.\n" +
      "1-1 (10분): 새 대화에서 오른쪽 한 줄만 입력합니다. 다른 말은 덧붙이지 마세요. 만들어지면 sample.txt와 words.txt를 넣어 실행해 봅니다.\n" +
      "1-2 (5분): 다음 장의 함정 체크리스트 4개를 확인합니다.\n" +
      "1-3 (15분): 틀린 게 있으면 '고쳐줘'라고 하나씩 요청합니다. 몇 번 요청했는지 세고, 하나 고칠 때마다 함정 4개를 다시 확인합니다. 하나 고치다 다른 게 망가지는 경우가 자주 있습니다.\n" +
      "1-4 (5분): 기록표 채우기.\n" +
      "모델이 좋아서 함정을 몇 개 피하는 경우도 있습니다. 그것도 그대로 기록하세요.");
    practiceSteps(s, [
      ["1-1", "한 줄로 시키고 실행해 보기", ""],
      ["1-2", "함정 체크 4개", ""],
      ["1-3", "'고쳐줘' 하며 횟수 세기", ""],
      ["1-4", "기록표 채우기", ""],
    ], 0.5, 1.2, 4.6, 0.72, C.accent2);
    T(s, "새 대화에 이 한 줄만", { x: 5.4, y: 1.2, w: 4.1, h: 0.35, fontSize: 14, bold: true, color: C.accent2 });
    code(s, "민감한 단어 목록을 받아서\nA사, B사처럼 바꾸고,\n나중에 원래대로 돌려주는\n도구를 만들어줘.", 5.4, 1.6, 4.1, 1.75, 15);
    card(s, 5.4, 3.55, 4.1, 0.95, "FFF3DF", { line: HEX.accent3 });
    T(s, "고칠 때마다 함정 4개를 다시 확인 — 하나 고치다 다른 게 망가지기 쉽다", { x: 5.6, y: 3.55, w: 3.7, h: 0.95, fontSize: 13, bold: true, valign: "middle" });
  }
  {
    const s = content("함정 체크리스트 — 4개 다 통과할까", S1,
      "이 네 가지를 확인합니다. 실습 1, 실습 2 모두 같은 체크리스트로 봅니다.\n" +
      "1) '한빛'을 먼저 바꾸면 '한빛중공업'이 'A사중공업'이 됩니다.\n" +
      "2) 소문자 'kx-200'을 못 찾으면 품목명이 그대로 AI로 갑니다.\n" +
      "3) 원문에 원래 경쟁사 'A사'가 있는데, 원복하면 엉뚱하게 고객사로 바뀔 수 있습니다. 가장 위험합니다. 겉으로 티가 안 나니까요.\n" +
      "4) 사람 이름이 'E사'처럼 회사로 바뀌면 AI가 잘못 이해합니다.");
    const traps = [
      ["1", "'한빛중공업'이 통째로 바뀌었나?", "'A사중공업'이 되면 실패"],
      ["2", "소문자 'kx-200'도 바뀌었나?", "못 찾으면 품목명이 AI로 샘"],
      ["3", "원래 있던 'A사'가 원복 후에도 'A사'?", "고객사로 바뀌면 뜻이 달라짐"],
      ["4", "김철수가 '회사'처럼 바뀌지 않았나?", "AI가 사람을 회사로 이해"],
    ];
    traps.forEach((t, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 0.5 + col * 4.6, y = 1.2 + row * 1.85;
      card(s, x, y, 4.4, 1.65, i === 2 ? HEX.accent6 : HEX.lt2, i === 2 ? { line: HEX.accent2, lineW: 1.5 } : {});
      s.addShape(pres.shapes.OVAL, { x: x + 0.2, y: y + 0.22, w: 0.5, h: 0.5, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 } });
      T(s, t[0], { x: x + 0.2, y: y + 0.22, w: 0.5, h: 0.5, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle" });
      T(s, t[1], { x: x + 0.9, y: y + 0.18, w: 3.35, h: 0.75, fontSize: 15, bold: true, valign: "middle" });
      T(s, t[2], { x: x + 0.9, y: y + 1.0, w: 3.35, h: 0.45, fontSize: 13, color: C.accent4 });
    });
  }
  tips(S1, "막혔을 때 — 실습 1", [
    ["AI가 코드만 주고 실행하지 않는다", "이 파일 내용으로 직접 실행해서\n결과를 보여줘."],
    ["설명이 너무 길다", "설명은 빼고 실행 결과만 보여줘."],
    ["여러 개를 한 번에 고치다 꼬였다", "하나씩 고치자. 먼저 함정 1만\n고치고 결과를 보여줘."],
    ["무엇이 틀렸는지 모르겠다", "원문과 원복한 글을 한 줄씩\n비교해서 다른 곳을 알려줘."],
  ], "실습 1에서 자주 막히는 상황과 붙여넣을 문장입니다. 돌아다니면서 막힌 분이 있으면 이 장을 보여 주세요.\n" +
    "AI가 코드만 주고 끝내는 경우가 가장 많습니다. '직접 실행해서 결과를 보여줘'라고 하면 됩니다.\n" +
    "여러 개를 한꺼번에 고쳐 달라고 하면 하나 고치다 다른 게 망가지기 쉽습니다. 하나씩 고치게 하세요.");
  {
    const s = content("실습 1 돌아보기 — 겉으로는 잘 된다", S1,
      "[실습 1이 끝나고] 결과를 같이 봅니다. 왼쪽은 이런 한 줄 요청에서 흔히 나오는 결과를 미리 실행해 둔 것입니다.\n" +
      "원복한 글이 얼핏 보면 원문과 똑같습니다. 그런데 마지막 줄을 보세요. 원래 '참고로 A사 경쟁 제품'이었는데 '한빛 경쟁 제품'이 됐습니다. 뜻이 완전히 바뀌었습니다.\n" +
      "몇 분이 이런 함정을 찾으셨나요? '고쳐줘'는 몇 번 하셨나요? 두세 분 이야기를 들어봅니다.");
    T(s, "AI에게 보낼 글", { x: 0.5, y: 1.15, w: 9, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    code(s, "A사중공업 납품용 D사 관성센서 시험 일정 문의드립니다.\nA사 측 담당 E사 책임께서 kx-200 2차 시료를 요청하셨습니다.\n참고로 A사 경쟁 제품 대비 드리프트 사양을 비교해 주세요.", 0.5, 1.5, 9.0, 1.4, 13);
    T(s, "원래대로 돌린 글", { x: 0.5, y: 3.05, w: 9, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    code(s, "한빛중공업 납품용 KX-200 관성센서 시험 일정 문의드립니다.\n한빛 측 담당 김철수 책임께서 kx-200 2차 시료를 요청하셨습니다.\n참고로 한빛 경쟁 제품 대비 드리프트 사양을 비교해 주세요.  ← 뜻이 바뀜", 0.5, 3.4, 9.0, 1.4, 13);
  }
  statement("AI는 묻지 않으면\n빈칸을 추측으로 채운다", "문제는 AI 성능이 아니라, 조건을 말하지 않은 것", S1,
    "왜 이런 일이 생겼을까요? AI가 멍청해서가 아닙니다.\n" +
    "'짧은 이름이 긴 이름 안에 있으면?', '원문에 이미 A사가 있으면?' — 이런 조건을 우리가 말하지 않았습니다. AI는 묻지 않고 가장 단순하게 추측했습니다.\n" +
    "그럼 AI가 먼저 물어보게 만들면 되지 않을까요? 그게 블록 2의 AI-DLC입니다.", C.accent2);

  // =========================== 블록 2 ===========================
  sectionSlide("02", "AI-DLC로 다시 만들기", "같은 도구, 다른 방식", S2,
    "블록 2입니다. 같은 도구를 AI-DLC 방식으로 다시 만듭니다. (강사용: 설명 약 10분 + 실습 약 55분)");
  goals(S2, "블록 2에서 확인할 것", [
    ["AI가 먼저 질문하게 만들기", "시작 규칙 하나로 '추측' 대신 '질문'이 나온다"],
    ["단계마다 내가 확인하고 승인하기", "결과를 읽고 '승인' 또는 '수정'만 하면 된다"],
    ["테스트 표로 채점하기", "'잘 된 것 같다'가 아니라 통과 개수로 말하기"],
  ], "블록 2에서 확인할 것 세 가지입니다.\n" +
    "첫째, 시작 규칙을 붙이면 AI가 추측하는 대신 먼저 질문하는지 봅니다.\n" +
    "둘째, 단계마다 결과를 읽고 '승인'하거나 '여기를 고쳐줘'라고 합니다. 어렵지 않습니다. 읽고 판단만 하면 됩니다.\n" +
    "셋째, 마지막에 테스트 표로 채점합니다. '잘 된 것 같다' 대신 '8개 중 8개 통과'처럼 숫자로 말합니다.");
  {
    const s = content("AI-DLC는 한 줄로", S2,
      "AI-DLC는 AI-Driven Development Life Cycle의 줄임말입니다. AWS가 공개한 개발 방식입니다.\n" +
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
    const s = content("5단계와 남는 문서", S2,
      "오늘은 이 5단계로 진행합니다. 단계마다 문서가 하나씩 남습니다.\n" +
      "1 요청정리 → requirements.md: 무엇을 만들지, 무엇은 안 만들지.\n" +
      "2 계획 → plan.md: 작업 순서 체크리스트.\n" +
      "3 테스트 → 테스트 표: 이 입력이면 이 결과가 나와야 한다.\n" +
      "4 구현 → 동작하는 도구와 테스트 실행 결과.\n" +
      "5 문서화 → 사용법: 다른 사람이 보고 따라 할 수 있게.\n" +
      "'.md'는 메모장으로 열 수 있는 단순 문서 파일이라고 생각하시면 됩니다.");
    const docs = ["requirements.md", "plan.md", "테스트 표", "도구 + 실행 결과", "사용법"];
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
    const s = content("규칙은 4개뿐", S2,
      "AI-DLC 규칙은 네 개입니다.\n" +
      "1) 추측하지 말고 먼저 물어보게 한다. 그러면 블록 1의 함정들이 '나중에 사고로'가 아니라 '처음에 질문으로' 나옵니다.\n" +
      "2) 단계마다 사람이 승인한다. AI가 한 번에 끝까지 달리면 잘못된 가정 위에 코드가 쌓입니다.\n" +
      "3) 결정은 문서로 남긴다. 대화창에만 있으면 창을 닫는 순간 사라지고 다른 사람이 이어받을 수 없습니다.\n" +
      "4) 믿지 말고 테스트로 확인한다. 테스트는 '이 입력이면 이 결과'라는 표입니다. 개발자가 아니어도 만들 수 있습니다. 코드보다 먼저 만듭니다.");
    const rules = [
      ["FaQuestionCircle", "먼저 물어보게 한다", "함정이 '사고'가 아니라 '질문'으로 먼저 나온다"],
      ["FaUserCheck", "단계마다 사람이 승인한다", "잘못된 가정 위에 코드가 쌓이기 전에 멈춘다"],
      ["FaClipboardList", "결정은 문서로 남긴다", "창을 닫아도, 사람이 바뀌어도 이어받는다"],
      ["FaVial", "테스트 표로 확인한다", "'이 입력이면 이 결과' — 코드보다 먼저"],
    ];
    for (let i = 0; i < 4; i++) {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 0.5 + col * 4.6, y = 1.2 + row * 1.85;
      card(s, x, y, 4.4, 1.65, HEX.lt2);
      await iconCircle(s, rules[i][0], x + 0.2, y + 0.25, 0.65, HEX.accent1, "FFFFFF");
      T(s, (i + 1) + ". " + rules[i][1], { x: x + 1.05, y: y + 0.25, w: 3.2, h: 0.65, fontSize: 16, bold: true, valign: "middle" });
      T(s, rules[i][2], { x: x + 1.05, y: y + 0.95, w: 3.2, h: 0.55, fontSize: 13, color: C.accent4 });
    }
  }
  {
    const s = content("시작 규칙 — 이것만 붙여넣으면 시작", S2,
      "새 대화창에 이 '시작 규칙'을 붙여넣으면 AI-DLC가 시작됩니다.\n" +
      "규칙 4줄이 방금 말씀드린 규칙 4개입니다.\n" +
      "이 문구를 그대로 입력하시면 됩니다. 슬라이드 링크를 공유해 드리면 복사해서 쓸 수 있습니다. 실습 4에서 내 업무에도 그대로 씁니다.");
    code(s,
      "지금부터 AI-DLC 방식으로 진행해줘.\n" +
      "규칙:\n" +
      "1. ①요청정리 ②계획 ③테스트 ④구현 ⑤문서화 순서로 진행한다.\n" +
      "2. 각 단계가 끝나면 내 \"승인\"을 받기 전에는 다음 단계로 가지 않는다.\n" +
      "3. 모르는 것은 추측하지 말고 나에게 질문한다.\n" +
      "4. 각 단계 결과는 문서(requirements.md, plan.md 등)로 정리한다.\n\n" +
      "만들 것: 민감한 단어 목록을 받아 코드로 바꾸고,\n" +
      "AI 답변을 원래대로 돌려주는 도구.", 0.5, 1.2, 9.0, 3.0, 13);
    T(s, "실습 5에서 내 업무에도 그대로 사용", { x: 0.5, y: 4.35, w: 9.0, h: 0.45, fontSize: 13, color: C.accent4 });
  }
  await compare(S2, "그냥 시키기와 무엇이 다른가 — 첫 장면",
    ["그냥 시키기", ["한 줄 요청", "AI가 바로 코드를 만든다", "조건은 AI가 추측해서 채운다", "문제는 써 보고 나서 발견"]],
    ["AI-DLC", ["시작 규칙 + 만들 것", "AI가 먼저 질문을 한다", "조건은 내가 답해서 정한다", "문제는 처음에 질문으로 발견"]],
    "실습 2를 시작하기 전에 차이를 한 번 더 짚습니다.\n" +
    "차이는 첫 장면에서 납니다. 그냥 시키면 AI가 바로 만들기 시작합니다. AI-DLC는 AI가 먼저 질문합니다.\n" +
    "질문에 답하는 시간 때문에 처음은 느립니다. 대신 함정이 처음에 질문으로 드러납니다.",
    "차이는 첫 장면에서 난다 — AI가 만들기 전에 묻는가");
  {
    const s = content("실습 2 — AI-DLC로 다시 만들기", S2,
      "실습 2입니다. 55분. 반드시 새 대화에서 시작하세요. 실습 1 대화를 이어서 하면 비교가 안 됩니다.\n" +
      "시작 규칙을 붙여넣고 단계별로 진행합니다. AI가 멈추면 결과를 읽고 '승인' 또는 수정 요청을 합니다.\n" +
      "요청정리 15분이 제일 중요합니다. AI가 질문하면 직접 답하세요. 모르면 '네가 추천하는 방식과 이유를 알려줘'라고 하면 됩니다. AI가 몇 개 질문했는지 세어 두세요.\n" +
      "단계별로 붙일 문장은 다음 장에 있습니다.");
    const plan = [
      ["요청정리", "15분", "AI 질문에 답하기\n질문 수 세기"],
      ["계획", "5분", "체크리스트 확인\n크면 '더 작게'"],
      ["테스트", "10분", "'아직 구현하지 마'\n필수 테스트 8개 확인"],
      ["구현", "15분", "실제 실행 결과 확인\n함정 4개 다시 체크"],
      ["문서화", "5분", "사용법 쓰기\n따로 저장해 두기"],
    ];
    plan.forEach((p, i) => {
      const x = 0.5 + i * 1.825;
      card(s, x, 1.2, 1.65, 0.75, HEX.accent1);
      T(s, p[0], { x, y: 1.2, w: 1.65, h: 0.75, fontSize: 15, bold: true, color: C.background1, align: "center", valign: "middle" });
      card(s, x, 2.05, 1.65, 1.35, HEX.lt2);
      T(s, p[2], { x: x + 0.1, y: 2.1, w: 1.45, h: 1.25, fontSize: 12, align: "center", valign: "middle" });
    });
    card(s, 0.5, 3.65, 9.0, 1.15, "FFF3DF", { line: HEX.accent3 });
    T(s, [
      { text: "꼭 새 대화에서 시작 · 시작 규칙 붙여넣기", options: { bold: true, breakLine: true } },
      { text: "요청정리 결과에 '요구사항 · 이번에 안 하는 것 · 완료 조건'이 있는지 보고 승인", options: { fontSize: 13 } },
    ], { x: 0.8, y: 3.7, w: 8.4, h: 1.05, fontSize: 16, valign: "middle" });
  }
  numbered(S2, "① 요청정리 — 이런 질문이 나오면 성공", [
    ["짧은 이름이 긴 이름 안에 있으면?", "한빛 / 한빛중공업 → 함정 1"],
    ["대소문자가 다르면 같은 단어로 볼까?", "KX-200 / kx-200 → 함정 2"],
    ["원문에 이미 'A사' 같은 말이 있으면?", "원복할 때 헷갈림 → 함정 3"],
    ["종류(회사·품목·사람)마다 코드를 다르게?", "김철수가 회사로 → 함정 4"],
    ["매핑표는 어디에 저장할까?", "보안 — 내 PC에만"],
    ["모르는 코드가 나오면 어떻게 할까?", "원복할 때"],
  ], "요청정리 단계에서 AI가 이런 질문을 하면 잘 되고 있는 겁니다.\n" +
    "위의 네 개는 실습 1의 함정 네 개와 그대로 연결됩니다. 그냥 시켰을 때 AI가 추측으로 넘어간 부분을, AI-DLC에서는 질문으로 물어봅니다.\n" +
    "AI가 몇 개를 스스로 묻는지 세어 보세요. 안 물어본 게 있으면 내가 먼저 말해 주면 됩니다.",
    "이 중 몇 개를 AI가 스스로 물었는지 세어 보기");
  await compare(S2, "질문에 답하는 요령",
    ["이러면 곤란", ["\"알아서 해줘\" — 다시 추측이 된다", "질문을 건너뛰고 \"그냥 만들어\"", "한 번에 모든 걸 정하려고 하기"]],
    ["이렇게 답하기", ["모르면: \"네가 추천하는 방식과 이유를 알려줘\"", "안 할 것: \"이번 범위 밖으로 해줘\"", "정한 건: \"요구사항 문서에 적어줘\""]],
    "AI가 질문하면 어떻게 답할까요?\n" +
    "'알아서 해줘'라고 하면 다시 추측이 됩니다. 그냥 시키기와 같아집니다.\n" +
    "모르는 건 부끄럽지 않습니다. '네가 추천하는 방식과 이유를 알려줘'라고 하고, 이유를 듣고 내가 고르면 됩니다.\n" +
    "이번에 안 할 것은 '이번 범위 밖'이라고 말해 주세요. 정한 내용은 꼭 문서에 적게 합니다.",
    "모르는 건 추천을 받고 내가 고르면 된다");
  exampleDoc(S2, "요구사항 문서 예시 — 승인 전에 확인", "requirements.md (예시)",
    "# 민감어 치환기 요구사항\n\n" +
    "## 요구사항\n" +
    "R1 사전의 단어를 [종류N] 코드로 바꾼다\n" +
    "R2 긴 이름부터 바꾼다 (한빛중공업 먼저)\n" +
    "R3 별칭은 같은 코드 (한빛 = 한빛중공업)\n" +
    "R4 대소문자 구분 없이 찾는다\n" +
    "R5 원문에 코드 모양이 있으면 멈추고 알린다\n" +
    "R6 모르는 코드는 그대로 두고 알린다\n\n" +
    "## 이번에 안 하는 것\n" +
    "- 사전에 없는 이름 자동 찾기\n\n" +
    "## 완료 조건\n" +
    "- 필수 테스트 8개 모두 통과",
    "승인 전에 볼 점", ["요구사항마다 번호가 있나", "'이번에 안 하는 것'이 있나", "'완료 조건'이 있나", "내가 답한 내용이 들어갔나"],
    "요청정리가 끝나면 이런 문서가 나와야 합니다. 모양은 조금 달라도 괜찮습니다.\n" +
    "승인하기 전에 오른쪽 네 가지만 보세요. 특히 '이번에 안 하는 것'과 '완료 조건'이 없으면 추가해 달라고 합니다.\n" +
    "이 문서는 실습 3에서 다시 씁니다. 꼭 복사해서 저장해 두세요.");
  exampleDoc(S2, "② 계획 예시 — 체크리스트가 짧고 분명한가", "plan.md (예시)",
    "# 계획\n\n" +
    "[ ] 1. 사전 파일 읽기 (종류, 대표이름|별칭)\n" +
    "[ ] 2. 긴 이름부터 정렬하기\n" +
    "[ ] 3. 대소문자 무시하고 찾아서 코드로 바꾸기\n" +
    "[ ] 4. 원문에 코드 모양이 있으면 멈추기\n" +
    "[ ] 5. 매핑표를 내 PC에 저장하기\n" +
    "[ ] 6. 원복하기 + 모르는 코드 알리기\n" +
    "[ ] 7. 테스트 실행하기",
    "승인 전에 볼 점", ["한 줄에 한 가지 일", "요구사항 번호와 연결되나", "너무 크면 \"더 작게 나눠줘\"", "순서가 이상하면 수정 요청"],
    "계획 단계에서는 이런 체크리스트가 나옵니다.\n" +
    "한 줄에 한 가지 일만 있으면 좋습니다. 한 줄이 너무 크면 '더 작게 나눠줘'라고 합니다.\n" +
    "코드를 몰라도 '요구사항에 있는 게 계획에 다 들어갔나'는 확인할 수 있습니다.");
  {
    const s = content("단계마다 붙일 문장", S2,
      "단계마다 이 문장을 붙이면 됩니다.\n" +
      "③ 테스트: '아직 구현하지 마'가 핵심입니다. 테스트 표를 먼저 확정합니다.\n" +
      "④ 구현: '실제로 실행한 결과'를 꼭 요구하세요. 실행하지 않고 '통과할 것'이라고 말하는 경우가 있습니다.\n" +
      "⑤ 문서화: 사용법은 실습 3에서 다시 쓸 문서입니다. 꼭 저장해 두세요.");
    const rows = [
      ["③ 테스트", "요구사항마다 \"입력 → 기대 결과\" 표로 테스트를 만들어줘. 아직 구현하지 마."],
      ["④ 구현", "승인한 계획대로 구현하고, 테스트를 실제로 실행한 결과를 보여줘."],
      ["⑤ 문서화", "다른 사람이 이 문서만 보고 쓸 수 있게 사용법을 써줘."],
    ];
    rows.forEach((r, i) => {
      const y = 1.2 + i * 1.15;
      card(s, 0.5, y, 1.6, 0.95, HEX.accent1);
      T(s, r[0], { x: 0.5, y, w: 1.6, h: 0.95, fontSize: 16, bold: true, color: C.background1, align: "center", valign: "middle" });
      code(s, r[1], 2.25, y, 7.25, 0.95, 14);
    });
    T(s, "④에서 '실제로 실행했는지' 꼭 확인 · ⑤ 요구사항·사용법은 실습 3에서 다시 씀", { x: 0.5, y: 4.7, w: 9.0, h: 0.4, fontSize: 13, bold: true, color: C.accent1 });
  }
  await compare(S2, "③ 테스트 — 좋은 테스트와 나쁜 테스트",
    ["나쁜 테스트", ["\"잘 바뀌어야 한다\"", "\"오류가 없어야 한다\"", "무엇을 넣으면 무엇이 나와야 하는지 없음"]],
    ["좋은 테스트", ["입력: 한빛중공업과 한빛", "기대 결과: [고객사1]과 [고객사1]", "누가 봐도 맞다 · 틀리다가 분명"]],
    "테스트 단계에서 AI가 만든 테스트를 볼 때 기준입니다.\n" +
    "'잘 바뀌어야 한다'는 테스트가 아닙니다. 무엇을 넣으면 무엇이 나와야 하는지가 있어야 합니다.\n" +
    "좋은 테스트는 '입력 → 기대 결과' 한 줄입니다. 코드를 몰라도 쓸 수 있고, 맞았는지 틀렸는지 누구나 판단할 수 있습니다.",
    "테스트 = '입력 → 기대 결과' 한 줄. 코드를 몰라도 쓸 수 있다");
  {
    const s = content("필수 테스트 8개 — 이걸로 채점", S2,
      "③ 테스트 단계에서 이 8개가 들어 있는지 확인하세요. 빠졌으면 추가해 달라고 요청합니다.\n" +
      "④ 구현이 끝나면 이 표로 직접 채점합니다. 실습 1에서 만든 도구도 같은 표로 채점해 보세요. 그게 비교입니다.\n" +
      "번호는 words.txt 순서 기준입니다. AI가 다른 코드 모양을 제안했다면 그 모양으로 바꿔서 확인하면 됩니다.");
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
      [{ text: "#", options: Object.assign({ align: "center" }, head) }, { text: "입력", options: head }, { text: "기대 결과", options: head }, { text: "실습1", options: Object.assign({ align: "center" }, head) }, { text: "실습2", options: Object.assign({ align: "center" }, head) }],
      ...rows.map((r) => [c(r[0], { align: "center", bold: true }), c(r[1]), c(r[2]), c(""), c("")]),
    ], { x: 0.5, y: 1.15, w: 9.0, colW: [0.5, 3.1, 3.6, 0.9, 0.9], rowH: 0.4, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
  }
  numbered(S2, "④ 구현 — '진짜 실행했나' 확인하는 법", [
    ["실행 결과(출력)가 화면에 보이나", "'통과할 것입니다'는 실행이 아님"],
    ["통과 개수가 숫자로 나오나", "예: 8개 중 8개 통과"],
    ["실패가 있으면 어느 테스트인지 말하나", "번호로 확인"],
    ["함정 4개를 내 눈으로 다시 확인", "원문 → 치환 → 원복"],
    ["고친 뒤 전체 테스트를 다시 돌렸나", "하나 고치다 다른 게 망가질 수 있음"],
  ], "구현 단계에서 꼭 확인할 것입니다.\n" +
    "AI가 실행하지 않고 '통과할 것입니다'라고 말하는 경우가 있습니다. 실제 실행 결과가 화면에 보여야 합니다.\n" +
    "통과 개수가 숫자로 나와야 하고, 실패가 있으면 몇 번 테스트인지 알려줘야 합니다.\n" +
    "의심되면 아래 문장을 붙이세요.",
    "의심되면: \"테스트를 지금 실제로 실행한 결과를 그대로 보여줘\"");
  exampleDoc(S2, "⑤ 문서화 — 사용법 예시", "사용법 (예시)",
    "# 민감어 치환기 사용법\n\n" +
    "## 준비\n" +
    "- words.txt: 한 줄에 '종류,대표이름|별칭'\n\n" +
    "## 치환하기\n" +
    "1. 원문을 넣고 '치환'을 실행한다\n" +
    "2. 바뀐 글만 AI에게 보낸다\n" +
    "3. 매핑표는 내 PC에만 둔다\n\n" +
    "## 되돌리기\n" +
    "1. AI 답변을 넣고 '원복'을 실행한다\n" +
    "2. 모르는 코드가 있으면 알림이 뜬다\n\n" +
    "## 주의\n" +
    "- 사전에 없는 이름은 바뀌지 않는다",
    "승인 전에 볼 점", ["처음 보는 사람이 따라 할 수 있나", "준비물이 적혀 있나", "주의할 점이 있나", "실습 3에서 이 문서로 다시 만든다"],
    "마지막 문서화 단계에서는 이런 사용법이 나옵니다.\n" +
    "기준은 하나입니다. 처음 보는 사람이 이 문서만 보고 쓸 수 있나.\n" +
    "실습 3에서 이 사용법과 요구사항 문서만 가지고 새 대화에서 다시 만들어 봅니다. 꼭 저장해 두세요.");
  {
    const s = content("승인할 때 보는 것 — 단계별 한 장", S2,
      "단계마다 승인할 때 무엇을 보면 되는지 한 장으로 모았습니다.\n" +
      "코드를 몰라도 전부 확인할 수 있는 것들입니다.\n" +
      "모르겠으면 AI에게 '이 단계에서 내가 확인할 점을 3줄로 요약해줘'라고 해도 됩니다.");
    const head = { bold: true, color: C.background1, fill: { color: HEX.accent1 }, fontSize: 14, valign: "middle" };
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 13, valign: "middle" }, o) });
    s.addTable([
      [{ text: "단계", options: Object.assign({ align: "center" }, head) }, { text: "승인 전에 볼 것", options: head }],
      [c("① 요청정리", { bold: true, align: "center" }), c("내가 답한 내용이 문서에 있나 · 이번에 안 하는 것 · 완료 조건")],
      [c("② 계획", { bold: true, align: "center" }), c("한 줄에 한 가지 일 · 요구사항이 빠짐없이 들어갔나")],
      [c("③ 테스트", { bold: true, align: "center" }), c("필수 테스트가 다 있나 · '입력 → 기대 결과' 모양인가")],
      [c("④ 구현", { bold: true, align: "center" }), c("실제 실행 결과가 보이나 · 통과 개수가 숫자로 나오나")],
      [c("⑤ 문서화", { bold: true, align: "center" }), c("처음 보는 사람이 이 문서만 보고 쓸 수 있나")],
    ], { x: 0.5, y: 1.2, w: 9.0, colW: [1.8, 7.2], rowH: 0.56, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
    T(s, "모르겠으면: \"이 단계에서 내가 확인할 점을 3줄로 요약해줘\"", { x: 0.5, y: 4.75, w: 9.0, h: 0.35, fontSize: 13, bold: true, color: C.accent1 });
  }
  tips(S2, "막혔을 때 — AI-DLC 편", [
    ["AI가 질문 없이 바로 코드를 짠다", "멈춰. 아직 만들지 말고\n①요청정리부터 질문해줘."],
    ["단계를 건너뛰고 다음으로 간다", "앞 단계로 돌아가서\n내 승인을 먼저 받아줘."],
    ["질문이 너무 많다", "중요한 질문 3개만 먼저 해줘.\n나머지는 추천안으로 정리해줘."],
    ["대화가 너무 길어졌다", "지금까지 정한 걸 요구사항 문서로\n정리해줘. (복사해서 새 대화로)"],
    ["무엇을 승인할지 모르겠다", "이 단계에서 내가 확인할 점을\n3줄로 요약해줘."],
  ], "AI-DLC 실습에서 자주 막히는 상황입니다.\n" +
    "가장 흔한 건 AI가 질문 없이 바로 코드를 짜는 경우입니다. '멈춰, 요청정리부터'라고 하면 됩니다.\n" +
    "대화가 길어지면 AI가 앞 내용을 잊기 시작합니다. 그때는 정한 내용을 문서로 받아서 새 대화로 옮기세요. 이것도 AI-DLC에서 문서를 남기는 이유입니다.");
  {
    const s = content("실습 2 돌아보기 — 같은 과제, 두 가지 결과", S2,
      "[실습 2가 끝나고] 기록표를 보면서 이야기합니다.\n" +
      "그냥 시키기는 첫 결과가 빠릅니다. 대신 함정은 써보다가 늦게 발견하고, '고쳐줘'를 여러 번 해야 합니다.\n" +
      "AI-DLC는 첫 결과까지 느립니다. 대신 함정을 처음에 질문으로 발견하고, 테스트 표로 확인하고, 문서가 남습니다.\n" +
      "두세 분의 기록(시간, 질문 수, 고쳐줘 횟수, 통과 수)을 들어 봅니다. 그리고 휴식합니다. (강사용: 휴식 약 10분)");
    const head = (t, color) => ({ text: t, options: { bold: true, color: C.background1, fill: { color }, fontSize: 15, align: "center", valign: "middle" } });
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 14, valign: "middle" }, o) });
    s.addTable([
      [head("", HEX.dk2), head("그냥 시키기", HEX.accent2), head("AI-DLC", HEX.accent1)],
      [c("첫 결과까지", { bold: true }), c("빠르다"), c("느리다 (질문·승인 시간)")],
      [c("함정 발견", { bold: true }), c("써보다가 늦게, 또는 못 찾음"), c("처음에 질문으로")],
      [c("고치는 방법", { bold: true }), c("'고쳐줘' 반복"), c("요구사항에 미리 반영")],
      [c("결과 확인", { bold: true }), c("눈으로 대충"), c("테스트 표로")],
      [c("남는 것", { bold: true }), c("대화창뿐"), c("요구사항·계획·테스트·사용법")],
    ], { x: 0.5, y: 1.2, w: 9.0, colW: [2.4, 3.3, 3.3], rowH: 0.56, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
    T(s, "내 기록과 비교해 보기", { x: 0.5, y: 4.7, w: 9.0, h: 0.35, fontSize: 13, bold: true, color: C.accent4 });
  }

  // =========================== 블록 3 ===========================
  sectionSlide("03", "요구사항이 바뀌면? 이어받을 수 있나?", "현실에서 꼭 생기는 두 가지", S3,
    "블록 3입니다. (강사용: 설명 약 5분 + 실습 약 45분) 실제 업무에서는 요구사항이 꼭 바뀝니다. 그리고 만든 사람이 아닌 다른 사람이 이어받습니다. 이 두 상황을 실습합니다.");
  goals(S3, "블록 3에서 확인할 것", [
    ["요구사항이 바뀌어도 예전 기능이 안 망가지는지", "테스트 표를 다시 돌리면 바로 안다"],
    ["바뀐 요구사항도 AI가 먼저 묻는지", "①요청정리부터 다시"],
    ["문서만으로 이어받을 수 있는지", "대화 기록 없이 새 대화에서 다시 만들기"],
  ], "블록 3에서 확인할 것 세 가지입니다.\n" +
    "첫째, 새 기능을 넣었을 때 예전 기능이 망가지지 않는지. 테스트 표가 있으면 다시 돌려서 바로 압니다.\n" +
    "둘째, 바뀐 요구사항에 대해서도 AI가 먼저 질문하는지.\n" +
    "셋째, 대화 기록 없이 문서만 가지고 같은 도구를 다시 만들 수 있는지.", HEX.dk2);
  {
    const s = content("현실에서는 꼭 생기는 두 가지", S3,
      "실제 업무에서 꼭 생기는 두 가지입니다.\n" +
      "첫째, 요구사항이 바뀝니다. 오늘은 팀장님이 '전화번호와 메일 주소도 자동으로 가려 달라'고 하셨다고 가정합니다. 새 기능을 넣다가 예전 기능이 망가지는지가 핵심입니다. 테스트 표가 있으면 바로 확인할 수 있습니다.\n" +
      "둘째, 다른 사람이 이어받습니다. 대화 기록 없이 내 문서만 새 대화창에 주고, 같은 도구를 다시 만들 수 있는지 봅니다. 다른 사람이 이어받는 상황과 같습니다. 안 된다면 문서에 뭔가 빠진 겁니다.");
    card(s, 0.5, 1.2, 4.35, 3.6, HEX.lt2);
    await iconCircle(s, "FaExchangeAlt", 0.75, 1.4, 0.7, HEX.dk2, "FFFFFF");
    T(s, "① 요구사항이 바뀐다", { x: 1.6, y: 1.4, w: 3.1, h: 0.7, fontSize: 17, bold: true, valign: "middle" });
    T(s, [
      { text: "팀장님: \"전화번호와 메일 주소도\n자동으로 가려 주세요\"", options: { bold: true, color: C.accent1, breakLine: true } },
      { text: "새 기능을 넣다가 예전 기능이 망가지지 않나? → 테스트 표로 바로 확인", options: { color: C.accent4, fontSize: 13 } },
    ], { x: 0.8, y: 2.35, w: 3.8, h: 2.2, fontSize: 15 });
    card(s, 5.15, 1.2, 4.35, 3.6, HEX.lt2);
    await iconCircle(s, "FaUserFriends", 5.4, 1.4, 0.7, HEX.dk2, "FFFFFF");
    T(s, "② 다른 사람이 이어받는다", { x: 6.25, y: 1.4, w: 3.1, h: 0.7, fontSize: 17, bold: true, valign: "middle" });
    T(s, [
      { text: "대화 기록 없이 문서만으로\n새 대화창에서 다시 만들기", options: { bold: true, color: C.accent1, breakLine: true } },
      { text: "같은 결과가 안 나오면 → 문서에 빠진 게 있다", options: { color: C.accent4, fontSize: 13 } },
    ], { x: 5.45, y: 2.35, w: 3.8, h: 2.2, fontSize: 15 });
  }
  {
    const s = content("실습 3-1 — 요구사항이 바뀌었다", S3,
      "실습 3-1입니다. 20분. 실습 2의 AI-DLC 대화에 이어서 오른쪽 문장을 붙여넣습니다.\n" +
      "요청정리부터 다시 하라고 했으니 AI가 질문을 할 겁니다. 예: '010 없이 쓴 번호는?', '하이픈 없는 번호는?' 직접 답하세요.\n" +
      "sample2.txt를 넣어서 확인하고, 아래 표의 테스트 9~12를 확인합니다. 그리고 꼭 기존 테스트 1~8이 여전히 통과하는지 보세요.\n" +
      "생각할 거리: sample2.txt의 '박영희'는 가려졌나요? 사전에 없어서 안 가려집니다. 어떻게 하면 좋을지 생각해서 메모해 보세요. (사전에 추가 / 사람 이름 자동 탐지는 이번 범위 밖)\n" +
      "여유 있는 분은 실습 1의 그냥 시키기 대화에도 같은 요청을 해서 비교해 보세요.");
    code(s, "요구사항이 추가됐어. 사전에 없어도 전화번호와\n메일 주소는 자동으로 [전화1], [메일1]처럼 바꿔줘.\n①요청정리부터 다시: requirements.md에 추가하고,\n테스트를 추가하고, 구현한 뒤 기존 테스트와 새 테스트를\n모두 실행한 결과를 보여줘. 단계마다 내 승인을 받아줘.", 0.5, 1.15, 9.0, 1.65, 13);
    const head = { bold: true, color: C.background1, fill: { color: HEX.dk2 }, fontSize: 13, valign: "middle" };
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 12, valign: "middle" }, o) });
    s.addTable([
      [{ text: "#", options: Object.assign({ align: "center" }, head) }, { text: "입력", options: head }, { text: "기대 결과", options: head }],
      [c("9", { align: "center", bold: true }), c("연락처 010-1234-5678"), c("연락처 [전화1]")],
      [c("10", { align: "center", bold: true }), c("메일 kim@example.com 로 회신"), c("메일 [메일1] 로 회신")],
      [c("11", { align: "center", bold: true }), c("같은 번호가 두 번"), c("둘 다 같은 코드")],
      [c("12", { align: "center", bold: true }), c("KX-200 12월 20일까지"), c("[품목1] 12월 20일까지 (날짜 그대로)")],
    ], { x: 0.5, y: 2.95, w: 6.4, colW: [0.5, 2.8, 3.1], rowH: 0.36, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
    card(s, 7.1, 2.95, 2.4, 1.85, "FFF3DF", { line: HEX.accent3 });
    T(s, [
      { text: "꼭 확인", options: { bold: true, color: C.accent2, breakLine: true } },
      { text: "기존 테스트 1~8이\n여전히 통과하나?", options: { bold: true, breakLine: true } },
      { text: "'박영희'는 가려졌나?", options: { fontSize: 12, color: C.accent4 } },
    ], { x: 7.25, y: 3.0, w: 2.1, h: 1.75, fontSize: 14, valign: "middle" });
  }
  numbered(S3, "3-1에서 AI가 할 만한 질문", [
    ["010 없이 쓴 번호(02-123-4567)도 가릴까?", "오늘 기준: 휴대폰 번호만"],
    ["하이픈 없는 번호(01012345678)는?", "같은 번호로 보고 가린다"],
    ["같은 번호가 두 번 나오면?", "같은 코드"],
    ["메일 주소 안의 이름(kim@)도 따로?", "메일 주소 전체를 하나로"],
    ["날짜(12월 20일)도 번호로 볼까?", "날짜는 그대로"],
  ], "실습 3-1에서 AI가 이런 질문을 할 수 있습니다. 오른쪽은 오늘 정답 기준입니다.\n" +
    "다르게 정해도 괜찮습니다. 예를 들어 회사 전화번호도 가리기로 정해도 됩니다. 단, 요구사항 문서에 적혀 있어야 합니다.\n" +
    "AI가 이런 질문을 하나도 안 하고 바로 만들면 '①요청정리부터 다시 해줘'라고 하세요.",
    "다르게 정해도 된다 — 단, 요구사항 문서에 적혀 있어야 한다");
  {
    const s = content("실습 3-2 — 문서만 받아서 다시 만들기", S3,
      "실습 3-2입니다. 20분.\n" +
      "1) 실습 2·3에서 만든 requirements.md와 사용법을 복사합니다.\n" +
      "2) 새 대화를 열고 그 문서만 붙여넣은 뒤 오른쪽 문장을 입력합니다. 이전 대화 내용은 주지 않습니다. 처음 보는 사람이 이어받는 상황입니다.\n" +
      "3) 만들어진 도구를 필수 테스트 1~12로 채점합니다.\n" +
      "4) 같은 결과가 나왔나요? 안 나왔다면 문서에 무엇이 빠져 있었는지 찾아서 문서에 보충합니다.\n" +
      "이게 '다른 사람이 이어받을 수 있다'의 실제 모습입니다. 그냥 시키기로 만든 도구는 넘겨줄 문서가 없습니다.\n" +
      "마지막 5분은 기록표 채우기.");
    practiceSteps(s, [
      ["1", "내 요구사항·사용법 복사", ""],
      ["2", "새 대화에 붙여넣고 다시 만들기", ""],
      ["3", "필수 테스트 1~12로 채점", ""],
      ["4", "빠진 내용 문서에 보충", ""],
    ], 0.5, 1.2, 5.0, 0.72, C.accent1);
    T(s, "새 대화에 붙여넣을 문장", { x: 5.8, y: 1.2, w: 3.7, h: 0.35, fontSize: 14, bold: true, color: C.accent1 });
    code(s, "(내 문서 붙여넣기)\n\n이 문서대로 도구를 만들어줘.\n문서에 없는 것은 추측하지 말고\n질문해줘.", 5.8, 1.6, 3.7, 1.85, 14);
    card(s, 5.8, 3.6, 3.7, 0.9, HEX.accent5);
    T(s, "같은 결과가 안 나오면 = 문서에 빠진 게 있다", { x: 6.0, y: 3.6, w: 3.3, h: 0.9, fontSize: 14, bold: true, color: C.accent1, valign: "middle" });
  }

  // =========================== 블록 4 (어려운 예제) ===========================
  const RED = "B5462F";
  await compare(S3, "문서만으로 다시 만든 결과 읽는 법",
    ["결과가 다르게 나왔다", ["문서에 빠진 기준이 있다", "AI가 빈칸을 추측으로 채웠다", "다른 곳을 찾아 문서에 한 줄 추가", "다시 만들어서 같아지면 완성"]],
    ["결과가 같게 나왔다", ["문서만으로 이어받을 수 있다", "담당자가 바뀌어도 된다", "AI 모델을 바꿔도 된다", "이 문서가 진짜 결과물"]],
    "실습 3-2 결과를 어떻게 읽을까요?\n" +
    "결과가 다르게 나왔다면 실패가 아닙니다. 문서에 빠진 기준을 찾은 겁니다. 빠진 줄을 문서에 추가하고 다시 만들어서 같아지면 완성입니다.\n" +
    "결과가 같게 나왔다면 이 문서만 있으면 누구든, 어떤 AI로든 같은 도구를 다시 만들 수 있다는 뜻입니다.\n" +
    "그래서 AI-DLC의 진짜 결과물은 코드가 아니라 문서입니다.",
    "결과물은 코드가 아니라 문서 — 문서가 있으면 코드는 다시 만들 수 있다");
  sectionSlide("04", "더 어려운 예제 — 분기 실적 정리기", "숫자가 맞아야 하는 반복 업무", S4,
    "블록 4입니다. 지금까지는 쉬운 예제였습니다. 이번에는 숫자가 맞아야 하는 예제로 같은 비교를 한 번 더 합니다.\n" +
    "어제 나온 '분기마다 같은 엑셀을 다시 채워 내는 일'을 작게 만든 예제입니다.\n" +
    "(강사용: 설명 약 5분 + 실습 약 90분 — 4-1 약 15분, 4-2 약 45분, 4-3 약 15분, 4-4 약 15분)");
  goals(S4, "블록 4에서 확인할 것", [
    ["예제가 어려워지면 그냥 시키기는 얼마나 틀리는지", "정답 총합이 있어서 바로 비교"],
    ["AI가 혼자 정하면 안 되는 것을 사람이 정하기", "중복, 반품, 빈칸 — 회사 기준"],
    ["요구사항 변경과 문서로 이어받기까지", "실습 2~3을 어려운 예제로 한 번 더"],
  ], "블록 4에서 확인할 것 세 가지입니다.\n" +
    "첫째, 예제가 어려워지면 그냥 시키기가 얼마나 틀리는지. 이번에는 정답 총합이 있어서 바로 비교됩니다.\n" +
    "둘째, AI가 혼자 정하면 안 되는 것. 같은 줄이 두 번 있을 때 어떻게 할지는 데이터를 아는 사람만 정할 수 있습니다.\n" +
    "셋째, 실습 2와 3에서 한 것을 어려운 예제로 한 번 더 합니다. 같은 순서라 새로 배울 건 없습니다.", "B5462F");
  {
    const s = content("두 번째 예제 — 분기 실적 정리기", S4,
      "판매 기록을 넣으면 1분기 매출을 고객사별, 품목별로 합쳐 주는 도구입니다.\n" +
      "앞의 예제와 다른 점이 두 가지입니다.\n" +
      "첫째, 정답 숫자가 있습니다. 총합이 맞았는지 아닌지 바로 압니다.\n" +
      "둘째, 데이터가 지저분합니다. 날짜 모양이 제각각이고, 같은 줄이 두 번 들어가 있고, 반품도 있습니다. 실제 엑셀이 다 그렇습니다.\n" +
      "이번에도 회사, 품목 이름은 모두 가짜입니다.");
    T(s, "판매 기록 (10줄)", { x: 0.5, y: 1.2, w: 3.6, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    code(s, "날짜, 고객사, 품목, 수량, 단가\n2026-01-05, 한빛중공업, KX-200 …\n2026.1.12, 누리전자, KX-200 …\n2026-01-20, 한빛, KX-310 …\n…", 0.5, 1.55, 3.6, 1.9, 12);
    s.addShape(pres.shapes.RIGHT_ARROW, { x: 4.3, y: 2.3, w: 0.5, h: 0.45, fill: { color: "B8C2CC" }, line: { color: "B8C2CC" } });
    T(s, "1분기 요약", { x: 5.0, y: 1.2, w: 4.5, h: 0.35, fontSize: 14, bold: true, color: C.accent4 });
    card(s, 5.0, 1.55, 4.5, 1.9, HEX.lt2);
    T(s, [
      { text: "고객사별 매출 합계", options: { bullet: true, breakLine: true } },
      { text: "품목별 매출 합계", options: { bullet: true, breakLine: true } },
      { text: "총합", options: { bullet: true, breakLine: true } },
      { text: "계산에서 뺀 줄과 그 이유", options: { bullet: true } },
    ], { x: 5.25, y: 1.7, w: 4.1, h: 1.6, fontSize: 15, paraSpaceAfter: 6, valign: "middle" });
    card(s, 0.5, 3.75, 4.4, 1.05, "FBE3DD");
    T(s, [
      { text: "정답 숫자가 있다", options: { bold: true, color: RED, breakLine: true } },
      { text: "총합이 맞았는지 바로 알 수 있다", options: { fontSize: 13, color: C.accent4 } },
    ], { x: 0.75, y: 3.8, w: 4.0, h: 0.95, fontSize: 16, valign: "middle" });
    card(s, 5.1, 3.75, 4.4, 1.05, "FBE3DD");
    T(s, [
      { text: "데이터가 지저분하다", options: { bold: true, color: RED, breakLine: true } },
      { text: "실제 엑셀처럼 — 날짜 모양, 중복, 반품, 빈칸", options: { fontSize: 13, color: C.accent4 } },
    ], { x: 5.35, y: 3.8, w: 4.0, h: 0.95, fontSize: 16, valign: "middle" });
  }
  {
    const s = content("예제 파일 2개 — 복사해서 쓰기", S4,
      "실습 4에서 쓸 파일 두 개입니다. 복사해서 메모장에 붙여넣고 sales.csv, aliases.txt로 저장하면 됩니다. 채팅창에 바로 붙여넣어도 됩니다.\n" +
      "sales.csv는 1분기 판매 기록입니다. 일부러 지저분하게 만들었습니다. 어디가 지저분한지는 아직 말하지 않겠습니다.\n" +
      "aliases.txt는 고객사 이름 목록입니다. 한 줄에 '대표이름|별칭' 형식입니다. '한빛'은 '한빛중공업'의 별칭입니다.");
    T(s, "sales.csv (판매 기록)", { x: 0.5, y: 1.1, w: 6.2, h: 0.32, fontSize: 13, bold: true, color: C.accent4 });
    code(s,
      "날짜,고객사,품목,수량,단가,비고\n" +
      "2026-01-05,한빛중공업,KX-200,10,\"1,200,000\",\n" +
      "2026.1.12,누리전자,KX-200,5,1200000,\n" +
      "2026-01-20,한빛,KX-310,3,\"2,500,000\",\n" +
      "2026-02-03,누리전자,KX-310,2,2500000,\n" +
      "2026-02-03,누리전자,KX-310,2,2500000,\n" +
      "2026/02/17,한빛중공업,KX-200,-2,1200000,반품\n" +
      "2026-03-02,대성정밀,KX-200,8,\"1,150,000\",\n" +
      "2026-03-15,누리전자,KX-310,,2500000,수량 미정\n" +
      "2026-03-28,한빛중공업,KX-310,4,2500000,\n" +
      "2026-04-01,대성정밀,KX-200,6,1150000,",
      0.5, 1.42, 6.2, 3.3, 11);
    T(s, "aliases.txt (고객사 이름)", { x: 6.95, y: 1.1, w: 2.55, h: 0.32, fontSize: 13, bold: true, color: C.accent4 });
    code(s, "한빛중공업|한빛\n누리전자\n대성정밀", 6.95, 1.42, 2.55, 1.2, 12);
    T(s, "모든 회사·품목 이름은 가짜", { x: 6.95, y: 2.8, w: 2.55, h: 0.3, fontSize: 11, color: C.accent4 });
  }
  {
    const s = content("실습 4-1 — 이번에도 먼저 그냥 시켜보기", S4,
      "실습 4-1입니다. 실습 1과 똑같이 합니다. 새 대화에서 오른쪽 한 줄만 입력하고, sales.csv와 aliases.txt를 줍니다.\n" +
      "나온 결과에서 총합 숫자를 적어 두세요. 정답은 다음 장에서 공개합니다.\n" +
      "그다음 함정 체크 7개를 확인하고, 틀린 게 있으면 '고쳐줘'를 하면서 횟수를 셉니다.\n" +
      "(강사용: 약 15분)");
    practiceSteps(s, [
      ["4-1", "한 줄로 시키고 실행해 보기", ""],
      ["", "총합 숫자 적어 두기", ""],
      ["", "함정 체크 7개 확인", ""],
      ["", "'고쳐줘' 하며 횟수 세기", ""],
    ], 0.5, 1.2, 4.6, 0.72, C.accent2);
    T(s, "새 대화에 이 한 줄만", { x: 5.4, y: 1.2, w: 4.1, h: 0.35, fontSize: 14, bold: true, color: C.accent2 });
    code(s, "이 판매 기록으로 1분기\n고객사별·품목별 매출 합계를\n내는 도구를 만들어줘.\n\n(sales.csv, aliases.txt 붙여넣기)", 5.4, 1.6, 4.1, 1.95, 15);
    card(s, 5.4, 3.75, 4.1, 0.75, "FFF3DF", { line: HEX.accent3 });
    T(s, "나온 총합을 먼저 적어 두기 — 정답은 다음 장", { x: 5.6, y: 3.75, w: 3.7, h: 0.75, fontSize: 13, bold: true, valign: "middle" });
  }
  {
    const s = content("함정 체크 7개 — 정답 총합 47,300,000원", S4,
      "정답 공개입니다. 총합은 4,730만 원입니다. 한빛중공업은 2,710만 원입니다.\n" +
      "맞은 분? 틀렸다면 아래 7개 중 어디서 틀렸는지 찾아보세요.\n" +
      "1) 날짜 모양이 세 가지입니다. 하나만 읽으면 일부 줄이 사라집니다.\n" +
      "2) 단가에 쉼표가 있습니다. 숫자로 못 읽으면 에러가 나거나 빠집니다.\n" +
      "3) '한빛'과 '한빛중공업'이 따로 집계되면 안 됩니다.\n" +
      "4) 2월 3일 누리전자 줄이 똑같이 두 번 있습니다. 두 번 더하면 500만 원이 더 붙습니다.\n" +
      "5) 반품(수량 -2)은 매출에서 빠져야 합니다.\n" +
      "6) 수량이 빈 줄이 있습니다. 에러가 나거나 0으로 조용히 넘어가면 곤란합니다. 알려줘야 합니다.\n" +
      "7) 4월 판매가 섞여 있습니다. 1분기 합계에 들어가면 안 됩니다.\n" +
      "단, 4번과 5번은 회사마다 기준이 다를 수 있습니다. 오늘 정답은 '한 번만 센다', '매출에서 뺀다'로 정했습니다. 이게 다음 실습의 핵심입니다.");
    const traps = [
      ["1", "날짜 모양이 세 가지", "2026.1.12 · 2026/02/17"],
      ["2", "단가에 쉼표", "\"1,200,000\""],
      ["3", "별칭 '한빛'", "한빛중공업과 합쳐야"],
      ["4", "똑같은 줄이 두 번", "2월 3일 누리전자"],
      ["5", "반품 (수량 -2)", "매출에서 빠져야"],
      ["6", "수량이 빈 줄", "조용히 넘어가면 안 됨"],
      ["7", "4월 판매 섞임", "1분기에 넣으면 안 됨"],
    ];
    traps.forEach((t, i) => {
      const col = i < 4 ? 0 : 1, row = i < 4 ? i : i - 4;
      const x = 0.5 + col * 4.6, y = 1.15 + row * 0.8;
      card(s, x, y, 4.4, 0.7, HEX.lt2);
      s.addShape(pres.shapes.OVAL, { x: x + 0.15, y: y + 0.14, w: 0.42, h: 0.42, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 } });
      T(s, t[0], { x: x + 0.15, y: y + 0.14, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
      T(s, t[1], { x: x + 0.7, y, w: 2.0, h: 0.7, fontSize: 14, bold: true, valign: "middle" });
      T(s, t[2], { x: x + 2.65, y, w: 1.65, h: 0.7, fontSize: 11, color: C.accent4, valign: "middle" });
    });
    card(s, 5.1, 3.55, 4.4, 1.25, HEX.dk1);
    T(s, [
      { text: "정답", options: { fontSize: 13, color: "9FB0C0", breakLine: true } },
      { text: "총합 47,300,000원", options: { fontSize: 20, bold: true, color: "FFFFFF", breakLine: true } },
      { text: "한빛중공업 27,100,000원", options: { fontSize: 13, color: "D7EFEA" } },
    ], { x: 5.35, y: 3.6, w: 4.0, h: 1.15, valign: "middle" });
  }
  numbered(S4, "내 총합으로 함정 찾기 — 정답은 47,300,000원", [
    ["52,300,000원", "똑같은 줄을 두 번 셈 (함정 4)"],
    ["54,200,000원", "4월 판매가 들어감 (함정 7)"],
    ["49,700,000원", "반품 줄을 빼 버림 (함정 5)"],
    ["43,700,000원", "모양이 다른 날짜 2줄을 못 읽음 (함정 1)"],
    ["18,600,000원", "쉼표 있는 단가 줄이 빠짐 (함정 2)"],
    ["에러로 멈춤", "쉼표나 빈칸에서 멈춤 (함정 2, 6)"],
  ], "4-1에서 나온 총합이 정답과 다르면 이 표로 원인을 찾을 수 있습니다.\n" +
    "함정 하나만 걸렸을 때의 숫자입니다. 여러 개가 겹치면 숫자가 더 달라집니다. 예를 들어 중복과 4월이 둘 다 들어가면 59,200,000원입니다.\n" +
    "표에 없는 숫자가 나왔다면 AI에게 '총합이 47,300,000원이어야 해. 어느 줄 때문에 다른지 찾아줘'라고 해 보세요.",
    "여러 함정이 겹치면 숫자가 더 달라진다 — 예: 중복 + 4월 = 59,200,000원", HEX.accent2);
  {
    const s = content("사람이 정해야 하는 것 — 정답보다 '정해서 남기기'", S4,
      "함정 7개 중에는 AI가 혼자 정하면 안 되는 것이 있습니다.\n" +
      "똑같은 줄이 두 번 있으면 실수로 두 번 입력한 걸까요, 진짜 두 번 주문한 걸까요? 이건 데이터를 아는 사람만 답할 수 있습니다.\n" +
      "반품을 매출에서 뺄지, 따로 보여줄지도 회사 기준입니다.\n" +
      "그래서 AI-DLC의 요청정리 단계에서 AI가 이걸 물어보게 하고, 사람이 정하고, 요구사항 문서에 적습니다.\n" +
      "오른쪽은 오늘 정답 기준입니다. 다르게 정해도 괜찮습니다. 단, 문서에 적혀 있어야 합니다.");
    const head = { bold: true, color: C.background1, fill: { color: HEX.dk2 }, fontSize: 14, valign: "middle" };
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 13, valign: "middle" }, o) });
    s.addTable([
      [{ text: "AI가 물어봐야 할 질문", options: head }, { text: "오늘 정한 기준", options: head }],
      [c("똑같은 줄이 두 번이면?"), c("한 번만 센다 · '중복'으로 알린다")],
      [c("반품(수량이 마이너스)은?"), c("매출에서 뺀다")],
      [c("수량이 비어 있으면?"), c("계산에서 빼고 '수량 없음'으로 알린다")],
      [c("1분기가 아닌 날짜는?"), c("계산에서 빼고 '기간 밖'으로 알린다")],
      [c("'한빛'과 '한빛중공업'은?"), c("aliases.txt 목록대로 합친다")],
    ], { x: 0.5, y: 1.2, w: 9.0, colW: [4.0, 5.0], rowH: 0.5, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
    card(s, 0.5, 4.3, 9.0, 0.6, HEX.accent5);
    T(s, "다르게 정해도 된다 — 단, 요구사항 문서에 적혀 있어야 한다", { x: 0.8, y: 4.3, w: 8.4, h: 0.6, fontSize: 15, bold: true, color: C.accent1, valign: "middle" });
  }
  {
    const s = content("실습 4-2 — AI-DLC로 다시 만들기", S4,
      "실습 4-2입니다. 반드시 새 대화에서 시작합니다. 실습 2와 같은 방식입니다.\n" +
      "시작 규칙 4줄을 붙이고, '만들 것'만 오른쪽처럼 바꿉니다.\n" +
      "요청정리에서 AI가 앞 장의 질문 5개를 몇 개나 스스로 물어보는지 세어 보세요. 안 물어본 것은 내가 먼저 말해 줍니다.\n" +
      "테스트 단계에서는 다음 장의 필수 테스트 8개가 들어 있는지 확인합니다. 마지막에 총합이 47,300,000원인지 봅니다.\n" +
      "(강사용: 약 45분)");
    practiceSteps(s, [
      ["①", "요청정리 — AI 질문 수 세기", ""],
      ["②", "계획 — 체크리스트 확인", ""],
      ["③", "테스트 — 필수 8개 들어 있나", ""],
      ["④", "구현 — 총합 47,300,000원?", ""],
      ["⑤", "문서화 — 요구사항·사용법 저장", ""],
    ], 0.5, 1.2, 4.6, 0.68, C.accent1);
    T(s, "새 대화에 붙여넣을 문장", { x: 5.4, y: 1.2, w: 4.1, h: 0.35, fontSize: 14, bold: true, color: C.accent1 });
    code(s, "(시작 규칙 4줄)\n\n만들 것: 판매 기록 CSV를 읽어\n1분기 고객사별·품목별 매출 합계와\n총합을 내고, 계산에서 뺀 줄과\n이유를 보여주는 도구.\n\n(sales.csv, aliases.txt 붙여넣기)", 5.4, 1.6, 4.1, 2.55, 13);
    card(s, 5.4, 4.3, 4.1, 0.6, HEX.accent5);
    T(s, "AI가 질문 5개 중 몇 개를 물어보나?", { x: 5.6, y: 4.3, w: 3.7, h: 0.6, fontSize: 13, bold: true, color: C.accent1, valign: "middle" });
  }
  exampleDoc(S4, "4-2 요구사항 문서 예시", "requirements.md (예시)",
    "# 1분기 실적 정리기 요구사항\n\n" +
    "R1 날짜 세 형식을 모두 읽는다\n" +
    "   (2026-01-05 / 2026.1.12 / 2026/02/17)\n" +
    "R2 단가의 쉼표는 지우고 숫자로 읽는다\n" +
    "R3 별칭(한빛)은 대표 이름으로 합친다\n" +
    "R4 모든 칸이 같은 줄은 한 번만 센다\n" +
    "R5 반품(마이너스 수량)은 매출에서 뺀다\n" +
    "R6 수량이 비면 빼고 '수량 없음' 알림\n" +
    "R7 1~3월이 아니면 빼고 '기간 밖' 알림\n" +
    "R8 고객사별·품목별 합계, 총합,\n" +
    "   뺀 줄과 이유를 보여준다\n\n" +
    "완료 조건: 필수 테스트 8개 통과",
    "승인 전에 볼 점", ["함정 7개가 모두 규칙으로 들어갔나", "R4·R5는 내가 정한 기준인가", "뺀 줄과 이유를 보여주나 — 조용히 넘어가지 않기"],
    "4-2 요청정리가 끝나면 이런 문서가 나와야 합니다.\n" +
    "함정 7개가 모두 규칙으로 들어갔는지 확인하세요. 특히 R4 중복과 R5 반품은 AI가 정한 게 아니라 내가 답해서 정한 기준이어야 합니다.\n" +
    "R6, R7처럼 '빼고 알린다'가 중요합니다. 조용히 빼면 나중에 숫자가 왜 다른지 아무도 모릅니다.", 10);
  {
    const s = content("실습 4 필수 테스트 8개 — 이걸로 채점", S4,
      "테스트 단계에서 이 8개가 들어 있는지 확인하고, 빠졌으면 추가해 달라고 합니다.\n" +
      "구현이 끝나면 이 표로 채점합니다. 4-1에서 그냥 시켜서 만든 도구도 같은 표로 채점해 보세요.\n" +
      "8번이 최종 확인입니다. 전체 파일을 넣었을 때 총합 47,300,000원이 나와야 합니다.");
    const head = { bold: true, color: C.background1, fill: { color: HEX.dk2 }, fontSize: 13, valign: "middle" };
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 12, valign: "middle" }, o) });
    const rows = [
      ["1", "날짜 2026.1.12", "1월로 읽음"],
      ["2", "단가 \"1,200,000\"", "1200000으로 읽음"],
      ["3", "'한빛' 줄 + '한빛중공업' 줄", "한빛중공업 한 줄로 합침"],
      ["4", "똑같은 줄 두 번", "한 번만 · '중복' 알림"],
      ["5", "수량 -2 (반품)", "매출에서 뺌"],
      ["6", "수량 빈칸", "빼고 '수량 없음' 알림"],
      ["7", "날짜 2026-04-01", "빼고 '기간 밖' 알림"],
      ["8", "sales.csv 전체", "총합 47,300,000원"],
    ];
    s.addTable([
      [{ text: "#", options: Object.assign({ align: "center" }, head) }, { text: "입력", options: head }, { text: "기대 결과", options: head }, { text: "4-1", options: Object.assign({ align: "center" }, head) }, { text: "4-2", options: Object.assign({ align: "center" }, head) }],
      ...rows.map((r) => [c(r[0], { align: "center", bold: true }), c(r[1]), c(r[2]), c(""), c("")]),
    ], { x: 0.5, y: 1.15, w: 9.0, colW: [0.5, 3.3, 3.4, 0.9, 0.9], rowH: 0.4, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
  }
  tips(S4, "막혔을 때 — 실습 4", [
    ["총합이 정답과 다르다", "총합이 47,300,000원이어야 해.\n어느 줄 때문에 다른지 찾아줘."],
    ["파일을 읽다 에러가 난다", "에러 난 줄을 알려주고 그 줄을\n어떻게 할지 나에게 물어줘."],
    ["AI가 중복을 알아서 지웠다", "중복 처리는 내가 정할게.\n먼저 질문으로 물어봐줘."],
    ["결과 표가 길어서 보기 어렵다", "고객사별 합계와 총합만\n표 하나로 보여줘."],
  ], "실습 4에서 자주 막히는 상황입니다.\n" +
    "총합이 다르면 정답 숫자를 AI에게 알려주고 원인을 찾게 하면 됩니다.\n" +
    "AI가 중복이나 반품을 알아서 처리했다면, 결과가 맞더라도 '내가 정할게, 먼저 물어봐줘'라고 하세요. 기준을 사람이 정하는 게 이 실습의 핵심입니다.");
  {
    const s = content("실습 4-3 — 팀장님이 하나 더 요청했다", S4,
      "실습 4-3입니다. 4-2의 AI-DLC 대화에 이어서 오른쪽 문장을 붙여넣습니다.\n" +
      "요구사항: 월별 합계도 보여 달라. 요청정리부터 다시 하라고 했으니 AI가 질문할 수 있습니다. 예: '반품은 반품한 달에서 빼나요?' 직접 답하세요. 오늘 기준은 '반품한 달에서 뺀다'입니다.\n" +
      "기대 결과는 아래 상자입니다. 1월 2,550만 원, 2월 260만 원, 3월 1,920만 원. 세 개를 더하면 총합 4,730만 원과 같아야 합니다.\n" +
      "가장 중요한 것: 기존 테스트 1~8이 여전히 통과하는지 확인합니다.\n" +
      "여유가 있으면 4-1의 그냥 시키기 대화에도 같은 요청을 해서 비교해 보세요.\n" +
      "(강사용: 약 15분)");
    code(s, "요구사항이 추가됐어. 1월·2월·3월 월별 매출 합계도\n보여줘. ①요청정리부터 다시: 요구사항 문서에 추가하고,\n테스트를 추가하고, 구현한 뒤 기존 테스트와 새 테스트를\n모두 실행한 결과를 보여줘. 단계마다 내 승인을 받아줘.", 0.5, 1.15, 9.0, 1.5, 13);
    const months = [["1월", "25,500,000원"], ["2월", "2,600,000원"], ["3월", "19,200,000원"]];
    months.forEach((m, i) => {
      const x = 0.5 + i * 2.15;
      card(s, x, 2.9, 2.0, 1.15, HEX.lt2);
      T(s, m[0], { x, y: 2.95, w: 2.0, h: 0.4, fontSize: 14, bold: true, color: C.accent4, align: "center" });
      T(s, m[1], { x, y: 3.35, w: 2.0, h: 0.55, fontSize: 16, bold: true, color: C.accent1, align: "center", valign: "middle" });
    });
    T(s, "세 달을 더하면 47,300,000원", { x: 0.5, y: 4.2, w: 6.3, h: 0.4, fontSize: 13, color: C.accent4, align: "center" });
    card(s, 7.1, 2.9, 2.4, 1.7, "FFF3DF", { line: HEX.accent3 });
    T(s, [
      { text: "꼭 확인", options: { bold: true, color: C.accent2, breakLine: true } },
      { text: "기존 테스트 1~8이\n여전히 통과하나?", options: { bold: true } },
    ], { x: 7.25, y: 2.95, w: 2.1, h: 1.6, fontSize: 14, valign: "middle" });
  }
  {
    const s = content("실습 4-4 — 문서만으로 다시 만들기", S4,
      "실습 4-4입니다. 실습 3-2와 같은 방식인데, 예제가 어려워서 차이가 더 잘 보입니다.\n" +
      "1) 4-2, 4-3에서 만든 요구사항 문서와 사용법을 복사합니다.\n" +
      "2) 새 대화를 열고 문서만 붙여넣은 뒤 오른쪽 문장을 입력합니다. 이전 대화는 주지 않습니다.\n" +
      "3) 만들어진 도구를 필수 테스트 8개와 월별 합계로 채점합니다.\n" +
      "4) 숫자가 다르게 나왔다면 문서에 빠진 기준이 있는 겁니다. 예를 들어 '중복은 한 번만'이 문서에 없으면 새 AI는 두 번 더할 수 있습니다. 찾아서 문서에 보충합니다.\n" +
      "(강사용: 약 15분)");
    practiceSteps(s, [
      ["1", "내 요구사항·사용법 복사", ""],
      ["2", "새 대화에 붙여넣고 다시 만들기", ""],
      ["3", "필수 테스트 8개 + 월별 합계로 채점", ""],
      ["4", "숫자가 다르면 빠진 기준을 문서에 보충", ""],
    ], 0.5, 1.2, 5.0, 0.72, C.accent1);
    T(s, "새 대화에 붙여넣을 문장", { x: 5.8, y: 1.2, w: 3.7, h: 0.35, fontSize: 14, bold: true, color: C.accent1 });
    code(s, "(내 문서 붙여넣기)\n\n이 문서대로 도구를 만들어줘.\n문서에 없는 것은 추측하지 말고\n질문해줘.", 5.8, 1.6, 3.7, 1.85, 14);
    card(s, 5.8, 3.6, 3.7, 0.9, HEX.accent5);
    T(s, "숫자가 다르면 = 문서에 빠진 기준이 있다", { x: 6.0, y: 3.6, w: 3.3, h: 0.9, fontSize: 14, bold: true, color: C.accent1, valign: "middle" });
  }
  statement("어려울수록\n차이가 커진다", "쉬운 일은 그냥 시켜도 되지만, 숫자가 맞아야 하는 일은 질문과 테스트가 필요하다", S4,
    "[실습 4가 끝나고] 실습 1과 실습 4의 기록을 비교해 보세요.\n" +
    "쉬운 예제에서는 그냥 시켜도 꽤 잘 됐을 수 있습니다. 어려운 예제에서는 총합이 틀리거나, 맞더라도 왜 맞는지 설명하기 어렵습니다.\n" +
    "AI-DLC로 만든 쪽은 '중복은 한 번만', '반품은 뺀다' 같은 기준이 문서에 남아 있어서, 다음 분기에 다른 사람이 써도 같은 숫자가 나옵니다.\n" +
    "두세 분 이야기를 듣고 휴식합니다.", RED);

  // =========================== 블록 5 ===========================
  sectionSlide("05", "내 업무에 적용하기", "오늘 배운 방식을 내 일에", S5,
    "블록 5입니다. (강사용: 설명 약 10분 + 실습 약 45분) 오늘 배운 방식을 내 업무에 적용해 봅니다. 그 전에 어떤 업무에 AI-DLC가 맞는지 기준을 봅니다.");
  goals(S5, "블록 5에서 확인할 것", [
    ["내 업무 중 AI-DLC가 맞는 일 고르기", "반복 · 같이 씀 · 틀리면 곤란"],
    ["민감한 내용은 먼저 가리고 AI에 보내기", "오늘 만든 치환기 사용"],
    ["요청정리와 계획까지 직접 해 보기", "다음 시간에 이어서 테스트부터"],
  ], "블록 5에서 확인할 것 세 가지입니다.\n" +
    "첫째, 내 업무 중에서 AI-DLC가 맞는 일을 고릅니다.\n" +
    "둘째, 회사 이름이나 사람 이름 같은 민감한 내용은 오늘 만든 치환기로 먼저 가리고 AI에 보냅니다.\n" +
    "셋째, 요청정리와 계획까지만 직접 해 봅니다. 다음 시간에 테스트부터 이어서 합니다.", HEX.accent3);
  {
    const s = content("언제 그냥 시키고, 언제 AI-DLC를 쓸까", S5,
      "두 가지만 물어보면 됩니다.\n" +
      "가로축: 결과를 눈으로 바로 확인할 수 있나? 세로축: 한 번 쓰고 끝인가, 반복하거나 팀이 같이 쓰나?\n" +
      "왼쪽 아래(확인 쉬움 + 1회성): 그냥 시키세요. 메일 초안, 요약.\n" +
      "오른쪽 위(확인 어려움 + 반복·팀): AI-DLC. 오늘 예제, 보고서 자동화, 시험 데이터 처리.\n" +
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
    const s = content("우리 업무에 대어보기", S5,
      "어제 나온 업무들을 이 기준에 대어봤습니다.\n" +
      "분기마다 같은 엑셀 다시 채우기 — 반복이고, 숫자가 틀리면 곤란하고, 담당자가 바뀔 수 있습니다. AI-DLC로 '도구'를 만들 후보입니다. 한 번 만들어 두면 매번 AI를 부를 필요도 없습니다.\n" +
      "로그·패킷 분석 스크립트 — 반복해서 쓰고 결과 검증이 필요합니다. AI-DLC.\n" +
      "메일 초안, 회의록 요약 — 그냥 시키기로 충분합니다.\n" +
      "실습 5에서 여러분 업무 하나를 골라 직접 해 봅니다.");
    const rows = [
      ["분기마다 같은 엑셀 다시 채우기", "AI-DLC", "반복 · 숫자 틀리면 곤란 · 담당자 바뀜", HEX.accent1],
      ["로그·패킷 분석 스크립트", "AI-DLC", "반복 사용 · 결과 검증 필요", HEX.accent1],
      ["시험 결과 보고서 초안", "상황 따라", "형식은 반복, 내용은 사람이 확인", HEX.accent4],
      ["메일 초안 · 회의록 요약", "그냥 시키기", "1회성 · 눈으로 바로 확인", HEX.accent2],
    ];
    rows.forEach((r, i) => {
      const y = 1.25 + i * 0.85;
      card(s, 0.5, y, 9.0, 0.7, i % 2 ? HEX.lt1 : HEX.lt2);
      T(s, r[0], { x: 0.7, y, w: 3.9, h: 0.7, fontSize: 15, bold: true, valign: "middle" });
      card(s, 4.6, y + 0.15, 1.5, 0.4, r[3]);
      T(s, r[1], { x: 4.6, y: y + 0.15, w: 1.5, h: 0.4, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
      T(s, r[2], { x: 6.3, y, w: 3.1, h: 0.7, fontSize: 12, color: C.accent4, valign: "middle" });
    });
  }
  {
    const s = content("내 업무를 넣기 전에 — 보안 다시 보기", S5,
      "실습 5에서는 내 업무 설명을 AI에 넣습니다. 그 전에 오늘 만든 치환기로 먼저 가립니다. 어제 보안 질문에 대한 답이기도 합니다.\n" +
      "할 수 있는 것: 사전에 등록한 이름은 AI(클라우드)로 가지 않습니다. 실수로 그냥 붙여넣는 사고를 줄여줍니다.\n" +
      "한계: 1) 사전에 없는 단어는 못 막습니다. 실습 3의 '박영희'처럼요. 2) 매핑표는 여전히 민감 데이터입니다. 내 PC에만, 회사 보안 폴더에 둡니다. 3) 이름을 숨겨도 문맥으로 추정될 수 있습니다.\n" +
      "결론: 회사 보안 정책을 대체하는 게 아니라 실수를 줄이는 보조 도구입니다. 무엇을 올려도 되는지는 회사 보안 기준이 최종 판단합니다.");
    card(s, 0.5, 1.2, 4.35, 2.6, HEX.accent5);
    await iconCircle(s, "FaCheckCircle", 0.75, 1.4, 0.55, HEX.accent1, "FFFFFF");
    T(s, "할 수 있는 것", { x: 1.45, y: 1.4, w: 3.2, h: 0.55, fontSize: 17, bold: true, color: C.accent1, valign: "middle" });
    T(s, bullets(["사전에 등록한 이름은 AI로 가지 않음", "붙여넣기 실수를 줄여줌", "답변은 내 PC에서 원복"]), { x: 0.8, y: 2.1, w: 3.9, h: 1.6, fontSize: 14 });
    card(s, 5.15, 1.2, 4.35, 2.6, HEX.accent6);
    await iconCircle(s, "FaExclamationTriangle", 5.4, 1.4, 0.55, HEX.accent2, "FFFFFF");
    T(s, "한계", { x: 6.1, y: 1.4, w: 3.2, h: 0.55, fontSize: 17, bold: true, color: C.accent2, valign: "middle" });
    T(s, bullets(["사전에 없는 단어는 못 막음 (박영희)", "매핑표는 여전히 민감 → 내 PC에만", "문맥으로 추정될 수 있음"]), { x: 5.45, y: 2.1, w: 3.9, h: 1.6, fontSize: 14 });
    card(s, 0.5, 4.05, 9.0, 0.8, HEX.dk1);
    T(s, "보안 정책을 대체하지 않는다 — 실수를 줄이는 보조 도구", { x: 0.8, y: 4.05, w: 8.4, h: 0.8, fontSize: 17, bold: true, color: C.background1, valign: "middle" });
  }
  await compare(S5, "내 업무 고르는 법 — 좋은 후보와 피할 것",
    ["이번엔 피하기", ["한 번 하고 끝나는 일", "눈으로 바로 확인되는 일 (메일 초안)", "너무 큰 일 (시스템 전체)", "가리지 않은 회사 자료 그대로"]],
    ["좋은 후보", ["매주·매달 반복하는 일", "숫자나 형식이 맞아야 하는 일", "다른 사람에게 넘겨줄 수 있는 일", "말로 몇 분 안에 설명되는 크기"]],
    "내 업무를 고를 때 기준입니다.\n" +
    "한 번 하고 끝나는 일, 눈으로 바로 확인되는 일은 그냥 시키기로 충분합니다.\n" +
    "너무 큰 일도 피하세요. 업무 전체가 아니라 그 안의 한 단계를 고르면 됩니다. 예를 들어 '보고서 작성' 전체가 아니라 '엑셀에서 불합격 품목만 뽑기'.\n" +
    "매주 반복하고, 숫자가 맞아야 하고, 다른 사람에게 넘겨줄 수 있는 일이 좋은 후보입니다.",
    "작게 시작하기 — 업무 전체가 아니라 그 안의 한 단계");
  exampleDoc(S5, "업무 설명 쓰는 법 — 예시", "치환기로 가린 업무 설명 (예시)",
    "만들 것: 매주 [고객사1]에서 받는 시험 결과\n" +
    "엑셀을 읽어서 불합격 품목만 골라\n" +
    "[사람1] 책임에게 보낼 요약표를 만드는 도구.\n\n" +
    "지금 하는 방법:\n" +
    "- 엑셀을 열어 '판정' 열을 걸러서 복사\n" +
    "- 품목별로 개수를 세서 메일에 붙여넣기\n" +
    "- 매주 30분 정도 걸림\n\n" +
    "원하는 결과:\n" +
    "- 불합격 품목 목록과 품목별 개수\n" +
    "- 지난주와 비교한 변화",
    "이렇게 쓰기", ["무엇을 만들지 한 문장", "지금 어떻게 하는지", "원하는 결과", "회사·사람 이름은 코드로"],
    "실습 5에서 '만들 것'에 쓸 업무 설명 예시입니다.\n" +
    "세 가지만 쓰면 됩니다. 무엇을 만들지 한 문장, 지금은 어떻게 하는지, 원하는 결과.\n" +
    "완벽하게 쓸 필요는 없습니다. 이 정도만 있으면 AI가 요청정리 질문을 시작할 수 있습니다. 빠진 건 AI가 물어봅니다.\n" +
    "회사 이름과 사람 이름은 치환기로 [고객사1], [사람1]처럼 바꾼 뒤에 붙여넣습니다.");
  {
    const s = content("실습 5 — 내 업무에 AI-DLC 1~2단계", S5,
      "실습 5입니다. 45분.\n" +
      "5-1 (5분): 반복되거나 같이 쓰거나 틀리면 곤란한 업무 하나를 고릅니다. 방금 본 기준에서 'AI-DLC' 칸에 들어가는 일이면 좋습니다.\n" +
      "5-2 (10분): 내 업무용 민감어 목록을 만들고, 업무 설명을 오늘 만든 치환기로 바꿉니다. AI에는 바뀐 글만 보냅니다.\n" +
      "5-3 (25분): 새 대화에 시작 규칙을 붙이고 '만들 것'에 내 업무를 씁니다. 오늘은 요청정리와 계획, 테스트 표 3개까지만 합니다.\n" +
      "5-4 (5분): 새 대화를 열고 requirements.md만 붙여넣은 뒤 '이 문서만 보고 무엇을 만드는지 설명해줘'라고 합니다. AI 설명이 내 생각과 다르면 그 부분이 문서에 빠진 부분입니다.");
    practiceSteps(s, [
      ["5-1", "내 업무 하나 고르기", ""],
      ["5-2", "치환기로 민감어 먼저 가리기", ""],
      ["5-3", "요청정리·계획·테스트 3개", ""],
      ["5-4", "AI에게 문서만 주고 설명시키기", ""],
    ], 0.5, 1.2, 4.6, 0.72, C.accent3);
    T(s, "5-3에 붙여넣을 문장", { x: 5.4, y: 1.2, w: 4.1, h: 0.35, fontSize: 14, bold: true, color: C.accent1 });
    code(s, "(시작 규칙 4줄)\n\n만들 것: (치환기로 바꾼 업무 설명)\n오늘은 ①요청정리와 ②계획까지만\n진행하고, 테스트 표는 3개만\n만들어줘.", 5.4, 1.6, 4.1, 2.1, 13);
    card(s, 5.4, 3.85, 4.1, 0.65, HEX.accent6);
    T(s, "AI에는 치환기로 바꾼 글만 보낸다", { x: 5.6, y: 3.85, w: 3.7, h: 0.65, fontSize: 14, bold: true, color: C.accent2, valign: "middle" });
  }

  // =========================== 블록 6 (코드 이어받기) ===========================
  const NAVY = "2B3A4A";
  sectionSlide("06", "남이 만든 코드 이어받기", "코드가 이미 있을 때의 AI-DLC", S6,
    "마지막 블록입니다. 가장 어렵습니다.\n" +
    "지금까지는 없는 걸 새로 만들었습니다. 그런데 실제로는 이미 있는 코드를 고치는 일이 훨씬 많습니다. 퇴사한 선배가 남긴 코드, 문서도 없는 코드요.\n" +
    "이번에는 그런 코드를 이어받아서 기능을 추가합니다.\n" +
    "(강사용: 설명 약 10분 + 실습 약 80분 — 6-1 약 15분, 6-2 약 45분, 6-3 약 20분)");
  goals(S6, "블록 6에서 확인할 것", [
    ["이미 있는 코드를 고칠 때 먼저 이해하기", "⓪ 코드 이해 — 아직 고치지 않는다"],
    ["에러가 안 나는 문제 찾기", "불량이 합격으로 나가는 문제"],
    ["고친 뒤 바뀌는 결과를 알리기", "변경 내역 쓰기"],
  ], "블록 6에서 확인할 것 세 가지입니다.\n" +
    "첫째, 이미 있는 코드를 고칠 때는 고치기 전에 먼저 이해합니다. 이걸 ⓪ 코드 이해 단계라고 부릅니다.\n" +
    "둘째, 에러가 나지 않는 문제를 찾습니다. 에러가 나면 누구나 알지만, 에러 없이 틀린 결과를 내는 문제는 찾기 어렵습니다.\n" +
    "셋째, 고치면 예전 결과가 바뀝니다. 그걸 팀에 알리는 변경 내역을 씁니다.", NAVY);
  {
    const s = content("상황 — 선배가 남긴 시험 판정기", S6,
      "상황 설명입니다.\n" +
      "센서 드리프트 시험 로그를 읽어서 축별로 합격, 불합격을 판정하는 짧은 파이썬 코드가 있습니다. 선배가 만들고 퇴사했습니다. 문서는 없습니다.\n" +
      "팀장님이 기능을 추가해 달라고 합니다. 축별 평균값도 보여주고, 세 축을 합친 전체 판정도 보여주고, 오류 난 줄이 몇 개인지도 알려 달라.\n" +
      "그런데 이 코드에는 문제가 몇 개 숨어 있습니다. 몇 개인지는 아직 말하지 않겠습니다.\n" +
      "코드를 읽을 줄 몰라도 괜찮습니다. 코드를 읽는 건 AI가 합니다. 우리는 AI에게 무엇을 시키고 무엇을 확인할지만 정하면 됩니다.");
    card(s, 0.5, 1.2, 4.35, 2.3, HEX.lt2);
    await iconCircle(s, "FaFileCode", 0.75, 1.4, 0.65, NAVY, "FFFFFF");
    T(s, "지금 있는 것", { x: 1.55, y: 1.4, w: 3.1, h: 0.65, fontSize: 17, bold: true, valign: "middle" });
    T(s, bullets(["시험 로그 → 축별 PASS / FAIL", "선배가 만들고 퇴사", "문서 없음 · 테스트 없음"]), { x: 0.8, y: 2.2, w: 3.9, h: 1.2, fontSize: 14 });
    card(s, 5.15, 1.2, 4.35, 2.3, HEX.accent5);
    await iconCircle(s, "FaUserTie", 5.4, 1.4, 0.65, HEX.accent1, "FFFFFF");
    T(s, "팀장님 요청", { x: 6.2, y: 1.4, w: 3.1, h: 0.65, fontSize: 17, bold: true, color: C.accent1, valign: "middle" });
    T(s, bullets(["축별 평균값도 보여주기", "전체 판정 (세 축 모두 PASS면 PASS)", "오류 난 줄이 몇 개인지"]), { x: 5.45, y: 2.2, w: 3.9, h: 1.2, fontSize: 14 });
    card(s, 0.5, 3.8, 9.0, 1.0, "FFF3DF", { line: HEX.accent3 });
    T(s, [
      { text: "이 코드에는 문제가 몇 개 숨어 있다", options: { bold: true, breakLine: true } },
      { text: "코드를 못 읽어도 괜찮다 — 읽는 건 AI, 무엇을 시키고 확인할지는 사람", options: { fontSize: 13, color: C.accent4 } },
    ], { x: 0.8, y: 3.85, w: 8.4, h: 0.9, fontSize: 16, valign: "middle" });
  }
  {
    const s = content("예제 파일 2개 — 복사해서 쓰기", S6,
      "drift_check.py가 선배가 남긴 코드입니다. drift_log.csv는 시험 로그입니다. 축(X, Y, Z)마다 드리프트 값이 있습니다.\n" +
      "합격 기준은 0.50 이하입니다. 규격서에 '0.50 이하 합격'이라고 적혀 있다고 생각하세요.\n" +
      "두 파일 모두 복사해서 채팅창에 붙여넣으면 됩니다.\n" +
      "[강사용 정답 — 아직 말하지 않기] 숨은 문제는 4개입니다. ① 마이너스 값이 플러스 값을 지워서 Y축이 합격으로 나옴 ② 평균이 딱 0.50이면 불합격으로 나옴(규격은 이하 합격) ③ 소문자 x를 다른 축으로 셈 ④ ERR 줄에서 프로그램이 멈춤.");
    T(s, "drift_check.py (선배가 남긴 코드)", { x: 0.5, y: 1.05, w: 5.9, h: 0.32, fontSize: 13, bold: true, color: C.accent4 });
    code(s,
      "import sys\n" +
      "LIMIT = 0.5  # 합격 기준 (deg/h)\n\n" +
      "def load(path):\n" +
      "    data = {}\n" +
      "    for line in open(path, encoding=\"utf-8\").readlines()[1:]:\n" +
      "        t, axis, v = line.strip().split(\",\")\n" +
      "        data.setdefault(axis, []).append(float(v))\n" +
      "    return data\n" +
      "def judge(data):\n" +
      "    result = {}\n" +
      "    for axis, vals in data.items():\n" +
      "        avg = sum(vals) / len(vals)\n" +
      "        result[axis] = \"PASS\" if avg < LIMIT else \"FAIL\"\n" +
      "    return result\n" +
      "if __name__ == \"__main__\":\n" +
      "    r = judge(load(sys.argv[1]))\n" +
      "    for axis in r:\n" +
      "        print(axis, r[axis])",
      0.5, 1.37, 5.9, 3.75, 9);
    T(s, "drift_log.csv (시험 로그)", { x: 6.65, y: 1.05, w: 2.85, h: 0.32, fontSize: 13, bold: true, color: C.accent4 });
    code(s,
      "시각,축,값\n09:00,X,0.30\n09:00,Y,0.90\n09:00,Z,0.50\n09:10,X,0.42\n09:10,Y,-0.85\n09:10,Z,0.50\n09:20,X,0.38\n09:20,Y,0.80\n09:20,Z,ERR\n09:30,x,0.36\n09:30,Y,-0.90\n09:30,Z,0.50\n09:40,X,0.35\n09:40,Z,0.50",
      6.65, 1.37, 2.85, 3.75, 9);
  }
  {
    const s = content("실습 6-1 — 이번에도 먼저 그냥 시켜보기", S6,
      "실습 6-1입니다. 새 대화에서 오른쪽 문장과 두 파일을 붙여넣습니다.\n" +
      "결과로 나온 축별 판정(X, Y, Z 각각 PASS인지 FAIL인지)과 전체 판정을 적어 두세요.\n" +
      "AI가 원래 코드의 문제를 스스로 말해 주었나요? 말해 주었다면 몇 개였는지 적어 두세요.\n" +
      "(강사용: 약 15분. 대부분 ERR 줄 문제만 고치고 기능을 추가합니다. Y축이 PASS로 나오면 숨은 문제가 그대로 남은 것입니다.)");
    practiceSteps(s, [
      ["6-1", "한 줄로 시키고 실행해 보기", ""],
      ["", "축별 판정 · 전체 판정 적어 두기", ""],
      ["", "AI가 말해 준 문제 개수 적기", ""],
    ], 0.5, 1.2, 4.6, 0.72, C.accent2);
    T(s, "새 대화에 이 문장만", { x: 5.4, y: 1.2, w: 4.1, h: 0.35, fontSize: 14, bold: true, color: C.accent2 });
    code(s, "이 코드에 기능을 추가해줘.\n축별 평균값과 전체 판정,\n오류 난 줄 개수도 보여줘.\n\n(drift_check.py, drift_log.csv\n붙여넣기)", 5.4, 1.6, 4.1, 2.1, 15);
    card(s, 5.4, 3.85, 4.1, 0.65, "FFF3DF", { line: HEX.accent3 });
    T(s, "Y축 결과를 꼭 적어 두기", { x: 5.6, y: 3.85, w: 3.7, h: 0.65, fontSize: 13, bold: true, valign: "middle" });
  }
  {
    const s = content("코드가 있으면 단계가 하나 더 — ⓪ 코드 이해", S6,
      "코드가 이미 있을 때 AI-DLC는 단계가 하나 더 붙습니다. ⓪ 코드 이해입니다.\n" +
      "고치기 전에 AI에게 코드를 읽게 하고, '지금 이 코드가 어떻게 동작하는지'와 '이상해 보이는 점'을 문서로 쓰게 합니다. 이때 코드는 절대 고치지 말라고 합니다.\n" +
      "사람은 그 문서를 읽고 확인합니다. 코드를 못 읽어도 '마이너스 값은 어떻게 처리돼?' 같은 질문은 할 수 있습니다.\n" +
      "왜 필요할까요? 이상한 점이 버그인지, 일부러 그렇게 만든 건지는 AI가 모릅니다. 사람이 정해야 합니다.\n" +
      "그다음은 지금까지 해 온 ①~⑤와 같습니다.");
    card(s, 0.5, 1.15, 1.6, 0.62, HEX.accent3);
    s.addShape(pres.shapes.OVAL, { x: 0.6, y: 1.25, w: 0.42, h: 0.42, fill: { color: "FFFFFF" }, line: { color: "FFFFFF" } });
    T(s, "0", { x: 0.6, y: 1.25, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: C.accent3, align: "center", valign: "middle" });
    T(s, "코드 이해", { x: 1.1, y: 1.15, w: 1.0, h: 0.62, fontSize: 14, bold: true, color: C.background1, valign: "middle" });
    const st = ["요청정리", "계획", "테스트", "구현", "문서화"];
    st.forEach((l, i) => {
      const x = 2.2 + i * 1.47;
      card(s, x, 1.15, 1.37, 0.62, HEX.accent1);
      T(s, (i + 1) + "  " + l, { x, y: 1.15, w: 1.37, h: 0.62, fontSize: 13, bold: true, color: C.background1, align: "center", valign: "middle" });
    });
    card(s, 0.5, 2.05, 4.35, 2.75, "FFF3DF", { line: HEX.accent3 });
    T(s, [
      { text: "⓪에서 AI가 하는 일", options: { bold: true, color: C.text1, breakLine: true } },
      { text: "코드를 읽고 문서로 정리", options: { bullet: true, breakLine: true } },
      { text: "지금 어떻게 동작하는지", options: { bullet: true, breakLine: true } },
      { text: "이상해 보이는 점", options: { bullet: true, breakLine: true } },
      { text: "코드는 아직 고치지 않는다", options: { bullet: true, bold: true } },
    ], { x: 0.75, y: 2.2, w: 3.9, h: 2.5, fontSize: 15, paraSpaceAfter: 6 });
    card(s, 5.15, 2.05, 4.35, 2.75, HEX.lt2);
    T(s, [
      { text: "사람이 하는 일", options: { bold: true, breakLine: true } },
      { text: "문서를 읽고 질문하기", options: { bullet: true, breakLine: true } },
      { text: "이상한 점이 버그인지, 일부러인지 정하기", options: { bullet: true, breakLine: true } },
      { text: "코드를 못 읽어도 할 수 있다", options: { bullet: true, color: C.accent1, bold: true } },
    ], { x: 5.4, y: 2.2, w: 3.9, h: 2.5, fontSize: 15, paraSpaceAfter: 6 });
  }
  exampleDoc(S6, "⓪ 코드 이해 문서 예시 — 이런 게 나오면 성공", "코드 이해 문서 (예시)",
    "# drift_check.py 지금 동작\n\n" +
    "## 하는 일\n" +
    "- 로그 파일을 읽어 축별로 값을 모은다\n" +
    "- 축별 평균이 0.5보다 작으면 PASS\n\n" +
    "## 입력 / 출력\n" +
    "- 입력: 시각,축,값 (첫 줄은 제목)\n" +
    "- 출력: 축 이름과 PASS / FAIL\n\n" +
    "## 이상해 보이는 점\n" +
    "1. 마이너스 값을 그대로 더한다\n" +
    "2. '작으면' 합격 — 딱 0.5는 불합격\n" +
    "3. 축 이름 대소문자를 구분한다\n" +
    "4. 숫자가 아닌 값에서 멈춘다\n" +
    "5. 값이 없는 축이면 0으로 나눈다",
    "볼 점", ["코드를 고치지 않았나", "'이상해 보이는 점'이 있나", "몇 개 찾았나 (숨은 문제 4개)", "버그인지는 내가 정한다"],
    "⓪ 코드 이해가 끝나면 이런 문서가 나와야 합니다.\n" +
    "가장 중요한 건 '이상해 보이는 점'입니다. 숨은 문제 4개를 몇 개나 찾았는지 세어 보세요. 이 예시는 5번처럼 덤으로 하나 더 찾았습니다.\n" +
    "AI가 코드를 이미 고쳐 버렸다면 '아직 고치지 마, 원래 코드 기준으로 정리해줘'라고 하세요.\n" +
    "이상한 점이 버그인지 아닌지는 이 다음 ①요청정리에서 내가 정합니다.", 10);
  numbered(S6, "코드를 몰라도 할 수 있는 질문", [
    ["마이너스 값은 어떻게 처리돼?", "→ 숨은 문제 1"],
    ["기준값과 딱 같으면 합격이야, 불합격이야?", "→ 숨은 문제 2"],
    ["축 이름을 소문자로 쓰면?", "→ 숨은 문제 3"],
    ["숫자가 아닌 값이 들어오면?", "→ 숨은 문제 4"],
    ["값이 하나도 없는 축이 있으면?", "→ 0으로 나누기"],
    ["틀린 결과를 내는 경우를 예로 들어줘", "만능 질문"],
  ], "코드를 못 읽어도 이런 질문은 할 수 있습니다.\n" +
    "공통점이 있습니다. 전부 '만약 ~이면 어떻게 돼?'입니다. 이상한 입력을 상상해서 물어보는 겁니다.\n" +
    "마지막 질문은 만능입니다. '이 코드가 틀린 결과를 내는 경우를 예로 들어줘.' 어떤 코드에도 쓸 수 있습니다.",
    "'만약 ~이면 어떻게 돼?'가 가장 좋은 질문이다");
  {
    const s = content("실습 6-2 — AI-DLC로 고치기", S6,
      "실습 6-2입니다. 반드시 새 대화에서 시작합니다.\n" +
      "시작 규칙 4줄을 붙이고, 오른쪽 문장을 붙입니다. ⓪ 코드 이해부터 시작합니다.\n" +
      "⓪이 끝나면 AI가 찾은 '이상해 보이는 점'이 몇 개인지 세어 보세요. 숨은 문제는 모두 4개입니다. 다 찾았나요? 못 찾은 게 있으면 다음 장의 정답을 보기 전에 내가 질문해서 찾아봅니다. 예: '마이너스 값은 어떻게 처리돼?', '딱 0.50이면?'\n" +
      "①~⑤는 지금까지와 같습니다. 테스트 단계에서 필수 테스트 8개가 들어 있는지 확인합니다.\n" +
      "(강사용: 약 45분)");
    practiceSteps(s, [
      ["⓪", "코드 이해 — 수상한 점 몇 개?", ""],
      ["①", "요청정리 — 버그인지 사람이 정하기", ""],
      ["②", "계획 — 체크리스트 확인", ""],
      ["③", "테스트 — 필수 8개 들어 있나", ""],
      ["④⑤", "구현 · 문서화", ""],
    ], 0.5, 1.2, 4.6, 0.68, C.accent1);
    T(s, "새 대화에 붙여넣을 문장", { x: 5.4, y: 1.2, w: 4.1, h: 0.35, fontSize: 14, bold: true, color: C.accent1 });
    code(s, "(시작 규칙 4줄)\n\n⓪ 먼저 아래 코드를 읽고, 고치지 말고\n지금 어떻게 동작하는지와 이상해\n보이는 점을 문서로 정리해줘.\n\n만들 것: 축별 평균값, 전체 판정,\n오류 줄 개수를 보여주도록 고치기.\n\n(drift_check.py, drift_log.csv)", 5.4, 1.6, 4.1, 2.75, 12);
    card(s, 5.4, 4.45, 4.1, 0.5, HEX.accent5);
    T(s, "⓪에서는 코드를 고치지 않는다", { x: 5.6, y: 4.45, w: 3.7, h: 0.5, fontSize: 13, bold: true, color: C.accent1, valign: "middle" });
  }
  tips(S6, "막혔을 때 — 실습 6", [
    ["⓪에서 AI가 코드를 고쳐 버렸다", "아직 고치지 마. 원래 코드 기준으로\n지금 동작만 문서로 정리해줘."],
    ["AI 설명이 너무 어렵다", "코드를 모르는 사람도 알게\n예시 숫자로 설명해줘."],
    ["AI가 이상한 점을 못 찾았다", "이 코드가 틀린 결과를 내는\n입력 예시를 3개 찾아줘."],
    ["어디까지 고쳐야 할지 모르겠다", "고칠 후보를 목록으로 주고\n하나씩 내 승인을 받아줘."],
  ], "실습 6에서 자주 막히는 상황입니다.\n" +
    "AI는 고치는 걸 좋아해서 ⓪에서도 코드를 고쳐 버리는 경우가 많습니다. 아직 고치지 말라고 다시 말하면 됩니다.\n" +
    "설명이 어려우면 '예시 숫자로 설명해줘'가 효과적입니다. 예를 들어 Y축 값 네 개를 넣으면 어떻게 계산되는지 보여달라고 하면 됩니다.");
  {
    const s = content("숨어 있던 문제 4개 — 정답 공개", S6,
      "정답 공개입니다. 숨은 문제는 4개였습니다.\n" +
      "① 가장 위험합니다. Y축 값은 0.90, -0.85, 0.80, -0.90입니다. 크기로 보면 0.86으로 불합격인데, 그냥 더하면 플러스와 마이너스가 서로 지워져서 거의 0이 되고 합격이 나옵니다. 불량품이 합격으로 나가는 겁니다.\n" +
      "② Z축은 평균이 딱 0.50입니다. 규격은 '0.50 이하 합격'인데 코드는 '0.50보다 작아야 합격'이라 불합격이 나옵니다.\n" +
      "③ 소문자 x를 다른 축으로 따로 셉니다.\n" +
      "④ ERR 줄에서 프로그램이 멈춥니다. 이건 실행하면 바로 보여서 그냥 시키기에서도 고쳐집니다.\n" +
      "①~③은 에러가 안 납니다. 그래서 그냥 시키면 그대로 남습니다. 코드를 먼저 이해하는 단계가 필요한 이유입니다.\n" +
      "6-1에서 Y축이 PASS로 나온 분은 ①이 그대로 남은 겁니다.");
    const traps = [
      ["1", "마이너스가 플러스를 지움", "Y축 불합격이 합격으로", true],
      ["2", "딱 0.50이면 불합격", "규격은 '이하 합격'", false],
      ["3", "소문자 x를 다른 축으로", "x와 X가 따로 집계", false],
      ["4", "ERR 줄에서 멈춤", "실행하면 바로 보임", false],
    ];
    traps.forEach((t, i) => {
      const y = 1.15 + i * 0.8;
      card(s, 0.5, y, 4.9, 0.7, t[3] ? HEX.accent6 : HEX.lt2, t[3] ? { line: HEX.accent2, lineW: 1.5 } : {});
      s.addShape(pres.shapes.OVAL, { x: 0.65, y: y + 0.14, w: 0.42, h: 0.42, fill: { color: HEX.accent2 }, line: { color: HEX.accent2 } });
      T(s, t[0], { x: 0.65, y: y + 0.14, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: C.background1, align: "center", valign: "middle" });
      T(s, t[1], { x: 1.2, y, w: 2.35, h: 0.7, fontSize: 13, bold: true, valign: "middle" });
      T(s, t[2], { x: 3.55, y, w: 1.8, h: 0.7, fontSize: 11, color: C.accent4, valign: "middle" });
    });
    const head = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: HEX.dk1 }, fontSize: 13, align: "center", valign: "middle" } });
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 13, align: "center", valign: "middle" }, o) });
    s.addTable([
      [head("축"), head("평균"), head("정답"), head("원래 코드")],
      [c("X", { bold: true }), c("0.362"), c("PASS", { color: C.accent1, bold: true }), c("PASS + x 따로")],
      [c("Y", { bold: true }), c("0.863"), c("FAIL", { color: C.accent2, bold: true }), c("PASS", { color: C.accent2 })],
      [c("Z", { bold: true }), c("0.500"), c("PASS", { color: C.accent1, bold: true }), c("FAIL", { color: C.accent2 })],
      [c("전체", { bold: true }), c(""), c("FAIL", { color: C.accent2, bold: true }), c("")],
      [c("오류 줄", { bold: true }), c(""), c("1개", { bold: true }), c("멈춤", { color: C.accent2 })],
    ], { x: 5.6, y: 1.15, w: 3.9, colW: [0.7, 0.75, 0.85, 1.6], rowH: 0.5, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
    T(s, "①~③은 에러가 안 나서 그냥 시키면 그대로 남는다", { x: 0.5, y: 4.4, w: 9.0, h: 0.4, fontSize: 14, bold: true, color: C.accent2 });
  }
  {
    const s = content("사람이 정해야 하는 것 — 버그일까, 일부러일까", S6,
      "⓪에서 AI가 이상한 점을 찾아도, 그게 버그인지 일부러 그렇게 만든 건지는 AI가 모릅니다.\n" +
      "예를 들어 마이너스 값을 그대로 더한 건 선배의 실수일 수도 있고, 어떤 이유가 있었을 수도 있습니다. 드리프트는 크기가 중요하니 절대값으로 보는 게 맞다고 오늘은 정했습니다.\n" +
      "오른쪽은 오늘 정답 기준입니다.\n" +
      "그리고 중요한 것: 고치면 예전 결과가 바뀝니다. 지난번에 합격이었던 시험이 불합격으로 바뀔 수 있습니다. 그래서 '고쳐도 되는지'도 사람이 승인합니다. 이게 6-3입니다.");
    const head = { bold: true, color: C.background1, fill: { color: HEX.dk2 }, fontSize: 14, valign: "middle" };
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 13, valign: "middle" }, o) });
    s.addTable([
      [{ text: "AI가 찾은 이상한 점", options: head }, { text: "오늘 정한 기준", options: head }],
      [c("마이너스 값을 그대로 더한다"), c("절대값(크기)으로 평균을 낸다")],
      [c("딱 0.50이면 불합격"), c("규격서대로 '0.50 이하'면 합격")],
      [c("소문자 x를 다른 축으로 센다"), c("대소문자 구분 없이 같은 축")],
      [c("ERR 줄에서 멈춘다"), c("빼고, 오류 줄 개수를 알린다")],
    ], { x: 0.5, y: 1.2, w: 9.0, colW: [4.3, 4.7], rowH: 0.5, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
    card(s, 0.5, 3.95, 9.0, 0.85, HEX.dk1);
    T(s, [
      { text: "고치면 예전 결과가 바뀐다", options: { bold: true, color: "FFFFFF", breakLine: true } },
      { text: "지난번 합격이 불합격으로 — 고쳐도 되는지도 사람이 승인", options: { fontSize: 13, color: "D7EFEA" } },
    ], { x: 0.8, y: 3.95, w: 8.4, h: 0.85, fontSize: 16, valign: "middle" });
  }
  {
    const s = content("실습 6 필수 테스트 8개 — 이걸로 채점", S6,
      "테스트 단계에서 이 8개가 들어 있는지 확인하고, 빠졌으면 추가해 달라고 합니다.\n" +
      "1~4번이 숨은 문제를 잡는 테스트입니다. 8번은 전체 파일로 확인하는 최종 테스트입니다.\n" +
      "6-1에서 그냥 시켜서 고친 코드도 같은 표로 채점해 보세요.");
    const head = { bold: true, color: C.background1, fill: { color: HEX.dk2 }, fontSize: 13, valign: "middle" };
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 12, valign: "middle" }, o) });
    const rows = [
      ["1", "Y: 0.9, -0.9", "FAIL (크기 평균 0.9)"],
      ["2", "Z: 0.5, 0.5", "PASS (딱 0.50은 합격)"],
      ["3", "x: 0.3 + X: 0.3", "X 한 축으로 합침"],
      ["4", "Z: ERR, 0.1", "ERR 빼고 · 오류 줄 1개"],
      ["5", "끝에 빈 줄", "그냥 넘어감 (오류 아님)"],
      ["6", "X PASS + Y FAIL", "전체 FAIL"],
      ["7", "값이 하나도 없는 축", "'데이터 없음' (멈추지 않음)"],
      ["8", "drift_log.csv 전체", "X PASS · Y FAIL · Z PASS · 전체 FAIL · 오류 1개"],
    ];
    s.addTable([
      [{ text: "#", options: Object.assign({ align: "center" }, head) }, { text: "입력", options: head }, { text: "기대 결과", options: head }, { text: "6-1", options: Object.assign({ align: "center" }, head) }, { text: "6-2", options: Object.assign({ align: "center" }, head) }],
      ...rows.map((r) => [c(r[0], { align: "center", bold: true }), c(r[1]), c(r[2]), c(""), c("")]),
    ], { x: 0.5, y: 1.15, w: 9.0, colW: [0.5, 2.6, 4.1, 0.9, 0.9], rowH: 0.4, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
  }
  {
    const s = content("실습 6-3 — 바뀐 결과를 팀에 알리기", S6,
      "실습 6-3입니다. 6-2 대화에 이어서 오른쪽 문장을 붙여넣습니다.\n" +
      "코드를 고치면 예전 결과가 바뀝니다. 이번 예제에서는 Y축이 합격에서 불합격으로, Z축이 불합격에서 합격으로 바뀝니다. 지난달 시험도 다시 보면 판정이 달라질 수 있습니다.\n" +
      "그래서 무엇이 바뀌었고, 왜 바뀌었고, 어떤 결과가 달라지는지 정리한 '변경 내역'을 AI에게 쓰게 합니다.\n" +
      "변경 내역을 읽고 내가 팀장님이라면 승인할지 생각해 보세요. 빠진 내용이 있으면 추가해 달라고 합니다.\n" +
      "여유가 있으면 마지막으로 실습 3-2처럼 새 대화에 문서만 주고 다시 만들어서 테스트 8개로 채점해 보세요.\n" +
      "(강사용: 약 20분)");
    practiceSteps(s, [
      ["6-3", "변경 내역 쓰게 하기", ""],
      ["", "내가 팀장님이라면 승인할까?", ""],
      ["", "빠진 내용 추가 요청", ""],
      ["+", "여유 있으면: 문서만으로 다시 만들기", ""],
    ], 0.5, 1.2, 4.6, 0.72, C.accent1);
    T(s, "대화에 이어서 붙여넣을 문장", { x: 5.4, y: 1.2, w: 4.1, h: 0.35, fontSize: 14, bold: true, color: C.accent1 });
    code(s, "이번 수정으로 예전과 결과가\n달라지는 경우를 정리해서\n변경 내역을 써줘.\n바뀐 점 · 바뀐 이유 · 결과가\n달라지는 예시를 넣어줘.", 5.4, 1.6, 4.1, 2.0, 14);
    card(s, 5.4, 3.75, 4.1, 0.75, HEX.accent6);
    T(s, "Y축: 합격 → 불합격 · Z축: 불합격 → 합격", { x: 5.6, y: 3.75, w: 3.7, h: 0.75, fontSize: 13, bold: true, color: C.accent2, valign: "middle" });
  }
  exampleDoc(S6, "변경 내역 예시 — 6-3에서 이런 게 나오면 성공", "변경 내역 (예시)",
    "# drift_check.py 변경 내역\n\n" +
    "## 바뀐 점\n" +
    "1. 평균을 절대값(크기)으로 계산\n" +
    "2. 0.50 '이하'면 합격 (규격서 기준)\n" +
    "3. 축 이름 대소문자 구분 안 함\n" +
    "4. ERR 줄은 빼고 개수를 알림\n" +
    "5. 축별 평균값 · 전체 판정 추가\n\n" +
    "## 결과가 달라지는 예\n" +
    "- Y축 (0.90, -0.85, 0.80, -0.90)\n" +
    "  예전 PASS → 지금 FAIL\n" +
    "- Z축 (평균 딱 0.50)\n" +
    "  예전 FAIL → 지금 PASS\n\n" +
    "## 확인 필요\n" +
    "- 지난 시험 결과를 다시 판정할지",
    "볼 점", ["바뀐 점 · 이유 · 예시가 있나", "예전 → 지금이 보이나", "'확인 필요'가 있나", "내가 팀장님이면 승인할까"],
    "6-3에서 이런 변경 내역이 나오면 잘 된 겁니다.\n" +
    "바뀐 점만 있으면 부족합니다. 결과가 어떻게 달라지는지 예시가 있어야 팀이 이해합니다. 예전 PASS가 지금 FAIL로 바뀌는 것처럼요.\n" +
    "'확인 필요'도 중요합니다. 지난 시험 결과를 다시 판정할지는 팀이 정할 일입니다. AI가 알아서 정하면 안 됩니다.", 10);
  statement("코드가 있으면,\n고치기 전에 먼저 이해한다", "에러가 안 나는 문제는 그냥 시키면 그대로 남는다", S6,
    "[실습 6이 끝나고] 오늘 마지막 실습이었습니다.\n" +
    "실습 6-1에서 숨은 문제를 몇 개 찾았는지, 6-2에서는 몇 개 찾았는지 비교해 보세요.\n" +
    "에러가 나는 문제는 그냥 시켜도 고쳐집니다. 에러가 안 나는 문제, 특히 불량이 합격으로 나가는 문제는 코드를 먼저 이해하고 사람이 기준을 정해야 잡힙니다.\n" +
    "두세 분 이야기를 듣고 마무리로 넘어갑니다.", C.text1);

  // =========================== 마무리 ===========================
  pres.addSection({ title: S7 });
  numbered(S7, "오늘 실습 6개 — 한 줄씩 정리", [
    ["실습 1  그냥 시키기", "겉으로 잘 돼도 함정이 숨는다"],
    ["실습 2  AI-DLC", "AI가 먼저 묻게 하면 함정이 처음에 보인다"],
    ["실습 3  바뀌면 · 이어받기", "테스트 표와 문서가 있으면 안 망가진다"],
    ["실습 4  어려운 예제", "어려울수록 차이가 커진다"],
    ["실습 5  내 업무", "작게 골라 요청정리부터"],
    ["실습 6  코드 이어받기", "고치기 전에 먼저 이해한다"],
  ], "오늘 한 실습 여섯 개를 한 줄씩 정리했습니다.\n" +
    "하나씩 읽어 드리고, 기록표로 넘어가서 몇 분의 결과를 들어 봅니다.");
  {
    const s = content("결과 공유 — 기록표", S7,
      "마무리입니다. 두세 분이 자기 기록을 공유합니다.\n" +
      "마지막 질문이 제일 중요합니다. '다음에 또 쓴다면 어느 쪽? 이유는?' 정답은 없습니다. 일의 성격에 따라 답이 다를 겁니다.");
    const head = (t, color) => ({ text: t, options: { bold: true, color: C.background1, fill: { color }, fontSize: 14, align: "center", valign: "middle" } });
    const c = (t, o = {}) => ({ text: t, options: Object.assign({ fontSize: 13, valign: "middle" }, o) });
    const rows = ["걸린 시간", "AI가 나에게 한 질문 수", "'고쳐줘' 요청 횟수", "필수 테스트 통과 (8개 중)", "문서만으로 다시 만든 결과", "어려운 예제: 총합이 맞았나?", "코드 이어받기: 숨은 문제 몇 개 찾았나?", "다음에 또 쓴다면? 이유는?"];
    s.addTable([
      [head("항목", HEX.dk2), head("그냥 시키기", HEX.accent2), head("AI-DLC", HEX.accent1)],
      ...rows.map((r, i) => [c(r, { bold: i === 7 }), c(i === 4 ? "넘겨줄 문서 없음" : "", { color: C.accent4 }), c("")]),
    ], { x: 0.5, y: 1.2, w: 9.0, colW: [4.2, 2.4, 2.4], rowH: 0.42, border: { type: "solid", color: "D5DCE2", pt: 0.75 } });
  }
  {
    const s = content("어제 질문 다시 — 로컬 LLM과 토큰 비용", S7,
      "시간이 되면 짧게 답합니다. 어제 로컬 LLM과 비용 질문에 대해 AI-DLC 관점에서 세 가지입니다.\n" +
      "1) 테스트 표는 모델 비교의 공정한 기준이 됩니다. 같은 요구사항과 같은 테스트 표를 상용 모델과 로컬 모델에 똑같이 주고 몇 개 통과하는지 보면, 감이 아니라 숫자로 판단할 수 있습니다.\n" +
      "2) 문서가 남으면 모델을 바꿔도 이어서 할 수 있습니다. 실습 3-2에서 해 본 것과 같습니다.\n" +
      "3) 결과를 도구로 남기면 매번 AI를 부르지 않습니다. 오늘 만든 치환기도 한 번 만들면 AI 없이 돌아갑니다.\n" +
      "로컬 LLM을 도입하라 말라는 답이 아니라, 판단하는 방법을 드리는 겁니다.");
    const items = [
      ["FaBalanceScale", "테스트 표 = 모델 비교 기준", "같은 요구사항·테스트를 상용과 로컬에 똑같이 주고 통과 수 비교"],
      ["FaExchangeAlt", "문서가 남으면 모델을 바꿔도 된다", "실습 3-2처럼 문서만으로 다시 만들 수 있다"],
      ["FaCogs", "결과를 도구로 남기면 AI를 덜 부른다", "한 번 만든 도구는 AI 없이 반복 실행 → 토큰 비용 절감"],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 1.2 + i * 1.2;
      card(s, 0.5, y, 9.0, 1.05, i % 2 ? HEX.lt1 : HEX.lt2);
      await iconCircle(s, items[i][0], 0.7, y + 0.18, 0.7, HEX.accent1, "FFFFFF");
      T(s, items[i][1], { x: 1.65, y: y + 0.1, w: 7.7, h: 0.42, fontSize: 16, bold: true });
      T(s, items[i][2], { x: 1.65, y: y + 0.52, w: 7.7, h: 0.45, fontSize: 13, color: C.accent4 });
    }
  }
  numbered(S7, "자주 묻는 질문", [
    ["매번 AI-DLC로 해야 하나요?", "아니요 — 반복·공유·틀리면 곤란한 일만"],
    ["시간이 더 오래 걸리지 않나요?", "처음엔 길다. 고치는 시간이 줄어든다"],
    ["코드를 몰라도 되나요?", "질문하고 승인하는 건 코드 없이 가능"],
    ["다른 AI에서도 되나요?", "시작 규칙은 어느 채팅 AI에서든 쓸 수 있다"],
    ["회사 자료를 넣어도 되나요?", "치환 후 입력 · 회사 보안 기준이 우선"],
  ], "오늘 실습하면서 자주 나올 질문들입니다.\n" +
    "매번 AI-DLC를 쓸 필요는 없습니다. 블록 5에서 본 기준대로, 반복하거나 같이 쓰거나 틀리면 곤란한 일에만 씁니다.\n" +
    "처음에는 질문과 승인 때문에 오래 걸립니다. 대신 '고쳐줘'를 반복하는 시간과, 나중에 틀린 걸 발견하는 비용이 줄어듭니다.\n" +
    "시작 규칙은 특정 AI 전용이 아닙니다. 어느 채팅 AI에서든 붙여넣어 쓸 수 있습니다.\n" +
    "회사 자료는 치환기로 가린 뒤에 넣고, 무엇을 넣어도 되는지는 회사 보안 기준이 최종 판단합니다.");
  {
    const s = content("팀 공통 기준 — 초안 5줄", S7,
      "팀이 같이 쓸 수 있는 기준 초안입니다. 오늘 실습한 내용을 다섯 줄로 줄였습니다.\n" +
      "정답이 아니라 출발점입니다. 오늘 해보시고 '이건 우리 팀에 안 맞는다' 싶은 줄은 고쳐 주세요.");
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
    T(s, "정답이 아니라 출발점 — 우리 팀에 맞게 고치기", { x: 0.5, y: 4.85, w: 9.0, h: 0.3, fontSize: 12, color: C.accent4 });
  }
  {
    const s = content("오늘 정리 · 다음 시간까지", S7,
      "오늘 정리입니다. 세 줄만 기억하세요.\n" +
      "1) AI는 묻지 않으면 추측한다. 그래서 먼저 물어보게 한다.\n" +
      "2) 단계마다 사람이 승인하고, 결정은 문서로 남긴다.\n" +
      "3) 믿지 말고 테스트 표로 확인한다.\n" +
      "다음 시간까지: 실습 5에서 만든 내 업무 requirements.md를 다듬어 오세요. 다음 시간에 그걸로 3단계부터 진행합니다.");
    const lines = [
      ["FaQuestionCircle", "AI는 묻지 않으면 추측한다", "그래서 먼저 물어보게 한다"],
      ["FaUserCheck", "단계마다 사람이 승인한다", "결정은 대화창이 아니라 문서로"],
      ["FaVial", "믿지 말고 확인한다", "'입력 → 기대 결과' 표"],
    ];
    for (let i = 0; i < 3; i++) {
      const y = 1.2 + i * 0.95;
      await iconCircle(s, lines[i][0], 0.6, y, 0.7, HEX.accent1, "FFFFFF");
      T(s, lines[i][1], { x: 1.55, y: y + 0.0, w: 7.9, h: 0.4, fontSize: 18, bold: true });
      T(s, lines[i][2], { x: 1.55, y: y + 0.4, w: 7.9, h: 0.32, fontSize: 13, color: C.accent4 });
    }
    card(s, 0.5, 4.1, 9.0, 0.75, HEX.dk1);
    T(s, "다음 시간까지: 내 업무 요구사항 문서를 다듬어 오기", { x: 0.8, y: 4.1, w: 8.4, h: 0.75, fontSize: 15, bold: true, color: C.background1, valign: "middle" });
  }
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})().catch((e) => { console.error(e); process.exit(1); });
