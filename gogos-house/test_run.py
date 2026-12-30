import datetime as dt
import json
import os
import tempfile
import unittest
from pathlib import Path
from unittest import mock

import run

at = lambda s: dt.datetime.fromisoformat(s + "+00:00")
rec = lambda i, s: {"id": i, "at": s + "+00:00", "video": "1"}


class Due(unittest.TestCase):
    def test_slots(self):
        one = [rec("a", "2027-01-05T11:50:00")]
        two = one + [rec("b", "2027-01-05T17:50:00")]
        three = two + [rec("c", "2027-01-05T22:50:00")]
        for posted, now, want in [
            ([], "2027-01-05T11:00:00", False), ([], "2027-01-05T11:43:00", True),
            (one, "2027-01-05T12:43:00", False), (one, "2027-01-05T17:43:00", True),
            (two, "2027-01-05T18:43:00", False), (two, "2027-01-05T22:43:00", True),
            (two, "2027-01-06T03:10:00", True), (three, "2027-01-06T03:10:00", False),  # GitHub hours late, after midnight
            (three, "2027-01-05T23:33:00", False), (three, "2027-01-06T11:43:00", True),
            (two, "2027-01-05T23:33:00", True),  # the 23:00 run failed: the spare run still counts for the same day
            (one, "2027-01-05T22:43:00", True),  # the 18:00 run never happened: catch up, but not twice at once
            (one + [rec("b", "2027-01-05T22:50:00")], "2027-01-05T23:33:00", False),
        ]:
            self.assertEqual(run.due(posted, at(now)), want, now)


    def test_free(self):
        now = at("2027-01-05T12:30:00")
        with mock.patch.object(run, "AHEAD", dt.timedelta(days=1)):
            hours = lambda posted: [h.strftime("%d %H") for h in run.free(posted, now)]
            self.assertEqual(hours([]), ["05 18", "05 23", "06 12"])
            self.assertEqual(hours([rec("a", "2027-01-05T18:00:00")]), ["05 23", "06 12"])
            self.assertEqual(hours([rec("a", "2027-01-05T18:00:00"), rec("b", "2027-01-05T23:00:00"), rec("c", "2027-01-06T12:00:00")]), [])
        # A reel that Facebook already holds counts once its time has come, and not before.
        held = [rec("a", "2027-01-05T12:00:00"), rec("b", "2027-01-05T18:00:00")]
        self.assertFalse(run.due(held, at("2027-01-05T11:43:00")))
        self.assertFalse(run.due(held, at("2027-01-05T12:30:00")))
        self.assertFalse(run.due(held, at("2027-01-05T18:10:00")))
        self.assertTrue(run.due(held, at("2027-01-05T23:10:00")))


class Post(unittest.TestCase):
    def go(self, reels=(), page=None, refuse=False, broken=(), owner=False, args=("--now",)):
        calls = []

        def call(method, url, **kw):
            calls.append((method, url, kw.get("data") if isinstance(kw.get("data"), dict) else None))
            if url.endswith("/me"):
                return {"id": page or run.PAGE_ID, "name": "Page"}
            if method == "GET" and url.endswith("/" + run.PAGE_ID):
                return {"name": "Page", "access_token": "page-key"} if owner else {"name": "Page"}
            if method == "POST":
                self.assertEqual(os.environ["FB_PAGE_TOKEN"], "page-key" if owner else "t")
            if method == "GET" and url.endswith("/video_reels"):
                return {"data": list(reels)}
            if method == "GET":
                return {"status": {"video_status": "error" if refuse else "ready"}}
            return {"video_id": "77"}

        def make(path, out, after=None):
            if path.stem in broken:
                raise ValueError("broken")
            Path(out).write_bytes(b"x")
            return json.loads(path.read_text())

        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            (d / "episodes").mkdir()
            for n in ("001-a", "002-b"):
                (d / "episodes" / f"{n}.json").write_text(json.dumps({"id": n, "caption": n}))
            with mock.patch.multiple(run, HERE=d, STATE=d / "posted.json", call=call), mock.patch.object(run.make, "make", make), \
                    mock.patch("sys.argv", ["run.py", *args, "--out", str(d / "o.mp4")]), mock.patch.dict(os.environ, FB_PAGE_TOKEN="t"):
                err = None
                try:
                    run.main()
                except (RuntimeError, SystemExit) as e:
                    err = e
            state = json.loads((d / "posted.json").read_text()) if (d / "posted.json").exists() else []
        self.state = state
        return [p["id"] for p in state], [c for c in calls if c[0] == "POST"], err

    def test_posts_and_records(self):
        done, posts, err = self.go()
        self.assertEqual((done, len(posts), err), (["001-a"], 3, None))
        self.assertEqual(posts[-1][2]["video_state"], "PUBLISHED")
        self.assertEqual(self.state[-1]["next"], "002-b")

    def test_schedules_the_coming_slots_once(self):
        slot = lambda self_, now: [now + dt.timedelta(hours=6), now + dt.timedelta(hours=12)][len(self_):]
        with mock.patch.object(run, "due", lambda p, n: False), mock.patch.object(run, "free", slot):
            done, posts, err = self.go(args=())
        self.assertEqual((done, err), (["001-a", "002-b"], None))
        ends = [p[2] for p in posts if p[2] and p[2]["upload_phase"] == "finish"]
        self.assertEqual([e["video_state"] for e in ends], ["SCHEDULED"] * 2)
        self.assertEqual([e["scheduled_publish_time"] for e in ends], [int(dt.datetime.fromisoformat(p["at"]).timestamp()) for p in self.state])

    def test_lost_and_late_reels(self):
        def call(method, url, **kw):
            if url.endswith("/gone") or url.endswith("/late") and not tries.append(1) and len(tries) < 3:
                raise RuntimeError("Object with ID 'x' does not exist")
            return {"status": {"video_status": "ready"}}

        soon = [{**rec(i, "2027-01-05T18:00:00"), "video": i} for i in ("held", "gone", "late")] + [{**rec("old", "2027-01-05T11:00:00"), "video": "gone"}]
        with mock.patch.object(run, "call", call), mock.patch.object(run.time, "sleep"):
            tries = []
            self.assertEqual([p["id"] for p in run.lost(soon, at("2027-01-05T12:00:00"))], ["gone"])
            tries = []
            self.assertTrue(run.wait_live("late"))
            with self.assertRaises(RuntimeError):
                run.wait_live("gone")

    def test_not_twice_when_the_record_was_lost(self):
        self.assertEqual(self.go(reels=[{"id": "5", "description": "001-a"}])[:2], (["001-a"], []))

    def test_wrong_page_posts_nothing(self):
        done, posts, err = self.go(page="999")
        self.assertEqual((done, posts), ([], []))
        self.assertIn("no right to post", str(err))

    def test_key_of_the_person_who_runs_the_page(self):
        self.assertEqual(self.go(page="999", owner=True)[0], ["001-a"])

    def test_broken_episode_is_skipped(self):
        self.assertEqual(self.go(broken=["001-a"])[0], ["002-b"])

    def test_refused_reel_fails_loudly_but_is_recorded(self):
        done, _, err = self.go(refuse=True)
        self.assertEqual(done, ["001-a"])
        self.assertIn("refused", str(err))


class Limit(unittest.TestCase):
    def test_waits_out_the_call_limit(self):
        full, other = RuntimeError("no (400): Application request limit reached [code 4]"), RuntimeError("no [code 100]")
        with mock.patch.object(run.time, "sleep") as nap, mock.patch.object(run, "WAITS", [1, 1]):
            with mock.patch.object(run, "call_once", side_effect=[full, full, {"id": 1}]):
                self.assertEqual(run.call("GET", "x"), {"id": 1})
            self.assertEqual(nap.call_count, 2)
            for err in (full, other):  # the patience is used up, or it is another problem
                with mock.patch.object(run, "call_once", side_effect=err), self.assertRaises(RuntimeError):
                    run.call("GET", "x")


class Bank(unittest.TestCase):
    def test_dates_and_repeats(self):
        with tempfile.TemporaryDirectory() as d:
            (Path(d) / "episodes").mkdir()
            for n, extra in {"001-a": {}, "002-b": {}, "009-ny": {"from": "2026-12-31", "expires": "2027-01-01"}}.items():
                (Path(d) / "episodes" / f"{n}.json").write_text(json.dumps({"id": n, "caption": n, **extra}))
            with mock.patch.object(run, "HERE", Path(d)):
                names = lambda posted, now: [[f.stem for f in q] for q in run.queue(posted, at(now))]
                self.assertEqual(names([], "2026-12-30T10:00:00"), [["001-a", "002-b"], []])
                self.assertEqual(names([], "2026-12-31T10:00:00")[0][0], "009-ny")
                promise = [{**rec("001-a", "2026-12-31T04:50:00"), "next": "002-b"}]
                self.assertEqual(names(promise, "2026-12-31T10:50:00")[0], ["002-b", "009-ny"])  # what the last reel promised
                self.assertEqual(run.after_this(Path(d) / "episodes" / "001-a.json", [], at("2026-12-30T12:00:00")).stem, "002-b")
                self.assertEqual(names([], "2027-01-02T10:00:00"), [["001-a", "002-b"], []])
                both = [rec("001-a", "2026-11-01T10:00:00"), rec("002-b", "2026-12-29T10:00:00")]
                self.assertEqual(names(both, "2026-12-30T10:00:00"), [[], ["001-a"]])


if __name__ == "__main__":
    unittest.main()
