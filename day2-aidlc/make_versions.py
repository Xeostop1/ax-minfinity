"""build_deck.js로 만든 deck.pptx에서 수강생용·발표자용 두 가지를 만든다.

사용법: python3 make_versions.py deck.pptx
  → deck_student.pptx   : 발표자 노트를 모두 비움
  → deck_presenter.pptx : 노트를 instructor/presenter_script.json의 자세한 대본으로 바꿈
"""
import json
import os
import sys

from pptx import Presentation

src = sys.argv[1]
base = os.path.splitext(src)[0]

p = Presentation(src)
for s in p.slides:
    s.notes_slide.notes_text_frame.text = ""
p.save(base + "_student.pptx")

script = json.load(open(os.path.join(os.path.dirname(__file__), "instructor", "presenter_script.json"), encoding="utf-8"))
p = Presentation(src)
assert len(p.slides) == len(script), "슬라이드 수와 대본 수가 다름 — 대본을 먼저 맞출 것"
for s, x in zip(p.slides, script):
    s.notes_slide.notes_text_frame.text = x["notes"]
p.save(base + "_presenter.pptx")
print("wrote", base + "_student.pptx", base + "_presenter.pptx")
