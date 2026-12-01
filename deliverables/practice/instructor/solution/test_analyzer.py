import unittest
from analyzer import summarize

EMPTY = {"total": 0, "errors": 0, "invalid": 0, "invalid_lines": []}


class BaselineTest(unittest.TestCase):
    def test_valid_records(self):  # T1 정상
        result = summarize([
            "2026-01-01T09:00:00,INFO,start",
            "2026-01-01T09:00:01,ERROR,failed",
        ])
        self.assertEqual(result, {"total": 2, "errors": 1, "invalid": 0, "invalid_lines": []})


class InvalidLineTest(unittest.TestCase):
    def test_mixed_records(self):  # T2 정상·오류·정상
        result = summarize([
            "2026-01-01T09:00:00,INFO,start",
            "broken",
            "2026-01-01T09:00:02,ERROR,failed",
        ])
        self.assertEqual(result, {"total": 2, "errors": 1, "invalid": 1, "invalid_lines": [2]})

    def test_empty_input(self):  # T3 경계
        self.assertEqual(summarize([]), EMPTY)

    def test_all_invalid(self):  # T4 오류
        result = summarize(["broken", "also broken"])
        self.assertEqual(result, {"total": 0, "errors": 0, "invalid": 2, "invalid_lines": [1, 2]})

    def test_comma_in_message(self):  # T5 경계
        result = summarize(["2026-01-01T09:00:00,ERROR,failed, retry 1"])
        self.assertEqual(result, {"total": 1, "errors": 1, "invalid": 0, "invalid_lines": []})

    def test_invalid_kinds(self):  # T6 오류: 빈 줄·지원하지 않는 수준·빈 메시지·빈 시각
        result = summarize([
            "",
            "2026-01-01T09:00:00,WARN,low battery",
            "2026-01-01T09:00:01,INFO,   ",
            " ,INFO,start",
        ])
        self.assertEqual(result, {"total": 0, "errors": 0, "invalid": 4, "invalid_lines": [1, 2, 3, 4]})

    def test_no_accumulation(self):  # T7 재실행
        lines = ["2026-01-01T09:00:00,ERROR,failed", "broken"]
        first = summarize(lines)
        second = summarize(lines)
        self.assertEqual(first, second)
        self.assertEqual(second["invalid_lines"], [2])


class RegressionTest(unittest.TestCase):
    def test_level_with_surrounding_spaces(self):  # T8 3일차 장애 회귀 시험
        result = summarize(["2026-01-05T10:15:02, ERROR ,device timeout"])
        self.assertEqual(result, {"total": 1, "errors": 1, "invalid": 0, "invalid_lines": []})


if __name__ == "__main__":
    unittest.main()
