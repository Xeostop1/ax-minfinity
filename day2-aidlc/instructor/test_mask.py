import unittest
from mask import mask, unmask, MaskError

WORDS = [
    ("고객사", "한빛중공업", ["한빛중공업", "한빛"]),
    ("고객사", "누리전자", ["누리전자"]),
    ("품목", "KX-200", ["KX-200"]),
    ("사람", "김철수", ["김철수"]),
]


class MaskTest(unittest.TestCase):
    def test_1_basic(self):
        masked, _ = mask("누리전자 견적", WORDS)
        self.assertEqual(masked, "[고객사2] 견적")

    def test_2_longest_first(self):
        masked, _ = mask("한빛중공업 납품", WORDS)
        self.assertEqual(masked, "[고객사1] 납품")  # '[고객사1]중공업'이면 실패

    def test_3_alias_same_code(self):
        masked, _ = mask("한빛중공업과 한빛", WORDS)
        self.assertEqual(masked, "[고객사1]과 [고객사1]")

    def test_4_ignore_case(self):
        masked, _ = mask("kx-200 시료", WORDS)
        self.assertEqual(masked, "[품목1] 시료")

    def test_5_existing_code_stops(self):
        with self.assertRaises(MaskError):
            mask("[고객사1] 문서를 참고", WORDS)

    def test_6_other_text_untouched(self):
        masked, _ = mask("A사 경쟁 제품", WORDS)
        self.assertEqual(masked, "A사 경쟁 제품")

    def test_7_round_trip(self):
        text = "한빛 김철수 책임, KX-200 일정"
        masked, mapping = mask(text, WORDS)
        restored, unknown = unmask(masked, mapping)
        self.assertEqual(restored, "한빛중공업 김철수 책임, KX-200 일정")
        self.assertEqual(unknown, [])

    def test_8_unknown_code_reported(self):
        restored, unknown = unmask("[고객사9] 검토", {"[고객사1]": "한빛중공업"})
        self.assertEqual(restored, "[고객사9] 검토")
        self.assertEqual(unknown, ["[고객사9]"])


if __name__ == "__main__":
    unittest.main()
