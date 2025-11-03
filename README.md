# Privacy Scoring Frontend (Arcium MXE/MPC Demo)

This is a public showcase of a Next.js frontend that performs a private eligibility check using Arcium MXE/MPC. All user inputs are encrypted locally and evaluated off-chain by Arcium; the final decision is written on-chain and retrieved by the UI. No mock data is used.

## Key points
- Real on-chain flow on Solana Devnet (no mocks).
- Local encryption and Arcium MXE private computation.
- Result (permit) is read from a PDA after computation finalization.
- The IDL for the on-chain program is included and must be kept in sync.

## Repository contents
- `src/app/` — Next.js App Router pages and UI.
- `src/hooks/usePrivacyScoring.ts` — main hook orchestrating request, MXE finalization and permit fetch.
- `src/lib/program.ts` — program configuration, PDAs, constants, IDs.
- `src/idl/privacy_scoring.json` — Anchor IDL of the on-chain program (required in repo).

## Requirements
- Node.js 18+
- A Solana wallet supported by `@solana/wallet-adapter` (e.g. Phantom)
- Network access to Solana Devnet

## Setup
```bash
cd app-real
npm install
npm run dev
```
Open `http://localhost:3000` and connect your wallet.

## Configuration
- Program IDs, Arcium addresses and PDAs are defined in `src/lib/program.ts`.
- Devnet cluster is used by default (see `AppWalletProvider` within components).

## How it works (high-level)
1. User enters inputs and submits the form.
2. The hook encrypts inputs locally (x25519 + RescueCipher) and sends a transaction calling `requestPermit`.
3. The app waits for Arcium MXE computation finalization.
4. Once finalized, the app fetches the resulting `permit` from its PDA and renders the outcome.

## IDL policy (IMPORTANT)
- The repository includes the Anchor IDL at `src/idl/privacy_scoring.json`.
- Keep this file in the repository, and keep it up to date with the deployed program on Devnet.
- If the on-chain program is upgraded or re-deployed, regenerate or update the IDL accordingly so the UI remains compatible.

## Security and privacy
- Inputs are encrypted locally before leaving the browser.
- The UI does not store results in `localStorage` or use mock/demo data.

## Notes
- This repository is for demonstration purposes of the frontend + Arcium MXE flow.
- For production, review error handling, telemetry, and UX around long-running computations.


