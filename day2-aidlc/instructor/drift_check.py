"""드리프트 시험 판정기 — AI-DLC로 고친 정답 예시 (실습 6).

사용법: python drift_check.py drift_log.csv

정한 규칙 (⓪ 코드 이해 → ① 요청정리에서 사람이 결정한 것):
    R1 축별 평균은 '절대값'의 평균으로 낸다 (드리프트는 크기가 중요, +/-가 서로 지워지면 안 됨)
    R2 평균이 기준(0.50) '이하'면 합격 — 0.50 딱이면 PASS (규격서 표현을 따름)
    R3 축 이름은 대소문자를 구분하지 않는다 (x = X)
    R4 값이 숫자가 아닌 줄(ERR 등)과 빈 줄은 빼고, 오류 줄 개수를 알린다
    R5 (새 요구사항) 축별 평균값과 전체 판정(모든 축 PASS면 PASS), 오류 줄 개수를 보여준다
    R6 값이 하나도 없는 축은 '데이터 없음'으로 표시한다 (0으로 나누지 않음)
"""
import sys

LIMIT = 0.5  # 합격 기준 (deg/h), 이하면 합격


def load(lines):
    """lines: 제목 줄을 포함한 문자열 목록 → (축별 값, 오류 줄 개수)"""
    data, errors = {}, 0
    for line in lines[1:]:
        line = line.strip()
        if not line:
            continue
        parts = line.split(",")
        if len(parts) != 3:
            errors += 1
            continue
        _, axis, v = parts
        try:
            value = float(v)
        except ValueError:
            errors += 1  # R4
            continue
        data.setdefault(axis.strip().upper(), []).append(value)  # R3
    return data, errors


def judge(data):
    """→ {축: (평균 또는 None, 판정)}"""
    result = {}
    for axis in sorted(data):
        vals = data[axis]
        if not vals:
            result[axis] = (None, "데이터 없음")  # R6
            continue
        avg = sum(abs(v) for v in vals) / len(vals)  # R1
        result[axis] = (avg, "PASS" if round(avg, 6) <= LIMIT else "FAIL")  # R2
    return result


def overall(result):
    return "PASS" if result and all(j == "PASS" for _, j in result.values()) else "FAIL"


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 1
    with open(argv[1], encoding="utf-8-sig") as f:
        data, errors = load(f.readlines())
    result = judge(data)
    for axis, (avg, j) in result.items():
        print(f"{axis}  평균 {avg:.3f}  {j}" if avg is not None else f"{axis}  {j}")
    print(f"전체  {overall(result)}")
    print(f"오류 줄  {errors}개")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
