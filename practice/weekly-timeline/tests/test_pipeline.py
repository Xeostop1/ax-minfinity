"""기대 결과 시험. 실행: python -m unittest discover -s tests -v (weekly-timeline 폴더에서)"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "pipeline"))

import convert  # noqa: E402
import extract  # noqa: E402
import link  # noqa: E402
import verify  # noqa: E402
from common import CONVERTED, OUTPUT, load_json  # noqa: E402


def cell(timeline, tid, week):
    for p in timeline["projects"]:
        for t in p["tasks"]:
            if t["id"] == tid:
                return t["cells"].get(week)
    raise KeyError(tid)


class PipelineTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        convert.main()
        extract.main()
        link.main()
        cls.items = load_json(OUTPUT / "items.json")
        cls.tl = load_json(OUTPUT / "timeline.json")

    def test_counts(self):
        self.assertEqual(len(self.items["reports"]), 12)
        self.assertEqual(len(self.items["items"]), 65)
        self.assertEqual(self.tl["unlinked"], [])

    def test_every_item_has_excel_source(self):
        # 예: PRJ-A-weekly.xlsx#1주차!B10, 여러 줄 칸은 PRJ-C-weekly.xlsx#2주차!B8:3
        for it in self.items["items"]:
            self.assertRegex(it["source"], r"^PRJ-[ABC]-weekly\.xlsx#\d주차![A-Z]+\d+(:\d+)?$")

    def test_three_layouts_become_same_markdown(self):
        self.assertEqual(len(list(CONVERTED.glob("*.md"))), 12)
        a = (CONVERTED / "A-2026-11-W1.md").read_text(encoding="utf-8")
        b = (CONVERTED / "B-2026-11-W2.md").read_text(encoding="utf-8")
        c = (CONVERTED / "C-2026-11-W2.md").read_text(encoding="utf-8")
        self.assertIn("- [진행 60%] 센서 데이터 수집 모듈 개발 (원본 PRJ-A-weekly.xlsx#1주차!B10)", a)  # 상태+진행률 두 칸
        self.assertIn("- [진행 70%] 데이터 수집 배치 개발", b)  # 진척 칸에 '70%'만 있음
        self.assertIn("- 시뮬레이터 연동 검토 시작함 (원본 PRJ-C-weekly.xlsx#2주차!B8:3)", c)  # 한 칸 여러 줄

    def test_renamed_item_links_to_same_task(self):
        # "통신 프로토콜 설계"(1주 계획) → "통신 규격(프로토콜) 설계"(2주 실적)
        self.assertEqual(cell(self.tl, "A-03", "2026-11-W2")["status"], "진행")
        self.assertEqual(cell(self.tl, "C-03", "2026-11-W4")["status"], "완료")  # 사용 설명서 = 사용자 매뉴얼

    def test_status_from_prose_keyword(self):
        self.assertEqual(cell(self.tl, "A-04", "2026-11-W3")["status"], "이월")  # "다음 주로 넘김"

    def test_unknown_status_needs_check(self):
        self.assertEqual(cell(self.tl, "C-04", "2026-11-W2")["status"], "확인 필요")

    def test_silent_drop_is_flagged(self):
        self.assertEqual(cell(self.tl, "B-02", "2026-11-W3")["status"], "누락 의심")

    def test_merged_item_links_two_tasks(self):
        for tid in ("B-03", "B-04"):
            self.assertIn("병합 항목", cell(self.tl, tid, "2026-11-W3")["flags"])

    def test_stalled_progress(self):
        self.assertIn("진척 없음", cell(self.tl, "C-01", "2026-11-W3")["flags"])

    def test_new_without_plan(self):
        self.assertIn("신규", cell(self.tl, "A-05", "2026-11-W3")["flags"])
        self.assertNotIn("신규", cell(self.tl, "A-01", "2026-11-W1")["flags"])  # 첫 주는 신규 아님

    def test_heading_variant_is_extracted(self):
        # B 엑셀 4주차 시트는 '■ 금주 진행 사항' 구역 제목을 씀
        self.assertEqual(cell(self.tl, "B-02", "2026-11-W4")["status"], "완료")

    def test_verify_catches_naive_converter(self):
        """'금주 실적' 제목만 아는 변환기를 쓰면 검증 단계가 엑셀 원본과 대조해 누락을 잡아야 함."""
        original = convert.SECTION_ALIASES["result"]
        convert.SECTION_ALIASES["result"] = ["금주 실적"]
        try:
            convert.main()
            extract.main()
            link.main()
            self.assertEqual(verify.main(), 1)
            report = (OUTPUT / "verification.md").read_text(encoding="utf-8")
            self.assertIn("PRJ-B-weekly.xlsx#4주차!A8 — ■ 금주 진행 사항", report)
            self.assertIn("PRJ-B-weekly.xlsx#4주차!A10 — 데이터 수집 배치 개발", report)
        finally:
            convert.SECTION_ALIASES["result"] = original
            convert.main()
            extract.main()
            link.main()
            verify.main()


if __name__ == "__main__":
    unittest.main()
