import datetime as dt
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import autopilot

NOW = dt.datetime.now(dt.timezone.utc)


class Autopilot(unittest.TestCase):
    def go(self, approved=(), posted=(), due=True, up=None, broken=(), wait=None, args=()):
        with tempfile.TemporaryDirectory() as d:
            here = Path(d)
            (here / "episodes").mkdir()
            for i, extra in approved:
                (here / f"episodes/{i}.json").write_text(json.dumps({"id": i, "caption": f"about {i}", **extra}))
            (here / "posted.json").write_text(json.dumps([{"id": i, "at": NOW.isoformat(), "video": "0"} for i in posted]))

            def build(path, out):
                if path.stem in broken:
                    raise ValueError("broken")
                return json.loads(path.read_text())

            with mock.patch.multiple(autopilot, HERE=here, STATE=here / "posted.json", build=build), \
                 mock.patch.object(autopilot.page, "open_page"), \
                 mock.patch.multiple(autopilot.fb, due=lambda *a: due, already_up=lambda c: up,
                                     publish=mock.Mock(return_value="99"), wait_live=mock.Mock(side_effect=wait, return_value=True)):
                try:
                    autopilot.main(list(args))
                except RuntimeError:
                    pass
                sent = [c.args[1] for c in autopilot.fb.publish.call_args_list]
            return sent, [p["id"] for p in json.loads((here / "posted.json").read_text())]

    def test_nothing_approved_posts_nothing(self):
        self.assertEqual(self.go(), ([], []))
        self.assertEqual(self.go(args=["--now"]), ([], []))

    def test_in_order_once_each(self):
        eps = [("003-a", {}), ("004-b", {})]
        self.assertEqual(self.go(eps), (["about 003-a"], ["003-a"]))
        self.assertEqual(self.go(eps, posted=["003-a"]), (["about 004-b"], ["003-a", "004-b"]))
        self.assertEqual(self.go(eps, posted=["003-a", "004-b"])[0], [])

    def test_not_due(self):
        self.assertEqual(self.go([("003-a", {})], due=False), ([], []))

    def test_expired_and_broken_are_passed_over(self):
        eps = [("003-a", {"expires": "2020-01-01"}), ("004-b", {}), ("005-c", {})]
        self.assertEqual(self.go(eps, broken=["004-b"]), (["about 005-c"], ["005-c"]))

    def test_already_on_the_page_is_only_recorded(self):
        self.assertEqual(self.go([("003-a", {})], up="7"), ([], ["003-a"]))

    def test_recorded_even_if_processing_fails(self):
        self.assertEqual(self.go([("003-a", {})], wait=RuntimeError("no")), (["about 003-a"], ["003-a"]))


if __name__ == "__main__":
    unittest.main()
