// 공통 디자인 시스템: 테마, 레이아웃, 반복 요소(사람 확인 지점 마름모, 코드 상자 등)
const pptxgen = require("pptxgenjs");

const THEME = {
  name: "AIDLC Graphite Teal",
  headFontFace: "Noto Sans KR",
  bodyFontFace: "Noto Sans KR",
  colors: {
    dk1: "1F2A30", // graphite — 본문 글자, 어두운 배경
    lt1: "FFFFFF",
    dk2: "0F4C4A", // deep teal
    lt2: "EEF3F2", // mist — 연한 바탕
    accent1: "0F7C7A", // teal — 주 강조
    accent2: "E89A2C", // amber — 사람 확인 지점 전용
    accent3: "5B6B73", // slate — 보조 글자
    accent4: "D5E3E0", // 연한 청록 회색 — 선·칸
    accent5: "C2410C", // 실패
    accent6: "2F7D4F", // 통과
    hlink: "0F7C7A",
    folHlink: "5B6B73",
  },
};
const HEX = THEME.colors;
const W = 13.333;
const H = 7.5;
const MONO = "Courier New";

function makePres({ title, footer }) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = title;
  pres.author = "AX 컨설팅";
  const C = pres.SchemeColor;

  pres.defineSlideMaster({
    title: "COVER",
    background: { color: C.text1 },
    objects: [
      { placeholder: { options: { name: "kicker", type: "body", x: 0.8, y: 1.2, w: 7.2, h: 0.45, fontSize: 15, bold: true, color: C.accent2, margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.75, w: 7.4, h: 1.8, fontSize: 40, bold: true, align: "left", color: C.background1, valign: "top", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.8, w: 7.2, h: 1.0, fontSize: 18, color: C.accent4, valign: "top", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "DIVIDER",
    background: { color: C.text2 },
    objects: [
      { placeholder: { options: { name: "kicker", type: "body", x: 0.8, y: 1.0, w: 5.2, h: 0.6, fontSize: 22, bold: true, color: C.accent2, margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.6, w: 5.4, h: 1.7, fontSize: 36, bold: true, align: "left", color: C.background1, valign: "top", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: 12.3, y: 6.95, w: 0.6, h: 0.3, fontSize: 10, color: C.accent4, align: "right" },
  });
  pres.defineSlideMaster({
    title: "CONTENT",
    background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: "kicker", type: "body", x: 0.6, y: 0.38, w: 12.1, h: 0.36, fontSize: 13, bold: true, color: C.accent1, margin: 0 }, text: "" } },
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.74, w: 12.1, h: 0.75, fontSize: 30, bold: true, align: "left", color: C.text1, valign: "top", margin: 0 }, text: "" } },
      { text: { text: footer, options: { x: 0.6, y: 7.02, w: 9, h: 0.28, fontSize: 10, color: C.accent3, margin: 0 } } },
    ],
    slideNumber: { x: 12.1, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent3, align: "right" },
  });
  return { pres, C };
}

// ── 반복 요소 ──────────────────────────────────────────────
// 사람 확인 지점: 호박색 마름모 + 체크
function gate(pres, slide, x, y, size = 0.42) {
  const C = pres.SchemeColor;
  slide.addShape(pres.shapes.DIAMOND, { x, y, w: size, h: size, fill: { color: C.accent2 }, line: { color: C.accent2 }, objectName: "사람 확인 지점" });
  slide.addText("✓", { x, y, w: size, h: size, fontSize: Math.round(size * 30), bold: true, color: C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
}

function codeBox(pres, slide, x, y, w, h, text, { fontSize = 12, title } = {}) {
  const C = pres.SchemeColor;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.06, fill: { color: C.text1 }, line: { color: C.text1 }, objectName: "코드 상자" });
  let top = y + 0.12;
  if (title) {
    slide.addText(title, { x: x + 0.2, y: top, w: w - 0.4, h: 0.3, fontSize: 11, bold: true, color: C.accent2, margin: 0, isTextBox: true });
    top += 0.34;
  }
  const runs = Array.isArray(text) ? text : [{ text }];
  slide.addText(runs.map((r, i) => ({ text: r.text, options: { breakLine: i < runs.length - 1, color: r.color || C.background2, bold: !!r.bold } })), {
    x: x + 0.2, y: top, w: w - 0.4, h: y + h - top - 0.1, fontFace: MONO, fontSize, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 0,
  });
}

// 번호 원
function numDot(pres, slide, x, y, n, { size = 0.42, fill, color } = {}) {
  const C = pres.SchemeColor;
  slide.addShape(pres.shapes.OVAL, { x, y, w: size, h: size, fill: { color: fill || C.accent1 }, line: { color: fill || C.accent1 } });
  slide.addText(String(n), { x, y, w: size, h: size, fontSize: Math.round(size * 34), bold: true, color: color || C.background1, align: "center", valign: "middle", margin: 0, isTextBox: true });
}

function card(pres, slide, x, y, w, h, { fill, line } = {}) {
  const C = pres.SchemeColor;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: fill || C.background2 }, line: { color: line || fill || C.background2 } });
}

function bullets(items, opts = {}) {
  return items.map((t, i) => {
    const base = { bullet: { indent: 16 }, breakLine: i < items.length - 1, paraSpaceAfter: opts.gap ?? 6 };
    if (typeof t === "string") return { text: t, options: base };
    return { text: t.text, options: { ...base, ...t.options } };
  });
}

// 표 스타일 헬퍼: rows[0] = 머리행
function table(pres, slide, rows, { x, y, w, colW, fontSize = 13, rowH, headFill, firstColBold = true } = {}) {
  const C = pres.SchemeColor;
  const data = rows.map((r, ri) =>
    r.map((cell, ci) => {
      const isHead = ri === 0;
      const o = typeof cell === "object" && cell !== null && cell.text !== undefined ? cell : { text: String(cell) };
      return {
        text: o.text,
        options: {
          bold: isHead || (firstColBold && ci === 0) || o.bold,
          color: isHead ? C.background1 : o.color || C.text1,
          fill: { color: isHead ? headFill || C.text2 : o.fill || (ri % 2 === 0 ? C.background2 : C.background1) },
          fontSize: isHead ? fontSize - 1 : fontSize,
          valign: "middle",
          margin: [4, 8, 4, 8],
          fontFace: o.mono ? MONO : undefined,
          align: o.align,
        },
      };
    })
  );
  slide.addTable(data, { x, y, w, colW, rowH, border: { type: "solid", pt: 0.75, color: HEX.accent4 }, autoPage: false });
}

module.exports = { pptxgen, THEME, HEX, W, H, MONO, makePres, gate, codeBox, numDot, card, bullets, table };
