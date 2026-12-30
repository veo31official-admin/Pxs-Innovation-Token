# PXS Safe Sepolia Deployment Readiness Runbook

**Status:** PREPARATION ONLY — NOT A DEPLOYMENT AUTHORIZATION  
**Approved design direction:** Safe 2-of-3  
**Target network:** Ethereum Sepolia (chain ID 11155111)  
**Prepared:** 2026-12-30

## 1. Purpose and hard boundary

This runbook makes the future deployment review repeatable. It does not create or configure a Safe, appoint signers, connect wallets, submit transactions, or move assets.

The Project Owner has approved the 2-of-3 architecture for planning and Sepolia-only preparation. A separate, explicit authorization is still required before Safe creation. Separate authorization is also required for any test transaction, signer change, PXS transfer, ETH funding, distributor action, or Mainnet activity.

## 2. Proposed configuration — incomplete

| Field | Required value | Current state |
|---|---|---|
| Network | Ethereum Sepolia | Selected |
| Chain ID | 11155111 | Recorded |
| Safe owners | Three distinct public addresses | Incomplete |
| Threshold | 2 confirmations | Approved design |
| Signer A | Project Owner candidate | Candidate only; willingness/control not independently verified |
| Signer B | Independent signer | Not supplied |
| Signer C | Independent signer | Not supplied |
| Safe address | Created Safe address | Does not exist yet |
| Deployment transaction | Sepolia transaction hash | None |
| Independent reviewer | Named reviewer | Not assigned |

The existing candidate address in the signer register must not be treated as an appointed owner until the person confirms control and willingness and the Project Owner separately authorizes configuration.

## 3. Signer acceptance and address verification

For each of the three proposed signers:

1. Obtain the signer's explicit agreement to serve.
2. Have the signer provide their own public address directly.
3. Re-confirm the address through a second trusted channel (for example, a live read-back), checking every character.
4. Confirm that each address is distinct and controlled by a genuinely independent person.
5. Confirm that each signer understands that any two owners can authorize a Safe transaction.
6. Record only role, public address, confirmation date, and acceptance status.

Never collect or store seed phrases, private keys, passwords, recovery files, or authentication codes. Do not ask a signer to send ETH or PXS during onboarding.

## 4. Pre-deployment review package

Before requesting deployment authorization, prepare one review package containing:

- The exact three public owner addresses.
- Confirmation that all three people accepted the role.
- Confirmation that no person controls multiple signer slots.
- The 2-of-3 threshold.
- The Safe interface and deployment method intended for Sepolia.
- Expected Sepolia network fee and who would pay it.
- Signer replacement, lost-device, and compromise procedures.
- Independent reviewer identity and review checklist.
- A clear statement that no PXS or ETH treasury funding is included.

Show the complete package to the Project Owner. Do not proceed from a general “continue” instruction where the exact deployment configuration and transaction have not been presented.

## 5. Post-creation verification checklist — future use only

Only after separate explicit authorization and a successful Sepolia deployment:

- [ ] Confirm chain ID is 11155111.
- [ ] Confirm Safe contract code exists at the reported address.
- [ ] Read the owner list from the deployed Safe and compare it character-for-character with the approved three addresses.
- [ ] Read the threshold and confirm it is exactly 2.
- [ ] Confirm the deployed Safe implementation/version using official Safe information.
- [ ] Independently inspect the deployment transaction and receipt.
- [ ] Record the Safe address and transaction hash in the repository only after verification.
- [ ] Do not transfer PXS or ETH as part of this verification.

A screenshot or wallet display alone is insufficient; verify the on-chain owner list and threshold.

## 6. Harmless transaction test — separate authorization required

A later test may use a no-value transaction to verify that one owner cannot execute alone and that two owners can complete the approval flow. This test is not authorized by the current preparation approval. Before it is run, present the exact transaction and obtain separate approval.

Do not use a token transfer as the first test. Do not grant token allowances or interact with unknown contracts.

## 7. Existing PXS contract limitation

The existing Sepolia PXS token is a basic ERC-20 with no owner/admin, pause, or approver role. A Safe would control only assets actually held by the Safe. It would not gain control of the existing deployer-held token balance, freeze tokens in other wallets, or change the token contract's permissions.

The previously observed 1 PXS recipient remains unidentified and must not be labelled as the treasury.

## 8. Official references

- Safe web app: https://app.safe.global/
- Safe Help Center — creating a Safe in a web browser: https://help.safe.global/articles/7267202833-creating-a-safe-on-a-web-browser
- Safe Help Center — deploying a multi-chain Safe: https://help.safe.global/articles/9317165368-deploying-a-multi-chain-safe
- Safe Protocol Kit — multichain Safe deployment: https://docs.safe.global/sdk/protocol-kit/guides/multichain-safe-deployment

Always verify the current official interface, network support, and deployment flow at the time of any future authorized setup. Check the domain carefully; never enter a seed phrase or private key into a website.

## 9. Current status

**2-of-3 design approved for planning. Sepolia preparation only. Signer set incomplete. No Safe created. No signer appointed. No transaction submitted. No PXS or ETH moved or funded. No Mainnet activity authorized.**
