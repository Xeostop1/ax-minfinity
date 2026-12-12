"""0단계: 엑셀 주간보고(과제별 파일, 주차별 시트) → 표준 Markdown(converted/*.md).

과제마다 엑셀 양식이 다름(표 형식 / 구역 블록 형식 / 한 칸에 여러 줄).
양식을 알아보고 모두 같은 Markdown 형식으로 바꿈. 각 항목 끝에 원본 위치를 남김.
  예) - [진행 60%] 센서 데이터 수집 모듈 개발 (원본 PRJ-A-weekly.xlsx#1주차!B10)
엑셀을 읽으려면 openpyxl 필요: pip install openpyxl
"""
import re

from openpyxl import load_workbook

from common import CONVERTED, REPORTS

META_KEYS = {
    "name": ["과제명", "사업명"],
    "code": ["과제 코드", "과제번호"],
    "week": ["주차", "보고기간"],
    "author": ["작성", "작성자"],
}
SECTION_ALIASES = {
    "result": ["금주 실적", "금주 진행 사항", "금주 진행", "이번 주 실적"],
    "plan": ["차주 계획", "다음 주 계획"],
    "issue": ["이슈·리스크", "이슈", "리스크"],
}
HEADER_WORDS = {"구분", "업무 내용", "상태", "진행률(%)", "비고", "추진내용", "진척"}
SECTION_TITLES = {"result": "금주 실적", "plan": "차주 계획", "issue": "이슈·리스크"}
TABLE_START = 8  # 1~7행은 제목·안내·기본 정보


def text(v):
    return "" if v is None else str(v).strip()


def section_of(label):
    label = label.lstrip("■").strip()
    for key, names in SECTION_ALIASES.items():
        if label in names:
            return key
    return None


def is_label(line):
    """항목이 아니라 구역 제목·머리글인 글자인지. 검증 단계에서도 씀."""
    return section_of(line) is not None or line.strip() in HEADER_WORDS


def read_meta(ws):
    meta = {}
    for r in range(1, TABLE_START):
        label, value = text(ws.cell(r, 1).value), text(ws.cell(r, 2).value)
        for key, names in META_KEYS.items():
            if label in names:
                meta[key] = value
    return meta


def tag(status, pct):
    """상태·진척 칸 값 → [완료], [진행 60%] 같은 표준 태그."""
    status, pct = text(status), text(pct)
    m = re.fullmatch(r"(\d{1,3})\s*%?", status)
    if m:  # B 양식: 진척 칸에 '70%'만 적음 → 진행 70%
        return f"[진행 {m.group(1)}%] "
    if not status:
        return ""
    return f"[{status} {pct}%] " if pct else f"[{status}] "


def rows(ws):
    for r in range(TABLE_START, ws.max_row + 1):
        yield r, [text(ws.cell(r, c).value) for c in range(1, 6)]


def read_table(ws, name):
    """A 양식: 구분 | 업무 내용 | 상태 | 진행률(%) | 비고"""
    items = []
    for r, (sec, title, status, pct, note) in rows(ws):
        key = section_of(sec)
        if key is None or not title:
            continue
        body = title + (f" — {note}" if note else "")
        items.append((key, (tag(status, pct) if key == "result" else "") + body, f"{name}!B{r}"))
    return items


def read_blocks(ws, name):
    """B 양식: '■ 금주 실적' 같은 구역 제목 아래에 항목을 나열. 진척 칸에 완료/70%/지연."""
    items, key = [], None
    for r, (a, b, c, *_rest) in rows(ws):
        if a.startswith("■"):
            key = section_of(a)
            continue
        if not a or a in HEADER_WORDS or key is None:
            continue
        body = a + (f" — {c}" if c else "")
        items.append((key, (tag(b, "") if key == "result" else "") + body, f"{name}!A{r}"))
    return items


def read_cells(ws, name):
    """C 양식: A열 구역 이름, B열 한 칸에 여러 줄."""
    items = []
    for r, (a, b, *_rest) in rows(ws):
        key = section_of(a)
        if key is None:
            continue
        for i, line in enumerate(b.splitlines(), start=1):
            if line.strip():
                items.append((key, line.strip(), f"{name}!B{r}:{i}"))
    return items


def detect(ws):
    first = text(ws.cell(TABLE_START, 1).value)
    if first == "구분":
        return read_table
    if first.startswith("■"):
        return read_blocks
    return read_cells


def to_markdown(meta, items, source_file):
    m = re.search(r"(\d{4})-(\d{2}) (\d)주차", meta["week"])
    lines = [f"# 주간보고 — {meta['name']}", "",
             f"- 과제 코드: {meta['code']}", f"- 주차: {meta['week']}", f"- 작성: {meta['author']}",
             f"- 원본 파일: reports/{source_file}", ""]
    for key, title in SECTION_TITLES.items():
        lines.append(f"## {title}")
        lines += [f"- {body} (원본 {source_file}#{ref})" for k, body, ref in items if k == key]
        lines.append("")
    name = f"{meta['code'].replace('PRJ-', '')}-{m.group(1)}-{m.group(2)}-W{m.group(3)}.md"
    return name, "\n".join(lines)


def main():
    CONVERTED.mkdir(exist_ok=True)
    for old in CONVERTED.glob("*.md"):
        old.unlink()
    count = 0
    for path in sorted(REPORTS.glob("*.xlsx")):
        wb = load_workbook(path)
        for ws in wb.worksheets:
            items = detect(ws)(ws, ws.title)
            fname, md = to_markdown(read_meta(ws), items, path.name)
            (CONVERTED / fname).write_text(md, encoding="utf-8")
            count += 1
    print(f"[convert] 엑셀 시트 {count}개 → converted/*.md")


if __name__ == "__main__":
    main()
