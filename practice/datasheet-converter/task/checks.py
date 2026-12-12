"""자동 검사 (AI 없이 코드로 판단하는 부분).

평가 AI와 별개로, 기계적으로 확인할 수 있는 것은 코드가 확인한다.
  1. 모든 문서에 표준 항목이 빠짐없이 있는가
  2. 상태 값이 정해진 것(ok / 미기재 / 확인 필요) 중 하나인가
  3. 근거로 적은 원문 줄에 원래 숫자와 원래 단위가 실제로 있는가 (지어낸 값 차단)
  4. 원래 값을 표준 단위로 다시 계산하면 적은 값과 같은가 (변환 실수 차단)

이 검사로 못 잡는 것: "비슷하지만 다른 항목"을 같은 것으로 본 실수.
그건 원문 의미를 읽어야 해서 평가 AI가 맡는다.

2일차에 내 업무로 바꿀 때는 이 파일의 UNITS 표와 check() 규칙을 바꾼다.
"""
import re
from pathlib import Path

# 단위 → (물리량, 기준 단위로 바꿀 때 곱할 값). 온도는 따로 계산한다.
# 같은 물리량끼리는 서로 바꿀 수 있다. 예: °/s → °/h 는 3600 / 1 = ×3600
UNITS = {
    # 각속도 (기준: °/h)
    "°/h": ("rate", 1), "°/hr": ("rate", 1), "deg/h": ("rate", 1), "deg/hr": ("rate", 1),
    "°/s": ("rate", 3600), "deg/s": ("rate", 3600), "dps": ("rate", 3600),
    "degrees per second": ("rate", 3600),
    # 각도 랜덤워크 (기준: °/√h). 1 °/s/√Hz = 60 °/√h
    "°/√h": ("arw", 1), "deg/√h": ("arw", 1), "deg/√hr": ("arw", 1),
    "°/s/√hz": ("arw", 60), "deg/s/√hz": ("arw", 60),
    # 비율 (기준: ppm)
    "ppm": ("ratio", 1), "%": ("ratio", 10000),
    # 가속도 (기준: mg)
    "g": ("accel", 1000), "mg": ("accel", 1), "µg": ("accel", 0.001), "ug": ("accel", 0.001),
    # 속도 랜덤워크 (기준: m/s/√h)
    "m/s/√h": ("vrw", 1), "ft/s/√h": ("vrw", 0.3048),
    # 주파수 (기준: Hz)
    "hz": ("freq", 1), "khz": ("freq", 1000), "samples per second": ("freq", 1),
    # 전압 (기준: V)
    "v": ("volt", 1),
}
# 측정 범위처럼 ± 부호를 빼고 크기만 적는 표준 단위
MAGNITUDE_UNITS = {"°/s", "g"}
TEMPERATURE = {"°c": lambda x: x, "°f": lambda x: (x - 32) * 5 / 9}
STATUSES = {"ok", "미기재", "확인 필요"}
SUPERSCRIPT = str.maketrans("⁰¹²³⁴⁵⁶⁷⁸⁹⁻", "0123456789-")


def parse_number(text):
    """'±1.8×10⁻³', '0.05', '-40' 같은 원문 숫자를 float로 바꾼다."""
    t = str(text).strip().replace("±", "").replace("+", "").replace(",", "")
    t = t.translate(SUPERSCRIPT)
    m = re.fullmatch(r"(-?[\d.]+)\s*(?:[x×]\s*10\^?(-?\d+))?", t)
    if not m:
        m = re.fullmatch(r"-?[\d.]+e-?\d+", t)
        if not m:
            raise ValueError(f"숫자로 읽을 수 없음: {text!r}")
        return float(t)
    base = float(m.group(1))
    return base * (10 ** int(m.group(2))) if m.group(2) else base


def convert(raw_value, raw_unit, target_unit):
    """원래 값을 표준 단위로 바꾼다. 규칙이 없으면 None."""
    x = parse_number(raw_value)
    u = raw_unit.strip().lower()
    if u in TEMPERATURE:
        return TEMPERATURE[u](x) if target_unit == "°C" else None
    t = target_unit.lower()
    if u not in UNITS or t not in UNITS or UNITS[u][0] != UNITS[t][0]:
        return None
    value = x * UNITS[u][1] / UNITS[t][1]
    return abs(value) if target_unit in MAGNITUDE_UNITS else value

def close(a, b):
    return abs(a - b) <= max(abs(b) * 0.01, 1e-9)


def check(result, root, schema, inputs):
    """문제 목록(문자열)을 돌려준다. 빈 목록이면 통과."""
    problems = []
    docs = {d.get("file"): d for d in result.get("documents", [])}
    for f in inputs:
        if f not in docs:
            problems.append(f"{f}: 결과에 이 문서가 없음")
    for file, doc in docs.items():
        fields = doc.get("fields", {})
        for spec in schema["fields"]:
            key, unit = spec["key"], spec["unit"]
            where = f"{file} / {spec['name']}({key})"
            item = fields.get(key)
            if item is None:
                problems.append(f"{where}: 항목이 빠짐")
                continue
            status = item.get("status")
            if status not in STATUSES:
                problems.append(f"{where}: 상태 '{status}'는 허용되지 않음")
                continue
            if status == "미기재":
                if item.get("value") is not None:
                    problems.append(f"{where}: 미기재인데 값이 들어 있음")
                continue
            if status == "확인 필요":
                if not item.get("note"):
                    problems.append(f"{where}: 확인 필요인데 이유(note)가 없음")
                continue
            # status == ok
            src = str(item.get("source", ""))
            m = re.fullmatch(r"(.+):(\d+)", src)
            if not m or not (root / m.group(1)).is_file():
                problems.append(f"{where}: 근거 위치 '{src}'를 찾을 수 없음")
                continue
            lines = (root / m.group(1)).read_text(encoding="utf-8").splitlines()
            n = int(m.group(2))
            if not 1 <= n <= len(lines):
                problems.append(f"{where}: 근거 줄 번호 {n}이 범위를 벗어남")
                continue
            line = lines[n - 1].lower()
            raw_value = str(item.get("raw_value", ""))
            raw_unit = str(item.get("raw_unit", ""))
            if not raw_value or raw_value.lower() not in line:
                problems.append(f"{where}: 원래 값 '{raw_value}'이 {src} 줄에 없음 (지어낸 값 의심)")
                continue
            if not raw_unit or raw_unit.lower() not in line:
                problems.append(f"{where}: 원래 단위 '{raw_unit}'이 {src} 줄에 없음")
                continue
            if item.get("unit") != unit:
                problems.append(f"{where}: 단위가 '{item.get('unit')}' → 표준 단위 '{unit}'이어야 함")
                continue
            try:
                expected = convert(raw_value, raw_unit, unit)
            except ValueError as e:
                problems.append(f"{where}: {e}")
                continue
            if expected is None:
                problems.append(f"{where}: '{raw_unit}' → '{unit}' 변환 규칙이 없음 (사람 확인 필요)")
                continue
            value = item.get("value")
            if not isinstance(value, (int, float)) or not close(float(value), expected):
                problems.append(f"{where}: 값 {value} ≠ 다시 계산한 값 {expected:g} ({raw_value} {raw_unit})")
    return problems
