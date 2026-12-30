# PXS Applicant Privacy, Wallet Verification and Appeals Policy

**Status: DRAFT FOR GOVERNANCE REVIEW — NOT APPROVED**
**Application status: CLOSED — DO NOT COLLECT APPLICANT DATA**
**Scope:** Proposed safeguards for any future PXS community distribution application.

This draft is an operational proposal, not legal advice or a statement that the project is compliant with any particular privacy law. Before any application opens, the Project Owner must obtain appropriate privacy/legal review, approve the final notice, name accountable reviewers, and publish the actual contact and retention details.

## 1. Data-minimization principles

If an application process is separately authorized, collect only information demonstrably necessary to assess the stated eligibility category and deliver an approved allocation.

Proposed minimum fields:
- Applicant-selected display name or pseudonym.
- Contact method needed for application status and appeal response.
- Public receiving wallet address.
- Eligibility category selected.
- Short explanation and limited evidence relevant to that category.
- Applicant confirmation that the submitted information is accurate and that they control or are authorized to use the receiving address.

Do not request or collect:
- Seed phrases, private keys, wallet passwords, authentication codes, or wallet recovery files.
- Payment, purchase, or transfer of crypto as an application condition.
- Government identity documents, precise home address, date of birth, or unrelated sensitive personal information unless a separately reviewed and legally justified process requires it.
- Unnecessary screenshots, social account credentials, or full private conversations.

Never ask applicants to connect a wallet to an untrusted site or sign an opaque message. A wallet signature, if used, must be a clearly explained proof-of-control message and must not authorize a token transfer, approval, permit, or other asset movement.

## 2. Notice and consent

Before collecting any data, publish an approved notice that clearly identifies:
- The responsible project entity/controller and a real privacy contact.
- The specific purposes and lawful basis for each data field.
- Whether each field is required and the consequence of not providing it.
- Who can access the data and any service providers or cross-border processing.
- The retention period or objective deletion criteria.
- How applicants can request access, correction, deletion, or raise a concern, subject to applicable law.
- The appeal process and the expected response timeframe.

Do not launch a form with placeholder contact details or an incomplete privacy notice. Do not describe this draft as an approved privacy notice.

## 3. Access controls and evidence handling

Proposed controls, subject to adoption:
- Restrict applicant evidence to named, authorized reviewers with a need to know.
- Use individual accounts, multi-factor authentication, and least-privilege access.
- Keep applicant records out of public GitHub repositories, public issue trackers, chat logs, and blockchain transactions.
- Do not place personal data in Merkle leaves or public claim metadata; use only the minimum public wallet and allocation data necessary for a claim.
- Maintain an access/change log and a documented incident-reporting route.
- Use an approved secure storage provider; do not use personal spreadsheets or shared public links.
- Disclose reviewer conflicts and recuse conflicted reviewers.

## 4. Retention and deletion

**Decision pending:** The project must approve a specific retention period after reviewing applicable legal, accounting, security, and dispute requirements.

Proposed rule for governance consideration:
- Delete rejected/ineligible applicants' evidence after the appeal period ends and any open dispute is resolved.
- Retain only the minimum decision/audit record necessary to explain the outcome.
- For approved recipients, retain only records required for allocation verification, security, and applicable legal/accounting obligations.
- Document deletion from primary storage and scheduled deletion from backups where technically possible.

No retention duration is approved by this draft. Do not collect data until the period, deletion owner, and exception process are formally decided.

## 5. Wallet ownership verification

Proposed self-custody process:
1. Display the exact receiving address, network, application reference, a fresh random nonce, issue time, and short expiry.
2. Ask the applicant to sign a human-readable, domain-bound proof-of-control message (for example, a properly implemented Sign-In with Ethereum message).
3. Verify the signature server-side against the submitted address and expected domain, chain, nonce, and expiry.
4. Mark the nonce used immediately and reject reuse, expired messages, wrong domains, wrong chains, and mismatched addresses.
5. Do not request or accept a transaction as proof of wallet ownership.

For smart-contract wallets, use a properly implemented contract-signature verification path (such as EIP-1271) where supported. For custodial wallets or applicants unable to sign, define a separately approved manual alternative that does not require passwords, one-time codes, or account access.

Wallet verification proves control or authorization of an address at the time of verification; it does not establish a person's legal identity or eligibility.

## 6. Review and fairness

Before applications open, approve:
- Category-specific evidence standards and scoring rubric.
- At least two-person review for borderline or high-impact decisions.
- Duplicate-application handling and conflict-of-interest rules.
- A written reason code for approvals, rejections, and requests for clarification.
- A process to correct mistakes without exposing other applicants' information.
- A prohibition on guaranteed allocations or preferential treatment outside the published criteria.

No applicant, recipient, or individual allocation is approved by this policy draft.

## 7. Appeals

Proposed appeal process:
- Publish an appeal channel controlled by the project and a clear submission deadline.
- Allow an applicant to challenge factual errors, missing evidence, or inconsistent application of the published criteria.
- Have an uninvolved reviewer assess the appeal where practicable.
- Provide a concise outcome and reason without disclosing another applicant's information.
- Record the decision, reviewer, date, and any correction to the eligibility register.

The appeal channel, deadline, reviewer, and response target remain unapproved and must be completed before applications open.

## 8. Governance decisions required

- [ ] Identify the responsible entity/controller and privacy contact.
- [ ] Obtain appropriate privacy/legal review for intended jurisdictions and data flows.
- [ ] Approve exact application fields and evidence limits.
- [ ] Approve privacy notice, lawful basis, processors, and cross-border disclosures.
- [ ] Approve retention period, deletion process, and accountable owner.
- [ ] Approve reviewer roles, access controls, and conflict procedure.
- [ ] Approve wallet-signature implementation and contract-wallet/custodial alternatives.
- [ ] Approve appeal channel, deadline, reviewer, and response target.
- [ ] Publish the final approved policy before opening any application.

## 9. Authorization boundary

This document does not open applications, authorize personal-data collection, approve applicants or recipients, approve individual allocations, authorize a Merkle root, deploy or fund a distributor, activate claims, or authorize any token transfer.

**Current state: DRAFT ONLY — APPLICATIONS CLOSED — NO APPLICANT DATA SHOULD BE COLLECTED.**
