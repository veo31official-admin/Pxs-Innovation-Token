# PXS Wallet and Signing-Key Security

## Required separation

- `PXS_APPROVER_ADDRESS` is the public Ethereum-compatible address of the approval wallet. It is 20 bytes (40 hexadecimal characters after `0x`).
- `PXS_APPROVER_PRIVATE_KEY` is the corresponding signing secret. It is 32 bytes (64 hexadecimal characters after `0x`).
- The public address is not a substitute for the private key, and the private key must never be used as an address.
- The approver wallet must remain separate from the deployment wallet.

## Handling an exposed key

If a private key has been pasted into a chat, issue, support request, screenshot, source file, or other location outside its intended secret store, treat it as compromised:

1. Stop using it for new signatures or transactions.
2. Create a new wallet in a trusted wallet application on a secure device. Do not derive the replacement from the exposed key or reuse its recovery phrase.
3. If the old wallet holds assets, move them to the new wallet after independently checking the destination and network. Review and revoke token approvals where relevant.
4. Update `PXS_APPROVER_ADDRESS` to the new wallet's public address.
5. Store the replacement `PXS_APPROVER_PRIVATE_KEY` only in an untracked local environment file or a protected secret manager. Never commit it, put it in frontend code, or include it in logs.
6. Re-run the read-only configuration checks before any separately authorized signing workflow.

If the exposed wallet is empty, no asset transfer is required; nevertheless, do not reuse the exposed key.

## Repository controls

The blockchain directory's `.gitignore` excludes `.env`, local environment variants, key files, seed files, and mnemonic files while allowing the blank `.env.example` template. Keep real credentials out of tracked files and inspect staged changes before every commit.

## Operational boundaries

A valid key/address match proves only that the configured key controls the configured address. It does not authorize a distribution, establish governance approval, verify contract source, or authorize a blockchain transaction. Signing and deployment must remain separate, explicitly reviewed operations.
