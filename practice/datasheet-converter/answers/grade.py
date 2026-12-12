"""정답표와 비교 (강사·수강생 확인용). 하네스 안에서는 쓰지 않는다.

사용법: python answers/grade.py [결과파일, 기본 output/spec.json]
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def grade(result, expected):
    rows, ok = [], 0
    got = {d["file"]: d["fields"] for d in result.get("documents", [])}
    for d in expected["documents"]:
        for key, want in d["fields"].items():
            have = got.get(d["file"], {}).get(key, {})
            same = have.get("status") == want["status"]
            if same and want["status"] == "ok":
                v = have.get("value")
                same = isinstance(v, (int, float)) and abs(v - want["value"]) <= abs(want["value"]) * 0.01 + 1e-9
            ok += same
            if not same:
                rows.append(f"- 틀림 {d['file']} / {key}: 정답 {want['status']} {want['value']} "
                            f"↔ 결과 {have.get('status')} {have.get('value')}")
    return ok, sum(len(d["fields"]) for d in expected["documents"]), rows


if __name__ == "__main__":
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "output" / "spec.json"
    expected = json.loads((ROOT / "answers" / "expected.json").read_text(encoding="utf-8"))
    ok, total, rows = grade(json.loads(path.read_text(encoding="utf-8")), expected)
    print(f"정답 {ok}/{total}")
    print("\n".join(rows) or "모두 정답")
    sys.exit(0 if ok == total else 1)
