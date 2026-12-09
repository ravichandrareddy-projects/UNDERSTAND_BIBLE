"""Validate the 2026-11-24 research snapshot offline. Reads metadata only."""
import argparse
import csv
import hashlib
import json
from collections import Counter
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[2]
INDEX_SHA256 = "9343b02246572d6fea17e40af28734cc26e0fbae144c823b382ad37dd8b449f0"
APPROVAL = {
    "eng-web": "APPROVED FOR INGESTION",
    "eng-bsb": "APPROVED FOR INGESTION",
    "eng-dra": "APPROVED FOR INGESTION",
    "tel-irv": "APPROVED WITH CONDITIONS",
    "hin-irv": "APPROVED WITH CONDITIONS",
}
POLICY_FIELDS = {
    "commercial": "commercial",
    "host": "host",
    "cache": "cache",
    "offline": "offline",
    "index": "index",
    "ai_retrieval_local": "local_retrieval",
    "external_ai": "external_ai",
    "embedding": "embed",
    "tts": "synthesize_speech",
    "recorded_audio": "recorded_audio",
}


def read_rows(path):
    with path.open(encoding="utf-8-sig", newline="") as source:
        return list(csv.DictReader(source))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check(index_path):
    rows = read_rows(ROOT / "docs/data/phase_02_edition_research.csv")
    registry = json.loads(
        (ROOT / "data/rights/edition_rights.json").read_text(encoding="utf-8")
    )["editions"]
    classes = Counter(row["classification"] for row in rows)
    allowed = {
        "RESEARCH REQUIRED", "PERMISSION REQUIRED", "NOT APPROVED", *APPROVAL.values()
    }
    require(set(classes) == allowed, "Unknown or missing decision class")
    ids = {row["edition_id"] for row in rows}
    require(len(ids) == len(rows) == 1590, "Missing or duplicate edition record")
    required = {
        "edition_id", "name", "language", "publisher_or_distributor",
        "copyright_holder_or_notice", "tradition_canon", "source_website",
        "download_or_api", "licence", "attribution", "modification", "training",
        "territory", "evidence_url", "evidence_checked", "verification_status",
        *POLICY_FIELDS,
    }
    approvals = {}
    for row in rows:
        key = row["edition_id"]
        require(all(row.get(field, "").strip() for field in required), f"Incomplete {key}")
        require(urlsplit(row["evidence_url"]).scheme == "https", f"Evidence URL: {key}")
        require(row["training"] != "VERIFIED", f"Unexpected training grant: {key}")
        if row["classification"] in APPROVAL.values():
            project = row["project_id"]
            require(project not in approvals, f"Duplicate approval: {project}")
            approvals[project] = row["classification"]
            grant = registry[project]
            require(grant["source_id"] == key, f"Wrong upstream version: {project}")
            for field, action in POLICY_FIELDS.items():
                require(row[field] == grant["permissions"][action], f"{project} / {field}")
        if key in {"eng-kjv", "eng-kjv2006", "engkjvcpb"}:
            require(row["classification"] == "NOT APPROVED", f"KJV hold missing: {key}")
    require(approvals == APPROVAL, "Pilot eligibility changed")
    legacy = {row["internal_id"] for row in read_rows(ROOT / "docs/data/edition_catalogue.csv")}
    projects = {row["project_id"] for row in rows}
    replacements = {
        "eng-nasb": {"eng-nasb-1995", "eng-nasb-2020"},
        "por-almeida": {"por-ara", "por-arc", "por-naa"},
        "kor-gap": {"kor-1910"},
    }
    for old in legacy:
        require(replacements.get(old, {old}) <= projects, f"Missing planning entry: {old}")
    if index_path:
        require(hashlib.sha256(index_path.read_bytes()).hexdigest() == INDEX_SHA256,
                "Official metadata index differs from the dated snapshot")
        upstream_ids = {row["translationId"] for row in read_rows(index_path)}
        catalogued = {row["edition_id"] for row in rows if row["index_redistributable"] in {"True", "False"}}
        require(upstream_ids == catalogued and len(catalogued) == 1558, "Index coverage mismatch")
    print(f"Validated {len(rows)} records, {len(legacy)} planning entries and {len(approvals)} approved pilot IDs.")
    print(dict(sorted(classes.items())))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--index", type=Path, help="Optional official translations.csv snapshot")
    check(parser.parse_args().index)
