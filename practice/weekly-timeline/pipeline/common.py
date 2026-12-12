"""파이프라인 공통 경로·유틸."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REPORTS = ROOT / "reports"
CONVERTED = ROOT / "converted"
OUTPUT = ROOT / "output"
TASK_MAP = ROOT / "config" / "task_map.json"


def norm(text: str) -> str:
    """비교용 정규화: 공백·기호 제거, 소문자."""
    return re.sub(r"[^0-9a-z가-힣]", "", text.lower())


def load_json(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def save_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
