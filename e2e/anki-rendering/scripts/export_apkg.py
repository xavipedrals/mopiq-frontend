#!/usr/bin/env python3
"""Export all cards in e2e/anki-rendering/corpus.json + media/ into a valid Anki .apkg.

The generated archive includes both `collection.anki21` and `collection.anki2`
using Anki's canonical SQLite schema plus numbered media entries and a JSON
`media` manifest, so it can be dropped directly into Mopiq (iOS, Android, Web)
or Anki Desktop for hands-on testing.

Usage:
  python3 e2e/anki-rendering/scripts/export_apkg.py [output.apkg]
"""

from __future__ import annotations

import hashlib
import json
import os
import re
import sqlite3
import sys
import tempfile
import time
import zipfile
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
CORPUS_ROOT = SCRIPT_DIR.parent
CORPUS_JSON = CORPUS_ROOT / "corpus.json"
MEDIA_DIR = CORPUS_ROOT / "media"
DEFAULT_OUTPUT = CORPUS_ROOT / "Mopiq-Anki-Rendering-Corpus.apkg"

ROOT_DECK_NAME = "Mopiq Anki Rendering Corpus"
CATEGORY_ORDER = {
    "Basic": "01 Basic",
    "Cloze": "02 Cloze",
    "Image Occlusion": "03 Image Occlusion",
    "Images & Media": "04 Images & Media",
    "MathJax & LaTeX": "05 MathJax & LaTeX",
    "Templates & Filters": "06 Templates & Filters",
    "Formatting & Colors": "07 Formatting & Colors",
    "Security & Edge Cases": "08 Security & Edge Cases",
    "Complex Combos": "09 Complex Combos",
}

LATEX_PRE = (
    "\\documentclass[12pt]{article}\n"
    "\\special{papersize=3in,5in}\n"
    "\\usepackage{amssymb,amsmath}\n"
    "\\pagestyle{empty}\n"
    "\\setlength{\\parindent}{0in}\n"
    "\\begin{document}\n"
)
LATEX_POST = "\\end{document}"

SCHEMA_SQL = """
CREATE TABLE col (
  id integer PRIMARY KEY,
  crt integer NOT NULL,
  mod integer NOT NULL,
  scm integer NOT NULL,
  ver integer NOT NULL,
  dty integer NOT NULL,
  usn integer NOT NULL,
  ls integer NOT NULL,
  conf text NOT NULL,
  models text NOT NULL,
  decks text NOT NULL,
  dconf text NOT NULL,
  tags text NOT NULL
);
CREATE TABLE notes (
  id integer PRIMARY KEY,
  guid text NOT NULL,
  mid integer NOT NULL,
  mod integer NOT NULL,
  usn integer NOT NULL,
  tags text NOT NULL,
  flds text NOT NULL,
  sfld integer NOT NULL,
  csum integer NOT NULL,
  flags integer NOT NULL,
  data text NOT NULL
);
CREATE TABLE cards (
  id integer PRIMARY KEY,
  nid integer NOT NULL,
  did integer NOT NULL,
  ord integer NOT NULL,
  mod integer NOT NULL,
  usn integer NOT NULL,
  type integer NOT NULL,
  queue integer NOT NULL,
  due integer NOT NULL,
  ivl integer NOT NULL,
  factor integer NOT NULL,
  reps integer NOT NULL,
  lapses integer NOT NULL,
  left integer NOT NULL,
  odue integer NOT NULL,
  odid integer NOT NULL,
  flags integer NOT NULL,
  data text NOT NULL
);
CREATE TABLE revlog (
  id integer PRIMARY KEY,
  cid integer NOT NULL,
  usn integer NOT NULL,
  ease integer NOT NULL,
  ivl integer NOT NULL,
  lastIvl integer NOT NULL,
  factor integer NOT NULL,
  time integer NOT NULL,
  type integer NOT NULL
);
CREATE TABLE graves (
  usn integer NOT NULL,
  oid integer NOT NULL,
  type integer NOT NULL
);
CREATE INDEX ix_notes_usn ON notes (usn);
CREATE INDEX ix_cards_usn ON cards (usn);
CREATE INDEX ix_revlog_usn ON revlog (usn);
CREATE INDEX ix_cards_nid ON cards (nid);
CREATE INDEX ix_cards_sched ON cards (did, queue, due);
CREATE INDEX ix_revlog_cid ON revlog (cid);
CREATE INDEX ix_notes_csum ON notes (csum);
"""


def strip_html(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", text or "")).strip()


def anki_checksum(text: str) -> int:
    digest = hashlib.sha1(strip_html(text).encode("utf-8")).hexdigest()
    return int(digest[:8], 16)


def stable_guid(seed: str) -> str:
    alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!#$%&()*+,-./:;<=>?@[]^_`{|}~"
    num = int(hashlib.sha256(seed.encode("utf-8")).hexdigest()[:16], 16)
    chars: list[str] = []
    base = len(alphabet)
    while num > 0:
        num, rem = divmod(num, base)
        chars.append(alphabet[rem])
    return "".join(chars[:10]).ljust(10, "0")


def make_deck_entry(deck_id: int, name: str, now_s: int) -> dict:
    return {
        "id": deck_id,
        "mod": now_s,
        "name": name,
        "usn": -1,
        "lrnToday": [0, 0],
        "revToday": [0, 0],
        "newToday": [0, 0],
        "timeToday": [0, 0],
        "collapsed": False,
        "browserCollapsed": False,
        "desc": "",
        "dyn": 0,
        "conf": 1,
        "extendNew": 0,
        "extendRev": 0,
    }


def make_model_entry(model: dict, default_did: int, now_s: int) -> dict:
    mid = int(model["id"])
    flds = [
        {
            "name": f["name"],
            "ord": int(f.get("ord", idx)),
            "sticky": False,
            "rtl": False,
            "font": "Arial",
            "size": 20,
            "media": [],
        }
        for idx, f in enumerate(model.get("flds", []))
    ]
    tmpls = [
        {
            "name": t.get("name", f"Card {idx + 1}"),
            "ord": int(t.get("ord", idx)),
            "qfmt": t.get("qfmt", ""),
            "afmt": t.get("afmt", ""),
            "bqfmt": "",
            "bafmt": "",
            "did": None,
            "bfont": "",
            "bsize": 0,
        }
        for idx, t in enumerate(model.get("tmpls", []))
    ]
    req = [[t["ord"], "any", [0]] for t in tmpls] if int(model.get("type", 0)) == 0 else []
    return {
        "id": mid,
        "name": model.get("name", f"Model {mid}"),
        "type": int(model.get("type", 0)),
        "mod": now_s,
        "usn": -1,
        "sortf": 0,
        "did": default_did,
        "tmpls": tmpls,
        "flds": flds,
        "css": model.get("css", ""),
        "latexPre": LATEX_PRE,
        "latexPost": LATEX_POST,
        "latexsvg": False,
        "req": req,
        "vers": [],
        "tags": [],
    }


def deck_path_for_card(entry: dict) -> str:
    cat = entry.get("category", "Basic")
    folder = CATEGORY_ORDER.get(cat, cat)
    # Preserve `::Languages::Spanish::Verbs` for the {{Deck}}/{{Subdeck}} card so {{Subdeck}} = "Verbs"
    if entry.get("id") == "synth-special-fields-filters":
        return f"{ROOT_DECK_NAME}::{folder}::Languages::Spanish::Verbs"
    return f"{ROOT_DECK_NAME}::{folder}"


def export_apkg(output_path: Path) -> None:
    corpus = json.loads(CORPUS_JSON.read_text(encoding="utf-8"))
    cards = corpus["cards"]

    now_s = int(time.time())
    now_ms = now_s * 1000
    base_id = 1765000000000

    # Build hierarchical decks (parent + every intermediate prefix)
    decks: dict[str, dict] = {
        "1": make_deck_entry(1, "Default", now_s),
    }
    deck_id_by_name: dict[str, int] = {"Default": 1}
    next_deck_id = base_id + 100

    def ensure_deck(full_name: str) -> int:
        nonlocal next_deck_id
        parts = full_name.split("::")
        cur = ""
        last_id = 1
        for part in parts:
            cur = f"{cur}::{part}" if cur else part
            if cur not in deck_id_by_name:
                did = next_deck_id
                next_deck_id += 1
                deck_id_by_name[cur] = did
                decks[str(did)] = make_deck_entry(did, cur, now_s)
            last_id = deck_id_by_name[cur]
        return last_id

    root_did = ensure_deck(ROOT_DECK_NAME)

    # Collect unique models
    models: dict[str, dict] = {}
    for entry in cards:
        model = entry["model"]
        mid_str = str(model["id"])
        if mid_str not in models:
            models[mid_str] = make_model_entry(model, root_did, now_s)

    conf = {
        "creationOffset": 0,
        "newSpread": 0,
        "dayLearnFirst": False,
        "timeLim": 0,
        "curDeck": root_did,
        "collapseTime": 1200,
        "dueCounts": True,
        "nextPos": len(cards) + 1,
        "sortType": "noteFld",
        "estTimes": True,
        "activeDecks": [root_did],
        "addToCur": True,
        "curModel": int(next(iter(models.keys()))),
        "sortBackwards": False,
        "schedVer": 2,
    }

    dconf = {
        "1": {
            "id": 1,
            "mod": 0,
            "name": "Default",
            "usn": 0,
            "maxTaken": 60,
            "autoplay": True,
            "timer": 0,
            "replayq": True,
            "new": {
                "bury": False,
                "delays": [1.0, 10.0],
                "initialFactor": 2500,
                "ints": [1, 4, 0],
                "order": 1,
                "perDay": 200,
            },
            "rev": {
                "bury": False,
                "ease4": 1.3,
                "ivlFct": 1.0,
                "maxIvl": 36500,
                "perDay": 200,
                "hardFactor": 1.2,
            },
            "lapse": {
                "delays": [10.0],
                "leechAction": 1,
                "leechFails": 8,
                "minInt": 1,
                "mult": 0.0,
            },
            "dyn": False,
            "newMix": 0,
            "newPerDayMinimum": 0,
            "interdayLearningMix": 0,
            "reviewOrder": 0,
            "newSortOrder": 0,
            "newGatherPriority": 0,
        }
    }

    with tempfile.TemporaryDirectory() as tmpdir:
        db_path = Path(tmpdir) / "collection.anki21"
        con = sqlite3.connect(db_path)
        con.executescript(SCHEMA_SQL)

        # Group cards sharing identical (model_id, flds) with distinct ord onto one note
        note_id_by_key: dict[tuple[int, str], tuple[int, set[int]]] = {}
        next_note_id = base_id + 10_000
        next_card_id = base_id + 100_000

        note_count = 0
        card_count = 0

        for idx, entry in enumerate(cards):
            mid = int(entry["model"]["id"])
            expected_fields = len(models[str(mid)]["flds"])
            raw_fields = list(entry.get("rawFields", []))
            while len(raw_fields) < expected_fields:
                raw_fields.append("")
            flds_str = "\x1f".join(raw_fields)
            ord_val = int(entry.get("ord", 0))
            did = ensure_deck(deck_path_for_card(entry))

            note_key = (mid, flds_str)
            existing = note_id_by_key.get(note_key)
            if existing is not None and ord_val not in existing[1]:
                nid = existing[0]
                existing[1].add(ord_val)
            else:
                nid = next_note_id
                next_note_id += 1
                if existing is None:
                    note_id_by_key[note_key] = (nid, {ord_val})
                tags_list = [t.strip().replace(" ", "_") for t in entry.get("tags", []) if t and t.strip()]
                tags_str = f" {' '.join(tags_list)} " if tags_list else ""
                sfld = strip_html(raw_fields[0] if raw_fields else entry["title"])
                csum = anki_checksum(raw_fields[0] if raw_fields else entry["title"])
                guid = stable_guid(f"{entry['id']}:{nid}")
                con.execute(
                    "INSERT INTO notes (id, guid, mid, mod, usn, tags, flds, sfld, csum, flags, data) "
                    "VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, '')",
                    (nid, guid, mid, now_s, tags_str, flds_str, sfld, csum),
                )
                note_count += 1

            cid = next_card_id
            next_card_id += 1
            con.execute(
                "INSERT INTO cards (id, nid, did, ord, mod, usn, type, queue, due, ivl, factor, reps, lapses, left, odue, odid, flags, data) "
                "VALUES (?, ?, ?, ?, ?, -1, 0, 0, ?, 0, 2500, 0, 0, 0, 0, 0, 0, '{}')",
                (cid, nid, did, ord_val, now_s, idx + 1),
            )
            card_count += 1

        con.execute(
            "INSERT INTO col (id, crt, mod, scm, ver, dty, usn, ls, conf, models, decks, dconf, tags) "
            "VALUES (1, ?, ?, ?, 11, 0, 0, 0, ?, ?, ?, ?, '{}')",
            (
                now_s - 86400,
                now_ms,
                now_ms,
                json.dumps(conf),
                json.dumps(models),
                json.dumps(decks),
                json.dumps(dconf),
            ),
        )
        con.commit()
        con.close()

        db_bytes = db_path.read_bytes()

        # Pack all media files from e2e/anki-rendering/media/
        media_files = sorted(
            p for p in MEDIA_DIR.iterdir() if p.is_file() and not p.name.startswith(".")
        )
        media_manifest: dict[str, str] = {}
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(output_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            zf.writestr("collection.anki21", db_bytes)
            zf.writestr("collection.anki2", db_bytes)
            for idx, media_file in enumerate(media_files):
                key = str(idx)
                media_manifest[key] = media_file.name
                zf.write(media_file, arcname=key)
            zf.writestr("media", json.dumps(media_manifest, ensure_ascii=False))

    size_kb = output_path.stat().st_size / 1024
    print(
        f"Exported {output_path} ({size_kb:.1f} KB): "
        f"{note_count} notes, {card_count} cards, {len(models)} models, "
        f"{len(decks) - 1} decks/subdecks, {len(media_files)} media files"
    )


if __name__ == "__main__":
    out = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else DEFAULT_OUTPUT
    export_apkg(out)
