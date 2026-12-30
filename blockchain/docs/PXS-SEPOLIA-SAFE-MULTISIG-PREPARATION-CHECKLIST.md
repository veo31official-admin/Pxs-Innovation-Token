# PXS Sepolia Safe Multisig Preparation Checklist

**Status: PREPARATION ONLY — NOT DEPLOYED**
**Approved design direction:** 2-of-3 Safe multisig
**Approved scope:** Planning and Sepolia-only preparation
**Explicit restrictions:** No Safe creation/deployment, no signer appointment, no token transfer, no funding, and no Mainnet activity without separate explicit authorization.

## 1. Proposed signer register

No signer is appointed by this draft. Do not publish personal details or secrets.

| Slot | Intended role | Address | Status |
|---|---|---|---|
| A | Project Owner signer candidate | `0x7645bbC4A12c3622e5209807b79980aa9220444a` | Candidate only; control and willingness not independently verified |
| B | Independent signer | NOT PROVIDED | Unselected |
| C | Independent backup signer | NOT PROVIDED | Unselected |

A Safe owner is a public address, not a private key. Never request or store seed phrases, private keys, wallet passwords, or recovery material. Each signer should generate/control their own wallet independently and verify their address through a trusted channel.

## 2. Decisions to confirm before any deployment request

- Confirm all three signer addresses and each signer's explicit willingness.
- Confirm that the three signers are genuinely independent and do not share seed phrases or signing devices.
- Confirm threshold: 2 of 3.
- Define signer replacement and lost-device procedures.
- Define transaction review requirements: destination, token, amount, network, calldata, and simulation.
- Identify an independent reviewer for recipient lists and distributions.
- Decide how emergency response works. The current PXS ERC-20 has no pause or admin function; Safe ownership does not create token-level freeze powers.

## 3. Sepolia-only preparation sequence

1. Obtain the three public signer addresses and verify each address out of band.
2. Review the official Safe documentation and interface; confirm Sepolia support at the time of setup.
3. Prepare a proposed Safe configuration: chain ID 11155111, three owners, threshold two.
4. Before any creation transaction, present the exact owners, threshold, deployment method, and expected costs to the Project Owner for separate confirmation.
5. Only after separate explicit authorization, create the Safe on Sepolia.
6. Independently inspect the resulting Safe address, chain, owners, threshold, and deployed code.
7. Test owner confirmations using a harmless no-value transaction, only after separate authorization for the test transaction.
8. Record the verified configuration and test results. Do not transfer PXS or ETH to the Safe without a distinct transfer/funding authorization.

## 4. Safety checks

- Use the official Safe interface: https://app.safe.global/
- Verify the domain and network before connecting a wallet.
- Never enter a seed phrase or private key into a website or ChatGPT.
- Each signer should review the complete transaction independently before signing.
- Do not rely on screenshots alone to validate the Safe configuration; verify on-chain owners and threshold.
- No signer should sign a transaction they do not understand.
- Keep the existing PXS balances untouched during this preparation stage.

## 5. Current PXS facts and limitations

- PXS contract on Sepolia: `0x8C9c154579Ebec42f8974719383f639096BEE8b9`.
- User-designated approver candidate: `0x7645bbC4A12c3622e5209807b79980aa9220444a`; this address is not automatically a Safe owner or token administrator.
- Candidate deployer: `0x826eA6F23ab396A9Edd8bD5Ab7a8981F779a516B`.
- 1 PXS recipient: `0x814a37e258BF1a0d259e907059254afC31cab897`; treasury ownership/designation remains unknown.
- Existing PXS contract is a basic ERC-20 with no owner/admin/approver role. A Safe can control only assets actually held by the Safe; it cannot change the existing token's contract permissions or control tokens held in other wallets.

## 6. Authorization boundary

This document records preparation steps only. It is not authorization to create/deploy a Safe, appoint signers, sign or submit transactions, transfer tokens, fund a Safe, deploy a distributor, activate claims, or deploy to Mainnet.

**Current status: 2-OF-3 DESIGN APPROVED; SIGNERS NOT SELECTED; SAFE NOT CREATED; NO ASSETS MOVED.**
