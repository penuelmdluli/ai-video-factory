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
        one = [rec("a", "2027-01-05T06:50:00")]
        two = one + [rec("b", "2027-01-05T11:50:00")]
        three = two + [rec("c", "2027-01-05T15:50:00")]
        for posted, now, want in [
            ([], "2027-01-05T06:00:00", False), ([], "2027-01-05T06:47:00", True),
            (one, "2027-01-05T07:47:00", False), (one, "2027-01-05T11:47:00", True),
            (two, "2027-01-05T12:47:00", False), (two, "2027-01-05T15:47:00", True),
            (three, "2027-01-05T17:47:00", False), (three, "2027-01-06T06:47:00", True),
            (one, "2027-01-05T15:47:00", True),  # the 14:00 run never happened: catch up, but not twice at once
            (one + [rec("b", "2027-01-05T15:50:00")], "2027-01-05T16:47:00", False),
        ]:
            self.assertEqual(run.due(posted, at(now)), want, now)


class Ahead(unittest.TestCase):
    def test_free_slots(self):
        hours = lambda posted, now: [f"{h:%d %H}" for h in run.free(posted, at(now))]
        self.assertEqual(hours([rec("a", "2027-01-05T06:50:00")], "2027-01-05T08:00:00")[:4], ["05 14", "05 18", "06 09"])
        self.assertEqual(hours([], "2027-01-05T07:19:00"), ["05 14", "05 18", "06 09"])  # the daily backup covers a whole day
        self.assertEqual(hours([], "2027-01-05T11:40:00")[0], "05 18")  # 14:00 is too close: the next run posts it late
        taken = [rec("a", "2027-01-05T12:00:00"), rec("b", "2027-01-05T16:00:00")]
        self.assertEqual(hours(taken, "2027-01-05T08:00:00")[0], "06 09")

    def test_a_reel_handed_over_in_advance_counts_only_when_its_time_has_come(self):
        ahead = [rec("a", "2027-01-05T07:00:00"), rec("b", "2027-01-05T12:00:00")]
        self.assertFalse(run.due(ahead, at("2027-01-05T06:43:00")))  # just before its slot: posting now would double it
        self.assertFalse(run.due(ahead, at("2027-01-05T11:41:00")))
        self.assertFalse(run.due(ahead, at("2027-01-05T07:10:00")))
        self.assertFalse(run.due(ahead, at("2027-01-05T12:05:00")))
        self.assertTrue(run.due(ahead, at("2027-01-05T15:45:00")))


    def test_too_early(self):
        plan = lambda i, s, **k: {**rec(i, s), "planned": True, **k}
        posted = [plan("out", "2027-01-05T07:00:00"), plan("old", "2027-01-05T12:00:00"),
                  plan("long", "2027-01-05T16:00:00", handed="2027-01-03T16:00:00+00:00"),
                  plan("fresh", "2027-01-06T07:00:00", handed="2027-01-05T07:00:00+00:00"), plan("later", "2027-01-06T12:00:00")]
        self.assertEqual([p["id"] for p in run.too_early(posted, at("2027-01-05T07:19:00"))], ["old", "long"])
        self.assertEqual([p["id"] for p in run.too_early(posted, at("2027-01-05T11:45:00"))], ["long"])


class Post(unittest.TestCase):
    def swap(self, published=False, fail=None):
        soon = (dt.datetime.now(dt.timezone.utc) + dt.timedelta(hours=5)).isoformat(timespec="seconds")
        old = {"id": "001-a", "at": soon, "video": "1", "planned": True, "next": "002-b"}
        calls = []

        def call(method, url, **kw):
            calls.append((method, url.rsplit("/", 1)[-1]))
            if fail and (method, url.rsplit("/", 1)[-1]) == fail:
                raise RuntimeError("no")
            return {"published": published, "video_id": "77", "status": {"video_status": "ready"}}

        with tempfile.TemporaryDirectory() as d:
            state = Path(d) / "posted.json"
            state.write_text(json.dumps([old, rec("z", "2026-01-01T00:00:00")]))
            out = Path(d) / "o.mp4"
            out.write_bytes(b"x")
            with mock.patch.multiple(run, HERE=Path(d), STATE=state, call=call), mock.patch.object(run.make, "make", lambda *a, **k: {"caption": "c"}):
                try:
                    run.hand_over_again(json.loads(state.read_text()), "001-a", mock.Mock(out=str(out)))
                except RuntimeError:
                    pass
            return soon, json.loads(state.read_text()), calls

    def test_swaps_a_waiting_reel_in_its_own_slot(self):
        soon, state, calls = self.swap()
        self.assertEqual([(p["id"], p["video"]) for p in state], [("001-a", "77"), ("z", "1")])
        self.assertEqual((state[0]["at"], state[0]["next"]), (soon, "002-b"))
        self.assertIn(("DELETE", "1"), calls)

    def test_never_deletes_a_published_reel_or_adds_a_second_one(self):
        for case in ({"published": True}, {"published": None}, {"fail": ("DELETE", "1")}):
            _, state, calls = self.swap(**case)
            self.assertEqual(state[0]["video"], "1")
            self.assertNotIn("POST", [c[0] for c in calls])
            self.assertTrue(case.get("fail") or ("DELETE", "1") not in calls)

    def test_frees_the_slot_when_the_new_copy_fails(self):
        self.assertEqual([p["id"] for p in self.swap(fail=("POST", "video_reels"))[1]], ["z"])

    def test_fills_the_coming_days_once(self):
        done, posts, err = self.go(args=())
        sent = [c[2] for c in posts if (c[2] or {}).get("upload_phase") == "finish"]
        self.assertEqual((done, err), (["001-a", "002-b"], None))
        self.assertIn("SCHEDULED", [s["video_state"] for s in sent])
        self.assertTrue(all(s["scheduled_publish_time"] > dt.datetime.now().timestamp() + 600 for s in sent if s["video_state"] == "SCHEDULED"))
        self.assertEqual(len({p["at"] for p in self.state}), 2)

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
                self.assertEqual(run.after_this(Path(d) / "episodes" / "001-a.json", [], at("2026-12-30T10:00:00")).stem, "002-b")
                self.assertEqual(names([], "2027-01-02T10:00:00"), [["001-a", "002-b"], []])
                both = [rec("001-a", "2026-11-01T10:00:00"), rec("002-b", "2026-12-29T10:00:00")]
                self.assertEqual(names(both, "2026-12-30T10:00:00"), [[], ["001-a"]])


if __name__ == "__main__":
    unittest.main()
