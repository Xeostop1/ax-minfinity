import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "task"))
sys.path.insert(0, str(ROOT / "harness"))
sys.path.insert(0, str(ROOT / "answers"))
import checks  # noqa: E402
import grade  # noqa: E402
import loop  # noqa: E402

SCHEMA = json.loads((ROOT / "standard/schema.json").read_text(encoding="utf-8"))
INPUTS = sorted(p.relative_to(ROOT).as_posix() for p in ROOT.glob("datasheets/*.md"))
EXPECTED = json.loads((ROOT / "answers/expected.json").read_text(encoding="utf-8"))


def demo(n):
    return loop.extract_json((ROOT / f"demo/author-round{n}.json").read_text(encoding="utf-8"))


class ConvertTest(unittest.TestCase):
    def test_unit_traps(self):
        self.assertAlmostEqual(checks.convert("1.8×10⁻³", "°/s", "°/h"), 6.48)
        self.assertAlmostEqual(checks.convert("0.004", "°/s/√Hz", "°/√h"), 0.24)
        self.assertAlmostEqual(checks.convert("0.1", "%", "ppm"), 1000)
        self.assertAlmostEqual(checks.convert("50", "µg", "mg"), 0.05)
        self.assertAlmostEqual(checks.convert("185", "°F", "°C"), 85)
        self.assertAlmostEqual(checks.convert("±300", "degrees per second", "°/s"), 300)
        self.assertIsNone(checks.convert("1", "kHz", "°/h"))


class ChecksTest(unittest.TestCase):
    def test_answer_passes(self):
        self.assertEqual(checks.check(EXPECTED, ROOT, SCHEMA, INPUTS), [])

    def test_round1_mechanical_errors_caught(self):
        problems = checks.check(demo(1), ROOT, SCHEMA, INPUTS)
        text = "\n".join(problems)
        self.assertEqual(len(problems), 3)
        self.assertIn("gyro_arw", text)            # 변환 실수
        self.assertIn("지어낸 값 의심", text)        # 없는 값
        self.assertIn("temp_max", text)             # °F 미변환

    def test_semantic_error_passes_checks(self):
        # offset을 안정도로 착각한 실수는 코드 검사로 못 잡음 → 평가 AI의 몫
        self.assertEqual(checks.check(demo(2), ROOT, SCHEMA, INPUTS), [])
        ok, total, _ = grade.grade(demo(2), EXPECTED)
        self.assertEqual((ok, total), (32, 33))


class LoopTest(unittest.TestCase):
    def test_demo_run_succeeds_in_three_rounds(self):
        with tempfile.TemporaryDirectory() as tmp:
            work = Path(tmp) / "w"
            shutil.copytree(ROOT, work, ignore=shutil.ignore_patterns("runs", "output", "__pycache__"))
            code = loop.main([str(work / "task"), "--author", "demo", "--reviewer", "demo"])
            self.assertEqual(code, 0)
            report = next((work / "runs").glob("*/report.md")).read_text(encoding="utf-8")
            self.assertIn("3회차에서 승인", report)
            result = json.loads((work / "output/spec.json").read_text(encoding="utf-8"))
            self.assertEqual(grade.grade(result, EXPECTED)[0], 33)

    def test_stops_for_human_when_not_approved(self):
        with tempfile.TemporaryDirectory() as tmp:
            work = Path(tmp) / "w"
            shutil.copytree(ROOT, work, ignore=shutil.ignore_patterns("runs", "output", "__pycache__"))
            code = loop.main([str(work / "task"), "--author", "demo", "--reviewer", "demo", "--max-rounds", "2"])
            self.assertEqual(code, 2)
            self.assertFalse((work / "output/spec.json").exists())


if __name__ == "__main__":
    unittest.main()
