"""Check year coverage, source scans and supplied IIT JAM Geology keys offline."""
import json
import re
from hashlib import sha256

from PIL import Image
from pypdf import PdfReader

from verify_2020 import DATA, ROOT, SOURCE, require, verify as verify_2020


def marks(n):
    return 1 if n <= 10 or 41 <= n <= 50 else 2


def parse_answer(n, raw):
    if raw == "Marks to All":
        return {"award": "all"}
    if n <= 30:
        require(re.fullmatch("[A-D]", raw), raw)
        return raw
    if n <= 40:
        require(re.fullmatch("[A-D,; ]+", raw), raw)
        return re.findall("[A-D]", raw)
    # 2019 Q49 lists the two negative endpoints in descending order.
    values = [float(v) for v in re.split(r"\s*to\s*| [–-] ", raw)]
    require(len(values) in (1, 2), raw)
    return {"min": min(values), "max": max(values)}


def read_answers(year, source):
    path, = (SOURCE / "Answer key").glob(f"*{year}*.pdf")
    if "keySha256" in source:
        require(sha256(path.read_bytes()).hexdigest() == source["keySha256"],
                f"{year} archived key changed")
    rows = [" ".join(line.split()).replace("‐", "-") for page in PdfReader(path).pages
            for line in page.extract_text().splitlines()]
    result = {}

    def add(n, raw):
        require(n not in result, f"Duplicate key row {year} Q{n}")
        result[n] = [parse_answer(n, s) for s in raw.strip().split(" or ")]

    # The 2016 key loses line breaks and spacing when extracted.
    if year == 2016:
        compact = "".join("".join(rows).split())
        pattern = r"(\d{1,2})(MCQ|MSQ|NAT)([A-D;0-9.to-]+?)([12])(?=\d{1,2}(?:MCQ|MSQ|NAT)|JAM|$)"
        for n, _, raw, score in re.findall(pattern, compact):
            require(marks(int(n)) == int(score), f"2016 Q{n} marks")
            add(int(n), raw)
    elif year == 2023:
        require(sha256(path.read_bytes()).hexdigest() ==
                "a87fb378d86fdfc0d485e361e7681bb3bb5b1f9906b54611374fe70bb3b59a38",
                "2023 final key changed")
        for row in rows:
            match = re.fullmatch(r"(\d{1,2})(\d{10})(MCQ|MSQ|NAT)([ABC])(.+)([12])",
                                 "".join(row.split()))
            if match:
                number, qid, kind, section, answer, score = match.groups()
                n = int(number)
                expected = ("MCQ", "A") if n <= 30 else ("MSQ", "B") if n <= 40 else ("NAT", "C")
                require(int(qid) == 3651212460 + n and (kind, section) == expected
                        and int(score) == marks(n), f"2023 Q{n} key metadata")
                add(n, answer.replace("OR", " or "))
    elif year in (2024, 2025):
        # IIT Madras gives session and section. IIT Delhi gives the paper code.
        pattern = (r"(\d+) 1 (MCQ|MSQ|NAT) ([ABC]) (.+) ([12])" if year == 2024
                   else r"(\d+) (MCQ|MSQ|NAT) (GG) (.+) ([12])")
        for row in rows:
            match = re.fullmatch(pattern, row)
            if match:
                number, kind, code, raw, score = match.groups()
                n = int(number)
                expected = ("MCQ", "A") if n <= 30 else ("MSQ", "B") if n <= 40 else ("NAT", "C")
                require(kind == expected[0] and code == (expected[1] if year == 2024 else "GG")
                        and int(score) == marks(n), f"{year} Q{n} key metadata")
                add(n, "Marks to All" if raw == "MTA" else raw)
    else:
        columns = r"0?(\d+) ([A-D]) (\d+) ([A-D]) (?:([34]\d) ([A-D, ]+) )?([45]\d) (.+?)(?: (5[6-9]|60) (.+))?"
        pattern = {
            2015: r"(\d+) ([A-D]) [12](?: (\d+) ([A-D;]+(?: or [A-D;]+)?) 2)?(?: (\d+) (.+) [12])?",
            2017: columns,
            2018: r"(\d+) (?:MCQ|MSQ|NAT) [ABC] (.*)",
            2019: columns,
            2021: r"(\d+) (.+)",
            2022: r"(\d+) (?:MCQ|MSQ|NAT) GG (.*) [12]",
        }[year]
        for row in rows:
            match = re.fullmatch(pattern, row)
            if match:
                groups = match.groups()
                for i, (n, raw) in enumerate(zip(groups[::2], groups[1::2])):
                    if n:
                        # 2015 restarts numbering in sections B and C.
                        add(int(n) + ((0, 30, 40)[i] if year == 2015 else 0), raw)
    require(sorted(result) == list(range(1, 61)), f"Incomplete {year} key")
    return result


def verify():
    verify_2020()
    sources = json.loads((ROOT / "scripts/archive_sources.json").read_text(encoding="utf8"))
    seen, images = {}, set()
    keyed = practice = 0
    years = sorted(map(int, sources))
    bank = sorted(int(p.stem) for folder in ("practice", "questions")
                  for p in (DATA / folder).glob("*.json") if p.stem.isdigit())
    require(years == bank and set(range(2005, 2026)).issubset(years),
            "Paper manifest and question bank must cover 2005–2025 and match exactly")
    for year in years:
        folder = "practice" if year < 2015 else "questions"
        records = json.loads((DATA / folder / f"{year}.json").read_text(encoding="utf8"))
        last = {2007: 30, 2013: 30, 2014: 43}.get(year, 44 if year < 2015 else 60)
        expected = [n for n in range(1, last + 1) if year != 2009 or not 9 <= n <= 14]
        require([q["questionNumber"] for q in records] == expected, f"Numbering {year}")
        source = sources[str(year)]
        if year >= 2015 and year != 2020:
            key = read_answers(year, source)
        pages = source["pages"]
        digest = sha256((SOURCE / source["file"]).read_bytes()).hexdigest()
        require(digest == source["sha256"], f"Source PDF changed for {year}. Check page references.")
        for q in records:
            n = q["questionNumber"]
            uid = f"jam-gg-{year}-{n:03}"
            require(q["year"] == year and q["id"] == uid, uid)
            normalize = lambda s: "".join(s.casefold().split())
            signature = (normalize(q["questionText"]), tuple(sorted(
                normalize(v) for v in (q["options"] or {}).values())))
            require(signature not in seen, f"Repeated text and choices {uid}, {seen.get(signature)}")
            seen[signature] = uid
            if year < 2015:
                require(q["correctAnswer"] is None and not q.get("alternativeAnswers"), uid)
                practice += 1
            else:
                keyed += 1
            if year == 2020:
                continue  # The dedicated verifier also checks each original figure.
            if year >= 2015:
                actual = [q["correctAnswer"], *q.get("alternativeAnswers", [])]
                section = "A" if n <= 30 else "B" if n <= 40 else "C"
                kind = {"A": "MCQ", "B": "MSQ", "C": "NAT"}[section]
                require(actual == key[n], f"Key mismatch {uid}")
                require((q["section"], q["type"], q["marks"]) == (section, kind, marks(n)), uid)
            url = f"/images/questions/{year}/q{n:03}.webp"
            require(q["imageUrl"] == url and q["hasImage"] and q["imageIncludesText"], uid)
            require(q["sourcePages"] and all(1 <= p <= pages for p in q["sourcePages"]), uid)
            path = ROOT / "public" / url.lstrip("/")
            digest = sha256(path.read_bytes()).digest()
            require(digest not in images, f"Duplicate scan {uid}")
            images.add(digest)
            with Image.open(path) as image:
                image.load()
    print(f"Verified {len(seen)} records, {keyed} keyed, {practice} practice, {len(images)} full question images.")


if __name__ == "__main__":
    verify()

