# PXS Safe Treasury Operating Policy and Sepolia Test Plan

**Document status:** Draft for review — not yet adopted as an operational policy.
**Architecture direction approved:** 2-of-3 Safe multisig.
**Preparation scope:** Sepolia only.
**Hard boundary:** No Safe creation, signer appointment, test transaction, PXS transfer, funding, distributor deployment, claims activation, or Mainnet activity is authorized by this document.

## A. Recommended treasury operating policy

### A1. Signer independence
- Maintain exactly three distinct Safe owner addresses, with two confirmations required.
- Each signer controls their own wallet and keeps their own recovery material.
- Never share seed phrases, private keys, passwords, or authentication codes.
- Do not use multiple addresses controlled by one person to simulate independent approval.

### A2. Transaction request record
Every proposed treasury transaction should have a written record containing:
- Request ID and date.
- Requester and business purpose.
- Network and Safe address.
- Destination address, independently verified.
- Token contract address and token symbol.
- Exact amount and decimals.
- Transaction type and calldata, where applicable.
- Allowance amount and spender, if an approval is proposed.
- Simulation result and explorer link.
- Two signer approvals and final execution transaction hash.

### A3. Review and signing rules
- Both signers independently inspect the network, destination, token, amount, and transaction data.
- Verify destination addresses through a separate trusted channel; never rely only on a pasted message.
- Simulate transactions before signing where tooling supports it.
- Reject unexplained contract calls, unexpected approvals, unknown spenders, and unlimited allowances.
- For token allowances, prefer the exact amount needed and revoke unused allowances when appropriate.
- Keep a transaction log and reconcile balances after execution.

### A4. Signer loss or compromise
- If any signer suspects compromise, stop proposing transactions and notify the other signers through a trusted channel.
- Do not attempt recovery by sharing seed phrases.
- A signer replacement requires a separately reviewed Safe owner-change transaction and explicit project authorization.
- A 2-of-3 Safe can generally change owners if two valid owners approve; document the process and test it only after deployment and separate authorization.
- The current PXS ERC-20 has no pause/admin function. The Safe cannot freeze tokens in other wallets or reverse confirmed transfers.

### A5. Distribution controls
- Maintain a separately approved recipient/allocation register.
- Validate recipient addresses and totals before any batch distribution.
- Review Merkle root/proofs and contract parameters independently if a distributor is ever proposed.
- No historical budget note or draft allocation is sufficient by itself to authorize an on-chain transfer.
- Each funding, distribution, or claim activation requires separate explicit approval.

## B. Sepolia test plan — planned tests only

All tests below are future steps. Do not submit a transaction unless the Project Owner separately authorizes that specific test.

| Test | Expected result | Current status |
|---|---|---|
| Confirm Sepolia chain ID 11155111 | Wallets and Safe interface show Sepolia | Not run |
| Confirm three signer addresses | Three distinct owners verified out of band | Blocked: two addresses missing |
| Configure threshold | 2 confirmations for 3 owners | Not configured |
| Inspect Safe deployment | Contract code exists at verified Safe address | Not deployed |
| Inspect owner list | Exact three approved owners | Not deployed |
| Inspect threshold on-chain | Threshold equals 2 | Not deployed |
| Harmless no-value transaction | One signature insufficient; two signatures can execute | Not run; separate approval required |
| Unauthorized signer test | Non-owner cannot approve/execute as owner | Not run |
| Recovery procedure tabletop exercise | Documented steps and approvals understood | Not run |
| Balance/asset reconciliation | No unexpected assets or transactions | Not run |

## C. Deployment gate

Before any Safe deployment request is considered:
1. Three signers are named and have explicitly agreed.
2. Their public addresses are independently verified.
3. The owner list and 2-of-3 threshold are shown to the Project Owner.
4. Safe deployment method, expected network fees, and deployment transaction are explained.
5. The Project Owner gives separate explicit authorization to create the Safe on Sepolia.

After deployment, no PXS or ETH is to be transferred into the Safe until the Safe configuration is independently verified and a separate funding/transfer authorization is given.

## D. Current known project context

- PXS token contract on Sepolia: `0x8C9c154579Ebec42f8974719383f639096BEE8b9`.
- Proposed owner candidate address: `0x7645bbC4A12c3622e5209807b79980aa9220444a`; not yet confirmed as a Safe owner.
- Two independent signer addresses have not been provided.
- The token contract is a basic ERC-20 and does not expose owner, pause, or admin controls.
- A Safe controls only assets actually held by the Safe; it does not change the PXS contract's permissions or control existing holder balances.

**Current state:** 2-of-3 architecture approved as a design; operating policy remains draft; signers incomplete; Safe not created; no assets moved.
