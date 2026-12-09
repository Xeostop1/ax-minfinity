"""실습 5 필수 테스트 (python -m unittest test_report)"""
import unittest

from report import parse_date, parse_number, summarize

ALIASES = {"한빛중공업": "한빛중공업", "한빛": "한빛중공업"}


def row(날짜="2026-01-05", 고객사="누리전자", 품목="KX-200", 수량="1", 단가="100"):
    return {"날짜": 날짜, "고객사": 고객사, "품목": 품목, "수량": 수량, "단가": 단가, "비고": ""}


class TestReport(unittest.TestCase):
    def test_1_date_formats(self):
        for t in ("2026-01-05", "2026.1.5", "2026/01/05"):
            self.assertEqual(parse_date(t), (2026, 1, 5))

    def test_2_comma_price(self):
        self.assertEqual(parse_number("1,200,000"), 1200000)

    def test_3_alias_merged(self):
        r = summarize([row(고객사="한빛중공업"), row(고객사="한빛", 수량="2")], ALIASES)
        self.assertEqual(r["고객사별"], {"한빛중공업": 300})

    def test_4_duplicate_once(self):
        r = summarize([row(), row()], ALIASES)
        self.assertEqual(r["총합"], 100)
        self.assertEqual(r["제외"], [(3, "중복")])

    def test_5_return_subtracts(self):
        r = summarize([row(수량="3"), row(수량="-1", 날짜="2026-02-01")], ALIASES)
        self.assertEqual(r["총합"], 200)

    def test_6_empty_qty_excluded(self):
        r = summarize([row(수량="")], ALIASES)
        self.assertEqual(r["총합"], 0)
        self.assertEqual(r["제외"], [(2, "수량 없음")])

    def test_7_outside_quarter(self):
        r = summarize([row(날짜="2026-04-01")], ALIASES)
        self.assertEqual(r["제외"], [(2, "기간 밖")])

    def test_8_sample_total(self):
        import csv, os
        here = os.path.dirname(__file__)
        with open(os.path.join(here, "..", "practice", "sales.csv"), encoding="utf-8") as f:
            rows = list(csv.DictReader(f))
        r = summarize(rows, ALIASES)
        self.assertEqual(r["총합"], 47_300_000)
        self.assertEqual(r["고객사별"]["한빛중공업"], 27_100_000)

    def test_9_month_totals(self):  # 바뀐 요구사항
        r = summarize([row(), row(날짜="2026-03-01", 수량="2")], ALIASES)
        self.assertEqual(r["월별"], {1: 100, 3: 200})


if __name__ == "__main__":
    unittest.main()
