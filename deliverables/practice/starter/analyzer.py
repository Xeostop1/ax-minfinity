def summarize(lines):
    total = 0
    errors = 0
    for line in lines:
        timestamp, level, message = line.rstrip("\n").split(",", 2)
        timestamp = timestamp.strip()
        level = level.strip()
        message = message.strip()
        if not timestamp or not message or level not in {"INFO", "ERROR"}:
            raise ValueError("invalid record")
        total += 1
        errors += int(level == "ERROR")
    return {"total": total, "errors": errors}
