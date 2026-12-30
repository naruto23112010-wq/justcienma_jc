"""Build the daily quiz bank.

A "guess the work" question never uses a poster: posters carry the title in big
letters, which answers the question for the player. It uses a textless backdrop
still instead (TMDB images tagged with no language, which is how TMDB marks
artwork without baked-in text), and falls back to a plot or release-year
question when a work has no such still.
"""
import datetime
import json
import os
import random
import re
import sys
import urllib.request

KEY = "6610f3cb9a6526be075db072322f7f9d"
BASE = "https://api.themoviedb.org/3"
START = datetime.date(2026, 12, 30)
DAYS = 336
SEED = 20261230

def get(path, extra=""):
    url = f"{BASE}{path}{'&' if '?' in path else '?'}api_key={KEY}&language=ar-SA{extra}"
    with urllib.request.urlopen(url, timeout=30) as r:
        return json.load(r)

def norm(t):
    t = (t or "").replace("\u0640", "").strip()
    return re.sub(r"\s+", " ", t)

# ------------------------------------------------------------------ the pool
pages = []
for kind, path in [("movie", "/movie/popular"), ("movie", "/movie/top_rated"),
                   ("tv", "/tv/popular"), ("tv", "/tv/top_rated")]:
    for p in range(1, 16):
        try:
            pages.append((kind, get(f"{path}?page={p}")))
        except Exception as e:
            print("pool page failed", path, p, e, file=sys.stderr)

pool = {}
for kind, data in pages:
    for m in data.get("results", []):
        title = norm(m.get("title") or m.get("name") or "")
        overview = norm(m.get("overview") or "")
        date = m.get("release_date") or m.get("first_air_date") or ""
        year = date[:4]
        votes = m.get("vote_count") or 0
        if not title or not year.isdigit() or votes < 150:
            continue
        if not re.search(r"[\u0600-\u06FF]", title):
            continue
        key = title.lower()
        if key in pool:
            continue
        pool[key] = {"id": m.get("id"), "kind": kind, "title": title, "overview": overview,
                     "year": int(year), "votes": votes}

entries = sorted(pool.values(), key=lambda e: -e["votes"])[:360]
print("pool size", len(entries), file=sys.stderr)

# --------------------------------------------------------------- textless art
CACHE = "/tmp/tmdb_images_cache.json"
cache = {}
if os.path.exists(CACHE):
    try:
        cache = json.load(open(CACHE))
    except Exception:
        cache = {}

# Backdrops that still showed the title after looking at every image by eye.
# Each is swapped for a textless alternate of the same work, so a "which film
# is this shot from?" question never answers itself.
IMAGE_REPLACEMENTS = {
    "/2spEHYDcyE9r9mS7AFEscfKVDzO.jpg": "/hJ5R9d6QuH3tzr8L8neZZTuzNXm.jpg",  # بليد رانر: اسم الفيلم مطبوع على الصورة
    "/4xKG4S1IyLIglHbCYGJDsptgQNh.jpg": "/zPof3eV5fCtvMYqMMftFHYNhHmr.jpg",  # فيوتشراما: لوحة مكتوب عليها futu
}


def textless_backdrop(entry):
    """The best TMDB backdrop for this work that carries no language tag."""
    key = f"{entry['kind']}:{entry['id']}"
    if key not in cache:
        try:
            data = get(f"/{entry['kind']}/{entry['id']}/images", "&include_image_language=null")
            picks = []
            for img in data.get("backdrops", []):
                w = img.get("width") or 0
                h = img.get("height") or 1
                ratio = w / h if h else 0
                if w < 1280 or not (1.6 <= ratio <= 1.9):
                    continue
                if img.get("iso_639_1"):
                    continue
                picks.append({"path": img["file_path"], "vote": img.get("vote_average") or 0})
            picks.sort(key=lambda i: -i["vote"])
            cache[key] = picks[:4]
        except Exception as e:
            print("images failed", key, e, file=sys.stderr)
            cache[key] = []
    if not cache[key]:
        return None
    path = cache[key][0]["path"]
    return IMAGE_REPLACEMENTS.get(path, path)

# ------------------------------------------------------------------ the bank
rng = random.Random(SEED)
rng.shuffle(entries)
targets = entries[:DAYS]

def pick_distractors(target, n, r):
    same = [e for e in entries if e["kind"] == target["kind"] and e["title"].lower() != target["title"].lower()]
    r.shuffle(same)
    out, seen = [], {target["title"].lower()}
    for e in same:
        low = e["title"].lower()
        if low in seen:
            continue
        seen.add(low)
        out.append(e["title"])
        if len(out) == n:
            break
    return out

def sq(s):
    return s.replace("'", "''")

rows, manifest = [], []
for i in range(DAYS):
    d = START + datetime.timedelta(days=i)
    t = targets[i]
    r = random.Random(SEED + i * 7)
    wanted = ["still", "overview", "still", "year"][i % 4]
    image = None

    if wanted == "still":
        image = textless_backdrop(t)
        if not image:
            # No artwork without a title on it: ask about the plot, or the year.
            wanted = "overview" if len(t["overview"]) >= 120 else "year"

    if wanted == "still":
        prompt = "اللقطة دي من أنهي فيلم؟" if t["kind"] == "movie" else "اللقطة دي من أنهي مسلسل؟"
        opts = [t["title"]] + pick_distractors(t, 3, r)
        manifest.append({"date": d.isoformat(), "id": t["id"], "kind": t["kind"],
                         "image": image, "title": t["title"]})
    elif wanted == "overview":
        if len(t["overview"]) < 120:
            wanted = "year"
        else:
            ov = t["overview"][:240]
            if len(ov) < len(t["overview"]):
                ov = ov[:ov.rfind(" ")] + "…"
            prompt = "من القصة دي، العمل اسمه إيه؟\n\n" + ov
            opts = [t["title"]] + pick_distractors(t, 3, r)
    if wanted == "year":
        prompt = ("«%s» نزل سنة كام؟" if t["kind"] == "movie" else "«%s» أول ما اتعرض كان سنة كام؟") % t["title"]
        years = {t["year"]}
        while len(years) < 4:
            years.add(t["year"] + r.choice([-12, -9, -7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 6, 8]))
        opts = [str(t["year"])] + [str(y) for y in years if str(y) != str(t["year"])][:3]

    r.shuffle(opts)
    correct = opts.index(str(t["year"])) if wanted == "year" else opts.index(t["title"])
    poster_sql = ("'" + sq(image) + "'") if image else "null"
    rows.append(
        "insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)\n"
        f"values ('{d.isoformat()}', '{wanted}', '{sq(prompt)}', {poster_sql}, "
        f"'{sq(json.dumps(opts, ensure_ascii=False))}'::jsonb, {correct}, {t['id']}, '{t['kind']}')\n"
        "on conflict (play_date) do nothing;"
    )

json.dump(cache, open(CACHE, "w"))
json.dump(manifest, open("/workspace/jc/scripts/stills_manifest.json", "w"), ensure_ascii=False, indent=1)

print("begin;")
print("\n".join(rows))
print("commit;")
print("stills", len(manifest), file=sys.stderr)
