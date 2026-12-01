import unittest
from analyzer import summarize

class BaselineTest(unittest.TestCase):
    def test_valid_records(self):
        result = summarize([
            "2026-01-01T09:00:00,INFO,start",
            "2026-01-01T09:00:01,ERROR,failed",
        ])
        self.assertEqual(result["total"], 2)
        self.assertEqual(result["errors"], 1)

if __name__ == "__main__":
    unittest.main()
