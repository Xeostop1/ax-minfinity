VALID_LEVELS = {"INFO", "ERROR"}


def _parse(line):
    """한 줄을 (시각, 수준, 메시지)로 해석함. 잘못된 줄이면 None."""
    parts = line.rstrip("\n").split(",", 2)
    if len(parts) != 3:
        return None
    timestamp, level, message = (part.strip() for part in parts)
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
