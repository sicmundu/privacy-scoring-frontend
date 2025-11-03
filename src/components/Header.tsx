'use client';

import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useState } from 'react';
import Link from 'next/link';

export function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-ink/95 backdrop-blur-md border-b border-line">
      <div className="max-w-[1280px] mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo + Title */}
          <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal to-magenta flex items-center justify-center">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                />
              </svg>
            </div>
            <span className="text-lg font-heading font-bold text-text-primary">
              Privacy Scoring
            </span>
          </Link>

          {/* Right: Navigation + Devnet Badge + Connect Wallet */}
          <div className="flex items-center gap-6">
            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-6">
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="text-text-secondary hover:text-text-primary transition-colors duration-fast text-sm font-medium"
              >
                How it works
              </button>
              <button
                onClick={() => scrollToSection('policy')}
                className="text-text-secondary hover:text-text-primary transition-colors duration-fast text-sm font-medium"
              >
                Policy
              </button>
              <button
                onClick={() => scrollToSection('open-source')}
                className="text-text-secondary hover:text-text-primary transition-colors duration-fast text-sm font-medium"
              >
                Open Source
              </button>
            </nav>

            {/* Devnet Badge */}
            <div className="chip chip-devnet">
              <div className="w-2 h-2 rounded-full bg-warning"></div>
              Devnet
            </div>

            {/* Connect Wallet Button */}
            <WalletMultiButton className="!bg-gradient-to-r !from-teal !to-magenta !text-white hover:!opacity-90 !font-medium !text-sm !px-4 !py-2 !rounded-md !border-none !transition-all !duration-normal hover:!transform hover:!-translate-y-0.5 hover:!shadow-lg" />

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {isMobileMenuOpen ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-line fade-in">
            <nav className="flex flex-col gap-4">
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="text-text-secondary hover:text-text-primary transition-colors text-left py-2"
              >
                How it works
              </button>
              <button
                onClick={() => scrollToSection('policy')}
                className="text-text-secondary hover:text-text-primary transition-colors text-left py-2"
              >
                Policy
              </button>
              <button
                onClick={() => scrollToSection('open-source')}
                className="text-text-secondary hover:text-text-primary transition-colors text-left py-2"
              >
                Open Source
              </button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}