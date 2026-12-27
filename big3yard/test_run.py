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
            self.assertEqual(run.due(posted, at(now)), want, now)


class Post(unittest.TestCase):
    def go(self, reels=(), page=None, refuse=False, broken=(), owner=False):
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

        def make(path, out, after=None, when=None):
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
                    mock.patch("sys.argv", ["run.py", "--now", "--out", str(d / "o.mp4")]), mock.patch.dict(os.environ, FB_PAGE_TOKEN="t"):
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


class Ahead(unittest.TestCase):
    def test_free_slots_and_no_double_post(self):
        now = at("2027-01-05T08:00:00")  # 10:00 in South Africa
        up = [rec("a", "2027-01-05T04:50:00")]
        slots = run.free(up, now)
        self.assertEqual([f"{s:%d %H}" for s in slots], ["05 13", "05 19", "06 07", "06 13", "06 19", "07 07", "07 13", "07 19", "08 07"])
        full = up + [{"id": str(s), "at": s.isoformat(), "video": "1"} for s in slots]
        self.assertEqual(run.free(full, now), [])
        for t in ("08:00", "10:47", "10:59", "11:05", "16:50", "17:30"):  # scheduled reels fill their slots, so nothing is made up
            self.assertFalse(run.due(full, at(f"2027-01-05T{t}:00")), t)
        self.assertTrue(run.due(up, at("2027-01-05T11:05:00")))
        self.assertEqual(run.free(up, at("2027-01-05T10:40:00"))[0].hour, 19)  # too late to hand over 13:00

    def test_schedules_with_facebook(self):
        with tempfile.TemporaryDirectory() as d:
            d = Path(d)
            (d / "episodes").mkdir()
            for n in ("001-a", "002-b", "003-c", "004-d", "005-e", "006-f", "007-g", "008-h", "009-i", "010-j"):
                (d / "episodes" / f"{n}.json").write_text(json.dumps({"id": n, "caption": n}))
            sent = []

            def call(method, url, **kw):
                if method == "POST" and isinstance(kw.get("data"), dict) and kw["data"]["upload_phase"] == "finish":
                    sent.append(kw["data"])
                return {"id": run.PAGE_ID, "name": "P", "video_id": "7", "data": [], "status": {"video_status": "ready"}}
            make = lambda path, out, after=None, when=None: (Path(out).write_bytes(b"x"), json.loads(path.read_text()))[1]
            with mock.patch.multiple(run, HERE=d, STATE=d / "posted.json", call=call, due=lambda *_: False), mock.patch.object(run.make, "make", make), \
                    mock.patch("sys.argv", ["run.py", "--out", str(d / "o.mp4")]):
                run.main()
            state = json.loads((d / "posted.json").read_text())
            self.assertEqual(len(sent), run.PER_RUN)
            self.assertEqual({s["video_state"] for s in sent}, {"SCHEDULED"})
            self.assertEqual([int(at(p["at"][:19]).timestamp()) for p in state], [s["scheduled_publish_time"] for s in sent])
            self.assertEqual(len({p["id"] for p in state}), run.PER_RUN)
            self.assertEqual([p["next"] for p in state[:-1]], [p["id"] for p in state[1:]])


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
                for hour, want in (("04:47", "THIS AFTERNOON"), ("10:47", "TONIGHT"), ("16:47", "TOMORROW MORNING")):
                    after, when = run.after_this(Path(d) / "episodes" / "001-a.json", [], at(f"2026-12-30T{hour}:00"))
                    self.assertEqual((after.stem, when), ("002-b", want))
                self.assertEqual(names([], "2027-01-02T10:00:00"), [["001-a", "002-b"], []])
                both = [rec("001-a", "2026-11-01T10:00:00"), rec("002-b", "2026-12-29T10:00:00")]
                self.assertEqual(names(both, "2026-12-30T10:00:00"), [[], ["001-a"]])


if __name__ == "__main__":
    unittest.main()
