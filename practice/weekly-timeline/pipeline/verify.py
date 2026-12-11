"""3단계: 결과를 원문과 대조해 검증 보고서 생성(output/verification.md).

사람이 확인해야 할 것을 모아 보여줌. 추출 누락·미연결 항목이 있으면 종료 코드 1.
"""
import sys

from common import OUTPUT, REPORTS, load_json


def raw_bullets(path):
    """원문에서 본문(첫 ## 이후) 글머리표 줄 번호 수집. '없음'은 제외."""
    nos, in_body = [], False
    for no, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
        if line.startswith("## "):
            in_body = True
        elif in_body and line.startswith("- ") and line[2:].strip() != "없음":
            nos.append(no)
    return nos


def main():
    items = load_json(OUTPUT / "items.json")
    timeline = load_json(OUTPUT / "timeline.json")
    extracted = {it["source"] for it in items["items"]}
    out, fail = ["# 검증 보고서", ""], False

    out += ["## 1. 추출 누락 (원문에는 있는데 결과에 없음)", ""]
    missing = []
    for path in sorted(REPORTS.glob("*.md")):
        for no in raw_bullets(path):
            src = f"reports/{path.name}:{no}"
            if src not in extracted:
                missing.append(src)
    for r in items["reports"]:
        for u in r["unknown_sections"]:
            out.append(f"- 모르는 제목 '{u['heading']}' — {r['file']}:{u['line']}")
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
