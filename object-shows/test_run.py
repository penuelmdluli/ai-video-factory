import datetime as dt
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import check
import run

at = lambda s: dt.datetime.fromisoformat(s + "+00:00")
rec = lambda i, s: {"id": i, "at": s + "+00:00", "video": "1"}


class Due(unittest.TestCase):
    def test_slots(self):
        one = [rec("a", "2027-01-05T04:50:00")]
        two = one + [rec("b", "2027-01-05T10:50:00")]
        three = two + [rec("c", "2027-01-05T16:50:00")]
        for posted, now, want in [
            ([], "2027-01-05T04:00:00", False), ([], "2027-01-05T04:47:00", True),
            (one, "2027-01-05T05:47:00", False), (one, "2027-01-05T10:47:00", True),
            (two, "2027-01-05T11:47:00", False), (two, "2027-01-05T16:47:00", True),
            (three, "2027-01-05T18:47:00", False), (three, "2027-01-06T04:47:00", True),
            (one, "2027-01-05T16:47:00", True),  # the 13:00 run never happened: catch up, but not twice at once
            (one + [rec("b", "2027-01-05T16:50:00")], "2027-01-05T17:47:00", False),
        ]:
            self.assertEqual(run.due(posted, at(now), [7, 13, 19]), want, now)

    def test_scheduled_reels_do_not_hide_a_missed_slot(self):
        later = [rec("a", "2027-01-05T17:00:00"), rec("b", "2027-01-06T05:00:00")]
        self.assertTrue(run.due(later, at("2027-01-05T06:00:00"), [7, 13, 19]))

    def test_a_slot_that_facebook_already_holds_is_not_posted_early(self):
        day = [rec("a", "2027-01-05T05:00:00"), rec("b", "2027-01-05T11:00:00"), rec("c", "2027-01-05T17:00:00")]
        self.assertFalse(run.due(day, at("2027-01-05T16:47:00"), [7, 13, 19]))
        self.assertTrue(run.due(day[:2], at("2027-01-05T16:47:00"), [7, 13, 19]))

    def test_free_slots(self):
        now = at("2027-01-05T10:45:00")  # 12:45, too close to 13:00
        want = lambda posted: [f"{h:%d %H}" for h in run.free(posted, now, [7, 13, 19])]
        self.assertEqual(want([]), ["05 19"])  # 07:00 is more than 14 hours away
        self.assertEqual(want([rec("a", "2027-01-05T17:00:00")]), [])
        now = at("2027-01-05T15:45:00")
        self.assertEqual(want([]), ["05 19", "06 07"])
        self.assertEqual(want([rec("a", "2027-01-05T17:00:00")]), ["06 07"])

    def test_take_back_leaves_what_is_out_or_soon(self):
        posted = [rec("a", "2027-01-05T05:00:00"), rec("b", "2027-01-05T17:00:00"), rec("c", "2027-01-07T17:00:00")]
        with tempfile.TemporaryDirectory() as d, mock.patch.object(run.studio, "call") as call:
            state = Path(d) / "posted.json"
            run.take_back("phone", posted, state, at("2027-01-05T10:45:00"))
            self.assertEqual([p["id"] for p in json.loads(state.read_text())], ["a", "b"])
        call.assert_called_once_with("phone", "takeback", video="1")

    def test_a_reel_uploaded_too_early_is_too_long(self):
        now, reel = at("2027-01-05T09:00:00"), lambda t, made: rec("a", t) | {"made": made + "+00:00"}
        self.assertTrue(run.too_long(reel("2027-01-05T17:00:00", "2027-01-05T00:30:00"), now))
        self.assertFalse(run.too_long(reel("2027-01-05T17:00:00", "2027-01-05T04:00:00"), now))
        self.assertFalse(run.too_long(reel("2027-01-05T09:30:00", "2027-01-04T09:00:00"), now))  # about to go out


class Post(unittest.TestCase):
    def go(self, *how, reels=(), refuse=False, broken=(), fails=False):
        calls = []

        def call(show, action, **kw):
            calls.append(action)
            self.assertEqual(show, "phone")
            if action == "post" and fails:
                raise RuntimeError("Facebook said no")
            return {"latest": {"data": list(reels)}, "post": {"video_id": "77"},
                    "status": {"status": {"video_status": "error" if refuse else "ready"}}}[action]

        def make(path, out, after=None):
            if path.stem in broken:
                raise ValueError("broken")
            return json.loads(path.read_text())

        with tempfile.TemporaryDirectory() as d:
            show = Path(d) / "phone"
            (show / "episodes").mkdir(parents=True)
            (show / "show.json").write_text('{"slots": [7, 13, 19]}')
            for n in ("001-a", "002-b"):
                (show / "episodes" / f"{n}.json").write_text(json.dumps({"id": n, "caption": n}))
            with mock.patch.object(run, "SHOWS", Path(d)), mock.patch.object(run.studio, "call", call), mock.patch.object(run.make, "make", make), mock.patch.object(run.time, "sleep"), \
                    mock.patch("sys.argv", ["run.py", "phone", *(how or ["--now"])]):
                err = None
                try:
                    run.main()
                except (RuntimeError, SystemExit) as e:
                    err = e
            self.state = json.loads((show / "posted.json").read_text()) if (show / "posted.json").exists() else []
        return [p["id"] for p in self.state], calls.count("post"), err

    def test_posts_and_records(self):
        self.assertEqual(self.go(), (["001-a"], 1, None))
        self.assertEqual(self.state[-1]["next"], "002-b")

    def test_fills_the_coming_slots_until_the_bank_is_empty(self):
        done, posts, err = self.go("--out", "x.mp4")
        self.assertEqual((sorted(done), posts, err), (["001-a", "002-b"], 2, None))
        times = [run.dt.datetime.fromisoformat(p["at"]) for p in self.state]
        self.assertGreater(times[1], run.dt.datetime.now(run.dt.timezone.utc))

    def test_not_twice_when_the_record_was_lost(self):
        self.assertEqual(self.go(reels=[{"id": "5", "description": "001-a"}]), (["001-a"], 0, None))

    def test_broken_episode_is_skipped(self):
        self.assertEqual(self.go(broken=["001-a"])[0], ["002-b"])

    def test_failed_post_is_not_recorded(self):
        done, _, err = self.go(fails=True)
        self.assertEqual(done, [])
        self.assertIn("said no", str(err))

    def test_refused_reel_fails_loudly_but_is_recorded(self):
        done, _, err = self.go(refuse=True)
        self.assertEqual(done, ["001-a"])
        self.assertIn("refused", str(err))


class Bank(unittest.TestCase):
    def test_every_name_in_the_checks_is_drawn(self):
        for show in ("phone", "fridge", "family"):
            cast, sets, props = check.names(show)
            self.assertGreaterEqual(len(cast), 6, show)
            self.assertGreaterEqual(len(sets), 3, show)
            self.assertGreaterEqual(len(props), 6, show)
            voices = json.loads((check.SHOWS / show / "show.json").read_text())["voices"]
            self.assertEqual(set(voices), cast)

    def test_a_bad_episode_is_named(self):
        ep = {"id": "x", "set": "home", "tease": "t", "caption": "Vote now?", "shots": [
            {"view": "close", "on": [["battery", "happy"], ["data", "odd"]], "lines": [{"who": "storage", "text": "hi"}]}]}
        found = " ".join(check.problems(ep, "x", "phone"))
        for word in ("caption asks", "wrong number", "unknown mood", "not in the picture"):
            self.assertIn(word, found)


if __name__ == "__main__":
    unittest.main()
