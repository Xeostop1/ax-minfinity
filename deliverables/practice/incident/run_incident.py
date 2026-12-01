"""incident 폴더의 analyzer로 field.log를 분석함."""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from analyzer import summarize  # noqa: E402

path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "field.log")
with open(path, encoding="utf-8") as f:
    print(json.dumps(summarize(f), ensure_ascii=False))
