# OC-05 mapping review pilot

**Owner review · 23 November 2026 · private staging.** The audit examined four cases, 30 source anchors and eight active candidate records at the accepted engineering checkpoint `1d3bd0e3e824d61d964226cd2754d158892e4d87`. All eight records are still `PENDING`. Verified pair mappings remain **zero**. WEB is the comparison edition for the Telugu bridge and BSB gap. Tobit tests a book present in only one pilot edition. [Evidence packet](audits/oc05_pilot_evidence.json) · [Read-only audit](audits/oc05_pilot.py)

### Findings

| Native source | Proposed standard or partner | Pilot classification | Confidence and basis |
| --- | --- | --- | --- |
| WEB, BSB and DRA, each GEN 2:25 | Each → `std GEN.2.25` | VERIFIED CANDIDATE, individually | High structural confidence. All three pass the explicit rule and four English content checks. |
| Telugu IRV and Hindi IRV, each GEN 2:25 | Each → `std GEN.2.25` | NEEDS EDITORIAL DECISION, individually | High structural confidence. Native-language content and the rule's applicability to each edition still need review. |
| Telugu IRV DEU 1:3-4 | Hypothesis → `std DEU.1.3` and `DEU.1.4` → WEB DEU 1:3 and 1:4 | UNALIGNED | High confidence in the printed boundaries. Correspondence is unsupported. |
| BSB MAT 17, missing label 21 between 20 and 22 | Proposed absence at `std MAT.17.21` | NEEDS EDITORIAL DECISION | Corroborated gap and footnote. The extent of the omission requires an editor. |
| WEB MAT 17:21, the BSB comparison | → `std MAT.17.21` | VERIFIED CANDIDATE | High structural confidence in the separate WEB record and its own rule. |
| DRA TOB, sampled at 1:1 and 14:17 | WEB, BSB, Telugu IRV and Hindi IRV each have no native TOB target | NOT APPLICABLE for all four book comparisons | High confidence for these exact archive versions. All four native catalogues exclude TOB. |
| DRA TOB 1:1 and TOB 14:17, considered against the standard | 1:1 → undetermined. 14:17 → proposed `std TOB.14.15` | UNALIGNED at 1:1. NEEDS EDITORIAL DECISION at 14:17. | No active claim at the opening label. The final label has a structural Latin renumbering claim. |

These classifications are annotations on this report. **VERIFIED CANDIDATE** means the stated candidate evidence was reproduced. It grants no serving, alignment or publication permission. **NEEDS EDITORIAL DECISION** identifies a specific open question on an existing proposal. **UNALIGNED** identifies an unsupported correspondence. **NOT APPLICABLE** identifies a comparison with no native target book. None constitutes a database review event.

### Versions and provenance

The archive SHA-256 identifies the content version. The two dates are the source notice date and the embedded archive date. The evidence packet also gives each edition's complete OC-04 ledger checksum, rights conditions and source URL. Each anchor identifies a ZIP member, its zero-based half-open byte range, source-span SHA-256, staged body SHA-256, native label and ordinal. [Edition manifests](../data/manifests/bible) · [OC-04 validation receipts](../data/manifests/validation/oc04.json)

| Edition and upstream identifier | Notice / embedded date | Archive SHA-256 |
| --- | --- | --- |
| World English Bible, American English Protestant edition · `engwebp` | 2026-10-30 / 2026-11-21 | `e36d23c5d28517a69faf91654cc6fc6657a298d9b6d66496166491f3ceab9749` |
| Berean Standard Bible · `engbsb` | 2026-10-30 / 2026-10-30 | `75ca91d5a5c69ca4cbdeabdb03ea1a458db20cf3966abe15d86df086acf7fbc4` |
| Douay-Rheims, American Edition of 1899 · `engDRA` | 2022-11-03 / 2026-11-13 | `28147740343e44cede8c86cffb91973f934ddd892a887f621f4df816ffc86834` |
| Indian Revised Version, Telugu · `tel2017` | 2020-02-11 / 2023-04-19 | `2c90088101dc614422e753f10b79dccae968db28a2fd979dfc5f82b944bf8b4f` |
| Indian Revised Version, Hindi · `hin2017` | 2023-04-11 / 2023-04-11 | `7fe5d5b089c42e3f1b1f533a8042a757aed773880f1e3e824fc905f8dd7f1f0a` |

Mapping line numbers refer to the NRSV-based STEPBible TVTMS file at Git revision `5de0a47f35f0fc13dfe1430d104e5db8a4285f9c`, file SHA-256 `83d8d2924a8cd2b7b98b80f997aff9546a56391cda9c60a3cbb3fcc451342347`. STEPBible.org, based on work at Tyndale House, Cambridge, supplies the metadata under CC BY 4.0. This packet extracts references and evaluates conditions locally. Both IRV texts retain Bridge Connectivity Solutions’ CC BY-SA 4.0 attribution and their separate workflow holds. Only labels, hashes, presence flags and other review metadata leave the private source check. No IRV text was sent to an external model, embedded or synthesized. [Mapping source and licence evidence](../data/versification/tvtms-source.json) · [Edition rights](../data/rights/edition_rights.json)

### 1. Genesis 2:25 · Five independent decisions

TVTMS line **3698** assigns the native verse to standard GEN.2.25 when it has a body and ends the chapter. Each archive has a nonempty body at label 25 and the exact ordered marker sequence 1 through 25. The competing Greek2 rule at **3700** requires chapter 2 to end at 24 and draws material from 3:1. That boundary condition fails in all five archives. The English-only check found four cues inside each of the three English verse bodies: the man or Adam, the wife, nakedness and negated shame. This is a lexical check. No semantic comparison of the IRV text was performed.

| Edition | Genesis ZIP member | Native 2:25 byte range | Immutable candidate SHA-256 |
| --- | --- | --- | --- |
| WEB | `02-GENengwebp.usfm` | [34068, 34352) | `aae75ea46a44f7f38fe63a3a6bd0f1dc4976e815160331715c049c65dfd2838c` |
| BSB | `02-GENengbsb.usfm` | [33290, 33599) | `717ca1920df7584f19907ebc2f555f7c8c88801c0aec678375694ac15e74a302` |
| DRA | `02-GENengDRA.usfm` | [33144, 33459) | `6d31178fa0c60680a9b89e75db9a115a551c487180476fa742398ae0c2344a29` |
| Telugu IRV | `02-GENtel2017.usfm` | [21970, 22173) | `d05fdca7e8e622fbd7e0a679907b5e3e1f1f895bab2a6c3074ce384ceb477e43` |
| Hindi IRV | `02-GENhin2017.usfm` | [27620, 27757) | `4a8be0ea0209da8c8443d993aac2c89dfd2379adb234fbea0de798bfa3bf49ae` |

**Evidence for approval.** For each ID, inspect its private 2:24, 2:25 and 3:1 spans. Cite the edition's applicable convention and confirm that the whole unit assigned to standard 2:25 falls inside native 2:25. Record any exception at either boundary. A qualified Telugu or Hindi reader must perform that check locally for the respective IRV. The tradition field on line 3698 names English, Hebrew, Latin and Greek. It does not identify either IRV by edition.

**Evidence for rejection.** Cite the exact source span and applicable rule or edition note showing a split, move, merger or different tradition that contradicts the proposed identity. A failed hash invalidates the evidence copy and requires rechecking it. Missing evidence leaves the proposal pending. The owner's existing instruction to leave these five pending still applies.

### 2. Telugu Deuteronomy 1:3-4 · One row facing two

Telugu member `06-DEUtel2017.usfm` has the ordered labels `2, 3-4, 5`. The middle label is one nonempty row at ordinal 3, bytes **[5289, 5854)**. WEB member `06-DEUengwebp.usfm` has separate nonempty labels `3` at **[1344, 2412)** and `4` at **[2412, 3035)**. The next native label, 5, is ordinal 4 in Telugu and ordinal 5 in WEB. The pilot found no active claim for the bridge or either proposed WEB member, and no expanded TVTMS row naming DEU 1 in its source or standard coordinate. Both directions remain unaligned.

**Evidence for approval.** Obtain a rights-cleared authority locating this chapter and a Telugu-qualified editor's comparison of both boundaries with labels 2 and 5. The written finding must show that the complete single Telugu row covers both proposed standard members, in order, and identify any spillover. Establish the WEB-to-standard evidence for each member separately. The current override validator requires a relevant authority line for the proposed chapters. Record the source gap for owner review before attempting an override.

**Evidence for rejection.** A cited mismatch in either member, a different standard target or material belonging to a neighbouring row rejects this particular grouping. Preserve the literal `3-4` and its single source span in every outcome.

### 3. BSB Matthew 17:21 · Missing native marker with a variant in a note

BSB `70-MATengbsb.usfm` has label `20` immediately followed by `22`. Ordinal 21 is printed **22**. Footnote 287 is anchored to 20. Its raw bytes **[317332, 317452)** mention 21, BYZ and TR, and inclusion. The staged footnote body also mentions 21. BSB's proposed absence at standard MAT.17.21 has ID `f804911378df20c7b9c31e59d762cfefcf312e648f2809d2f754e390a5dd1329`. TVTMS line **25483** is conditional. It supplies no edition-specific omission decision by itself.

WEB has its own nonempty MAT 17:21 and ends the chapter at 27. Its line **25130** identity proposal is `66e020fe858431eb345adb1652f6e0efc01af8a786b26be58840c8bf9a3ecf89`. Lines **25144–25145** show a separate Latin renumbering conditional on a chapter ending at 26. WEB's boundary excludes that alternative.

**Evidence for approval.** Read the BSB footnote and both neighbour bodies at the packet locators. Confirm that the corresponding unit is presented only as a variant and has no native verse body under 20, 22 or another label. Cite the note, the applicable numbering convention and the scope of the proposed absence. Independently confirm WEB's body and both boundaries against line 25130 to approve its separate claim. A confirmed BSB absence would produce no BSB verse target; the note stays anchored to 20.

**Evidence for rejection.** A documented relocation of the unit into a BSB body or a note referring to a different unit defeats the absence claim. A boundary difference or an inapplicable convention defeats the WEB identity claim separately. Until reviewed, the reader cannot present a confirmed BSB absence.

### 4. Douay-Rheims Tobit · Distinguish book membership from verse correspondence

DRA member `41-TOBengDRA.usfm` contains **14 chapters and 298 native rows**, from TOB 1:1 to 14:17. The chapter counts are **25, 23, 25, 23, 28, 22, 20, 24, 12, 13, 21, 22, 23, 17**. The DRA archive inventory and version-specific database catalogue agree. Each of the four other archives has 66 native books and no TOB entry. The proposed partner label is therefore **none** for each. This finding is limited to these five versions.

DRA TOB 1:1 has no active standard claim. At the other boundary, DRA 14:17 has a pending proposal to **standard 14:15** under Latin rule **24561**, ID `2c17cdf0df02f1172f5f220f0ee7d02fd4ed39317132d69e6593c2b647ea703d`. Native 14:17 has a body and is the last of 17 markers. Even an eventual approval would supply no Tobit target in the other four editions.

**Evidence for approval or rejection.** The four book-catalogue findings need no verse approval. Reopen one only with a conflicting member of that exact target archive or a corrected version-specific catalogue. For DRA 14:17, a Catholic/Vulgate versification reviewer should cite an authorized edition-specific witness, compare native 14:16–17 with the standard ending, and confirm that all the material at 14:17 maps to standard 14:15. Cite an alternate division, move or ending to reject that proposal. For 1:1, an applicable rule and evidence for the opening boundaries are prerequisites even to proposing a target. The matching number alone supplies neither.

### Antigravity audit and owner handoff

1. From the repository root run `python -B docs/audits/oc05_pilot.py`. This works from the package and Git receipts alone. It checks edition versions, book counts, claim identities, the archived Genesis IDs, the BSB absence ID and the empty review register.
2. On an already authorized staging workstation with the original private files, use the existing libpq connection and run `python -B docs/audits/oc05_pilot.py --private`. This rechecks source and licence hashes, native spans, live body hashes, rule predicates, scoped claims, the BSB note, both IRV action holds and all five native catalogues. It compares the result with the saved packet inside a read-only workflow. Antigravity needs no backend edits, seed, migration, review replay or queue rebuild.
3. Both audit modes passed. The live session used PostgreSQL read-only transactions. The review-event, published-version and production-verse counts were all zero. There were no downloads or external service calls. The package lives under `docs/`. [Audit helper](audits/oc05_pilot.py) · [Saved evidence](audits/oc05_pilot_evidence.json)

**Recommended owner decision.** Authorize human review of these pilot claims first. Have the English reviewer start with Genesis 2:25 and the BSB note, the language reviewers inspect the two IRV Genesis spans locally, and the Vulgate reviewer inspect the Tobit ending. For the Telugu bridge, decide whether to commission a rights-cleared mapping witness. An editorial decision should identify the exact claim, edition/archive SHA-256, ledger and scheme SHA-256, source locators, rationale, exceptions, reviewer and timestamp. Keep the full queue on hold until the owner has reviewed the evidence and workload from this pilot.
