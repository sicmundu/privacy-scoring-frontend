'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { usePrivacyScoring } from '../../hooks/usePrivacyScoring';
import { TIERS, REASON_CODES } from '../../lib/program';

// Country codes mapping (simplified)
const COUNTRIES = {
  840: 'United States',
  124: 'Canada',
  826: 'United Kingdom',
  276: 'Germany',
  250: 'France',
  392: 'Japan',
  36: 'Australia',
  528: 'Netherlands',
  752: 'Sweden',
  756: 'Switzerland',
};

export default function CheckPage() {
  const router = useRouter();
  const { connected } = useWallet();
  const { requestPermit, loading, error, processingLogs, showLogs, permit, txHash } = usePrivacyScoring();

  const [formData, setFormData] = useState({
    age: '',
    countryCode: '840', // Default to US
    requestedAmount: '',
    riskScore: '25',
  });

  const [step, setStep] = useState<'form' | 'processing'>('form');

  if (!connected) {
    return (
      <div className="min-h-screen relative">
        <main className="max-w-container-max mx-auto px-6">
          <section className="py-24">
            <div className="card max-w-lg mx-auto text-center space-y-8">
              <div className="w-16 h-16 mx-auto rounded-lg bg-gradient-to-br from-teal/20 to-magenta/20 flex items-center justify-center">
                <svg className="w-8 h-8 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-heading font-bold text-text-primary">
                  Wallet Required
                </h2>
                <p className="text-text-muted">
                  Please connect your wallet to continue with the privacy check.
                </p>
              </div>
              <button
                onClick={() => router.push('/')}
                className="btn-primary"
              >
                Back to Home
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!connected) {
      alert('Please connect your wallet first');
      return;
    }
    
    if (!formData.age || !formData.requestedAmount) {
      alert('Please fill in all required fields');
      return;
    }

    setStep('processing');
    
    try {
      const inputs = {
        age: parseInt(formData.age),
        countryCode: parseInt(formData.countryCode),
        dailySpent: 0,
        requestedAmount: parseFloat(formData.requestedAmount) * 1e9, // Convert to lamports
        riskScore: parseInt(formData.riskScore),
      };

      await requestPermit(inputs);
    } catch (err: unknown) {
      console.error('Error requesting permit:', err);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Функция для шаринга в X (Twitter)
  const handleShareToX = () => {
    if (!permit) return;
    
    let shareText = '';
    if (permit.allowed) {
      shareText = `🎉 Just verified my privacy eligibility! Got Tier ${permit.tier} access with ${
        (typeof permit.dailyLimit === 'object' && permit.dailyLimit !== null && 'toNumber' in permit.dailyLimit 
          ? (permit.dailyLimit as { toNumber(): number }).toNumber() 
          : Number(permit.dailyLimit)) / 1e9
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

  if (step === 'processing') {
    return (
      <div className="min-h-screen relative">
        <main className="max-w-container-max mx-auto px-6">
          <section className="py-20">
            <div className="max-w-4xl mx-auto space-y-12">
              
              {/* Processing Status */}
              <div className="text-center space-y-6">
                {!permit ? (
                  <>
                    <div className="w-24 h-24 mx-auto relative">
                      <div className="absolute inset-0 w-24 h-24 border-4 border-teal/20 border-t-teal rounded-full animate-spin"></div>
                      <div className="absolute inset-2 w-20 h-20 border-4 border-magenta/20 border-r-magenta rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl animate-pulse">🔐</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-2xl font-heading font-bold text-text-primary">
                        Processing private computation...
                      </h2>
                      <p className="text-text-secondary">
                        Secure MXE environment is analyzing your data
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-24 h-24 mx-auto relative">
                      <div className="w-24 h-24 bg-success/20 border-4 border-success rounded-full flex items-center justify-center scale-in">
                        <span className="text-4xl">✅</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h2 className="text-2xl font-heading font-bold text-success">
                        Computation Complete!
                      </h2>
                      <p className="text-text-secondary">
                        Your privacy check has been processed successfully
                      </p>
                    </div>
                  </>
                )}
              </div>

              {/* Live Processing Steps */}
              {showLogs && processingLogs.length > 0 && (
                <div className="card max-w-2xl mx-auto">
                  <h3 className="font-heading font-bold text-text-primary mb-4">Processing Steps</h3>
                  <div className="space-y-3">
                    {processingLogs.map((log, index) => (
                      <div 
                        key={index} 
                        className="flex items-center gap-3 text-sm fade-in"
                      >
                        <div className="w-2 h-2 bg-teal rounded-full"></div>
                        <span className="font-mono text-text-secondary">{log}</span>
                      </div>
                    ))}
                    {!permit && (
                      <div className="flex items-center gap-3 text-sm">
                        <div className="w-2 h-2 bg-teal rounded-full animate-pulse"></div>
                        <span className="font-mono text-text-secondary animate-pulse">Processing...</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Transaction Link Block */}
              {txHash && (
                <div className="slide-up">
                  <div className="card max-w-2xl mx-auto">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-teal/20 to-magenta/20 flex items-center justify-center">
                          <svg className="w-6 h-6 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                          </svg>
                        </div>
                        <div>
                          <h3 className="font-heading font-bold text-text-primary">Transaction Confirmed</h3>
                          <p className="text-text-muted text-sm font-mono">
                            {txHash.slice(0, 8)}...{txHash.slice(-8)}
                          </p>
                        </div>
                      </div>
                      <a
                        href={`https://explorer.solana.com/tx/${txHash}?cluster=devnet`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        View on Explorer
                      </a>
                    </div>
                  </div>
                </div>
              )}

              {/* Results */}
              {permit && (
                <div className="slide-up">
                  <div className="card max-w-2xl mx-auto text-center space-y-8">
                    {/* Status Icon */}
                    <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center ${permit.allowed ? 'bg-success/20 border-4 border-success' : 'bg-error/20 border-4 border-error'}`}>
                      <span className="text-4xl">{permit.allowed ? '🎉' : '❌'}</span>
                    </div>

                    {/* Status Text */}
                    <div className="space-y-2">
                      <h2 className={`text-2xl font-heading font-bold ${permit.allowed ? 'text-success' : 'text-error'}`}>
                        {permit.allowed ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
                      </h2>
                      <p className="text-text-secondary">
                        {permit.allowed ? 'Privacy verification successful' : 'Privacy verification failed'}
                      </p>
                    </div>

                    {permit.allowed ? (
                      <div className="space-y-6">
                        {/* Tier Display */}
                        <div className="p-6 bg-gradient-to-br from-teal/20 to-magenta/20 rounded-lg border border-teal/30">
                          <div className="text-3xl font-bold text-teal mb-2">
                            TIER {permit.tier}
                          </div>
                          <div className={`text-lg font-semibold ${
                            permit.tier === 1 ? 'text-success' :
                            permit.tier === 2 ? 'text-warning' :
                            'text-error'
                          }`}>
                            {TIERS[permit.tier as keyof typeof TIERS]?.name || `Tier ${permit.tier}`}
                          </div>
                        </div>
                        
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="metric-tile">
                            <div className="metric-value text-success">
                              {(typeof permit.dailyLimit === 'object' && permit.dailyLimit !== null && 'toNumber' in permit.dailyLimit 
                                ? (permit.dailyLimit as { toNumber(): number }).toNumber() 
                                : Number(permit.dailyLimit)) / 1e9}
                            </div>
                            <div className="metric-label">SOL Daily Limit</div>
                          </div>
                          
                          <div className="metric-tile">
                            <div className="metric-value text-magenta">
                              {Math.floor(((typeof permit.expiresAt === 'object' && permit.expiresAt !== null && 'toNumber' in permit.expiresAt 
                                ? (permit.expiresAt as { toNumber(): number }).toNumber() 
                                : Number(permit.expiresAt)) * 1000 - Date.now()) / (1000 * 60))}m
                            </div>
                            <div className="metric-label">Time Remaining</div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Denial Reason */}
                        <div className="banner banner-error">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                          </svg>
                          <div>
                            <div className="font-medium">Verification Failed</div>
                            <div className="text-sm opacity-90">
                              {permit.reasonCode && permit.reasonCode !== 0 
                                ? (REASON_CODES[permit.reasonCode as keyof typeof REASON_CODES] || `Unknown reason (code: ${permit.reasonCode})`)
                                : 'Policy requirements not met'
                              }
                            </div>
                          </div>
                        </div>
                        
                        {/* Helpful Info */}
                        <div className="banner banner-info">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <div>
                            <div className="font-medium">What can you do?</div>
                            <div className="text-sm opacity-90">Check your input data, try different parameters, or contact support</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="space-y-4 pt-6 border-t border-line">
                      {/* Share Button */}
                      <button
                        onClick={handleShareToX}
                        className="w-full btn-primary flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                        Share Proof on X
                      </button>
                      
                      {/* Navigation Buttons */}
                      <div className="flex gap-4">
                        <button
                          onClick={() => router.push('/')}
                          className="btn-secondary flex-1"
                        >
                          🏠 Dashboard
                        </button>
                        <button
                          onClick={() => {
                            setStep('form');
                          }}
                          className="btn-tertiary flex-1"
                        >
                          🔄 New Check
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative">
      <main className="max-w-container-max mx-auto px-6">
        {/* Hero Section */}
        <section className="py-24 text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-text-primary">
              🔒 Private Eligibility Check
            </h1>
            <p className="text-lg md:text-xl text-text-secondary max-w-2xl mx-auto leading-tight">
              Verify your eligibility privately.<br />
              All data encrypted locally before processing.
            </p>
          </div>

          {/* Trust Row */}
          <div className="flex items-center justify-center gap-6 text-sm text-text-muted">
            <div className="chip chip-active">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Local encryption
            </div>
            <div className="chip chip-active">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              MXE processing
            </div>
            <div className="chip chip-active">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              Zero knowledge
            </div>
          </div>
        </section>

        {/* Form Section */}
        <section className="pb-20">
          <div className="max-w-2xl mx-auto">
            <div className="card space-y-8">
              {/* Back Button */}
              <div className="flex items-center gap-4 mb-8">
                <button
                  type="button"
                  onClick={() => router.push('/')}
                  className="btn-tertiary"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                  </svg>
                  Back to Home
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Security Notice */}
                <div className="banner banner-info">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <div>
                    <div className="font-medium">All data encrypted locally</div>
                    <div className="text-sm opacity-90">Your data is encrypted on your device and never leaves unencrypted.</div>
                  </div>
                </div>

                {/* Form Fields */}
                <div className="space-y-6">
                  {/* Age Field */}
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-3">
                      Age <span className="text-error">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={formData.age}
                      onChange={(e) => handleChange('age', e.target.value)}
                      className="w-full bg-surface border border-line px-4 py-3 text-text-primary rounded-md focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all placeholder-text-muted"
                      placeholder="25"
                      required
                    />
                  </div>

                  {/* Country Field */}
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-3">
                      Country
                    </label>
                    <select
                      value={formData.countryCode}
                      onChange={(e) => handleChange('countryCode', e.target.value)}
                      className="w-full bg-surface border border-line px-4 py-3 text-text-primary rounded-md focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all"
                    >
                      {Object.entries(COUNTRIES).map(([code, name]) => (
                        <option key={code} value={code} className="bg-surface">
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Requested Amount Field */}
                  <div>
                    <label className="block text-sm font-medium text-text-primary mb-3">
                      Requested Amount (SOL) <span className="text-error">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.requestedAmount}
                      onChange={(e) => handleChange('requestedAmount', e.target.value)}
                      className="w-full bg-surface border border-line px-4 py-3 text-text-primary rounded-md focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent transition-all placeholder-text-muted"
                      placeholder="1.00"
                      required
                    />
                  </div>

                  {/* Risk Score Slider */}
                  <div className="space-y-4">
                    <label className="block text-sm font-medium text-text-primary">
                      Risk Score: <span className="text-teal font-mono">{formData.riskScore}</span>
                    </label>
                    <div className="relative">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={formData.riskScore}
                        onChange={(e) => handleChange('riskScore', e.target.value)}
                        className="w-full h-3 bg-gradient-to-r from-success via-warning to-error rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex justify-between text-xs text-text-muted mt-3">
                        <div className="flex items-center gap-1">
                          <span className="text-success">✅</span>
                          <span>Low Risk (0)</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="text-error">⚠️</span>
                          <span>High Risk (100)</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Error Display */}
                {error && (
                  <div className="banner banner-error">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <div>
                      <div className="font-medium">Error</div>
                      <div className="text-sm opacity-90">{error}</div>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <div className="pt-6 border-t border-line">
                  <button
                    type="submit"
                    disabled={loading || !connected}
                    className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span>🔑</span>
                    <span>
                      {!connected ? 'Connect Wallet First' : loading ? 'Processing...' : 'Start Private Check'}
                    </span>
                  </button>
                  
                  {!connected && (
                    <p className="text-xs text-text-muted mt-3 text-center">
                      Please connect your wallet using the button in the header
                    </p>
                  )}
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}