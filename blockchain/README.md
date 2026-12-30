# PXS Blockchain Infrastructure

**Project:** PXS Innovation Token (independent project)  
**Token symbol:** PXS  
**Status:** Pre-launch development

PXS Innovation Token is an independent project. It is not affiliated with, endorsed by, or operated by any government initiative or the separate official Pax Silica initiative.

## Implemented scope

The current smart-contract source contains an EVM ERC-20 token and a Merkle-based distribution contract. The repository also contains wallet/network configuration and development tooling.

Bitcoin and Solana are planning/integration targets only. This repository does not currently implement or deploy a native PXS token on those networks. Do not describe PXS as a live multi-chain asset until separate chain implementations, bridge/custody assumptions, tests, and independent security reviews are complete.

## Development and safety

- Keep private keys, recovery phrases, RPC credentials, and production recipient data out of Git.
- Follow [wallet and signing-key security guidance](docs/WALLET-KEY-SECURITY.md); the approver public address and private signing key are separate configuration values.
- The ERC-20 contract mints its initial supply once at deployment and has no public mint function.
- Set both `PXS_INITIAL_SUPPLY` and the explicitly approved `PXS_MAX_INITIAL_SUPPLY` before running a deployment preflight.
- Mainnet deployment remains blocked unless the explicit deployment gate is configured. Never use production keys for routine tests.
- The Merkle script is a **preflight only**; it does not deploy or fund a distributor. Run it with `npm run preflight:merkle`.
- A passing test suite is not a professional smart-contract audit and does not establish production readiness.

## Local checks

Install [Foundry](https://getfoundry.sh/) first so the Anvil local EVM is available, then start Anvil in a separate terminal:

```bash
anvil --host 127.0.0.1 --port 8545
```

From this directory, run:

```bash
npm ci
forge test --fuzz-runs 512
npm run compile
npm test
npm run test:merkle
npm run test:approval
npm run preflight:merkle
```

The Foundry property tests fuzz Merkle claim accounting and verify that above-cap claims cannot alter state. CI also runs Slither static analysis against the Solidity contracts.

The contract integration tests connect to the local Anvil node at `http://127.0.0.1:8545`. They use Anvil's disposable development accounts and do not require a wallet private key.

The Merkle preflight requires valid local production data and a signed approval manifest. Do not fabricate recipient data or commit private applicant information.
