export function Footer() {
  return (
    <footer className="border-t border-line bg-ink/95 backdrop-blur-md mt-16">
      <div className="max-w-container-max mx-auto px-6">
        <div className="py-8 space-y-6">
          {/* Main Footer Content */}
          <div className="grid md:grid-cols-3 gap-8">
            {/* Legal Text */}
            <div className="space-y-3">
              <h3 className="text-sm font-heading font-bold text-text-primary">
                Privacy Scoring
              </h3>
              <p className="text-xs text-text-muted leading-relaxed">
                Demonstration of Arcium MXE technology for private verification. 
                Data is encrypted locally and processed without exposure.
              </p>
              <p className="text-xs text-text-muted">
                © 2025 sicmundus. Open source project.
              </p>
            </div>

            {/* Network Status */}
            <div className="space-y-3">
              <h3 className="text-sm font-heading font-bold text-text-primary">
                Network Status
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="chip chip-devnet">
                    <div className="w-2 h-2 rounded-full bg-warning"></div>
                    Devnet
                  </div>
                  <span className="text-xs text-text-muted">Test environment</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success"></div>
                  <span className="text-xs text-text-secondary">MXE nodes operational</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-success"></div>
                  <span className="text-xs text-text-secondary">Encryption active</span>
                </div>
              </div>
            </div>

            {/* Policy Version */}
            <div className="space-y-3">
              <h3 className="text-sm font-heading font-bold text-text-primary">
                Policy Information
              </h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">Policy Version</span>
                  <span className="text-xs font-mono text-text-secondary">v1.0</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">Last Updated</span>
                  <span className="text-xs font-mono text-text-secondary">2025-01</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-text-muted">Permit Validity</span>
                  <span className="text-xs font-mono text-text-secondary">30 min</span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row - Links & Tech Info */}
          <div className="pt-6 border-t border-line">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              {/* Tech Stack */}
              <div className="flex items-center gap-4 text-xs text-text-muted">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-teal" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>Powered by Arcium MXE</span>
                </div>
                <div className="hidden sm:block w-1 h-1 bg-text-muted/50 rounded-full"></div>
                <div className="flex items-center gap-1">
                  <span>Built with</span>
                  <span className="text-text-secondary font-medium">Next.js + Solana</span>
                </div>
              </div>

              {/* Links */}
              <div className="flex items-center gap-4 text-xs">
                <a
                  href="https://docs.arcium.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-muted hover:text-text-primary transition-colors"
                >
                  Documentation
                </a>
                <a
                  href="https://github.com/sicmundu/privacy-scoring"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-muted hover:text-text-primary transition-colors"
                >
                  Source Code
                </a>
                <a
                  href="https://x.com/p0k_p0k"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-text-muted hover:text-text-primary transition-colors"
                >
                  Contact
                </a>
              </div>
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="pt-4 border-t border-line/50">
            <div className="text-center">
              <div className="inline-flex items-center gap-3 text-xs text-text-muted">
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                  <span>Your data is encrypted locally and never exposed</span>
                </div>
                <div className="w-1 h-1 bg-text-muted/50 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>Zero-knowledge architecture</span>
                </div>
                <div className="w-1 h-1 bg-text-muted/50 rounded-full"></div>
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                  <span>Open source & auditable</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}