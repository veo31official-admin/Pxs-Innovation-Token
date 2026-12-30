# PXS Project Readiness and Control Register

**Prepared:** 2026-12-30  
**Scope:** Repository and owner-supplied Sepolia evidence review  
**Status:** DOCUMENTATION / READ-ONLY REVIEW — NO ON-CHAIN ACTION AUTHORIZED

## 1. Executive status

PXS is at a preparation and governance-definition stage. The Sepolia ERC-20 deployment and its basic properties have been checked using RPC output supplied by the Project Owner, and the local source runtime bytecode was reported to match the deployed runtime bytecode exactly. This does not constitute a professional security audit or independently verify wallet ownership.

The 2-of-3 Safe treasury model is approved as a planning direction only. The signer set is incomplete, no Safe exists, and no treasury transfer or Safe deployment is authorized.

**No Mainnet deployment, Safe creation, signer appointment, token transfer, distributor funding, production claim activation, or distribution has been authorized or performed under the work recorded here.**

## 2. Sepolia contract evidence

| Item | Recorded result | Evidence qualification |
|---|---|---|
| Network | Ethereum Sepolia, chain ID 11155111 | Owner-supplied RPC output |
| Token contract | `0x8C9c154579Ebec42f8974719383f639096BEE8b9` | Owner-supplied RPC output |
| Name / symbol | Pax Silica / PXS | On-chain read reported by owner |
| Decimals | 18 | On-chain read reported by owner |
| Total supply | 1,000,000,000 PXS | On-chain read reported by owner |
| Runtime bytecode | 1,826 bytes | Owner-run local comparison |
| Runtime hash | `0xd54952c57345fb9ff47c72c7ac07047739f7e34e49bf63be2fba98d766be7b83` | Local and deployed runtime hashes reported identical |
| Deployment transaction | `0xb5ef9b270d8b580ea39abad3643c07dcdc95e31fa9162f13ddc2c96ba58caf11` | Owner-supplied receipt and constructor decode |
| Deployment sender | `0x826eA6F23ab396A9Edd8bD5Ab7a8981F779a516B` | Owner-supplied receipt |

The source-match check supports that the compiled local runtime corresponds byte-for-byte to the deployed runtime. It does not independently establish who controls the deployer wallet, prove the legal identity of the project, or provide a professional audit.

## 3. Reported balance reconciliation

The owner-supplied balance snapshot reports:

| Address / classification | PXS balance | Classification |
|---|---:|---|
| Deployer `0x826eA6F23ab396A9Edd8bD5Ab7a8981F779a516B` | 999,999,999 | Deployer address; not designated as treasury |
| Recipient `0x814a37e258bf1a0d259e907059254afc31cab897` | 1 | Recipient identity and purpose unknown; do not label as treasury |
| User-designated approver EOA `0x7645bbC4A12c3622e5209807b79980aa9220444a` | 0 | EOA designation only; not a contract role or Safe |

The reported balances sum to the reported total supply of 1,000,000,000 PXS. This is a reconciliation of the supplied snapshot, not a new live balance query.

## 4. Contract capability boundary

The deployed PXS contract is a basic ERC-20. The reviewed source does not include an owner/admin role, pause function, or public mint function. A future Safe can control only assets transferred into and held by that Safe. It cannot retroactively control the deployer-held supply, freeze tokens in other wallets, or acquire administrative rights over this contract.

Do not imply that the designated approver EOA is a treasury, token administrator, or multisig.

## 5. Governance and treasury status

| Control | Current status |
|---|---|
| Governance authority / decision schedule | Adopted by Project Owner for framework only |
| 300 PXS proposed distribution budget | Owner-recorded approval; governance validation pending; not executable |
| Eligibility framework | Approved in principle; qualifying dates and safeguards pending |
| Application process | Not open |
| Applicant / recipient review | Not started |
| Final recipient allocations | Pending |
| Production Merkle root | Not authorized |
| Distributor deployment / funding | Not authorized |
| Distribution / claims | Not authorized |
| Safe architecture | 2-of-3 approved for planning and Sepolia-only preparation |
| Safe signers | One candidate address recorded; acceptance and control not verified; two slots unfilled |
| Safe deployment | Not authorized; no Safe exists |
| Independent transaction reviewer | Not assigned |

The 300 PXS record must not be presented as an executable distribution authorization. Governance framework adoption does not itself approve recipients, allocations, deployment, funding, or claims.

## 6. Security and credential handling

- Never place private keys, seed phrases, wallet passwords, recovery files, or authentication codes in repository files, scripts, issue comments, or chat.
- Previously exposed signing credentials and API keys must be treated as compromised and rotated or revoked by the owner. Do not reuse them.
- Keep fresh API credentials only in local ignored environment files or a secrets manager.
- Public addresses may be recorded when needed; address ownership must be independently confirmed before signer appointment.
- Do not use command-line examples that embed private keys.

## 7. Required gates before the next high-impact steps

### Before Safe creation
1. Obtain three distinct public signer addresses directly from the proposed signers.
2. Confirm willingness, exclusive control, and understanding of the 2-of-3 approval rule.
3. Verify each address through a second trusted channel.
4. Agree signer recovery, replacement, compromise response, and independent review.
5. Present the exact Sepolia configuration and obtain separate explicit authorization to create the Safe.

### Before any treasury funding
1. Independently verify the deployed Safe contract on Sepolia.
2. Verify the exact three owners and threshold of 2 on-chain.
3. Review the exact token contract, recipient Safe address, amount, and transaction simulation.
4. Obtain separate explicit authorization for the specific transfer.

### Before any distribution
1. Validate budget and eligibility records.
2. Approve application, privacy, wallet-verification, reviewer, and appeals procedures.
3. Review genuine applicant evidence and recipient wallet control.
4. Independently verify allocations and Merkle data.
5. Obtain separate written authorization for distributor deployment, funding, and claims.

## 8. Next safe work

Continue repository-only documentation and read-only validation. The immediate blocker for Safe readiness is the missing two independent signer candidates and confirmation of all three signers. The immediate blocker for distribution is governance validation and completion of eligibility/application safeguards.

## 9. Related project records

- [Safe 2-of-3 deployment readiness runbook](./PXS-SAFE-SEPOLIA-DEPLOYMENT-READINESS-RUNBOOK.md)
- [Safe signer onboarding record](./PXS-SAFE-SIGNER-ONBOARDING-RECORD.md)
- [Treasury and approval architecture proposal](./PXS-TREASURY-AND-APPROVAL-ARCHITECTURE-PROPOSAL.md)
- [Distribution governance decision register](./DISTRIBUTION-GOVERNANCE-DECISIONS-DRAFT.md)
- [Governance authority and decision schedule](./GOVERNANCE-AUTHORITY-AND-DECISION-SCHEDULE-DRAFT.md)

---
**Control statement:** This register is a documentation snapshot based on repository records and owner-supplied RPC outputs. It is not a legal opinion, financial advice, independent audit, proof of wallet ownership, or authorization to sign or broadcast transactions.
