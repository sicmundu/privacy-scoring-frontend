'use client';

import { useWallet } from '@solana/wallet-adapter-react';
import { usePrivacyScoring } from '../hooks/usePrivacyScoring';
import { TIERS } from '../lib/program';
import { useState, useEffect } from 'react';
import Link from 'next/link';

export function PermitStatus() {
  const { connected } = useWallet();
  const { permit, isPermitValid, getDenialReason } = usePrivacyScoring();
  const [timeLeft, setTimeLeft] = useState(0);

  // Convert BN values to numbers for display
  const expiresAtNum = permit ? (
    typeof permit.expiresAt === 'object' && permit.expiresAt !== null && 'toNumber' in permit.expiresAt ? 
    (permit.expiresAt as { toNumber(): number }).toNumber() : Number(permit.expiresAt)
  ) : 0;

  // Timer effect
  useEffect(() => {
    if (!permit) return;
    
    const updateTimer = () => {
      const remaining = Math.max(0, Math.floor((expiresAtNum * 1000 - Date.now()) / 1000));
      setTimeLeft(remaining);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [expiresAtNum, permit]);

  // Don't render if wallet is not connected
  if (!connected) {
    return null;
  }

  // Empty state (до чека)
  if (!permit) {
    return (
      <section className="max-w-2xl mx-auto">
        <div className="card text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-lg bg-gradient-to-br from-teal/10 to-magenta/10 border-2 border-dashed border-line flex items-center justify-center">
            <svg className="w-8 h-8 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-heading font-bold text-text-primary">
              No Permit Yet
            </h3>
            <p className="text-text-muted">
              Complete privacy check to see your limit
            </p>
          </div>
          <Link href="/check" className="btn-primary">
            Start Privacy Check
          </Link>
        </div>
      </section>
    );
  }

  const isValid = isPermitValid();
  const denialReason = getDenialReason();
  
  const dailyLimitNum = typeof permit.dailyLimit === 'object' && permit.dailyLimit !== null && 'toNumber' in permit.dailyLimit ? 
    (permit.dailyLimit as { toNumber(): number }).toNumber() : Number(permit.dailyLimit);
  const policyVersionNum = typeof permit.policyVersion === 'object' && permit.policyVersion !== null && 'toNumber' in permit.policyVersion ? 
    (permit.policyVersion as { toNumber(): number }).toNumber() : Number(permit.policyVersion);

  const minutesLeft = Math.floor(timeLeft / 60);
  const secondsLeft = timeLeft % 60;

  // Status configuration
  const getStatusConfig = () => {
    const reasonCodeNum = typeof permit.reasonCode === 'object' && permit.reasonCode !== null && 'toNumber' in permit.reasonCode 
      ? (permit.reasonCode as { toNumber(): number }).toNumber() 
      : Number(permit.reasonCode);
    
    if (isValid && permit.allowed) {
      return {
        status: 'Active',
        color: 'success',
        icon: '✓',
        bgClass: 'bg-success/10 border-success/20',
        textClass: 'text-success',
        progress: 100
      };
    } else if (permit.allowed && !isValid) {
      return {
        status: 'Expired',
        color: 'warning', 
        icon: '⏰',
        bgClass: 'bg-warning/10 border-warning/20',
        textClass: 'text-warning',
        progress: 0
      };
    } else if (reasonCodeNum === 0) {
      return {
        status: 'Pending',
        color: 'info',
        icon: '⏳',
        bgClass: 'bg-info/10 border-info/20',
        textClass: 'text-info',
        progress: 50
      };
    } else {
      return {
        status: 'Rejected',
        color: 'error',
        icon: '✕',
        bgClass: 'bg-error/10 border-error/20', 
        textClass: 'text-error',
        progress: 0
      };
    }
  };

  const statusConfig = getStatusConfig();

  // Функция для шаринга в X (Twitter)
  const handleShareToX = () => {
    if (!permit) return;
    
    let shareText = '';
    if (permit.allowed) {
      shareText = `🎉 Just verified my privacy eligibility! Got Tier ${permit.tier} access with ${
        (dailyLimitNum / 1e9).toFixed(1)
      } SOL daily limit. 🔒 All data encrypted locally with @ArciumHQ MXE technology.

Try it yourself: https://privacy.oam.life/

#Privacy #Web3 #Solana`;
    } else {
      shareText = `🔒 Just completed a privacy eligibility check using encrypted computation. All data processed privately without exposure. Built with @ArciumHQ MXE technology.

Try it yourself: https://privacy.oam.life/

#Privacy #Web3 #Solana`;
    }
    
    const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`;
    window.open(tweetUrl, '_blank', 'width=550,height=420');
  };

  // Circular progress component
  const CircularProgress = ({ progress, status }: { progress: number, status: string }) => {
    const radius = 45;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (progress / 100) * circumference;

    return (
      <div className="relative w-32 h-32">
        <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-line"
          />
          {/* Progress circle */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`transition-all duration-1000 ${
              statusConfig.color === 'success' ? 'text-success' :
              statusConfig.color === 'warning' ? 'text-warning' :
              statusConfig.color === 'info' ? 'text-info' :
              'text-error'
            }`}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className={`text-2xl mb-1 ${statusConfig.textClass}`}>
              {statusConfig.icon}
            </div>
            <div className={`text-sm font-medium ${statusConfig.textClass}`}>
              {status}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <section className="max-w-4xl mx-auto">
      <div className="space-y-8">
        {/* Circular Status Indicator */}
        <div className="flex justify-center">
          <CircularProgress progress={statusConfig.progress} status={statusConfig.status} />
        </div>

        {/* Three Metric Tiles */}
        {permit.allowed ? (
          <div className="grid md:grid-cols-3 gap-6">
            {/* Tier */}
            <div className="card text-center space-y-4">
              <div className="metric-tile">
                <div className="flex items-center justify-center gap-2">
                  <span className={`chip ${
                    TIERS[permit.tier as keyof typeof TIERS]?.name === 'Tier A' ? 'chip-active' :
                    TIERS[permit.tier as keyof typeof TIERS]?.name === 'Tier B' ? 'chip-pending' :
                    'chip-denied'
                  }`}>
                    {permit.tier}
                  </span>
                </div>
                <div className="metric-value">
                  {TIERS[permit.tier as keyof typeof TIERS]?.name || `Tier ${permit.tier}`}
                </div>
                <div className="metric-label">
                  Current access level for transfers
                </div>
              </div>
            </div>

            {/* Daily Limit */}
            <div className="card text-center space-y-4">
              <div className="metric-tile">
                <svg className="w-6 h-6 text-teal mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
                <div className="metric-value">
                  {(dailyLimitNum / 1e9).toFixed(1)} SOL
                </div>
                <div className="metric-label">
                  Daily limit per policy v{policyVersionNum}
                </div>
              </div>
            </div>

            {/* Expires In */}
            <div className="card text-center space-y-4">
              <div className="metric-tile">
                <svg className="w-6 h-6 text-magenta mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div className="metric-value">
                  {isValid ? `${minutesLeft}:${secondsLeft.toString().padStart(2, '0')}` : 'Expired'}
                </div>
                <div className="metric-label">
                  {isValid ? 'Auto-refresh in 30 min' : 'Validity expired'}
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Rejected state
          <div className="card max-w-lg mx-auto">
            <div className="space-y-4">
              <div className="banner banner-error">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                <div>
                  <div className="font-medium">Verification Denied</div>
                  <div className="text-sm opacity-90">{denialReason}</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button 
            onClick={() => document.getElementById('policy')?.scrollIntoView({ behavior: 'smooth' })}
            className="btn-secondary"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            View Policy
          </button>
          
          <Link href="/check" className="btn-secondary">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Re-check
          </Link>

          {permit.allowed && isValid && (
            <button onClick={handleShareToX} className="btn-primary">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
              Share on X
            </button>
          )}
        </div>

        {/* Devnet Notice (если активен) */}
        {permit && (
          <div className="text-center">
            <div className="chip chip-devnet">
              <div className="w-2 h-2 rounded-full bg-warning"></div>
              Devnet environment • Demo data
            </div>
          </div>
        )}
      </div>
    </section>
  );
}