"""3단계: 결과를 엑셀 원본과 대조해 검증 보고서 생성(output/verification.md).

변환·추출 코드와 별개로 엑셀을 다시 읽어, 항목이 빠졌는지 확인함.
사람이 확인해야 할 것을 모아 보여줌. 추출 누락·미연결 항목이 있으면 종료 코드 1.
"""
import re
import sys

import convert
from common import OUTPUT, REPORTS, load_json
from xlsx_reader import col_letter, read_workbook

REF_RE = re.compile(r"^(.+)#(.+)!([A-Z]+)(\d+)(?::(\d+))?$")


def source_units():
    """엑셀에서 항목이 있어야 할 자리 모으기. 한 행 = 항목 하나, 여러 줄 칸은 줄마다 하나."""
    units = {}
    for path in sorted(REPORTS.glob("*.xlsx")):
        for ws in read_workbook(path):
            for r in range(convert.TABLE_START, ws.max_row + 1):
                cells = [(f"{col_letter(c)}{r}", convert.text(ws.value(r, c)))
                         for c in range(1, ws.max_col + 1) if convert.text(ws.value(r, c))]
                multi = [(coord, v) for coord, v in cells if "\n" in v]
                if multi:
                    for coord, v in multi:
                        for i, line in enumerate(v.splitlines(), start=1):
                            line = line.strip()
                            if line and line != "없음" and not convert.is_label(line):
                                units[(path.name, ws.title, r, i)] = f"{path.name}#{ws.title}!{coord}:{i} — {line}"
                    continue
                real = [(coord, v) for coord, v in cells if v != "없음" and not convert.is_label(v)]
                if real:
                    coord, v = real[0]
                    units[(path.name, ws.title, r)] = f"{path.name}#{ws.title}!{coord} — {v}"
    return units


def unit_of(source, units):
    m = REF_RE.match(source)
    if not m:
        return None
    file, sheet, _col, row, idx = m.groups()
    key = (file, sheet, int(row))
    if key in units or idx is None:
        return key
    return (file, sheet, int(row), int(idx))


def main():
    items = load_json(OUTPUT / "items.json")
    timeline = load_json(OUTPUT / "timeline.json")
    units = source_units()
    extracted = {unit_of(it["source"], units) for it in items["items"]}
    out, fail = ["# 검증 보고서", ""], False

    out += ["## 1. 추출 누락 (엑셀 원본에는 있는데 결과에 없음)", ""]
    missing = [label for key, label in units.items() if key not in extracted]
    out += [f"- {m}" for m in missing] or ["- 없음"]
    fail |= bool(missing)

    out += ["", "## 2. 업무에 연결되지 않은 항목", ""]
    out += [f"- {u['project']} {u['week']}: {u['text']} ({u['source']})" for u in timeline["unlinked"]] or ["- 없음"]
    fail |= bool(timeline["unlinked"])

    checks = {"누락 의심": [], "확인 필요": [], "진척 없음": [], "신규": [], "병합 항목": [], "지연": []}
    for p in timeline["projects"]:
        for t in p["tasks"]:
            for wk, c in t["cells"].items():
                src = c["evidence"][0]["source"] if c["evidence"] else ""
                line = f"- {t['id']} {t['name']} / {wk} — {src}"
                if c["status"] in checks:
                    checks[c["status"]].append(line)
                for f in c["flags"]:
                    checks[f].append(line)
    titles = {
        "누락 의심": "지난주 계획에 있었는데 이번 주 보고에 없음",
        "확인 필요": "상태를 원문에서 정할 수 없음",
        "진척 없음": "진행률이 지난주와 같음",
        "신규": "계획 없이 시작된 업무",
        "병합 항목": "한 문장에 여러 업무가 합쳐짐",
        "지연": "지연 보고",
    }
    for n, (k, rows) in enumerate(checks.items(), start=3):
        out += ["", f"## {n}. {k} — {titles[k]}", ""] + (rows or ["- 없음"])

    (OUTPUT / "verification.md").write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"[verify] 추출 누락 {len(missing)}개, 미연결 {len(timeline['unlinked'])}개, "
          f"누락 의심 {len(checks['누락 의심'])}개, 확인 필요 {len(checks['확인 필요'])}개 → output/verification.md")
    return 1 if fail else 0


if __name__ == "__main__":
    sys.exit(main())
