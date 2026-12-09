"""실습 6 필수 테스트 (python -m unittest test_drift)"""
import os
import unittest

from drift_check import judge, load, overall

H = "시각,축,값\n"


def run(body):
    return load((H + body).splitlines())


class TestDrift(unittest.TestCase):
    def test_1_abs_average(self):  # +/-가 지워지면 안 됨
        data, _ = run("1,Y,0.9\n2,Y,-0.9\n")
        self.assertEqual(judge(data)["Y"][1], "FAIL")

    def test_2_boundary_pass(self):  # 0.50 딱이면 합격
        data, _ = run("1,Z,0.5\n2,Z,0.5\n")
        self.assertEqual(judge(data)["Z"][1], "PASS")

    def test_3_lowercase_axis(self):
        data, _ = run("1,x,0.3\n2,X,0.3\n")
        self.assertEqual(list(data), ["X"])

    def test_4_err_line_counted(self):
        data, errors = run("1,Z,ERR\n2,Z,0.1\n")
        self.assertEqual((data["Z"], errors), ([0.1], 1))

    def test_5_blank_line_ignored(self):
        data, errors = run("1,X,0.1\n\n")
        self.assertEqual((data["X"], errors), ([0.1], 0))

    def test_6_overall(self):
        data, _ = run("1,X,0.1\n2,Y,0.9\n")
        self.assertEqual(overall(judge(data)), "FAIL")

    def test_7_no_data_axis(self):
        self.assertEqual(judge({"Z": []})["Z"], (None, "데이터 없음"))

    def test_8_sample_file(self):
        p = os.path.join(os.path.dirname(__file__), "..", "practice", "drift_log.csv")
        with open(p, encoding="utf-8") as f:
            data, errors = load(f.readlines())
        r = judge(data)
        self.assertEqual({k: v[1] for k, v in r.items()}, {"X": "PASS", "Y": "FAIL", "Z": "PASS"})
        self.assertEqual((round(r["X"][0], 3), round(r["Y"][0], 3), round(r["Z"][0], 3)), (0.362, 0.863, 0.5))
        self.assertEqual((overall(r), errors), ("FAIL", 1))


if __name__ == "__main__":
    unittest.main()
