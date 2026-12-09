# Phase 2 implementation roadmap and research handoff

Owner review · 24 November 2026 · Backend, Bible Library & AI Infrastructure

**First decision:** accept the current five-version pilot as the library boundary for the next engineering step and assign the OC-05 editorial reviewers. Then use OC-06/08 to validate native book lists and signed-off examples before OC-09 exposes any real chapter. The near-term backend recommendation is Fastify with local PostgreSQL and a separately approved synthetic Supabase evaluation. [Architecture](PHASE_02_BACKEND_ARCHITECTURE.md) · [Licensing catalogue](BIBLE_EDITION_LICENSING_CATALOGUE.md)

## Decision sequence

Estimates are focused engineer-days for a small first slice on the existing repository. They start after dependencies and owner decisions, exclude publisher turnaround, and do not imply feature completion. Editorial and Antigravity time are separate.

| Order and task IDs | Deliverable and dependencies | Acceptance gate | Estimate |
| --- | --- | --- | --- |
| 1 · OC-05 editorial pilot | Named English, Telugu and Hindi reviewers examine GEN 2:25, Telugu DEU 1:3-4, BSB MAT 17 gap and DRA Tobit. Owner confirms which cases may receive written review events. | Record approval, dispute or pending status against exact candidate/edition/version. Reproduce both directions; absence, unaligned and verified remain distinct. V-07 stays open until its gold cases pass. | 1–2 engineering days plus 2–5 reviewer-days for the pilot |
| 2 · OC-06/08 and OC-29 | Validate five edition-native catalogues, membership, notes, primary sources and rights actions. Review Greek/Slavonic Orthodox profiles with advisers. Specify release/withdrawal receipts and exercise them on synthetic records. | Local evidence packet, failure cases and repeated build/rollback. No additional import or production seeding. Obtain separate owner approval for any migration or public version. | 4–8 days plus canon/rights review |
| 3 · OC-09 and AG contract review | Versioned editions, book catalogue and first chapter batch. Extend the OpenAPI file, runtime schemas and generated/checkable types in the implementation change. Antigravity owns the browser adapter. | Health-only baseline still safe before release. Empty catalogue, 404 restrictions, literal labels, credit on every page, cursor replay and mobile budgets pass on synthetic data. Owner approves any production promotion. | 3–6 days + 1–2 Antigravity days |
| 4 · OC-10/11 | Reference parser and bounded parallel lookup. Enable a pair/range only on complete reviewed evidence. An independent panel can operate earlier once both editions are published and readable. | Native digits, missing book, split, merge, bridge, omission, disputed map and revoke-one-side tests. | 4–8 days for pilot languages and cases |
| 5 · OC-12/13/32 | After owner approval, compare managed providers on synthetic data, then implement identity, preferences, per-edition position, notes, highlights and sync in reviewed migrations. | RLS denies other accounts for select/insert/update/delete, pooled reuse isolates subjects, legacy positions migrate, anonymous import is idempotent, conflicts and erasure are recoverable. | 2–4 days evaluation, 6–12 days first sync slice |
| 6 · OC-14–17 | Local reference/lexical baseline, then an optional rights-filtered vector index and cross-language search benchmark. | Per-language gold metrics and latency recorded, snippets honor display, revocation reaches derived stores, IRV text never enters vector/external pipelines. | 5–10 days plus gold-set authoring |
| 7 · OC-18–21 | Review provenance and field-level reuse, then model people, genealogy, geography, chronology and chapter links for a small reviewed sample. | Separate Matthew/Luke accounts, typed cited edges, alternatives and confidence. No invented parents, routes, dates or coordinates. | 5–10 days plus specialist review |
| 8 · OC-22–24 | Retrieval-only answer, frozen RAG and a small T4 comparison. Consider QLoRA only when the baseline exposes a repeatable failure. | Cleared dataset and processor, exact rendered quotes, valid and supported citations, uncertainty labels, reviewer approval and cost per accepted item. Scale after owner decision. | 5–9 days baseline, optional 3–5 days tuning |
| 9 · OC-25/26/28/30/31 | Private plan progress, notification preferences, optional signed offline bundles and load/restore/revocation tests. Add cache infrastructure if measurements justify it. | Synthetic time-zone, retries, missed reminders and offline-grant tests; mobile/network budgets pass under denial, cold load and concurrent usage. | 6–12 days for the pilot slice |
| Separate R&D · Adaptive Reading Focus | Privacy and accessibility review, then an Antigravity-owned opt-in experiment. | Local-only trial, six eligible days, earliest offer on day seven, reset/disable, no saved annotation or completion event. | 2–3 design days, 3–5 prototype days, seven observation days |

The 21 CORE entries in the original plan are planning scope. The other 15 CORE candidates remain deferred, and the sixth pilot candidate KJV remains held. Prefer one approved version at a time for future expansion. Publication, external deployment, additional imports, paid services and major migrations each require owner approval. [OC task definitions](OPENCODE_TASKS.md) · [Original roadmap](DEVELOPMENT_ROADMAP.md) · [Decision register](DECISION_REQUESTS.md)

## Research delivery and desktop handoff

| Artifact | Contents |
| --- | --- |
| [Backend architecture](PHASE_02_BACKEND_ARCHITECTURE.md) | Database boundaries, edition selection, anonymous migration, private sync, contract corrections and typed examples. |
| [Edition licensing catalogue](BIBLE_EDITION_LICENSING_CATALOGUE.md) and [filterable inventory](data/phase_02_edition_research.csv) | 1,590 dated records, 92 project priorities, source notices, verification levels and action-specific fields. [Offline validation](audits/phase02_catalogue.py) |
| [Supabase evaluation](SUPABASE_EVALUATION.md) | Four deployments compared, price assumptions, RLS/pooling, restore, portability and decision experiment. |
| [Ingestion strategy](BIBLE_INGESTION_STRATEGY.md) | OC-04/05 audit, proposed version/replay/rollback protocol and mobile benchmarks. |
| [AI models and hosting](AI_MODEL_AND_HOSTING_RESEARCH.md) | RAG, training and retrieval rights, T4 trials, evaluations, human review and six hosting options. |
| [Adaptive focus research](ADAPTIVE_READING_FOCUS_RND.md) | Data minimization, six-day summaries, seventh-day offer, accessibility and test plan. |
| This roadmap, [status](STATUS.md) and [decisions](DECISION_REQUESTS.md) | Work sequence, estimates, blockers, recommended next task and owner choices. |

The five owner-requested convenience copies are together in **data/sources/collected-bibles/** under the local workspace, with descriptive English filenames and their original archive contents and notices. That directory is excluded from Git. Each destination SHA-256 matches its versioned [source manifest](../data/manifests/bible). Keep the versioned raw evidence paths for audit and ingestion. The [library validation receipts](../data/manifests/validation) and [study rights](../data/rights/study_sources.json) remain the provenance records.

## Verification performed for this handoff

| Command or check | Result |
| --- | --- |
| `python -B docs/audits/phase02_catalogue.py --index .local/phase02-catalogue.csv` | Verified all 1,558 upstream source IDs against the hashed official metadata index, all 81 legacy planning entries including replacements, 1,590 unique records and the five approved records against their action registry. The checker can also run without the local index. |
| `pnpm.cmd lint` and `pnpm.cmd typecheck` | ESLint passed with zero warnings. API and web typechecks passed. The local pnpm shim was prepended to PATH. |
| `pnpm.cmd test` | 1 infrastructure, 9 API and 5 web tests passed. Windows initially blocked a Node child process; the approved retry completed. |
| `python -B packages/ingest/test_pilot.py -v` | 8 offline acquisition and policy tests passed. |
| `python -B packages/ingest/parse/test_usfm.py -v` | 4 parser fixture tests passed. |
| `python -B packages/ingest/versify/test_alignment.py -v` | 11 alignment fixture tests passed. These fixture results do not approve a real mapping. |
| PowerShell `Get-FileHash` on the five source and destination ZIPs | All ten SHA-256 results matched the five expected manifest digests. |
| `.local/oc-format/bin/ruff.exe check docs/audits/phase02_catalogue.py` | Local Ruff passed. The default Python environment lacked the module; the installed workspace binary completed the check. |
| `node_modules/.bin/prettier.cmd --check docs/STATUS.md docs/DECISION_REQUESTS.md` and `git diff --check` | Both maintained documents passed formatting and the tracked diff passed the whitespace check. A separate local scan resolved all 68 relative links in the seven deliverables. |

Local inspection used git status/rev-parse, rg, read-only source/receipt reads and the technical baseline at 1d3bd0e plus the pre-existing uncommitted OC-05 pilot packet. This research made no database change. Existing database counts are from the cited staging receipts. No live-provider benchmark, restore, native-device timing, model training, new-edition acquisition or public endpoint rollout was run.

The sole catalogue download was the official metadata index from **ebible.org**. Rights-page research also read public metadata/terms from that host and publisher sites linked in the catalogue. Official technical sources included **supabase.com, neon.com, aws.amazon.com, docs.aws.amazon.com, postgresql.org, huggingface.co, modal.com, runpod.io, docs.runpod.io, nvidia.com, kaggle.com, arxiv.org, github.com** and **w3.org**. Research used public documentation and source notices. No publisher was contacted on the owner's behalf. The five local copies required no network transfer.

**Exact next task requested for approval:** assign qualified OC-05 reviewers to the four-case packet, starting with the five GEN 2:25 candidate IDs. Authorize only the written judgments the reviewers can substantiate. Then replay the private resolver and submit the OC-06/08 catalogue and validation scope for joint review. [Review packet](OC-05_REVIEW_PILOT.md)
