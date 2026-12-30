# PXS Treasury and Approval Architecture — Recommendation

**Status: PROPOSAL — NOT IMPLEMENTED OR APPROVED FOR ON-CHAIN USE**
**Date:** 2026-12-30
**Network currently verified:** Ethereum Sepolia (chain ID 11155111)
**Purpose:** Define a safer custody and approval design before any PXS treasury designation or distribution.

## 1. Current verified facts

- PXS token contract: `0x8C9c154579Ebec42f8974719383f639096BEE8b9`.
- The deployed token is a basic ERC-20 named `Pax Silica`, symbol `PXS`, with 18 decimals.
- The verified source constructor mints the initial supply to the deployment transaction sender. The supplied Sepolia RPC output identifies `0x826eA6F23ab396A9Edd8bD5Ab7a8981F779a516B` as the sender and confirms the created contract address and a constructor supply of 1,000,000,000 PXS.
- The supplied balance snapshot reports 999,999,999 PXS at the deployer, 1 PXS at `0x814a37e258BF1a0d259e907059254afC31cab897`, and 0 PXS at the user-designated approver EOA `0x7645bbC4A12c3622e5209807b79980aa9220444a`.
- The 1 PXS transfer recipient has not been identified as a treasury and must remain unclassified.
- The current token contract has no built-in owner, administrator, pause, mint, or approver role. A wallet described as an approver in project records does not gain on-chain authority from that description.

These are based on owner-supplied local RPC outputs and repository source review; they are not independent wallet-ownership verification or a professional audit.

## 2. Recommended custody model

Use a dedicated, newly created multisignature wallet as the future treasury, rather than treating any existing EOA as the treasury by default.

**Suggested initial policy: 2-of-3 Safe multisig**, subject to the project owner's explicit approval and selection of three independent, trusted signers.

- Signer A: Project Owner's separately secured hardware-wallet account.
- Signer B: Independent trusted governance signer.
- Signer C: Independent backup/governance signer.
- Any two of the three signers must approve a treasury transaction.
- Signers should use separate devices and secure backups; no seed phrase or private key should be shared.
- Avoid having one person control all signer keys. If three genuinely independent signers cannot be appointed, keep the treasury uncreated and funds unmoved until that governance gap is resolved.

A 2-of-3 policy is a proposed starting point, not a claim that a Safe exists or that any current address is a multisig. For larger treasury balances or a larger signer group, evaluate 3-of-5 instead.

## 3. Separate the roles

| Role | Proposed responsibility | Current status |
|---|---|---|
| Project governance authority | Approves policies and treasury rules | Project Owner self-identified in existing draft |
| Approver EOA | User-designated address `0x7645bbC4A12c3622e5209807b79980aa9220444a` | Designation recorded; not an on-chain role |
| Treasury | Holds project assets under multisig control | Not created / not designated |
| Multisig signers | Independently approve treasury transactions | Not selected |
| Independent reviewer | Reviews recipient lists, amounts, and transaction details | Not assigned |
| Distribution authorizer | Gives separate written authorization for each distribution stage | Not assigned |

The existing approver EOA must not be represented as a Safe, multisig, token administrator, or treasury without further evidence and implementation.

## 4. Important contract limitation

The deployed PXS contract is a simple ERC-20 with no owner/admin controls. A Safe multisig can control tokens that are actually held by the Safe, by approving transfers from that Safe. It cannot retroactively become the owner of the existing token contract, change the original mint recipient, freeze tokens held elsewhere, or enforce a distribution policy on all holders.

Any future contract upgrade, migration, token replacement, or new administrative feature would be a separate high-impact design decision requiring independent review and explicit authorization. Do not deploy a replacement token merely to add governance features without a separate migration plan and user approval.

## 5. Required steps before creating or using a treasury

1. Select and confirm three independent signers; verify each address out of band.
2. Agree the threshold (proposed 2-of-3), signer replacement procedure, recovery plan, and transaction review process.
3. Create the multisig using the official Safe interface and verify the resulting address, chain, owners, and threshold independently.
4. Record the Safe address and configuration in the repository only after verification. Never record private keys, seed phrases, or recovery material.
5. Test the setup on Sepolia with negligible test value and verify the transaction independently.
6. Obtain a separate written decision authorizing any transfer to the treasury. No transfer is authorized by this proposal.
7. Before production distributions, independently review the recipient data, amounts, contract interactions, and transaction simulation.

## 6. Current restrictions

Until the above steps and separate approvals are complete:

- Do not label `0x814a37e258BF1a0d259e907059254afC31cab897` as treasury.
- Do not transfer the 999,999,999 PXS balance or the 1 PXS recipient balance.
- Do not send ETH to the approver address merely to make it appear operational.
- Do not deploy or fund a distributor, publish a production Merkle root, or activate claims.
- Do not deploy a new token or alter the existing token contract.
- Do not claim that a multisig or treasury has been created.

## 7. Decisions still required from the project owner

- Confirm whether to adopt a 2-of-3 Safe model or propose another threshold.
- Identify three independent signer candidates and confirm their willingness; addresses should be collected only when needed and must be verified.
- Approve the signer replacement and recovery policy.
- Approve the independent transaction reviewer.
- Separately authorize any future treasury creation and any token transfer.

**Overall status: ARCHITECTURE PROPOSED — NO TREASURY CREATED, NO SIGNERS APPOINTED, NO ON-CHAIN ACTION AUTHORIZED.**


## 8. Project Owner decision — 2-of-3 model approved for planning only

**Decision date:** 2026-12-30  
**Status:** APPROVED DESIGN DIRECTION — PREPARATION ONLY

The Project Owner explicitly approved the proposed 2-of-3 Safe multisignature architecture and authorized planning and Sepolia-only preparation.

This approval is strictly limited to:
- documenting the 2-of-3 design;
- preparing a Sepolia-only implementation and verification checklist;
- researching and documenting signer, recovery, and operational requirements;
- preparing a non-executing test plan and reviewing the official Safe deployment process.

This approval does **not** authorize:
- creating, deploying, or configuring a Safe;
- appointing or adding any signer;
- submitting or signing any on-chain transaction;
- transferring PXS or ETH;
- funding a Safe or treasury;
- deploying or funding a distributor;
- activating claims or authorizing any distribution;
- any Mainnet action.

All three signer identities and addresses remain unselected. The proposed threshold remains 2-of-3. The Safe address does not yet exist and must not be represented as created. A further explicit confirmation is required before Safe creation, signer configuration, any transaction, or funding.

## 9. Sepolia preparation checklist — no on-chain action

1. Select three genuinely independent signers and confirm their willingness outside the repository. Do not collect or store private keys, seed phrases, or recovery material.
2. Verify each proposed signer address independently through a trusted channel before any future configuration.
3. Agree the 2-of-3 threshold, signer replacement procedure, lost-device response, recovery process, and transaction review policy.
4. Review the official Safe interface and current Safe deployment documentation; verify the network selector is Sepolia before any future test deployment.
5. Prepare a checklist to verify the Safe address, chain ID, owner set, threshold, and deployed Safe implementation after a separately authorized creation.
6. Prepare a negligible-value Sepolia test plan, including transaction simulation, two approvals, execution, and independent receipt verification. Do not execute it under this preparation authorization.
7. Keep the existing PXS balances untouched. The existing PXS token contract has no owner/admin role; a Safe would only control assets actually held by it and would not acquire control over the existing deployer-held supply.
8. Record the resulting configuration only after a future, separately authorized deployment and independent verification.

**Preparation status:** Documentation and planning authorized. No Safe created, no signer appointed, no transaction signed or sent, and no assets moved or funded.


## 10. Official Safe documentation notes — reviewed 2026-12-30

Reference material reviewed for future implementation:
- Safe Help Center, “Creating a Safe on a Web browser”: https://help.safe.global/articles/7267202833-creating-a-safe-on-a-web-browser
- Safe Help Center, “Deploying a Multi-Chain Safe”: https://help.safe.global/articles/9317165368-deploying-a-multi-chain-safe
- Safe Protocol Kit, “Multichain Safe Deployment”: https://docs.safe.global/sdk/protocol-kit/guides/multichain-safe-deployment

Operational implications for this project:
- The owner addresses and confirmation threshold are selected during Safe configuration. The proposed target is exactly three verified owners with threshold 2.
- Safe's creation flow distinguishes an on-chain deployment (which requires a signer transaction and network gas) from a gasless/counterfactual setup that is not yet an on-chain deployed Safe. Do not confuse a predicted/counterfactual address with a deployed contract wallet.
- Before any future asset transfer, independently verify on Sepolia that the Safe address has contract code and that its on-chain owner list contains exactly the three approved addresses and its threshold is exactly 2.
- Safe's documentation warns that if enough owners are unavailable to meet the threshold, assets may become inaccessible. Signer independence, backup, and replacement procedures must therefore be settled before creation.
- Do not use Safe CLI or SDK examples that require private keys in shell commands, scripts, repository files, or ChatGPT. Use wallet-based signing in the official interface when and only when separately authorized.
- The official Safe documentation and supported network list must be checked again at the time of implementation; network support and deployment options can change.

These references inform planning only. No Safe address has been generated, no transaction has been prepared for broadcast, and no Safe creation has been performed.
