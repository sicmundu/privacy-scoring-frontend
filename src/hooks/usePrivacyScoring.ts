import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, SystemProgram } from '@solana/web3.js';
import { useCallback, useEffect, useState, useMemo } from 'react';
import { 
  getProgram, 
  getPermitPDA, 
  getMXEPDA,
  getMempoolPDA,
  getExecpoolPDA,
  getComputationPDA,
  getCompDefPDA,
  getClusterPDA,
  getPoolPDA,
  DEFAULT_POLICY_ID, 
  REASON_CODES,
  ARCIUM_PROGRAM_ID,
  ARCIUM_CLOCK_ACCOUNT_ADDRESS,
  ARCIUM_POOL_ACCOUNT_ADDRESS
} from '../lib/program';
import { getMXEPublicKey, RescueCipher, deserializeLE, x25519, awaitComputationFinalization } from '@arcium-hq/client';
import { BN } from '@coral-xyz/anchor';
import { randomBytes } from 'crypto';

export interface PermitData {
  user: PublicKey;
  policyId: number;
  policyVersion: number;
  allowed: boolean;
  tier: number;
  dailyLimit: number;
  expiresAt: number;
  reasonCode: number;
  taskId: number[] | string; // Can be either byte array from chain or string for display
}

export interface UserInputs {
  age: number;
  countryCode: number;
  dailySpent: number;
  requestedAmount: number;
  riskScore: number;
}

export function usePrivacyScoring() {
  const { connection } = useConnection();
  const { publicKey, wallet } = useWallet();
  const [permit, setPermit] = useState<PermitData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [processingLogs, setProcessingLogs] = useState<string[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const [currentLogIndex, setCurrentLogIndex] = useState(0);
  const [showTxLink, setShowTxLink] = useState(false);
  const [txHash, setTxHash] = useState<string>('');

  // Create program only when wallet is fully connected
  const program = useMemo(() => {
    if (!publicKey || !wallet?.adapter?.connected) return null;
    try {
      return getProgram(connection, wallet.adapter);
    } catch (error) {
      console.error('Error creating program:', error);
      return null;
    }
  }, [connection, publicKey, wallet]);

  // Fetch current permit
  const fetchPermit = useCallback(async () => {
    if (!publicKey || !program) return;

    try {
      const [permitPDA] = getPermitPDA(publicKey, DEFAULT_POLICY_ID);
      console.log('🔍 Fetching permit from PDA:', permitPDA.toString());
      
      const permitAccount = await program.account.permitPda.fetchNullable(permitPDA);

      if (permitAccount) {
        console.log('📄 Raw permit data:', permitAccount);
        
        // Convert taskId from byte array to string
        const taskIdString = Array.isArray(permitAccount.taskId) 
          ? String.fromCharCode(...permitAccount.taskId.filter(b => b !== 0))
          : permitAccount.taskId;
        
        // Log all fields for debugging
        console.log('🔍 Permit fields:', {
          allowed: permitAccount.allowed,
          tier: permitAccount.tier,
          dailyLimit: permitAccount.dailyLimit,
          reasonCode: permitAccount.reasonCode,
          expiresAt: permitAccount.expiresAt,
          policyId: permitAccount.policyId,
          policyVersion: permitAccount.policyVersion,
          taskId: taskIdString,
        });
        
        // Create permit with converted taskId
        const permitData: PermitData = {
          ...permitAccount,
          taskId: taskIdString,
        } as PermitData;
        
        setPermit(permitData);
      } else {
        console.log('❌ No permit found');
        setPermit(null);
      }
    } catch (err) {
      console.error('Error fetching permit:', err);
      setPermit(null);
    }
  }, [publicKey, program]);

  // Initialize MXE and computation definition (call this first!)
  const initializeCompDef = useCallback(async () => {
    if (!publicKey || !program) {
      throw new Error('Wallet not connected or program not loaded');
    }

    try {
      console.log('🚀 Initializing MXE and computation definition...');
      
      // Get necessary PDAs
      const [mxeAccount] = getMXEPDA();
      const [compDefAccount] = getCompDefPDA(0);
      
      console.log('🔍 Initialization accounts:');
      console.log('  payer:', publicKey.toString());
      console.log('  mxeAccount:', mxeAccount.toString());
      console.log('  compDefAccount:', compDefAccount.toString());
      console.log('  arciumProgram:', ARCIUM_PROGRAM_ID.toString());
      
      const tx = await program.methods
        .initCheckEligibilityCompDef()
        .accounts({
          payer: publicKey,
          mxeAccount,
          compDefAccount,
        })
        .rpc();

      console.log('✅ Initialization successful:', tx);
      console.log('View on Solana Explorer:', `https://explorer.solana.com/tx/${tx}?cluster=devnet`);
      
      return tx;
    } catch (error) {
      console.error('❌ Initialization failed:', error);
      throw error;
    }
  }, [publicKey, program]);

  // Request new permit
  const requestPermit = useCallback(async (inputs: UserInputs) => {
    if (!publicKey) {
      throw new Error('Wallet not connected');
    }
    
    if (!wallet?.adapter?.connected) {
      throw new Error('Wallet not connected');
    }
    
    if (!program) {
      throw new Error('Program not initialized. Please try again.');
    }

    setLoading(true);
    setError(null);

        try {
      console.log('🔐 Starting real encryption with Arcium MXE...');

      // Get MXE public key for encryption with retry logic (as per migration docs)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const provider = program.provider as any;
      let mxePublicKey: Uint8Array | null = null;
      
      // Retry logic for getting MXE public key
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log(`🔄 Attempting to get MXE public key (attempt ${attempt}/3)...`);
          mxePublicKey = await getMXEPublicKey(provider, program.programId);
          if (mxePublicKey && mxePublicKey.length > 0) {
            console.log(`✅ Successfully got MXE public key on attempt ${attempt}`);
            break;
          }
        } catch (error) {
          console.log(`❌ Attempt ${attempt} failed:`, error);
          if (attempt < 3) {
            console.log('⏰ Waiting 2 seconds before retry...');
            await new Promise(resolve => setTimeout(resolve, 2000));
          }
        }
      }
      
      if (!mxePublicKey || mxePublicKey.length === 0) {
        throw new Error('Failed to get MXE public key after 3 attempts');
      }
      
      console.log('📡 MXE Public Key received:', mxePublicKey.length, 'bytes');

      console.log('📊 Input values:', {
        age: inputs.age,
        countryCode: inputs.countryCode,
        dailySpent: inputs.dailySpent,
        requestedAmount: inputs.requestedAmount,
        riskScore: inputs.riskScore
      });

      // PROPER encryption using x25519 ECDH as per Arcium docs
      const privateKey = x25519.utils.randomPrivateKey();
      const x25519PublicKey = x25519.getPublicKey(privateKey);
      const nonce = randomBytes(16);
      const nonceU128 = Array.from(nonce).reduce((acc, byte, i) => acc + BigInt(byte) * (BigInt(256) ** BigInt(i)), BigInt(0));
      console.log('🔢 Nonce as u128:', nonceU128.toString());
      const sharedSecret = x25519.getSharedSecret(privateKey, mxePublicKey);
      const cipher = new RescueCipher(sharedSecret);
      
      // Encrypt each field separately: UserInputs -> 5 ct, PolicyConfig -> 8 ct
      // UserInputs fields
      const ageBI = BigInt(inputs.age);
      const countryBI = BigInt(inputs.countryCode);
      const dailySpentU32 = Math.min(Math.floor(inputs.dailySpent / 1000), 0xFFFFFFFF);
      const requestedU32 = Math.min(Math.floor(inputs.requestedAmount / 1000), 0xFFFFFFFF);
      const riskBI = BigInt(inputs.riskScore);

      const uiCipher = cipher.encrypt([ageBI, countryBI, BigInt(dailySpentU32), BigInt(requestedU32), riskBI], nonce);
      if (uiCipher.length !== 5) {
        throw new Error(`Unexpected userInputs ciphertext count: ${uiCipher.length}`);
      }

      // PolicyConfig (use same constants as circuit)
      const versionBI = BigInt(1);
      const minAgeBI = BigInt(18);
      const maxRiskBI = BigInt(100);
      const allowedCountryBI = BigInt(840);
      const tierABI = BigInt(4_000_000_000);
      const tierBBI = BigInt(2_000_000_000);
      const tierCBI = BigInt(50_000);
      const paddingBI = BigInt(0);

      const pcCipher = cipher.encrypt([
        versionBI,
        minAgeBI,
        maxRiskBI,
        allowedCountryBI,
        tierABI,
        tierBBI,
        tierCBI,
        paddingBI,
      ], nonce);
      if (pcCipher.length !== 8) {
        throw new Error(`Unexpected policyConfig ciphertext count: ${pcCipher.length}`);
      }

      // Concatenate as bytes (Buffers) for IDL bytes fields
      const encryptedUserInputs = Buffer.concat(uiCipher.map((c) => Buffer.from(c)));
      const encryptedPolicyConfig = Buffer.concat(pcCipher.map((c) => Buffer.from(c)));

      console.log('🔒 UserInputs encrypted components:', uiCipher.length);
      console.log('🔒 PolicyConfig encrypted components:', pcCipher.length);
      console.log('🔒 UserInputs encrypted total bytes:', encryptedUserInputs.length);
      console.log('🔒 PolicyConfig encrypted total bytes:', encryptedPolicyConfig.length);

      const [permitPDA] = getPermitPDA(publicKey, DEFAULT_POLICY_ID);

      console.log('Requesting permit for PDA:', permitPDA.toString());
      console.log('Policy ID:', DEFAULT_POLICY_ID);
      console.log('User:', publicKey.toString());

      // Generate unique computation offset using timestamp
      const computationOffset = new BN(Date.now());
      
      // Get all necessary PDAs
      const [mxeAccount] = getMXEPDA();
      const [mempoolAccount] = getMempoolPDA();
      const [executingPool] = getExecpoolPDA();
      const [computationAccount] = getComputationPDA(computationOffset.toNumber());
      const [compDefAccount] = getCompDefPDA(0); // COMP_DEF_OFFSET_CHECK_ELIGIBILITY = 0
      const [clusterAccount] = getClusterPDA();
      
      console.log('🔍 All accounts for requestPermit:');
      console.log('  user:', publicKey.toString());
      console.log('  mxeAccount:', mxeAccount.toString());
      console.log('  mempoolAccount:', mempoolAccount.toString());
      console.log('  executingPool:', executingPool.toString());
      console.log('  computationAccount:', computationAccount.toString());
      console.log('  compDefAccount:', compDefAccount.toString());
      console.log('  clusterAccount:', clusterAccount.toString());
      console.log('  poolAccount:', ARCIUM_POOL_ACCOUNT_ADDRESS.toString());
      console.log('  clockAccount:', ARCIUM_CLOCK_ACCOUNT_ADDRESS.toString());
      console.log('  systemProgram:', SystemProgram.programId.toString());
      console.log('  arciumProgram:', ARCIUM_PROGRAM_ID.toString());
      console.log('  permit:', permitPDA.toString());
      
      // Log arguments before sending
      console.log('🔍 Request arguments:');
      console.log('  computationOffset:', computationOffset.toString());
      console.log('  policyId:', DEFAULT_POLICY_ID);
      console.log('  encryptedUserInputs length:', encryptedUserInputs.length);
      console.log('  encryptedPolicyConfig length:', encryptedPolicyConfig.length);
      
      let tx: string | undefined;
      try {
        tx = await program.methods
          .requestPermit(
            computationOffset, 
            new BN(DEFAULT_POLICY_ID), 
            Array.from(x25519PublicKey) as number[],
            new BN(nonceU128.toString()),
            encryptedUserInputs,
            encryptedPolicyConfig
          )
          .accounts(({ 
            user: publicKey,
            mxeAccount,
            mempoolAccount,
            executingPool,
            computationAccount,
            compDefAccount,
            clusterAccount,
            poolAccount: ARCIUM_POOL_ACCOUNT_ADDRESS,
            clockAccount: ARCIUM_CLOCK_ACCOUNT_ADDRESS,
            systemProgram: SystemProgram.programId,
            arciumProgram: ARCIUM_PROGRAM_ID,
            permit: permitPDA,
          } as unknown) as never)
          .rpc();
      } catch (primaryErr) {
        console.warn('⚠️ Primary requestPermit failed, trying legacy single-ct format...', primaryErr);
        // Legacy packing: compact to 16 bytes and encrypt as one BigInt per struct
        const uiCompact = Buffer.alloc(16);
        uiCompact.writeUInt8(inputs.age, 0);
        uiCompact.writeUInt16LE(inputs.countryCode, 2);
        const dailySpentU32Legacy = Math.min(Math.floor(inputs.dailySpent / 1000), 0xFFFFFFFF);
        uiCompact.writeUInt32LE(dailySpentU32Legacy, 4);
        const requestedU32Legacy = Math.min(Math.floor(inputs.requestedAmount / 1000), 0xFFFFFFFF);
        uiCompact.writeUInt32LE(requestedU32Legacy, 8);
        uiCompact.writeUInt8(inputs.riskScore, 12);

        const pcCompact = Buffer.alloc(16);
        let off = 0;
        pcCompact.writeUInt8(1, off++);
        pcCompact.writeUInt8(18, off++);
        pcCompact.writeUInt8(100, off++);
        pcCompact.writeUInt16LE(840, off); off += 2;
        pcCompact.writeUInt32LE(4_000_000_000, off); off += 4;
        pcCompact.writeUInt32LE(2_000_000_000, off); off += 4;
        pcCompact.writeUInt16LE(50_000, off); off += 2;
        pcCompact.writeUInt8(0, off);

        const uiBig = Array.from(uiCompact).reduce((acc, b, i) => acc + BigInt(b) * (BigInt(256) ** BigInt(i)), BigInt(0));
        const pcBig = Array.from(pcCompact).reduce((acc, b, i) => acc + BigInt(b) * (BigInt(256) ** BigInt(i)), BigInt(0));
        const uiLegacy = cipher.encrypt([uiBig], nonce)[0];
        const pcLegacy = cipher.encrypt([pcBig], nonce)[0];
        const uiLegacyBuf = Buffer.from(uiLegacy);
        const pcLegacyBuf = Buffer.from(pcLegacy);
        console.log('🔁 Legacy mode: ui bytes:', uiLegacyBuf.length, 'pc bytes:', pcLegacyBuf.length);

        tx = await program.methods
        .requestPermit(
          computationOffset, 
          new BN(DEFAULT_POLICY_ID), 
          Array.from(x25519PublicKey) as number[],
          new BN(nonceU128.toString()),
            uiLegacyBuf,
            pcLegacyBuf
        )
          .accounts(({ 
          user: publicKey,
          mxeAccount,
          mempoolAccount,
          executingPool,
          computationAccount,
          compDefAccount,
          clusterAccount,
            poolAccount: ARCIUM_POOL_ACCOUNT_ADDRESS,
            clockAccount: ARCIUM_CLOCK_ACCOUNT_ADDRESS,
            systemProgram: SystemProgram.programId,
            arciumProgram: ARCIUM_PROGRAM_ID,
            permit: permitPDA,
          } as unknown) as never)
        .rpc();
      }

      console.log('Transaction successful:', tx);
      console.log('View on Solana Explorer:', `https://explorer.solana.com/tx/${tx}?cluster=devnet`);
      
      // Ожидаем реальную финализацию MXE и обновляем permit
      setTxHash(tx);
      console.log('⏳ Waiting for MXE computation finalization...');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const providerAny = program.provider as any;
      await awaitComputationFinalization(providerAny, computationOffset, program.programId, 'confirmed');
      console.log('✅ Finalized. Fetching permit...');
          await fetchPermit();
      return tx;
            } catch (err: unknown) {
          const message = err instanceof Error ? err.message : 'Failed to request permit';
      setError(message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [publicKey, wallet, program, fetchPermit]);

  // Check if permit is valid
  const isPermitValid = useCallback(() => {
    if (!permit) return false;
    const now = Math.floor(Date.now() / 1000);
    
    // Convert expiresAt to number (it might be a BN object)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const expiresAtNum = (permit.expiresAt as any)?.toNumber ? 
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (permit.expiresAt as any).toNumber() : Number(permit.expiresAt);
    
    return permit.allowed && expiresAtNum > now;
  }, [permit]);

  // Get reason for denial
  const getDenialReason = useCallback(() => {
    if (!permit || permit.allowed) return null;
    
    // Convert reasonCode to number (it might be a BN object)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const reasonCodeNum = (permit.reasonCode as any)?.toNumber ? 
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (permit.reasonCode as any).toNumber() : Number(permit.reasonCode);
    
    console.log('🚫 Getting denial reason:', {
      rawReasonCode: permit.reasonCode,
      reasonCodeNum,
      availableCodes: Object.keys(REASON_CODES),
      foundReason: REASON_CODES[reasonCodeNum as keyof typeof REASON_CODES]
    });
    
    return REASON_CODES[reasonCodeNum as keyof typeof REASON_CODES] || `Unknown reason (code: ${reasonCodeNum})`;
  }, [permit]);

  // Auto-fetch permit when wallet connects
  useEffect(() => {
    if (publicKey) {
      fetchPermit();
    } else {
      setPermit(null);
    }
  }, [publicKey, fetchPermit]);

  // Permit обновляется через requestPermit
  
  // Удалён загрузчик из localStorage (никаких моков)

  return {
    permit,
    loading,
    error,
    processingLogs,
    showLogs,
    currentLogIndex,
    showTxLink,
    txHash,
    initializeCompDef,
    requestPermit,
    fetchPermit,
    isPermitValid,
    getDenialReason,
  };
}
