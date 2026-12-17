"""Verify the complete GG 2020 paper offline with pypdf and the supplied source files."""
from collections import Counter
from hashlib import sha256
import json
from pathlib import Path
import re
from unicodedata import normalize

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "DATA"
SOURCE = DATA / "JAM previous questions"
# SHA-256 of the 60 whitespace-free data rows, including session and marks, from
# https://drive.google.com/file/d/1W_b_VdUSCL2f3tP0ZkvEcjr2xUaa9aT4/view
OFFICIAL = "2c1381bb70843bcd60c1e1a6cac604508d59b7135140d5870cf38a73e6c81675"
# Q35 includes a separate bedding symbol outside the embedded stereonet.
Q35 = "d67bc48c6022142a1717f88f8bf83bdcaa46f8f594279c86d0274c41b5504747"
FIGURES = {16: 33, 17: 34, 29: 41, 34: 44, 35: None, 38: 55, 43: 58,
           44: 59, 51: 67, 52: 70, 53: 71, 57: 74, 58: 77}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read_key():
    rows = [line.strip() for page in PdfReader(SOURCE / "Answer key/2020.pdf").pages
            for line in page.extract_text().splitlines() if re.match(r"^\s*\d+\s+2\s+", line)]
    compact = "".join("".join(row.split()) for row in rows)
    require(sha256(compact.encode()).hexdigest() == OFFICIAL, "Key differs from the IIT JAM archive")
    result = {}
    for index, row in enumerate(rows, 1):
        n, session, kind, section, *parts, marks = row.split()
        require(int(n) == index and session == "2", f"Unexpected key row {row}")
        raw = "".join(parts)
        if kind == "NAT":
            lo, hi = raw.split("to")
            answer = {"min": float(lo), "max": float(hi)}
        elif kind == "MSQ":
            answer = raw.split(";")
        else:
            answer = raw
        result[index] = (kind, section, int(marks), answer)
    require(len(result) == 60, "Incomplete key")
    return result


def paper_order(q):
    """Reassemble display lists in the row order of the printed paper."""
    text = q["questionText"]
    if q["questionNumber"] in (13, 15, 19, 21, 26, 27):
        prompt, left, right = text.split("\n\n")
        a, *first = left.splitlines()
        b, *second = right.splitlines()
        text = prompt + a + b + "".join(x + y for x, y in zip(first, second, strict=True))
    if q["questionNumber"] == 56:
        text = text.replace("Grain size (micrometer)\tDry sediment weight (in gram)",
                            "Grain size Dry sediment weight (micrometer) (in gram)")
    if q["options"] is not None:
        text += "".join(f"({letter}){q['options'][letter]}" for letter in "ABCD")
    return text


def compact_text(text):
    # PDF extraction separates superscripts and subscripts from adjacent text.
    return "".join(normalize("NFKC", text).replace("−", "-").split())


def verify():
    questions = json.loads((DATA / "questions/2020.json").read_text(encoding="utf8"))
    require([q["questionNumber"] for q in questions] == list(range(1, 61)), "Expected Q1–60 once each")
    key = read_key()
    source = {}
    for page in PdfReader(SOURCE / "GG2020.pdf").pages[1:]:
        text = page.extract_text().partition("END OF THE QUESTION PAPER")[0]
        text = re.sub(r"Q\.\s*\d+\s*–\s*Q\.\s*\d+ carry [^\n]+", "", text)
        for match in re.finditer(r"(?ms)^Q\.(\d+)\s+(.*?)(?=^Q\.\d+\s|\Z)", text):
            n = int(match[1])
            require(n not in source, f"Duplicate source Q{n}")
            source[n] = (match[2], page)
    require(source.keys() == key.keys(), "Paper and key numbers differ")
    for q in questions:
        n = q["questionNumber"]
        require(q["year"] == 2020 and q["id"] == f"jam-gg-2020-{n:03}", f"Wrong ID Q{n}")
        actual = (q["type"], q["section"], q["marks"], q["correctAnswer"])
        require(actual == key[n] and "alternativeAnswers" not in q, f"Answer or metadata mismatch Q{n}")
        raw, page = source[n]
        require(compact_text(raw) == compact_text(paper_order(q)), f"Text or options differ Q{n}")
        require(q["hasImage"] == (n in FIGURES), f"Wrong figure flag Q{n}")
        if n in FIGURES:
            ext = "png" if n == 35 else "jpg"
            url = f"/images/questions/2020/q{n:03}.{ext}"
            require(q["imageUrl"] == url, f"Incorrect figure path Q{n}")
            data = (ROOT / "public" / url.lstrip("/")).read_bytes()
            if n == 35:
                require(sha256(data).hexdigest() == Q35, "Q35 differs from the checked page crop")
            else:
                original = page["/Resources"]["/XObject"][f"/Image{FIGURES[n]}"].get_data()
                require(data == original, f"Image differs Q{n}")
    require(sum(q["marks"] for q in questions) == 100, "Wrong total")
    print("Verified 60 texts, 160 options, 60 official answers, 13 diagrams and 100 marks.")
    print(dict(Counter(q["type"] for q in questions)))


if __name__ == "__main__":
    verify()
