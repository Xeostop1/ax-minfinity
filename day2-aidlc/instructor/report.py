"""AI-DLC 절차로 만든 1분기 실적 정리기 (강사용 정답 예시, 실습 5).

사용법:
    python report.py sales.csv aliases.txt          # 화면에 요약 출력
    python report.py sales.csv aliases.txt --month  # 월별 합계까지 (바뀐 요구사항)

정한 규칙 (요청정리 단계에서 사람이 결정한 것):
    R1 날짜는 2026-01-05 / 2026.1.12 / 2026/02/17 세 형식을 모두 읽는다
    R2 단가의 쉼표(1,200,000)는 지우고 숫자로 읽는다
    R3 고객사 별칭(한빛)은 대표 이름(한빛중공업)으로 합친다
    R4 모든 칸이 똑같은 행은 한 번만 센다 (나머지는 '중복'으로 제외)
    R5 수량이 음수(반품)면 그대로 매출에서 뺀다
    R6 수량이 비어 있으면 계산에서 빼고 '수량 없음'으로 알린다
    R7 1~3월이 아닌 행은 빼고 '기간 밖'으로 알린다
    R8 고객사별·품목별 합계, 총합, 제외한 행과 이유를 보여준다
    R9 (바뀐 요구사항) 월별 합계도 보여준다
"""
import csv
import re
import sys
from collections import defaultdict

QUARTER_MONTHS = {1, 2, 3}


def read_aliases(path):
    """'대표|별칭|별칭' 한 줄씩 → {이름: 대표이름}"""
    table = {}
    with open(path, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            names = [n.strip() for n in line.split("|") if n.strip()]
            for n in names:
                table[n] = names[0]
    return table


def parse_date(text):
    """R1: 세 가지 날짜 형식 → (년, 월, 일). 못 읽으면 None"""
    m = re.fullmatch(r"\s*(\d{4})[-./](\d{1,2})[-./](\d{1,2})\s*", text or "")
    if not m:
        return None
    return tuple(int(x) for x in m.groups())


def parse_number(text):
    """R2: '1,200,000' → 1200000. 비어 있으면 None"""
    text = (text or "").replace(",", "").strip()
    if text == "":
        return None
    return int(text)


def summarize(rows, aliases):
    """rows: dict 목록(csv.DictReader). 결과 dict를 돌려준다."""
    by_customer = defaultdict(int)
    by_item = defaultdict(int)
    by_month = defaultdict(int)
    excluded = []  # (줄번호, 이유)
    seen = set()
    total = 0
    for no, row in enumerate(rows, start=2):  # 1줄은 제목
        key = tuple((row.get(k) or "").strip() for k in ("날짜", "고객사", "품목", "수량", "단가"))
        if key in seen:
            excluded.append((no, "중복"))  # R4
            continue
        seen.add(key)
        date = parse_date(row.get("날짜"))
        if date is None:
            excluded.append((no, "날짜를 읽을 수 없음"))
            continue
        if date[1] not in QUARTER_MONTHS:
            excluded.append((no, "기간 밖"))  # R7
            continue
        qty = parse_number(row.get("수량"))
        if qty is None:
            excluded.append((no, "수량 없음"))  # R6
            continue
        price = parse_number(row.get("단가"))
        if price is None:
            excluded.append((no, "단가 없음"))
            continue
        amount = qty * price  # R5: 음수면 그대로 빠진다
        name = (row.get("고객사") or "").strip()
        customer = aliases.get(name, name)  # R3
        by_customer[customer] += amount
        by_item[(row.get("품목") or "").strip()] += amount
        by_month[date[1]] += amount
        total += amount
    return {
        "고객사별": dict(by_customer),
        "품목별": dict(by_item),
        "월별": dict(by_month),
        "총합": total,
        "제외": excluded,
    }


def won(n):
    return f"{n:,}원"


def main(argv):
    if len(argv) < 3:
        print(__doc__)
        return 1
    with open(argv[1], encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    result = summarize(rows, read_aliases(argv[2]))
    print("[고객사별]")
    for k, v in sorted(result["고객사별"].items(), key=lambda kv: -kv[1]):
        print(f"  {k}: {won(v)}")
    print("[품목별]")
    for k, v in sorted(result["품목별"].items()):
        print(f"  {k}: {won(v)}")
    if "--month" in argv:
        print("[월별]")
        for m in sorted(QUARTER_MONTHS):
            print(f"  {m}월: {won(result['월별'].get(m, 0))}")
    print(f"[총합] {won(result['총합'])}")
    print("[제외한 행]")
    for no, why in result["제외"]:
        print(f"  {no}번째 줄: {why}")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
