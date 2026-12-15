import time
import unittest

from book_scarcity.trend import STATUS_INSUFFICIENT, STATUS_WIDELY, compute_status


class TrendTests(unittest.TestCase):
    def test_insufficient_with_few_checks(self):
        snaps = [
            {"provider": "amazon", "new_available": True, "used_available": False, "checked_at": time.time()}
        ]
        r = compute_status(snaps)
        self.assertEqual(r["status"], STATUS_INSUFFICIENT)

    def test_widely_available_stable(self):
        now = time.time()
        snaps = [
            {"provider": "amazon", "new_available": True, "used_available": False, "checked_at": now - i * 86400}
            for i in range(8)
        ]
        r = compute_status(snaps)
        self.assertEqual(r["status"], STATUS_WIDELY)

    def test_ignore_single_blip(self):
        now = time.time()
        snaps = [
            {"provider": "amazon", "new_available": False, "used_available": False, "checked_at": now},
            {"provider": "amazon", "new_available": True, "used_available": False, "checked_at": now - 86400},
            {"provider": "amazon", "new_available": True, "used_available": False, "checked_at": now - 172800},
            {"provider": "amazon", "new_available": True, "used_available": False, "checked_at": now - 259200},
            {"provider": "amazon", "new_available": True, "used_available": False, "checked_at": now - 345600},
        ]
        r = compute_status(snaps)
        self.assertEqual(r["status"], STATUS_WIDELY)


if __name__ == "__main__":
    unittest.main()