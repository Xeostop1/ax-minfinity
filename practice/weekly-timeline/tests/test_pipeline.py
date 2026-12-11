"""기대 결과 시험. 실행: python -m unittest discover -s tests -v (weekly-timeline 폴더에서)"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "pipeline"))

import extract  # noqa: E402
import link  # noqa: E402
import verify  # noqa: E402
from common import OUTPUT, REPORTS, load_json  # noqa: E402


def cell(timeline, tid, week):
    for p in timeline["projects"]:
        for t in p["tasks"]:
            if t["id"] == tid:
                return t["cells"].get(week)
    raise KeyError(tid)


class PipelineTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        extract.main()
        link.main()
        cls.items = load_json(OUTPUT / "items.json")
        cls.tl = load_json(OUTPUT / "timeline.json")

    def test_counts(self):
        self.assertEqual(len(self.items["reports"]), 12)
        self.assertEqual(len(self.items["items"]), 65)
        self.assertEqual(self.tl["unlinked"], [])

    def test_every_item_has_source_line(self):
        for it in self.items["items"]:
            self.assertRegex(it["source"], r"^reports/.+\.md:\d+$")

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
        # B 4주차는 '금주 진행 사항' 제목을 씀
        self.assertEqual(cell(self.tl, "B-02", "2026-11-W4")["status"], "완료")

    def test_verify_catches_naive_extractor(self):
        """'금주 실적' 제목만 아는 추출기를 쓰면 검증 단계가 누락을 잡아야 함."""
        original = extract.SECTION_ALIASES["result"]
        extract.SECTION_ALIASES["result"] = ["금주 실적"]
        try:
            extract.main()
            link.main()
            self.assertEqual(verify.main(), 1)
            report = (OUTPUT / "verification.md").read_text(encoding="utf-8")
            self.assertIn("금주 진행 사항", report)
            self.assertIn("reports/B-2026-11-W4.md:9", report)
        finally:
            extract.SECTION_ALIASES["result"] = original
            extract.main()
            link.main()
            verify.main()


if __name__ == "__main__":
    unittest.main()
