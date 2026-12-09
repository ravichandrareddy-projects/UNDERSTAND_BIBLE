"""Export full verified Bible text per book for the 5 G-LIC-1 approved pilot editions.

Reads local staged/working USFM sources in `data/sources/bible-texts/working`
and writes compact per-book JSON bundles into `apps/web/public/bibles/<edition>/<BOOK>.json`.
Strictly enforces `data/rights/edition_rights.json` (`host`, `display`, `redistribute` == VERIFIED).
"""

import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "packages" / "ingest" / "parse"))

from usfm import parse, project  # noqa: E402

RIGHTS_PATH = ROOT / "data" / "rights" / "edition_rights.json"
WORKING_ROOT = ROOT / "data" / "sources" / "bible-texts" / "working"
OUT_ROOT = ROOT / "apps" / "web" / "public" / "bibles"

TARGET_EDITIONS = ("eng-web", "eng-bsb", "eng-dra", "hin-irv", "tel-irv")


def main() -> None:
    rights = json.loads(RIGHTS_PATH.read_text(encoding="utf8"))["editions"]
    OUT_ROOT.mkdir(parents=True, exist_ok=True)

    for ed_id in TARGET_EDITIONS:
        rec = rights.get(ed_id)
        if not rec:
            raise RuntimeError(f"Missing rights record for {ed_id}")
        if rec.get("licence_status") != "VERIFIED":
            raise PermissionError(f"Edition {ed_id} is not VERIFIED")
        perms = rec.get("permissions", {})
        for action in ("collect", "store", "host", "display", "redistribute"):
            if perms.get(action) != "VERIFIED":
                raise PermissionError(f"Permission {action} not VERIFIED for {ed_id}")

        allowed_books = set(rec["book_order"])
        wdir = WORKING_ROOT / ed_id
        ed_out = OUT_ROOT / ed_id
        ed_out.mkdir(parents=True, exist_ok=True)

        book_count = 0
        verse_count = 0
        for usfm_path in sorted(wdir.rglob("*.usfm")):
            source = usfm_path.read_text(encoding="utf8")
            book_code, raw_verses, _ = project(parse(source))
            if book_code not in allowed_books:
                continue

            chapters: dict[str, list[dict[str, object]]] = {}
            for ch_str, v_label, _raw_val, nfc_val in raw_verses:
                if not nfc_val:
                    continue
                m = re.match(r"^(\d+)", str(v_label))
                v_num = int(m.group(1)) if m else 0
                if v_num <= 0:
                    continue
                ch_key = str(int(ch_str)) if str(ch_str).isdigit() else str(ch_str)
                entry: dict[str, object] = {"v": v_num, "t": nfc_val}
                if str(v_label) != str(v_num):
                    entry["l"] = str(v_label)
                chapters.setdefault(ch_key, []).append(entry)
                verse_count += 1

            payload = {"book": book_code, "edition": ed_id, "chapters": chapters}
            out_file = ed_out / f"{book_code}.json"
            out_file.write_text(
                json.dumps(payload, ensure_ascii=False, separators=(",", ":")),
                encoding="utf8",
            )
            book_count += 1

        print(f"Exported {ed_id}: {book_count} books, {verse_count} verses -> {ed_out}")


if __name__ == "__main__":
    main()
