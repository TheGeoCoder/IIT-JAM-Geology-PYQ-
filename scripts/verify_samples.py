"""Recheck the five sample records against the supplied PDFs with pypdf."""
import json
import re
from pathlib import Path

from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "DATA"
SOURCE = DATA / "JAM previous questions"
PAGES = {(2020, 11): 3, (2020, 33): 8, (2021, 31): 11, (2020, 43): 11, (2019, 47): 12}
KEY_FILES = {2019: "2019GG_key.pdf", 2020: "2020.pdf", 2021: "KEYGG2021_17M.pdf"}


def normalize(text):
    return " ".join(text.split()).replace(" ,", ",").replace("( =", "(=")


def read_key(year, number, text):
    # 2019 prints five columns of answers. 2021 omits section and mark columns.
    if year == 2019:
        raw = re.search(r"(?m)^07 A 22 C 37 B, C 47 (.+)$", text)[1]
        kind, section, marks = "NAT", "C", 1
    elif year == 2021:
        raw = re.search(r"(?m)^31 (.+)$", text)[1]
        kind, section, marks = "MSQ", "B", 2
    else:
        row = next(line for line in text.splitlines() if line.startswith(f"{number} 2 "))
        _, _, kind, section, *tokens, points = row.split()
        marks, raw = int(points), " ".join(tokens)
    answers = []
    for part in raw.strip().split(" or "):
        if kind == "NAT":
            bounds = part.split(" to ")
            answers.append({"min": float(bounds[0]), "max": float(bounds[-1])})
        elif kind == "MSQ":
            answers.append(re.split(r"[,;]\s*", part))
        else:
            answers.append(part)
    return kind, section, marks, answers


def verify():
    questions = json.loads((DATA / "questions.sample.json").read_text(encoding="utf-8"))
    if len(questions) != 5 or {(q["year"], q["questionNumber"]) for q in questions} != set(PAGES):
        raise ValueError("Expected the five distinct sample source references")
    papers = {year: PdfReader(SOURCE / f"GG{year}.pdf") for year in KEY_FILES}
    keys = {year: PdfReader(SOURCE / "Answer key" / name).pages[0].extract_text()
            for year, name in KEY_FILES.items()}
    for q in questions:
        year, number = q["year"], q["questionNumber"]
        page = papers[year].pages[PAGES[year, number] - 1]
        raw = page.extract_text().split(f"Q.{number} ", 1)[1].split(f"Q.{number + 1} ", 1)[0]
        sample = q["questionText"]
        if q["options"]:
            sample += "".join(f" ({letter}) {q['options'][letter]}" for letter in "ABCD")
        if normalize(raw) != sample:
            raise ValueError(f"Text or options differ for {q['id']}")
        actual = (q["type"], q["section"], q["marks"], [q["correctAnswer"], *q.get("alternativeAnswers", [])])
        if read_key(year, number, keys[year]) != actual:
            raise ValueError(f"Answer mismatch for {q['id']}")
        if (year, number) == (2020, 43):
            original = page["/Resources"]["/XObject"]["/Image58"].get_data()
            if not q["hasImage"] or (ROOT / "public" / q["imageUrl"].lstrip("/")).read_bytes() != original:
                raise ValueError("Q43 diagram differs from the original")
        elif q["hasImage"]:
            raise ValueError(f"Unexpected diagram for {q['id']}")
        print(f"Verified {q['id']} ({q['type']})")


if __name__ == "__main__":
    verify()
