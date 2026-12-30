# PXS KYC — Proposed Privacy and Retention Decision Pack

**Prepared:** 2026-12-30  
**Status:** Draft for project-owner review and qualified Philippines privacy/legal review  
**Applies to:** PXS identity-verification flow hosted in PXS-Rewards-Engine, with user authentication in Pxs-Users.

> This is an operational proposal, not a legal opinion, a determination of lawful basis, or proof that PXS is a regulated entity. It does not authorize collecting identity documents. KYC uploads and submissions must remain disabled until the responsible legal entity, purposes, lawful basis, privacy notice, retention schedule, deletion workflow, and reviewer controls have been approved.

## 1. Recommended product decision: minimize KYC

**Recommendation:** Do not collect a government-ID image by default. First determine whether PXS can meet its specific verification purpose using a less intrusive method (for example, verified account ownership and risk-based checks). Collect an ID image only if a documented requirement makes it necessary and the privacy reviewer approves the exact document types and handling process.

The current implementation asks for legal name, date of birth, nationality, country, residential address, ID type, and an optional ID image. Do not assume every field is necessary. Before launch, map each field to a specific purpose and remove fields that do not have a documented need.

| Data item | Proposed default |
|---|---|
| Legal name | Collect only if required for the approved verification purpose |
| Date of birth | Prefer an age-eligibility result over retaining the full date, if technically and legally sufficient |
| Nationality | Do not collect unless a documented eligibility or compliance rule requires it |
| Country | Collect only at the minimum geographic precision required |
| Residential address | Do not collect by default; require a documented need |
| ID type | Collect only if an ID document is approved as necessary |
| ID image | Disabled by default; shortest practical access and retention if approved |

## 2. Proposed retention schedule — NOT APPROVED FOR PRODUCTION

These are conservative starting proposals for the privacy reviewer and project owner to evaluate. They are not statutory retention periods and must not be hard-coded until the applicable legal, contractual, and operational requirements are confirmed.

| Record state | Proposed handling for review |
|---|---|
| Abandoned upload with no submitted application | Delete the uploaded object automatically within 24 hours |
| Pending application | Retain only while actively under review; target a 30-day decision window, then notify the applicant and close or explicitly extend with a recorded reason |
| Rejected application | Delete ID images and unnecessary identity fields within 30 days after the appeal window closes; retain only minimal decision/audit metadata if a documented purpose permits |
| Approved application | Delete ID images and unnecessary identity fields promptly after verification is complete; retain only the minimum verification result and timestamp needed for the stated ongoing purpose |
| Withdrawn application | Delete identity content within 30 days, unless a documented legal hold or other approved requirement applies |
| Expired/inactive account | Trigger a documented review and deletion process; do not retain identity documents indefinitely merely because an account remains in the database |
| Legal hold / dispute | Suspend deletion only for the specific records and period documented by the responsible reviewer; record who approved the hold and when it must be reviewed |

**Important:** The 24-hour and 30-day targets above are proposed operational defaults for review, not legal advice. The final schedule must identify the responsible entity, applicable law, purpose, trigger, exception, and approver for each record class. If no defensible purpose exists for retaining a field or file, the preferred outcome is not to collect it.

## 3. Deletion workflow required before reopening KYC

Implement and test all of the following using synthetic test records only:

1. Delete the applicant's KYC document object from the private `kyc-documents` bucket.
2. Delete or irreversibly minimize the corresponding KYC database fields according to the approved schedule.
3. Ensure failed, abandoned, duplicate, rejected, withdrawn, and expired flows are covered.
4. Make deletion idempotent: repeated runs must not restore or expose deleted data.
5. Record only minimal audit metadata (for example, record reference, deletion category, timestamp, and job outcome); do not copy the identity content into logs.
6. Retry transient storage/database failures safely and alert an authorized operator when deletion cannot be completed.
7. Prevent new signed upload URLs and submissions while collection is closed.
8. Restrict any legal hold to named authorized roles, with a reason and review date.
9. Verify that backups and provider retention behavior are documented; application deletion does not necessarily erase provider backups immediately.
10. Test that applicants and admins cannot retrieve deleted documents or signed URLs after deletion.

Do not log document contents, full addresses, dates of birth, ID numbers, access tokens, or signed document URLs.

## 4. Reviewer and access controls

Proposed minimum controls:
- Name the legal entity/controller responsible for the data before collection.
- Name the individual roles allowed to review KYC; avoid shared administrator accounts.
- Require MFA for reviewers and least-privilege access.
- Keep all identity-document access private and time-limited.
- Log reviewer access and decisions without duplicating identity content.
- Separate submission, review, approval/rejection, and deletion permissions where practical.
- Provide an appeal/reconsideration path and a contact channel for privacy requests.
- Review reviewer access regularly and remove access promptly when no longer needed.

## 5. Privacy notice content that must be completed

Before collection, publish a clear notice that identifies:
- The responsible legal entity and its contact details.
- The specific purposes for each field and document.
- The applicable lawful basis or other legal authority, confirmed by qualified review.
- Whether providing each item is mandatory or optional and the consequence of not providing it.
- The recipients/processors and any cross-border storage or access.
- The retention periods or clear criteria used to determine them.
- Security safeguards and who may access the information.
- How applicants can exercise applicable access, correction, deletion, objection, complaint, and appeal rights.
- The privacy contact/DPO or other responsible contact, if applicable.

Do not label consent as the lawful basis by default. A consent checkbox alone does not resolve whether collection is necessary, proportionate, transparent, or legally justified.

## 6. Owner and privacy-review sign-off

The project owner should approve the product choices and operational targets. A qualified privacy/legal reviewer should confirm the applicable legal requirements and final notice before the system accepts real identity data.

| Decision | Recommended status |
|---|---|
| Keep KYC uploads and submissions closed during review | APPROVED operational safeguard |
| ID image collection | NOT APPROVED; disabled by default |
| Necessity of each identity field | PENDING documented purpose review |
| 24-hour abandoned-upload cleanup target | PROPOSED; requires review |
| 30-day pending/rejected/withdrawn targets | PROPOSED; requires review |
| Approved-record document deletion | PROPOSED promptly after verification; requires review |
| Legal holds and minimal audit metadata | PENDING defined procedure |
| Final privacy notice and lawful basis | PENDING qualified review |
| Reopen KYC collection | NOT AUTHORIZED |

## 7. Explicit release gate

KYC must remain closed until all of these are complete:
- [ ] Responsible legal entity and applicable jurisdiction confirmed.
- [ ] Purpose and lawful basis documented for every field.
- [ ] Unnecessary fields removed from the UI, API, and database workflow.
- [ ] ID-image necessity decided; default remains no ID image.
- [ ] Retention periods and exceptions approved in writing.
- [ ] Privacy notice published and privacy contact established.
- [ ] Deletion workflow implemented for database records and storage objects.
- [ ] Synthetic-data tests prove deletion, retry, access revocation, and audit behavior.
- [ ] Reviewer identities, MFA, access controls, and appeal process approved.
- [ ] Final launch authorization explicitly recorded by the project owner after privacy review.

**Current live safeguard:** The PXS KYC Edge Function's upload and submission actions are rate-limited but still return HTTP 503 while privacy approval is pending. Do not remove that guard as part of this documentation work.
