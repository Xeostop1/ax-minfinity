"""AI-DLC 절차로 만든 민감어 치환·원복 도구 (강사용 정답 예시).

요구사항은 instructor/aidlc-docs/requirements.md 참고.
사용법:
    python mask.py mask   글.txt 단어목록.txt   -> 치환된 글 출력, 매핑표는 mapping.json(내 PC)에 저장
    python mask.py unmask 답변.txt              -> mapping.json을 읽어 원래 이름으로 복원
"""
import json
import re
import sys

CODE_PATTERN = re.compile(r"\[(?:[^\[\]\d]+)\d+\]")  # 예: [고객사1]

# 실습 3에서 추가된 요구사항: 사전에 없어도 전화번호·이메일은 자동으로 가린다 (R7~R9)
AUTO_PATTERNS = [
    ("전화", re.compile(r"01[016789]-?\d{3,4}-?\d{4}")),
    ("메일", re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")),
]


class MaskError(Exception):
    pass


def load_words(path):
    """단어목록 파일 → [(종류, 대표이름, [이름들...]), ...]"""
    entries = []
    for raw in open(path, encoding="utf-8"):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        kind, names = line.split(",", 1)
        names = [n.strip() for n in names.split("|") if n.strip()]
        entries.append((kind.strip(), names[0], names))
    return entries


def mask(text, entries):
    """R1~R5: 사전 단어를 [종류N] 코드로 바꾼다. (치환된 글, {코드: 대표이름}) 반환."""
    found = CODE_PATTERN.findall(text)
    if found:  # R5: 원문에 이미 코드 모양이 있으면 원복 때 섞이므로 중단
        raise MaskError(f"원문에 이미 코드 모양 글자가 있습니다: {found}")

    counters, code_of, mapping = {}, {}, {}
    for kind, rep, _ in entries:  # R3: 같은 대표이름(별칭 포함)은 같은 코드
        counters[kind] = counters.get(kind, 0) + 1
        code = f"[{kind}{counters[kind]}]"
        code_of[rep] = code
        mapping[code] = rep

    # R2: 긴 이름부터 찾아서 '한빛'이 '한빛중공업'을 먼저 먹지 않게 한다
    pairs = sorted(
        ((name, code_of[rep]) for _, rep, names in entries for name in names),
        key=lambda p: len(p[0]),
        reverse=True,
    )
    pattern = re.compile("|".join(re.escape(n) for n, _ in pairs), re.IGNORECASE)  # R4
    lookup = {n.lower(): c for n, c in pairs}
    masked = pattern.sub(lambda m: lookup[m.group(0).lower()], text)

    # R7~R9: 전화번호·이메일 자동 치환. 같은 값은 같은 코드
    for kind, rx in AUTO_PATTERNS:
        seen = {}

        def repl(m, kind=kind, seen=seen):
            value = m.group(0)
            if value not in seen:
                seen[value] = f"[{kind}{len(seen) + 1}]"
                mapping[seen[value]] = value
            return seen[value]

        masked = rx.sub(repl, masked)
    used = {c: r for c, r in mapping.items() if c in masked}
    return masked, used


def unmask(text, mapping):
    """R6: 코드를 대표이름으로 되돌린다. 매핑표에 없는 코드는 그대로 두고 목록으로 알려준다."""
    unknown = []

    def repl(m):
        code = m.group(0)
        if code in mapping:
            return mapping[code]
        unknown.append(code)
        return code

    return CODE_PATTERN.sub(repl, text), unknown


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "mask":
        text = open(sys.argv[2], encoding="utf-8").read()
        masked, mapping = mask(text, load_words(sys.argv[3]))
        json.dump(mapping, open("mapping.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
        print(masked)
    elif cmd == "unmask":
        text = open(sys.argv[2], encoding="utf-8").read()
        mapping = json.load(open("mapping.json", encoding="utf-8"))
        restored, unknown = unmask(text, mapping)
        print(restored)
        if unknown:
            print(f"\n[주의] 매핑표에 없는 코드: {unknown}", file=sys.stderr)
