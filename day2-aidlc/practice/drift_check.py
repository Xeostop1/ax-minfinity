# 드리프트 시험 판정기 (선배가 만든 코드 · 문서 없음)
import sys

LIMIT = 0.5  # 합격 기준 (deg/h)

def load(path):
    data = {}
    for line in open(path, encoding="utf-8").readlines()[1:]:
        t, axis, v = line.strip().split(",")
        data.setdefault(axis, []).append(float(v))
    return data

def judge(data):
    result = {}
    for axis, vals in data.items():
        avg = sum(vals) / len(vals)
        result[axis] = "PASS" if avg < LIMIT else "FAIL"
    return result

if __name__ == "__main__":
    r = judge(load(sys.argv[1]))
    for axis in r:
        print(axis, r[axis])
