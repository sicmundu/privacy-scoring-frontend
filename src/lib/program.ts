import { AnchorProvider, Program, Idl, BN } from '@coral-xyz/anchor';
import { Connection, PublicKey, SystemProgram, SYSVAR_CLOCK_PUBKEY } from '@solana/web3.js';
import { PrivacyScoring } from '../types/privacy_scoring';
import IDL_JSON from '../idl/privacy_scoring.json';

// Cast JSON to proper IDL type
const IDL = IDL_JSON as Idl;

// Program ID deployed to devnet (updated after v0.2.x migration)
export const PROGRAM_ID = new PublicKey('BmUGgfYVuQ3qYYT6ZZVzvSce6xjhNmEz4RZbyKGNdLf2');

// Arcium Program ID (from IDL)
export const ARCIUM_PROGRAM_ID = new PublicKey('BKck65TgoKRokMjQM3datB9oRwJ8rAj2jxPXvHXUvcL6');

// Arcium Clock Account Address
export const ARCIUM_CLOCK_ACCOUNT_ADDRESS = new PublicKey('FHriyvoZotYiFnbUzKFjzRSb2NiaC8RPWY7jtKuKhg65');

// Fixed Pool Account Address from IDL
export const ARCIUM_POOL_ACCOUNT_ADDRESS = new PublicKey('7MGSS4iKNM4sVib7bDZDJhVqB6EcchPwVnTKenCY1jt3');

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getProgram(connection: Connection, wallet: any): Program<PrivacyScoring> {
  if (!wallet) {
    throw new Error('Wallet is required');
  }
  
  const provider = new AnchorProvider(connection, wallet, {
    commitment: 'confirmed',
  });
  
  return new Program(IDL, provider) as Program<PrivacyScoring>;
}

export function getPermitPDA(user: PublicKey, policyId: number): [PublicKey, number] {
  // Convert policy_id to little-endian bytes (u64)
  const policyIdBN = new BN(policyId);
  const policyIdBuffer = policyIdBN.toArrayLike(Buffer, 'le', 8);

  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('permit'),
      user.toBuffer(),
      policyIdBuffer,
    ],
    PROGRAM_ID
  );
}

// Arcium PDA derivation functions (using @arcium-hq/client)
import {
  getMXEAccAddress,
  getMempoolAccAddress,
  getExecutingPoolAccAddress,
  getComputationAccAddress,
  getCompDefAccAddress,
  getCompDefAccOffset,
  getArciumAccountBaseSeed,
  getArciumProgAddress,
  getClusterAccAddress,
} from '@arcium-hq/client';

export function getMXEPDA(): [PublicKey, number] {
  return [getMXEAccAddress(PROGRAM_ID), 0]; // bump is not used by Arcium client
}

export function getMempoolPDA(): [PublicKey, number] {
  return [getMempoolAccAddress(PROGRAM_ID), 0];
}

export function getExecpoolPDA(): [PublicKey, number] {
  return [getExecutingPoolAccAddress(PROGRAM_ID), 0];
}

export function getComputationPDA(offset: number): [PublicKey, number] {
  return [getComputationAccAddress(PROGRAM_ID, new BN(offset)), 0];
}

export function getCompDefPDA(offset: number): [PublicKey, number] {
  // Use Arcium client to compute the correct PDA
  const baseSeedCompDefAcc = getArciumAccountBaseSeed("ComputationDefinitionAccount");
  const offsetUint8Array = getCompDefAccOffset("check_eligibility");
  
  const [compDefPDA] = PublicKey.findProgramAddressSync(
    [baseSeedCompDefAcc, PROGRAM_ID.toBuffer(), offsetUint8Array],
    getArciumProgAddress()
  );
  
  return [compDefPDA, 0];
}

export function getClusterPDA(): [PublicKey, number] {
  return [getClusterAccAddress(1116522165), 0]; // Use the deployed cluster offset
}

export function getPoolPDA(): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('pool')],
    ARCIUM_PROGRAM_ID
  );
}

// Policy configuration
export const DEFAULT_POLICY_ID = 1;

// Reason codes for denial (matching Rust constants)
export const REASON_CODES = {
  0: 'Request pending - waiting for MXE verdict',
  1001: 'Age requirement not met (must be 18+)',
  1002: 'Country not allowed',
  1003: 'Daily spending limit exceeded',
  1004: 'Risk score too high',
} as const;

// Tier definitions
export const TIERS = {
  1: { name: 'Tier A', limit: '10 SOL', color: 'text-green-600' },
  2: { name: 'Tier B', limit: '5 SOL', color: 'text-yellow-600' },
  3: { name: 'Tier C', limit: '1 SOL', color: 'text-red-600' },
} as const;
