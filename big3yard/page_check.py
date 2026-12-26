"""What was posted on the page lately, and by which app? Read-only. Prints only what the page already shows in public."""
import run

run.use_page_key()
for edge in ("posts", "scheduled_posts"):
    try:
        got = run.call("GET", f"{run.GRAPH}/{run.PAGE_ID}/{edge}", params={"fields": "id,created_time,scheduled_publish_time,message,status_type,application{name,id}", "limit": 12}).get("data", [])
    except RuntimeError as e:
        print(edge, e)
        continue
    print(f"::group::{edge} {len(got)}")
    for p in got:
        print("POST", edge, p.get("created_time") or p.get("scheduled_publish_time"), p.get("status_type"), (p.get("application") or {}).get("name"), "|", " ".join((p.get("message") or "").split())[:170])
    print("::endgroup::")
