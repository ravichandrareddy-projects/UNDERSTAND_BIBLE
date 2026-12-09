"""Reproduce the four OC-05 pilot cases locally. All PostgreSQL access is read-only."""

import argparse
import gzip
from hashlib import sha256
import json
from pathlib import Path
import re
import sys
from zipfile import ZipFile

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "packages/ingest/versify"))
from registry import APPROVED, ROOT, db, gate, manifest, q, versions
from authority import authority
from rules import authority_rows, fingerprint, make_claim

PACKET = Path(__file__).with_name("oc05_pilot_evidence.json")
AUDITS = ROOT / "data/manifests/validation"
# Scope includes adjacent source anchors and one first/last Tobit sample.
FOCUS = {e: {"GEN": ("2", ["24", "25"])} for e in APPROVED}
FOCUS["tel-irv"]["DEU"] = ("1", ["2", "3-4", "5"])
FOCUS["eng-web"]["DEU"] = ("1", ["2", "3", "4", "5"])
for edition in ("eng-bsb", "eng-web"):
    FOCUS[edition]["MAT"] = ("17", ["20", "21", "22"])


def read(path):
    return json.loads(path.read_text(encoding="utf8"))


def require(ok, problem):
    if not ok:
        raise ValueError(problem)


def digest(blob):
    return sha256(blob).hexdigest()


def focus(edition):
    refs = [
        (book, ch, label)
        for book, (ch, labels) in FOCUS[edition].items()
        for label in labels
    ]
    refs.append(("GEN", "3", "1"))
    if edition == "eng-dra":
        refs.extend([("TOB", "1", "1"), ("TOB", "14", "16"), ("TOB", "14", "17")])
    return refs


def snapshot(scopes, scheme):
    """Select only pilot references, small catalogue aggregates and action flags."""
    statements = [
        "BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;",
        gate(scopes, scheme),
    ]
    for e, version in scopes.items():
        where = f"edition={q(e)} AND checksum={q(version['checksum'])}"
        addresses = ",".join("(" + ",".join(map(q, ref)) + ")" for ref in focus(e))
        at = f"(book,chapter,label) IN ({addresses})"
        # Neighbouring labels establish boundaries only. Read mapping proposals at the pilot coordinates.
        claim_at = (
            at
            + " AND ((book='GEN' AND chapter='2' AND label='25') OR (book='TOB' AND label IN ('1','17')) OR (book='MAT' AND label='21') OR (book='DEU' AND label IN ('3','4','3-4')))"
        )
        statements.extend(
            [
                f"""SELECT json_build_array('rows',{q(e)},book,chapter,label,ordinal,
              encode(sha256(convert_to(text_plain,'UTF8')),'hex'),text_plain<>'')
              FROM staging.verse WHERE {where} AND {at} ORDER BY book,chapter,ordinal;""",
                f"""SELECT json_build_array('claims',{q(e)},book,chapter,label,claim,kind,standard_members,
              confidence,evidence,EXISTS (SELECT FROM staging.edition_versification_override o WHERE o.claim=m.claim),
              COALESCE((SELECT decision FROM staging.versification_review r WHERE r.claim=m.claim
              ORDER BY reviewed_at DESC,sequence DESC LIMIT 1),'PENDING'))
              FROM staging.versification_map m WHERE {where} AND {claim_at} AND active
              AND scheme={q(scheme)} AND ledger={q(version["ledger"])} ORDER BY claim;""",
                f"""SELECT json_build_array('catalogue',{q(e)},count(*),count(*) FILTER(WHERE book='TOB'),
              max(chapter_count) FILTER(WHERE book='TOB'),max(verse_rows) FILTER(WHERE book='TOB'))
              FROM content.version_book WHERE {where};""",
            ]
        )
        if e in ("eng-web", "eng-bsb", "eng-dra"):
            statements.append(f"""SELECT json_build_array('english_genesis_cues',{q(e)},
                text_plain ~* '\\m(man|adam)\\M', text_plain ~* '\\mwife\\M', text_plain ~* '\\mnaked\\M',
                text_plain ~* '\\m(not\\s+ashamed|no\\s+shame)\\M')
                FROM staging.verse WHERE {where} AND book='GEN' AND chapter='2' AND label='25';""")
    bsb_checksum = q(scopes["eng-bsb"]["checksum"])
    statements.append(f"""SELECT json_build_array('note','eng-bsb',seq,preceding_label,
        encode(sha256(convert_to(node::text,'UTF8')),'hex'),
        jsonb_path_query_array(node,'$.content[*] ? (@.marker == "ft").content')::text ~ '\\m21\\M')
        FROM staging.annotation WHERE edition='eng-bsb' AND checksum={bsb_checksum}
        AND book='MAT' AND chapter='17' AND preceding_label IN ('20','22') AND kind='footnote' ORDER BY seq;""")
    for e in ("tel-irv", "hin-irv"):
        statements.append(f"""SELECT json_build_array('holds',{q(e)},content.allowed({q(e)},'external_ai'),
          content.allowed({q(e)},'embed'),content.allowed({q(e)},'synthesize_speech'));""")
    statements.append("ROLLBACK;")
    return [
        json.loads(line)
        for line in db("\n".join(statements), private=True).splitlines()
    ]


def capture():
    source, lines = authority()
    scopes = versions(APPROVED)
    receipts = read(AUDITS / "oc04.json")
    snapshot_rows = snapshot(scopes, source["sha256"])
    rules = {
        str(n): {
            "tradition": c[0],
            "native": c[1],
            "standard": c[2],
            "action": c[3],
            "condition": c[8],
        }
        for n, c in authority_rows(lines)
        if n in (3698, 3700, 24561, 25130, 25144, 25145, 25483)
    }
    deuteronomy_rules = [
        n
        for n, c in authority_rows(lines)
        if any(ref.lower().startswith("deu.1:") for ref in c[1:3])
    ]
    packet = {
        "baseline": "1d3bd0e3e824d61d964226cd2754d158892e4d87",
        "scheme_sha256": source["sha256"],
        "authority_lines": rules,
        "expanded_rows_naming_deu_1_in_source_or_target": deuteronomy_rules,
        "editions": {},
    }
    for e, version in scopes.items():
        m = manifest(e)
        receipt = receipts[e]
        wanted = set(focus(e))
        records = [
            (tag, fields) for tag, edition, *fields in snapshot_rows if edition == e
        ]
        native = {tuple(ref[:3]): ref[3:] for tag, ref in records if tag == "rows"}
        archive = ROOT / m["raw_path"]
        require(
            digest(archive.read_bytes()) == version["checksum"], f"{e} archive changed"
        )
        ledger = (ROOT / receipt["ledger_path"]).read_bytes()
        require(digest(ledger) == version["ledger"], f"{e} ledger changed")
        anchors = []
        variant_notes = []
        (catalogue,) = [v for tag, v in records if tag == "catalogue"]
        inventory = m["inventory"]
        tob = inventory["chapter_verse_marker_counts"].get("TOB", [])
        require(
            catalogue
            == [
                len(inventory["books_in_source_index_order"]),
                int(bool(tob)),
                len(tob) or None,
                sum(tob) or None,
            ],
            f"{e} catalogue mismatch",
        )
        chapter_labels = {}
        with ZipFile(archive) as z:
            books = {}
            for book in {ref[0] for ref in wanted}:
                (member,) = [
                    f
                    for f in inventory["files"]
                    if re.search(r"(?:^|[/\-])" + book, f["path"], re.I)
                    and f["path"].lower().endswith((".usfm", ".sfm"))
                ]
                data = z.read(member["path"])
                require(
                    digest(data) == member["sha256"]
                    and re.search(rb"\\id\s+([A-Z0-9]{3})", data)[1].decode() == book,
                    f"{e} {book} member mismatch",
                )
                books[book] = (member["path"], data)
                chapter = None
                for match in re.finditer(
                    rb"(?:^|(?<=\s))\\(c|v)[ \t]+([^ \t\r\n\\]+)", data, re.M
                ):
                    marker, label = match[1], match[2].decode("ascii")
                    if marker == b"c":
                        chapter = label
                    elif (book, chapter) in {
                        (b, ch) for b, ch, _ in wanted
                    } or book == "TOB":
                        chapter_labels.setdefault(f"{book}.{chapter}", []).append(label)
            for line in gzip.decompress(ledger).splitlines():
                book, ch, ordinal, label, start, end, span, body = json.loads(line)
                address = (book, ch, label)
                if address not in wanted:
                    continue
                name, data = books[book]
                segment = data[start:end]
                if (e, book, ch, label) == ("eng-bsb", "MAT", "17", "20"):
                    for note in re.finditer(rb"\\f\s.*?\\f\*", segment, re.S):
                        if re.search(rb"\b21\b", note[0]):
                            variant_notes.append(
                                {
                                    "member_byte_range": [
                                        start + note.start(),
                                        start + note.end(),
                                    ],
                                    "raw_sha256": digest(note[0]),
                                    "names_BYZ_and_TR_and_inclusion": all(
                                        re.search(
                                            rb"\b" + token + rb"\b", note[0], re.I
                                        )
                                        for token in (b"BYZ", b"TR", b"include")
                                    ),
                                }
                            )
                require(
                    digest(segment) == span
                    and re.match(rb"\\v\s+([^\s\\]+)", segment)[1].decode() == label
                    and native.get(address) == [ordinal, body, body != digest(b"")],
                    f"{e} {address} anchor mismatch",
                )
                anchors.append(
                    {
                        "address": list(address),
                        "ordinal": ordinal,
                        "member": name,
                        "byte_range": [start, end],
                        "raw_span_sha256": span,
                        "body_sha256": body,
                        "has_body": native[address][2],
                    }
                )
        expected = {
            r for r in wanted if r[2] in chapter_labels.get(f"{r[0]}.{r[1]}", [])
        }
        require(
            set(native) == expected == {tuple(a["address"]) for a in anchors},
            f"{e} missing/extra native marker",
        )
        require(
            chapter_labels["GEN.2"] == list(map(str, range(1, 26))),
            f"{e} Genesis boundary changed",
        )
        if tob:
            require(
                [len(chapter_labels[f"TOB.{ch}"]) for ch in range(1, len(tob) + 1)]
                == tob,
                "Tobit counts differ",
            )
        claims = []
        for tag, fields in records:
            if tag != "claims":
                continue
            (
                book,
                ch,
                label,
                cid,
                kind,
                members,
                confidence,
                evidence,
                override,
                status,
            ) = fields
            claim = make_claim(
                source,
                version,
                (book, ch, label),
                members,
                kind,
                evidence,
                "override" if override else "scheme",
                confidence,
            )
            require(claim["id"] == cid, f"{e} claim digest mismatch")
            for rule in evidence.get("rules", []):
                for fact in rule["facts"]:
                    address, test = fact["test"].split("=")
                    book_ch, predicate_label = address.upper().split(":")
                    if test == "Last":
                        labels = chapter_labels[book_ch]
                        require(
                            labels == list(map(str, range(1, int(predicate_label) + 1)))
                            and fingerprint(labels) == fact["chapter_labels_sha256"],
                            f"{e} last-verse predicate differs",
                        )
                    elif test == "Exist":
                        ref = (*book_ch.split("."), predicate_label)
                        require(
                            native[ref][2] and native[ref][1] == fact["body_sha256"],
                            f"{e} body predicate differs",
                        )
                    else:
                        raise ValueError(f"unexamined pilot predicate {test}")
            claims.append(
                {
                    "id": cid,
                    "local": [book, ch, label],
                    "kind": kind,
                    "members": members,
                    "confidence": confidence,
                    "evidence": evidence,
                    "origin": claim["origin"],
                    "status": status,
                }
            )
        holds = [v for tag, v in records if tag == "holds"]
        require(not any(any(v) for v in holds), f"{e} IRV workflow holds changed")
        packet["editions"][e] = {
            **version,
            "source_id": m["source_id"],
            "notice_date": receipt["source_notice_date"],
            "embedded_date": receipt["embedded_source_date"],
            "native_books": catalogue[0],
            "tobit_counts": tob,
            "genesis_2_label_list_sha256": fingerprint(chapter_labels["GEN.2"]),
            "chapter_labels": {
                k: v
                for k, v in sorted(chapter_labels.items())
                if k.startswith(("DEU.", "MAT."))
            },
            "anchors": anchors,
            "english_genesis_cues": [
                dict(zip(("man_or_adam", "wife", "naked", "negated_shame"), v))
                for tag, v in records
                if tag == "english_genesis_cues"
            ],
            "claims": claims,
            "bsb_mat17_variant_footnotes": variant_notes,
            "bsb_mat17_notes": [
                {
                    "seq": v[0],
                    "anchor": v[1],
                    "node_sha256": v[2],
                    "ft_mentions_21": v[3],
                }
                for tag, v in records
                if tag == "note"
            ],
        }
    return packet


def check_tracked(packet):
    coverage = read(AUDITS / "oc05.json")
    source = read(ROOT / "data/versification/tvtms-source.json")
    require(
        packet["scheme_sha256"] == source["sha256"]
        and set(packet["editions"]) == set(APPROVED),
        "pilot scope differs",
    )
    for e, v in packet["editions"].items():
        m = manifest(e)
        require(
            v["checksum"] == m["sha256"] == coverage["editions"][e]["checksum"]
            and v["ledger"] == coverage["editions"][e]["ledger"],
            f"{e} version mismatch",
        )
        require(
            v["tobit_counts"]
            == m["inventory"]["chapter_verse_marker_counts"].get("TOB", [])
            and v["native_books"] == len(m["inventory"]["books_in_source_index_order"]),
            f"{e} catalogue differs",
        )
        anchors = {tuple(a["address"]): a for a in v["anchors"]}
        missing = {("MAT", "17", "21")} if e == "eng-bsb" else set()
        require(set(anchors) == set(focus(e)) - missing, f"{e} anchor coverage differs")
        expected_claims = {("GEN", "2", "25")}
        if e in ("eng-bsb", "eng-web"):
            expected_claims.add(("MAT", "17", "21"))
        if e == "eng-dra":
            expected_claims.add(("TOB", "14", "17"))
        require(
            len(v["claims"]) == len(expected_claims)
            and {tuple(c["local"]) for c in v["claims"]} == expected_claims,
            f"{e} pilot claim scope changed",
        )
        gen = []
        for c in v["claims"]:
            require(c["status"] == "PENDING", f"{e} review state changed since pilot")
            rebuilt = make_claim(
                source,
                v,
                c["local"],
                c["members"],
                c["kind"],
                c["evidence"],
                c["origin"],
                c["confidence"],
            )
            require(rebuilt["id"] == c["id"], f"{e} evidence differs from claim ID")
            if "source_verse_sha256" in c["evidence"]:
                require(
                    c["evidence"]["source_verse_sha256"]
                    == anchors[tuple(c["local"])]["body_sha256"],
                    f"{e} source anchor differs",
                )
            if c["local"] == ["GEN", "2", "25"]:
                gen.append(c["id"])
            if e == "eng-bsb" and c["local"] == ["MAT", "17", "21"]:
                require(
                    {"local": c["local"], "claim": c["id"], "status": c["status"]}
                    in coverage["editions"][e]["absence_proposals"],
                    "BSB absence differs from receipt",
                )
        require(
            gen == coverage["editions"][e]["genesis_2_25"], f"{e} Genesis claim differs"
        )
    require(
        not read(ROOT / "data/versification/reviews.json")["decisions"],
        "editorial register changed since pilot",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument(
        "--private",
        action="store_true",
        help="reproduce the snapshot from authorized local staging and archives",
    )
    mode.add_argument(
        "--json",
        action="store_true",
        help="print the reproduced private-staging evidence as metadata only",
    )
    args = parser.parse_args()
    if args.json:
        result = capture()
        check_tracked(result)
        print(json.dumps(result, indent=2, ensure_ascii=True))
    else:
        saved = read(PACKET)
        check_tracked(saved)
        if args.private:
            require(
                capture() == saved,
                "current private evidence differs from the saved pilot",
            )
        print(
            "PASS: "
            + (
                "private read-only replay and tracked receipts"
                if args.private
                else "tracked receipts and claim identities"
            )
        )
