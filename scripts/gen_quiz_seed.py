import json, random, re, urllib.request, datetime, sys

KEY = "6610f3cb9a6526be075db072322f7f9d"
BASE = "https://api.themoviedb.org/3"

def get(path):
    url = f"{BASE}{path}{'&' if '?' in path else '?'}api_key={KEY}&language=ar-SA"
    with urllib.request.urlopen(url, timeout=30) as r:
        return json.load(r)

pages = []
for kind, path in [("movie","/movie/popular"),("movie","/movie/top_rated"),
                   ("tv","/tv/popular"),("tv","/tv/top_rated")]:
    for p in range(1, 16):
        try:
            pages.append((kind, get(f"{path}?page={p}")))
        except Exception as e:
            print("fail", path, p, e, file=sys.stderr)

def norm(t):
    t = (t or "").replace("\u0640","").strip()
    return re.sub(r"\s+", " ", t)

pool = {}
for kind, data in pages:
    for m in data.get("results", []):
        title = norm(m.get("title") or m.get("name") or "")
        overview = norm(m.get("overview") or "")
        poster = m.get("poster_path") or ""
        date = m.get("release_date") or m.get("first_air_date") or ""
        year = date[:4]
        votes = m.get("vote_count") or 0
        if not title or not poster or not year.isdigit():
            continue
        if votes < 150:
            continue
        if not re.search(r"[\u0600-\u06FF]", title):
            continue
        key = title.lower()
        if key in pool:
            continue
        pool[key] = {
            "id": m.get("id"), "kind": kind, "title": title, "overview": overview,
            "poster": poster, "year": int(year), "votes": votes,
        }

entries = sorted(pool.values(), key=lambda e: -e["votes"])[:360]
print("pool size", len(entries), file=sys.stderr)

start = datetime.date(2026, 12, 30)
days = 336
rng = random.Random(20261230)
rng.shuffle(entries)
targets = entries[:days]

def pick_distractors(target, n, r):
    same = [e for e in entries if e["kind"] == target["kind"] and e["title"].lower() != target["title"].lower()]
    r.shuffle(same)
    out = []
    seen = {target["title"].lower()}
    for e in same:
        if e["title"].lower() in seen:
            continue
        seen.add(e["title"].lower())
        out.append(e["title"])
        if len(out) == n:
            break
    return out

def sq(s):
    return s.replace("'", "''")

rows = []
for i in range(days):
    d = start + datetime.timedelta(days=i)
    t = targets[i]
    r = random.Random(20261230 + i * 7)
    kind = ["poster","overview","poster","year"][i % 4]
    if kind == "overview" and len(t["overview"]) < 120:
        kind = "poster"
    poster = None
    if kind == "poster":
        prompt = "الفيلم ده اسمه إيه؟" if t["kind"] == "movie" else "المسلسل ده اسمه إيه؟"
        opts = [t["title"]] + pick_distractors(t, 3, r)
        poster = t["poster"]
    elif kind == "overview":
        ov = t["overview"][:240]
        if len(ov) < len(t["overview"]):
            ov = ov[:ov.rfind(" ")] + "…"
        prompt = "من القصة دي، العمل اسمه إيه؟\n\n" + ov
        opts = [t["title"]] + pick_distractors(t, 3, r)
    else:
        prompt = ("«%s» نزل سنة كام؟" if t["kind"] == "movie" else "«%s» أول ما اتعرض كان سنة كام؟") % t["title"]
        years = {t["year"]}
        while len(years) < 4:
            years.add(t["year"] + r.choice([-12,-9,-7,-5,-4,-3,-2,-1,1,2,3,4,6,8]))
        opts = [str(y) for y in years]
        opts = [str(t["year"])] + [o for o in opts if o != str(t["year"])][:3]
    r.shuffle(opts)
    correct = opts.index(str(t["year"])) if kind == "year" else opts.index(t["title"])
    opts_json = json.dumps(opts, ensure_ascii=False)
    poster_sql = ("'" + sq(poster) + "'") if poster else "null"
    rows.append(
        "insert into public.jc_quiz_questions (play_date, kind, prompt, poster_path, options, correct_index, tmdb_id, media_type)\n"
        f"values ('{d.isoformat()}', '{kind}', '{sq(prompt)}', "
        f"{poster_sql}, '{sq(opts_json)}'::jsonb, {correct}, {t['id']}, '{t['kind']}')\n"
        "on conflict (play_date) do nothing;"
    )

print("begin;")
print("\n".join(rows))
print("commit;")
