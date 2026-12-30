# PXS Blockchain Infrastructure — Initial Security & Readiness Audit

**Date:** 2026-12-30  
**Repository:** `veo31official-admin/Pxs-Innovation-Token`  
**Scope:** Static review of the extracted `blockchain/` source, contracts, deployment scripts, configuration, tests, and governance drafts.

## Executive summary

**Status: NOT READY for production deployment or app integration.**

The two Solidity contracts are compact and use OpenZeppelin primitives. The PXS ERC-20 contract mints the configured initial supply once in its constructor and exposes no public mint function. The Merkle distributor uses immutable configuration, OpenZeppelin Merkle proof verification, SafeERC20, a claim bitmap, a claim deadline, and a reentrancy guard.

No obvious critical Solidity vulnerability was identified in this initial source review. This is not a formal smart-contract audit, does not prove the deployed Sepolia bytecode matches this source, and does not replace independent review, fuzzing, or a professional audit before handling real value.

## Findings

### 1. Token identity and project separation — HIGH PRIORITY

- `contracts/PXS.sol` sets the on-chain token name to **Pax Silica** and symbol to **PXS**.
- The repository README also describes the project as “PXS Coin - Pax Silica”.
- This creates a material risk of confusion with the separate official Pax Silica initiative, despite this project's independent status.
- The token name is embedded in the deployed contract and cannot be changed through the current contract. Decide the independent brand and legal/project naming before any production deployment. If a Sepolia token already exists with this name, changing source code will not change that existing contract.

**Recommendation:** Use a clearly independent project identity in all new deployment artifacts, app copy, documentation, and public materials. Do not imply government endorsement, ownership, or affiliation.

### 2. Distribution governance documents are inconsistent — HIGH PRIORITY

- `DISTRIBUTION-GOVERNANCE-DECISIONS-DRAFT.md` records the 300 PXS category budget as approved on 2026-12-19.
- `GOVERNANCE-AUTHORITY-AND-DECISION-SCHEDULE-DRAFT.md` says the proposed 300 PXS cap remains unapproved.
- `ELIGIBILITY-CRITERIA-DRAFT.md` also labels the cap “NOT APPROVED FOR FUNDING”.
- The scripts deliberately require proposed/draft/validated-but-not-approved statuses and a separate signed approval manifest.

**Recommendation:** Reconcile the records so the exact scope of the 2026-12-19 decision is consistent. Distinguish budget approval from eligibility approval, recipient approval, distribution authorization, deployment authorization, and funding authorization. Keep unassigned governance roles visibly unassigned.

### 3. Production distribution data is absent — BLOCKER BY DESIGN

- `data/production/` currently contains no tracked production recipient, allocation, Merkle, or signed-approval files.
- The production files are ignored by `.gitignore`, which is appropriate for privacy, but they must be handled through a secure, access-controlled process.
- The Merkle deployment preflight requires real allocation data, recipient parity checks, a valid signed approval manifest, a matching Sepolia token, and sufficient balances.

**Recommendation:** Do not fabricate test recipients as production recipients. Keep the production distribution blocked until genuine applicants, approved criteria, wallet-control checks, privacy handling, independent review, and signed authorization are complete.

### 4. Hard-coded operational addresses — MEDIUM PRIORITY

- `scripts/deploy-merkle.js` hard-codes the Sepolia network and a treasury address.
- `scripts/transfer-PXS.js` and `scripts/prepare-transfer.js` hard-code a token contract, deployer, and recipient.
- The transfer script defaults to dry-run and requires a separate confirmation plus an interactive phrase, which are useful safeguards. However, hard-coded addresses make accidental reuse and stale configuration possible.

**Recommendation:** Move operational addresses into a validated network-specific configuration file or environment variables; require chain ID, token code, token identity, sender, recipient, amount, and a human-readable transaction summary to match before any broadcast. Keep the current scripts disabled for production until reviewed.

### 5. Supply policy needs a hard ceiling in the deploy script — MEDIUM PRIORITY

- `PXS_INITIAL_SUPPLY` defaults to 1,000,000,000 tokens with 18 decimals.
- `PXS.sol` mints exactly the constructor amount and has no later mint function.
- `scripts/deploy.js` accepts any positive integer in `PXS_INITIAL_SUPPLY`; it does not enforce a separately approved maximum supply.

**Recommendation:** Document the approved total supply and enforce a matching hard cap in the deployment preflight. Confirm allocation categories and distribution caps are consistent with the total supply policy. Do not change the supply without a documented decision.

### 6. Merkle deployment command is preflight-only — MEDIUM PRIORITY

- The package exposes `deploy:merkle`, but `scripts/deploy-merkle.js` explicitly ends after preflight and never submits a deployment or funding transaction.
- This is a safe behavior, but the script name may mislead operators into expecting an actual deployment.

**Recommendation:** Rename the command to something like `preflight:merkle` until a separately reviewed and explicitly authorized deployment/funding workflow exists. Keep deployment and funding as separate approvals.

### 7. Multi-chain claims exceed implemented token scope — MEDIUM PRIORITY

- The README lists Bitcoin, Solana, Ethereum, and BNB Smart Chain.
- The supplied PXS token and distributor contracts are Solidity/EVM contracts. The network configuration includes EVM networks and descriptive Bitcoin/Solana entries, but this folder does not provide a deployed PXS token implementation for Bitcoin or Solana.

**Recommendation:** Describe Bitcoin and Solana as planned wallet/integration targets, not supported PXS token networks, until chain-specific implementations, bridges/custody assumptions, tests, and security reviews exist. Avoid implying one ERC-20 deployment creates a native multi-chain token.

### 8. Security and test coverage gaps — FOLLOW-UP REQUIRED

- Existing tests cover token metadata, fixed supply, transfers, and multiple Merkle claim/recovery cases.
- The production approval tests cover manifest signatures, file hashes, and recipient parity.
- The test suite does not replace fuzzing, invariant testing, static analysis, bytecode verification, or an independent review of deployment and funding operations.
- Dependency vulnerability results are pending the GitHub Actions audit run.

**Recommendation:** Add Solidity static analysis (for example Slither), fuzz/invariant testing for claim accounting and proof boundaries, reproducible bytecode verification, and a dependency update process. Review all findings before any mainnet decision.

## Positive controls observed

- PXS is based on OpenZeppelin ERC20.
- No public mint function is present in the current PXS contract.
- The distributor uses OpenZeppelin SafeERC20, MerkleProof, and ReentrancyGuard.
- Distributor token, root, cap, treasury, and deadline are immutable.
- Claims are restricted to the account named in the Merkle leaf.
- Claim indices are tracked with a bitmap to prevent duplicate claims.
- Unclaimed funds can only be recovered to the immutable treasury after the deadline.
- Mainnet deployment is blocked unless an explicit environment flag and exact confirmation string are supplied.
- Transfer scripts default to dry-run and require explicit confirmation.
- Production recipient files are gitignored rather than committed.

## Required next steps before app integration

1. Resolve independent token branding and the on-chain name decision.
2. Reconcile governance and allocation approval records.
3. Define and enforce the maximum initial supply.
4. Replace hard-coded operational addresses with validated configuration.
5. Rename the Merkle preflight command so it cannot be mistaken for an active deployer.
6. Complete secure production recipient collection and separate approval steps; do not store private applicant data in the public repository.
7. Run the blockchain compile/tests and dependency audit; add static analysis and fuzz/invariant coverage.
8. Verify any existing Sepolia contract address, deployment transaction, chain ID, bytecode, name, symbol, decimals, and total supply against the intended source.
9. Only then design a read-only app integration first. Keep wallet signing and transfers out of the browser until a separate threat model and authorization design are approved.

## Automated validation results

GitHub Actions run: [PXS Blockchain Audit Checks](https://github.com/veo31official-admin/Pxs-Innovation-Token/actions/runs/52717740291).

- Node.js 24 `npm ci`: passed. Node.js 20 was unsuitable for the current dependency tree and the initial install failed.
- Solidity compilation: passed for both `PXS` and `PXSMerkleDistributor` using solc 0.8.39, EVM target Paris.
- PXS contract test: passed, all 12 checks.
- Merkle distributor test: passed after the workflow generated the ignored test-only Merkle fixture before running the suite.
- Production approval tests: passed.
- Full dependency audit: **failed**. npm reported **34 vulnerabilities: 1 low, 6 moderate, 21 high, and 6 critical**. The log identifies a large portion of the findings under Ganache's nested dependency tree, including vulnerable versions of `pbkdf2`, `sha.js`, `secp256k1`, `webpack`, and `ws`. Do not run `npm audit fix --force` blindly; npm proposes a breaking Ganache downgrade for some findings.

The contract and test checks passed, but the overall workflow remains red because the dependency audit failed. These are dependency findings, not proof of an exploitable bug in the deployed PXS contract. Separate production/runtime dependency audit results are still needed.

## Audit limitations

This report is a source-level readiness review of files available in the repository. It is not a penetration test, legal opinion, financial review, formal verification, deployed-contract verification, or certification that the project is safe. No production secrets were requested or used. No blockchain transaction was sent and no contract was deployed.


## Follow-up hardening pass — 2026-12-30

The following repository changes were committed after the initial review:

- The Merkle script is now exposed as `npm run preflight:merkle`; the misleading `deploy:merkle` package command was removed. The script remains intentionally preflight-only and submits no transaction.
- The EVM token deployment script now requires `PXS_MAX_INITIAL_SUPPLY` and rejects an initial supply above that explicitly configured ceiling.
- `.env.example` documents a 1,000,000,000 PXS example ceiling. This is an example configuration, not evidence of final governance approval. Operators must set the value to the formally approved supply before deployment.
- The blockchain README now identifies PXS Innovation Token as independent and clarifies that Bitcoin and Solana are planning/integration targets, not implemented native PXS token deployments.

These changes do not alter the existing Solidity token bytecode or any already deployed token. They do not resolve the dependency vulnerabilities, governance-document conflicts, or hard-coded operational addresses in the existing transfer/Merkle scripts.

### Follow-up validation

GitHub Actions run: https://github.com/veo31official-admin/Pxs-Innovation-Token/actions/runs/52719683088

At the time of this update, the run was in progress. Its results must be checked before treating the hardening pass as validated.


## Final automated hardening validation — 2026-12-30

**Latest validated workflow:** [GitHub Actions run #31](https://github.com/veo31official-admin/Pxs-Innovation-Token/actions/runs/52722799509)  
**Result: ALL THREE JOBS PASSED.**

- Foundry fuzz/property tests: passed with 512 fuzz runs.
- Slither Solidity static analysis: passed with `--fail-high`.
- Solidity compile: passed.
- PXS contract tests: passed.
- Merkle distributor tests: passed.
- Distribution approval tests: passed.
- Production-only npm dependency audit: passed.
- Full dependency-tree npm audit: passed.

The workflow used the Anvil local EVM test environment. These results validate the repository checks in CI; they do not constitute an independent professional audit or prove any deployed contract is safe.

### Additional hardening now present

- Ganache was removed from the development dependency tree and the test suite uses Anvil.
- Operational token, treasury, deployer, and transfer-recipient addresses are no longer hard-coded in the affected transfer/preparation scripts; explicit environment configuration is required.
- The deployment script enforces a separately configured maximum initial supply.
- The Merkle command is explicitly named as a preflight and does not deploy or fund a distributor.
- Governance drafts now distinguish adoption of the governance framework from approval of a distribution budget or authorization to distribute. The historical 300 PXS record is explicitly marked disputed/not executable pending governance validation.

### Remaining launch blockers — not cleared by CI

1. **Token identity:** the current Solidity source and deployment script still use the on-chain name “Pax Silica” with symbol “PXS”. The independent project brand must be explicitly decided before any new deployment. A deployed contract's name cannot be changed by editing source files.
2. **Sepolia verification:** no authoritative deployment record with a verified contract address and transaction hash was located in the tracked repository. No live RPC/bytecode verification has been performed in this audit.
3. **Governance:** budget, eligibility, recipient approvals, and distribution authorization remain separate outstanding decisions. No distribution, deployment, funding, or claims are authorized by this report.
4. **Production integration:** do not connect the app to token transfers or enable wallet signing until the exact contract and chain are verified and a separate integration threat model is reviewed.

### Next safe step

Obtain the exact existing Sepolia contract address and deployment transaction hash from the project owner or original deployment record. Verify the chain ID, bytecode, token name, symbol, decimals, total supply, deployer, and constructor arguments against the source. Until that evidence is available, treat any previously mentioned address as unverified and do not send tokens or deploy a replacement contract.

**Scope statement:** No Mainnet transaction, token transfer, distributor deployment, distributor funding, or claim activation was performed by this hardening pass.


## Owner-provided Sepolia address — pending live verification

The project owner supplied the following candidate PXS contract address on 2026-12-30:

`0x8C9c154579Ebec42f8974719383f639096BEE8b9`

This address matches the historical address previously found in repository transfer/preparation scripts. That historical reuse is not independent evidence that a contract is currently deployed there, that it is on Sepolia, or that its bytecode matches the current source.

A read-only verification utility has been added:

`npm run verify:sepolia -- 0x8C9c154579Ebec42f8974719383f639096BEE8b9`

It requires a user-configured `SEPOLIA_RPC_URL` and checks the Sepolia chain ID, contract bytecode presence, token name, symbol, decimals, and total supply. It sends no transaction and does not require a private key. A successful basic read is not source verification; the deployment transaction, deployer, constructor arguments, and exact compiler settings must still be reconciled separately.

**Current status: ADDRESS RECEIVED — LIVE RPC VERIFICATION NOT YET PERFORMED.** The source currently declares token name `Pax Silica` and symbol `PXS`; confirm this identity decision before any new deployment or public integration.


## Live Sepolia basic-read result — 2026-12-30

The project owner ran the read-only `verify:sepolia` utility locally against the candidate address and supplied this output:

- Network: Ethereum Sepolia, chain ID 11155111.
- Address: `0x8C9c154579Ebec42f8974719383f639096BEE8b9`.
- Runtime code: present; reported size 1,826 bytes.
- Name: `Pax Silica`.
- Symbol: `PXS`.
- Decimals: 18.
- Total supply: 1,000,000,000 tokens.

**Result: BASIC ON-CHAIN READS PASSED.** This confirms the RPC responded on Sepolia and the address returned contract code and the stated ERC-20 metadata/supply. It does not establish source-code equivalence, deployer identity, constructor arguments, ownership, or transaction history.

The repository's current `contracts/PXS.sol` also declares `ERC20("Pax Silica", "PXS")`. The metadata is therefore consistent with the current source, but metadata alone is not a bytecode verification.

### Next read-only verification utility

Added `npm run verify:source -- <address>` and `scripts/verify-source-match.js`. It compiles the repository PXS source with the repository's configured Solidity 0.8.39 compiler, optimizer (200 runs), and Paris EVM target, then compares the locally compiled runtime bytecode byte-for-byte with the on-chain runtime bytecode. It sends no transaction and requires no signing key. An exact match would support source/runtime equivalence under those settings; a mismatch means only that these exact settings/source do not reproduce the deployed runtime and must be investigated, not that the contract is necessarily malicious.

The explorer page was not accessible to the audit environment during this pass, so deployment transaction hash, deployer, constructor input, and explorer source-verification status remain unconfirmed. No ownership or administrative-control claim is made.


### Owner-run exact runtime bytecode comparison — 2026-12-30

The project owner ran `npm run verify:source -- 0x8C9c154579Ebec42f8974719383f639096BEE8b9` locally after pulling commit `ad95ba9`. The supplied output reports:

- Network: Sepolia, chain ID 11155111.
- Compiler: Solidity 0.8.39.
- Optimizer: enabled, 200 runs.
- EVM target: Paris.
- Local and deployed runtime bytecode sizes: 1,826 bytes each.
- Local and deployed runtime keccak256: `0xd54952c57345fb9ff47c72c7ac07047739f7e34e49bf63be2fba98d766be7b83`.
- Result: `SOURCE MATCH: EXACT RUNTIME BYTECODE MATCH`.

This is strong evidence that the deployed runtime bytecode exactly matches the repository's compiled PXS runtime under the script's settings. It is an owner-supplied local execution result, not independently reproduced by the audit environment. Runtime comparison does not include constructor arguments and does not establish the deployment transaction, deployer, initial supply parameter, or current token-holder balances.

The current `PXS.sol` constructor calls `_mint(msg.sender, initialSupply)` and defines no Ownable/admin role. Accordingly, the constructor's deployer receives the initial supply; the precise initial supply and recipient should be corroborated from the contract-creation transaction/input and on-chain state before making ownership or allocation claims. The read-only metadata call reported a total supply of 1,000,000,000 PXS.

**Status:** Runtime/source match confirmed by owner-run comparison. Deployment provenance and constructor-argument verification remain open.


### Owner-run Sepolia transaction and wallet snapshot — 2026-12-30

The project owner supplied additional read-only RPC output for candidate contract `0x8C9c154579Ebec42f8974719383f639096BEE8b9` on Sepolia (chain ID 11155111).

**Observed transaction**

- Transaction hash: `0xf3769df3ddbbf774e49ae96ece6a23a3a9422ffd91e01ec2af119d171bd20af0`.
- Sender: `0x826eA6F23ab396A9Edd8bD5Ab7a8981F779a516B`.
- Recipient contract: `0x8C9c154579Ebec42f8974719383f639096BEE8b9`.
- Receipt status: 1 (success); block 12326550.
- Transaction input selector: `0xa9059cbb` (ERC-20 `transfer(address,uint256)`).
- Transfer event: 1 PXS from the sender to `0x814a37e258BF1a0d259e907059254afC31cab897`.
- The transaction is a token transfer, **not** a contract-creation transaction: its `to` field is populated and receipt `contractAddress` is null.

**Owner-run balance snapshot**

The owner queried `eth_getBalance`, ERC-20 `balanceOf`, and `eth_getTransactionCount` through a local Sepolia RPC connection:

| Wallet classification (not ownership proof) | Address | Sepolia ETH | PXS | Outgoing transaction count |
|---|---|---:|---:|---:|
| User-designated approver | `0x7645bbC4A12c3622e5209807b79980aa922044a` | 0 | 0 | 0 |
| Candidate deployer / transfer sender | `0x826eA6F23ab396A9Edd8bD5Ab7a8981F779a516B` | 0.144997360170689259 | 999,999,999 | 2 |
| Transfer recipient | `0x814a37e258BF1a0d259e907059254afC31cab897` | 0 | 1 | 0 |

The queried balances sum to the reported total supply of 1,000,000,000 PXS. The owner has identified the first address as the project's approver address; this is a user-designated role, not an on-chain role. The PXS contract source has no Ownable/admin/approver role. The recipient's ownership and whether it is a treasury remain unknown. A zero outgoing transaction count does not mean an address has never received assets.

These observations are owner-supplied local RPC results and have not been independently reproduced by this audit environment. They are a point-in-time snapshot, not a complete holder distribution or historical accounting audit.

**Important discrepancy resolved:** the previously supplied transaction hash is a transfer transaction, not the contract creation transaction. Therefore it does not prove that the sender deployed the contract. The original deployment transaction, deployer, and constructor argument remain unverified. Do not infer the candidate deployer's initial allocation solely from the current balance snapshot.

**Next safe verification:** retrieve the actual contract-creation transaction for the PXS contract, then inspect its sender and constructor argument. No token transfer, approval, distributor deployment/funding, or Mainnet transaction is authorized by this evidence.


### Owner-run contract creation and constructor verification — 2026-12-30

The project owner supplied additional local, read-only Sepolia RPC output for the actual contract-creation transaction:

- Transaction hash: `0xb5ef9b270d8b580ea39abad3643c07dcdc95e31fa9162f13ddc2c96ba58caf11`.
- Network: Sepolia, chain ID 11155111.
- Transaction sender: `0x826eA6F23ab396A9Edd8bD5Ab7a8981F779a516B`.
- Transaction `to`: null, consistent with contract creation.
- Receipt status: 1 (success).
- Receipt contract address: `0x8C9c154579Ebec42f8974719383f639096BEE8b9`.
- Expected contract address comparison: exact match.
- Block: 12326199.
- The owner decoded the final 32-byte constructor argument from the deployment input as `1000000000000000000000000000`, equal to `1,000,000,000 * 10^18` base units (1,000,000,000 PXS).

The current repository source constructor is `constructor(uint256 initialSupply) ERC20("Pax Silica", "PXS") { _mint(msg.sender, initialSupply); }`. Combined with the creation transaction sender and the successfully decoded constructor argument, this supports the conclusion that the deployment minted the initial 1,000,000,000 PXS to the deployer address above. The owner's separate balance query reported 999,999,999 PXS remaining there and 1 PXS at `0x814a37e258BF1a0d259e907059254afC31cab897`, consistent with the separately inspected 1 PXS transfer.

**Deployment provenance status:** the owner-run RPC evidence now identifies the successful contract-creation transaction, sender, created address, and constructor supply. This closes the previously open deployment-transaction/constructor-argument check based on the supplied evidence. The evidence is owner-supplied local execution output and has not been independently reproduced by this audit environment. It does not establish legal ownership or control of any wallet, nor does it turn the user-designated approver address into an on-chain approver/admin role.

**Remaining limitations:** the recipient wallet's owner and treasury status remain unknown; the approver wallet has no PXS or Sepolia ETH in the reported snapshot; and the token contract has no built-in owner/admin/approver functionality. This remains a testnet verification, not a Mainnet readiness approval or professional security audit. No token transfer, approval, distributor deployment/funding, claim activation, or Mainnet transaction was performed or authorized.
