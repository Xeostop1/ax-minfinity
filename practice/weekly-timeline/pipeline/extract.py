"""1단계: 표준 Markdown(converted/*.md) → 항목 목록(output/items.json).

각 항목에 엑셀 원본 위치(파일#시트!셀)를 남겨 추적성을 확보함.
"""
import re

from common import CONVERTED, OUTPUT, save_json

SECTION_ALIASES = {
    "result": ["금주 실적", "금주 진행 사항", "금주 진행", "이번 주 실적"],
    "plan": ["차주 계획", "다음 주 계획"],
    "issue": ["이슈·리스크", "이슈", "리스크"],
}
SOURCE_RE = re.compile(r"\s*\(원본 ([^()]+)\)$")
TAG_RE = re.compile(r"^\[(완료|진행|지연|이월|보류)(?:\s*(\d{1,3})%)?\]\s*")
KEYWORDS = [("완료", "완료"), ("넘김", "이월"), ("이월", "이월"), ("연기", "이월"), ("지연", "지연")]


def section_of(heading: str):
    h = heading.strip()
    for key, names in SECTION_ALIASES.items():
        if h in names:
            return key
    return None


def parse_status(text: str):
    """[태그]가 있으면 태그로, 없으면 키워드로 상태를 추정. 못 정하면 '확인 필요'."""
    m = TAG_RE.match(text)
    if m:
        status = m.group(1)
        pct = int(m.group(2)) if m.group(2) else None
        return status, pct, text[m.end():].strip(), "tag"
    for word, status in KEYWORDS:
        if word in text:
            return status, None, text, "keyword"
    return "확인 필요", None, text, "none"


def parse_report(path):
    lines = path.read_text(encoding="utf-8").splitlines()
    meta = {}
    items, unknown_sections = [], []
    section = None
    in_body = False
    for no, line in enumerate(lines, start=1):
        if line.startswith("# "):
            meta["project_name"] = line[2:].split("—", 1)[-1].strip()
        elif line.startswith("## "):
            in_body = True
            section = section_of(line[3:])
            if section is None:
                unknown_sections.append({"line": no, "heading": line[3:].strip()})
        elif line.startswith("- ") and not in_body:
            if "과제 코드:" in line:
                meta["project"] = line.split(":", 1)[1].strip()
            elif "주차:" in line:
                m = re.search(r"(\d{4})-(\d{2}) (\d)주차", line)
                meta["week"] = f"{m.group(1)}-{m.group(2)}-W{m.group(3)}"
                meta["week_label"] = line.split(":", 1)[1].strip()
        elif line.startswith("- ") and section:
            text = line[2:].strip()
            m = SOURCE_RE.search(text)
            source = m.group(1) if m else f"converted/{path.name}:{no}"
            text = text[:m.start()].strip() if m else text
            item = {"section": section, "raw": text, "source": source}
            if section == "result":
                status, pct, body, how = parse_status(text)
                item.update(status=status, percent=pct, status_from=how)
            else:
                body = text
            title, _, note = body.partition(" — ")
            item.update(title=title.strip(), note=note.strip())
            if section == "issue" and title.strip() == "없음":
                continue
            items.append(item)
    for it in items:
        it.update(project=meta["project"], week=meta["week"])
    return meta, items, unknown_sections


def main():
    reports, all_items = [], []
    for path in sorted(CONVERTED.glob("*.md")):
        meta, items, unknown = parse_report(path)
        reports.append({"file": f"converted/{path.name}", **meta, "unknown_sections": unknown})
        all_items.extend(items)
    save_json(OUTPUT / "items.json", {"reports": reports, "items": all_items})
    print(f"[extract] 보고서 {len(reports)}건 → 항목 {len(all_items)}개")


if __name__ == "__main__":
    main()
