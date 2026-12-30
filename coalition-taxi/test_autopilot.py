import datetime as dt
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import autopilot

NOW = dt.datetime.now(dt.timezone.utc)
at = lambda s: dt.datetime.fromisoformat(s + "+00:00")


class Slots(unittest.TestCase):
    def slots(self, now, posted=()):
        found = autopilot.free_slots([{"at": p + "+00:00"} for p in posted], at(now))
        return [f"{s:%d %H}" for s in found]

    def test_next_slots_in_south_african_time(self):
        self.assertEqual(self.slots("2026-12-27T11:55:00", ["2026-12-27T11:50:00"]), ["27 19"])

    def test_evening_run_covers_the_morning(self):
        self.assertEqual(self.slots("2026-12-27T16:20:00"), ["27 19", "28 07"])

    def test_taken_and_too_close_are_passed_over(self):
        self.assertEqual(self.slots("2026-12-27T16:45:00", ["2026-12-28T05:00:00"]), [])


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

            with mock.patch.multiple(autopilot, HERE=here, STATE=here / "posted.json", build=build,
                                     schedule=mock.Mock(return_value="55"), accepted=lambda v: "ok"), \
                 mock.patch.object(autopilot, "AHEAD", dt.timedelta(hours=48)), \
                 mock.patch.object(autopilot.page, "open_page"), \
                 mock.patch.multiple(autopilot.fb, due=lambda *a: due, already_up=lambda c: up,
                                     publish=mock.Mock(return_value="99"), wait_live=mock.Mock(side_effect=wait, return_value=True)):
                try:
                    autopilot.main(list(args))
                except RuntimeError:
                    pass
                sent = [c.args[1] for c in autopilot.fb.publish.call_args_list]
                later = [c.args[1:] for c in autopilot.schedule.call_args_list]
            self.assertEqual(len({t for _, t in later}), len(later))  # never two in one slot
            return sent, [c for c, _ in later], [p["id"] for p in json.loads((here / "posted.json").read_text())]

    def test_nothing_approved_posts_nothing(self):
        self.assertEqual(self.go(), ([], [], []))
        self.assertEqual(self.go(args=["--now"]), ([], [], []))

    def test_missed_slot_now_and_the_rest_scheduled_in_order(self):
        eps = [("003-a", {}), ("004-b", {}), ("005-c", {})]
        self.assertEqual(self.go(eps), (["about 003-a"], ["about 004-b", "about 005-c"], ["003-a", "004-b", "005-c"]))
        self.assertEqual(self.go(eps, posted=["003-a"], due=False), ([], ["about 004-b", "about 005-c"], ["003-a", "004-b", "005-c"]))
        self.assertEqual(self.go(eps, posted=["003-a", "004-b", "005-c"])[:2], ([], []))

    def test_expired_and_broken_are_passed_over(self):
        eps = [("003-a", {"expires": "2020-01-01"}), ("004-b", {}), ("005-c", {})]
        self.assertEqual(self.go(eps, broken=["004-b"]), (["about 005-c"], [], ["005-c"]))

    def test_already_on_the_page_is_only_recorded(self):
        self.assertEqual(self.go([("003-a", {})], up="7"), ([], [], ["003-a"]))

    def test_recorded_even_if_processing_fails(self):
        self.assertEqual(self.go([("003-a", {})], wait=RuntimeError("no")), (["about 003-a"], [], ["003-a"]))

    def test_take_back_leaves_published_reels_alone(self):
        later = (NOW + dt.timedelta(hours=5)).isoformat()
        posted = [{"id": "1", "at": NOW.isoformat(), "video": "a"}, {"id": "2", "at": later, "video": "b"}, {"id": "3", "at": later, "video": "c"}]
        with tempfile.TemporaryDirectory() as d, mock.patch.object(autopilot, "STATE", Path(d) / "p.json"), \
             mock.patch.object(autopilot.fb, "call", side_effect=lambda m, url, **k: {"published": url.endswith("b")}) as call:
            autopilot.take_back(posted, NOW)
        self.assertEqual([p["id"] for p in posted], ["1", "2"])
        self.assertEqual([c.args[1][-1] for c in call.call_args_list if c.args[0] == "DELETE"], ["c"])


if __name__ == "__main__":
    unittest.main()
