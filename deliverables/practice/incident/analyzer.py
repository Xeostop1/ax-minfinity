VALID_LEVELS = {"INFO", "ERROR"}


def _parse(line):
    parts = line.rstrip("\n").split(",", 2)
    if len(parts) != 3:
        return None
    timestamp = parts[0].strip()
    level = parts[1].rstrip()  # 리팩터링: 줄 끝 공백만 정리
    message = parts[2].strip()
    if not timestamp or not message or level not in VALID_LEVELS:
        return None
    return timestamp, level, message


def summarize(lines):
    total = 0
    errors = 0
    invalid_lines = []
    for number, line in enumerate(lines, start=1):
        record = _parse(line)
        if record is None:
            invalid_lines.append(number)
            continue
        total += 1
        errors += int(record[1] == "ERROR")
    return {
        "total": total,
        "errors": errors,
        "invalid": len(invalid_lines),
        "invalid_lines": invalid_lines,
    }
