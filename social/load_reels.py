"""Put finished reels (a folder with reels.json, mp4s and covers) into the posting queue.
Queued clips from the first reel's date onward that are not reels are replaced; rows for posted days are never touched."""
import datetime, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from run import HERE, REPO, TAG, TZ, load_queue, save_queue, sh

src, work = sys.argv[1], "/tmp/reels-work"
os.makedirs(work, exist_ok=True)
new = json.load(open(os.path.join(src, "reels.json")))
today = datetime.datetime.now(TZ).date().isoformat()
first = min(i["date"] for i in new)
if first < today:
    raise SystemExit(f"first reel is dated {first}, before today ({today})")
for i in new:
    for k in ("file", "cover_file"):
        if os.path.getsize(os.path.join(src, i[k])) < 50_000:
            raise SystemExit(f"{i[k]} is too small")
q = load_queue(work)
dates = {i["date"] for i in new}
drop = [i for i in q["items"] if i["date"] in dates or (i["date"] >= first and i.get("style") != "reel")]
for i in new:
    for k, u in (("file", "url"), ("cover_file", "cover_url")):
        sh("gh", "release", "upload", TAG, os.path.join(src, i[k]), "-R", REPO, "--clobber")
        i[u] = f"https://github.com/{REPO}/releases/download/{TAG}/{i[k]}"
    i["rendered_at"] = datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")
q["items"] = sorted([i for i in q["items"] if i not in drop] + new, key=lambda i: i["date"])
save_queue(q, work, json.load(open(os.path.join(HERE, "catalog.json"))))
keep = {i.get("file") for i in q["items"]} | {i.get("cover_file") for i in q["items"]}
for i in drop:
    for k in ("file", "cover_file"):
        if i.get(k) and i[k] not in keep:
            sh("gh", "release", "delete-asset", TAG, i[k], "-R", REPO, "-y", check=False)
print("replaced:", [(i["date"], i["id"]) for i in drop])
print("queued:", [(i["date"], i["id"]) for i in q["items"] if i["date"] >= first])
