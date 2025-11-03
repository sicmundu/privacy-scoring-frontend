'use client';

import Link from 'next/link';
import { useWallet } from '@solana/wallet-adapter-react';
import { PermitStatus } from '../components/PermitStatus';
import { useState } from 'react';

export default function Home() {
  const { connected } = useWallet();
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const toggleAccordion = (id: string) => {
    setOpenAccordion(openAccordion === id ? null : id);
  };

  const copyToClipboard = async () => {
    const text = 'git clone https://github.com/sicmundu/privacy-scoring';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="relative">
      <main className="max-w-container-max mx-auto px-6">
        {/* Hero Section (fold) */}
        <section className="py-24 text-center space-y-8">
          <div className="space-y-4">
            <h1 className="text-5xl md:text-6xl font-heading font-bold text-text-primary">
              Private Scoring
            </h1>
            <p className="text-xl md:text-2xl text-text-secondary max-w-2xl mx-auto leading-tight">
              Check limits and access privately.<br />
              Data encrypted locally.
            </p>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/check" className="btn-primary">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              Start Privacy Check
            </Link>
            <button 
              onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
              className="btn-tertiary"
            >
              How it works
            </button>
          </div>

          {/* Trust Row */}
          <div className="flex items-center justify-center gap-6 text-sm text-text-muted">
            <div className="chip chip-active">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              MPC
            </div>
            <div className="chip chip-active">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              MXE
            </div>
            <div className="chip chip-active">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              End-to-end encrypted
            </div>
          </div>
        </section>

        {/* Permit Mini-Dashboard (появляется после чека) */}
        {connected && (
          <section className="py-12">
            <PermitStatus />
          </section>
        )}

        {/* How it Works + Policy (объединённый блок) */}
        <section id="how-it-works" className="py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Left: How it Works */}
            <div className="space-y-10">
              <h2 className="text-3xl font-heading font-bold text-text-primary mb-10">
                How it Works
              </h2>
              
              <div className="stepper mt-12">
                <div className="stepper-item">
                  <div className="stepper-icon active">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-heading font-bold text-text-primary">Local encryption</h3>
                    <p className="text-sm text-text-muted">encrypt data on your device</p>
                  </div>
                </div>

                <div className="stepper-item">
                  <div className="stepper-icon active">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-heading font-bold text-text-primary">MXE processing</h3>
                    <p className="text-sm text-text-muted">nodes process only encrypted data</p>
                  </div>
                </div>

                <div className="stepper-item">
                  <div className="stepper-icon active">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-heading font-bold text-text-primary">Private result</h3>
                    <p className="text-sm text-text-muted">get results without revealing data</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Policy Accordion */}
            <div className="space-y-8">
              <h2 className="text-3xl font-heading font-bold text-text-primary mb-10">
                Policy
              </h2>
              
              <div className="space-y-4 mt-12">
                {/* Requirements */}
                <div className="accordion-item">
                  <button 
                    className="accordion-header w-full"
                    onClick={() => toggleAccordion('requirements')}
                  >
                    <span className="font-medium text-text-primary">Requirements</span>
                    <svg 
                      className={`w-5 h-5 text-text-secondary transition-transform ${openAccordion === 'requirements' ? 'rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openAccordion === 'requirements' && (
                    <div className="accordion-content">
                      <ul className="space-y-3">
                        <li className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-success"></div>
                          <span className="text-text-secondary">Age 18 or older</span>
                        </li>
                        <li className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-success"></div>
                          <span className="text-text-secondary">Supported country</span>
                        </li>
                        <li className="flex items-center gap-3">
                          <div className="w-2 h-2 rounded-full bg-success"></div>
                          <span className="text-text-secondary">Risk score ≤ 100</span>
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                {/* Tier Limits */}
                <div className="accordion-item">
                  <button 
                    className="accordion-header w-full"
                    onClick={() => toggleAccordion('tiers')}
                  >
                    <span className="font-medium text-text-primary">Tier Limits</span>
                    <svg 
                      className={`w-5 h-5 text-text-secondary transition-transform ${openAccordion === 'tiers' ? 'rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openAccordion === 'tiers' && (
                    <div className="accordion-content">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 rounded-md bg-success/10 border border-success/20">
                          <div className="flex items-center gap-2">
                            <span className="chip chip-active text-xs">A</span>
                            <span className="text-success font-medium">Tier A</span>
                          </div>
                          <span className="font-mono text-text-primary">10 SOL daily</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-md bg-warning/10 border border-warning/20">
                          <div className="flex items-center gap-2">
                            <span className="chip chip-pending text-xs">B</span>
                            <span className="text-warning font-medium">Tier B</span>
                          </div>
                          <span className="font-mono text-text-primary">5 SOL daily</span>
                        </div>
                        <div className="flex items-center justify-between p-3 rounded-md bg-error/10 border border-error/20">
                          <div className="flex items-center gap-2">
                            <span className="chip chip-denied text-xs">C</span>
                            <span className="text-error font-medium">Tier C</span>
                          </div>
                          <span className="font-mono text-text-primary">1 SOL daily</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Data Handling */}
                <div className="accordion-item">
                  <button 
                    className="accordion-header w-full"
                    onClick={() => toggleAccordion('data')}
                  >
                    <span className="font-medium text-text-primary">Data handling</span>
                    <svg 
                      className={`w-5 h-5 text-text-secondary transition-transform ${openAccordion === 'data' ? 'rotate-180' : ''}`}
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {openAccordion === 'data' && (
                    <div className="accordion-content">
                      <div className="space-y-3 text-text-secondary">
                        <p className="text-sm">Data is encrypted locally and processed in MXE without exposure.</p>
                        <p className="text-sm">Permits expire after 30 minutes for security.</p>
                        <p className="text-sm">No personal data is stored on servers.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Use Cases (карусель) */}
        <section className="py-20">
          <div className="text-center space-y-12">
            <h2 className="text-3xl font-heading font-bold text-text-primary mb-10">
              Use Cases
            </h2>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12">
              <div className="card text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-gradient-to-br from-teal/20 to-magenta/20 flex items-center justify-center">
                  <span className="text-2xl">🏦</span>
                </div>
                <h3 className="font-heading font-bold text-text-primary">DeFi</h3>
                <p className="text-sm text-text-muted">KYC compliance without data exposure</p>
              </div>

              <div className="card text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-gradient-to-br from-teal/20 to-magenta/20 flex items-center justify-center">
                  <span className="text-2xl">🎮</span>
                </div>
                <h3 className="font-heading font-bold text-text-primary">Gaming</h3>
                <p className="text-sm text-text-muted">Age verification for content</p>
              </div>

              <div className="card text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-gradient-to-br from-teal/20 to-magenta/20 flex items-center justify-center">
                  <span className="text-2xl">🏛️</span>
                </div>
                <h3 className="font-heading font-bold text-text-primary">Gov</h3>
                <p className="text-sm text-text-muted">Eligibility checks for benefits</p>
              </div>
            </div>
          </div>
        </section>

        {/* Open Source / Docs */}
        <section id="open-source" className="py-20">
          <div className="card max-w-2xl mx-auto text-center space-y-8">
            <div className="w-16 h-16 mx-auto rounded-lg bg-gradient-to-br from-teal/20 to-magenta/20 flex items-center justify-center">
              <svg className="w-8 h-8 text-teal" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
            </div>
            <div className="space-y-6">
              <h2 className="text-2xl font-heading font-bold text-text-primary mb-8">
                Open Source
              </h2>
              <p className="text-text-muted">
                Code available for study and use
              </p>
            </div>
            <button
              onClick={copyToClipboard}
              className={`group relative w-full p-4 bg-surface rounded-lg border border-line hover:border-teal/50 hover:bg-surface/80 transition-all duration-normal ${copied ? 'border-success bg-success/10' : ''}`}
            >
              <div className="flex items-center justify-between">
                <code className="text-sm font-mono text-text-secondary group-hover:text-text-primary transition-colors mb-5">
                  git clone https://github.com/sicmundu/privacy-scoring
                </code>
                <div className="flex items-center gap-2">
                  {copied ? (
                    <>
                      <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-xs text-success font-medium">Copied!</span>
                    </>
                  ) : (
                    <svg className="w-4 h-4 text-text-muted group-hover:text-teal transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  )}
                </div>
              </div>
            </button>
            <a 
              href="https://github.com/sicmundu/privacy-scoring" 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              View Repository
            </a>
          </div>
        </section>

        {/* Connect Wallet Section (если не подключен) */}
        {!connected && (
          <section className="py-20">
            <div className="card max-w-lg mx-auto text-center space-y-8">
              <div className="w-16 h-16 mx-auto rounded-lg bg-gradient-to-br from-teal/20 to-magenta/20 flex items-center justify-center">
                <svg className="w-8 h-8 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <div className="space-y-4">
                <h2 className="text-2xl font-heading font-bold text-text-primary">
                  Connect Wallet
                </h2>
                <p className="text-text-muted">
                  Connect your Solana wallet to access private eligibility verification
                </p>
              </div>
              <div className="banner banner-info">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Click the wallet button in the header to get started
              </div>
            </div>
          </section>
        )}

        {/* Devnet Notice */}
        <section className="py-8">
          <div className="banner banner-warning max-w-2xl mx-auto">
            <div className="chip chip-devnet">
              <div className="w-2 h-2 rounded-full bg-warning"></div>
              Devnet environment
            </div>
            <div className="text-sm">
              Demo data only, not financial advice. 
              <a href="https://faucet.solana.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-text-primary ml-1">
                Get Devnet SOL →
              </a>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}