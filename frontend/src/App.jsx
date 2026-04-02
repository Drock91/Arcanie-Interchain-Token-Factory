/**
 * Arcanie — Interchain Token Factory
 * Deploy safety-first tokens across 9+ blockchains via Axelar ITS
 * Home chain: XRPL EVM Sidechain
 */

import React, { useState, useEffect } from "react";
import ConnectWallet from "./components/ConnectWallet.jsx";
import TokenForm from "./components/TokenForm.jsx";
import Dashboard from "./components/Dashboard.jsx";
import DeployStatus from "./components/DeployStatus.jsx";
import { useWallet } from "./hooks/useWallet.mjs";
import { useContract } from "./hooks/useContract.mjs";

const TABS = {
  DEPLOY: "deploy",
  DASHBOARD: "dashboard",
};

/* Arcanie Logo SVG */
function ArcanieLogo({ size = 36 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <defs>
        <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#06b6d4" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="18" stroke="url(#logo-grad)" strokeWidth="2" fill="none" opacity="0.3" />
      <circle cx="20" cy="20" r="12" stroke="url(#logo-grad)" strokeWidth="1.5" fill="none" opacity="0.5" />
      <path d="M20 6 L28 28 H12 Z" stroke="url(#logo-grad)" strokeWidth="2" fill="rgba(139,92,246,0.15)" strokeLinejoin="round" />
      <circle cx="20" cy="20" r="3" fill="url(#logo-grad)" />
    </svg>
  );
}

/* Animated background orbs */
function BackgroundOrbs() {
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
      <div style={{
        position: 'absolute', top: '-20%', right: '-10%', width: '600px', height: '600px',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)',
        animation: 'float 8s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute', bottom: '-15%', left: '-10%', width: '500px', height: '500px',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.06) 0%, transparent 70%)',
        animation: 'float 10s ease-in-out infinite reverse',
      }} />
      <div style={{
        position: 'absolute', top: '40%', left: '50%', width: '300px', height: '300px',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.04) 0%, transparent 70%)',
        animation: 'float 12s ease-in-out infinite 2s',
      }} />
    </div>
  );
}

/* Chain icon strip for hero */
function ChainStrip() {
  const chains = [
    { name: 'XRPL EVM', color: '#8b5cf6' },
    { name: 'Ethereum', color: '#627eea' },
    { name: 'Polygon', color: '#8247e5' },
    { name: 'Solana', color: '#14f195' },
    { name: 'Stellar', color: '#06b6d4' },
    { name: 'Base', color: '#0052ff' },
    { name: 'Avalanche', color: '#e84142' },
    { name: 'Arbitrum', color: '#28a0f0' },
    { name: 'BNB', color: '#f0b90b' },
  ];
  return (
    <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginTop: '24px' }}>
      {chains.map(c => (
        <div key={c.name} style={{
          padding: '4px 12px', borderRadius: '9999px', fontSize: '11px', fontWeight: '500',
          color: c.color, background: `${c.color}15`, border: `1px solid ${c.color}30`,
          fontFamily: 'var(--font-body)',
        }}>
          {c.name}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState(TABS.DEPLOY);
  const [deployFee, setDeployFee] = useState("0.5");
  const [showStatus, setShowStatus] = useState(false);
  const [deployResult, setDeployResult] = useState({
    txHash: null, tokenId: null, remoteChains: [], chainStatuses: {},
  });

  const wallet = useWallet();
  const contractHook = useContract(wallet.signer);

  useEffect(() => {
    if (wallet.signer) {
      contractHook.getDeployFee().then(setDeployFee);
    }
  }, [wallet.signer]);

  const handleDeploy = async (params) => {
    try {
      setDeployResult({ txHash: null, tokenId: null, remoteChains: params.remoteChains, chainStatuses: {} });
      setShowStatus(true);
      const result = await contractHook.deployToken(params);
      setDeployResult((prev) => ({ ...prev, txHash: result.txHash, tokenId: result.tokenId }));
      const statuses = {};
      params.remoteChains.forEach((chain) => { statuses[chain] = "pending"; });
      setDeployResult((prev) => ({ ...prev, chainStatuses: statuses }));
    } catch (err) {
      console.error("Deploy failed:", err);
      setShowStatus(false);
    }
  };

  const isActive = (tab) => activeTab === tab;

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
      <BackgroundOrbs />

      {/* Header */}
      <header style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(6, 6, 15, 0.8)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid var(--border-primary)',
      }}>
        <div style={{
          maxWidth: '1100px', margin: '0 auto', padding: '0 24px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: '68px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ArcanieLogo />
            <div>
              <h1 style={{
                fontSize: '18px', fontWeight: '700', color: 'var(--text-primary)',
                fontFamily: 'var(--font-display)', letterSpacing: '-0.02em', margin: 0,
              }}>
                Arcanie
              </h1>
              <span style={{
                fontSize: '11px', color: 'var(--text-tertiary)', fontWeight: '500',
                letterSpacing: '0.05em', textTransform: 'uppercase',
              }}>
                Interchain Token Factory
              </span>
            </div>
          </div>

          <ConnectWallet
            account={wallet.account}
            balance={wallet.balance}
            isConnecting={wallet.isConnecting}
            isCorrectChain={wallet.isCorrectChain}
            error={wallet.error}
            onConnect={wallet.connect}
            onDisconnect={wallet.disconnect}
            onSwitchChain={wallet.switchToHomeChain}
          />
        </div>
      </header>

      {/* Tabs */}
      {wallet.account && wallet.isCorrectChain && (
        <nav style={{
          background: 'rgba(6, 6, 15, 0.6)', backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-primary)',
        }}>
          <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 24px', display: 'flex', gap: '4px' }}>
            {[
              { key: TABS.DEPLOY, label: 'Deploy Token', icon: '\u2728' },
              { key: TABS.DASHBOARD, label: 'My Tokens', icon: '\u{1F4CA}' },
            ].map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                padding: '14px 20px', border: 'none', cursor: 'pointer',
                background: 'transparent', position: 'relative',
                color: isActive(tab.key) ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontSize: '13px', fontWeight: isActive(tab.key) ? '600' : '500',
                fontFamily: 'var(--font-body)',
                borderBottom: isActive(tab.key) ? '2px solid var(--accent-purple)' : '2px solid transparent',
                transition: 'all 0.2s ease',
              }}>
                <span style={{ marginRight: '6px' }}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* Main Content */}
      <main style={{
        maxWidth: '1100px', margin: '0 auto', padding: '32px 24px',
        position: 'relative', zIndex: 1,
        animation: 'fadeIn 0.4s ease',
      }}>
        {!wallet.account ? (
          /* Hero / Connect Screen */
          <div style={{
            textAlign: 'center', padding: '80px 20px 60px',
            animation: 'slideUp 0.6s ease',
          }}>
            <div style={{
              display: 'inline-flex', padding: '6px 16px', borderRadius: '9999px',
              background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)',
              fontSize: '12px', fontWeight: '600', color: 'var(--accent-purple-light)',
              marginBottom: '24px', letterSpacing: '0.02em',
            }}>
              Powered by XRPL EVM + Axelar Network
            </div>

            <h2 style={{
              fontSize: 'clamp(32px, 5vw, 52px)', fontWeight: '800',
              fontFamily: 'var(--font-display)', letterSpacing: '-0.03em',
              lineHeight: '1.1', marginBottom: '16px',
              background: 'linear-gradient(135deg, #f0f0ff 0%, #a78bfa 50%, #06b6d4 100%)',
              backgroundClip: 'text', WebkitBackgroundClip: 'text',
              color: 'transparent', WebkitTextFillColor: 'transparent',
            }}>
              Deploy Tokens{'\n'}Across Chains
            </h2>

            <p style={{
              fontSize: '16px', color: 'var(--text-secondary)',
              maxWidth: '480px', margin: '0 auto', lineHeight: '1.7',
            }}>
              Launch safety-first tokens on 9+ blockchains in one click.
              Anti-rug protection built in. Powered by cross-chain technology.
            </p>

            <ChainStrip />

            <button onClick={wallet.connect} className="arcanie-btn" style={{
              marginTop: '32px', padding: '16px 40px',
              background: 'var(--gradient-primary)', color: 'white',
              borderRadius: 'var(--radius-full)', fontSize: '15px',
              boxShadow: '0 0 30px rgba(139, 92, 246, 0.3)',
              fontFamily: 'var(--font-body)',
            }}>
              Connect Wallet
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginLeft: '4px' }}>
                <path d="M6 3L11 8L6 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {/* Stats */}
            <div style={{
              display: 'flex', justifyContent: 'center', gap: '48px', marginTop: '48px',
              animation: 'fadeIn 0.8s ease 0.3s both',
            }}>
              {[
                { value: '9+', label: 'Chains' },
                { value: '100', label: 'Trust Score' },
                { value: '<$0.01', label: 'Per TX' },
              ].map(s => (
                <div key={s.label}>
                  <div style={{
                    fontSize: '28px', fontWeight: '800', fontFamily: 'var(--font-display)',
                    background: 'var(--gradient-primary)',
                    backgroundClip: 'text', WebkitBackgroundClip: 'text',
                    color: 'transparent', WebkitTextFillColor: 'transparent',
                  }}>{s.value}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '4px', fontWeight: '500' }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : !wallet.isCorrectChain ? (
          /* Wrong Network */
          <div className="arcanie-card" style={{
            textAlign: 'center', padding: '60px 24px',
            background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.2)',
            animation: 'fadeIn 0.4s ease',
          }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>{'\u26A0\uFE0F'}</div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--accent-yellow)', fontFamily: 'var(--font-display)' }}>
              Wrong Network
            </h3>
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '8px' }}>
              Please switch to XRPL EVM Sidechain Testnet to continue.
            </p>
            <button onClick={wallet.switchToHomeChain} className="arcanie-btn" style={{
              marginTop: '20px', padding: '12px 28px',
              background: 'var(--accent-yellow)', color: '#000',
              borderRadius: 'var(--radius-full)', fontSize: '14px',
              fontFamily: 'var(--font-body)',
            }}>
              Switch Network
            </button>
          </div>
        ) : activeTab === TABS.DEPLOY ? (
          <TokenForm onDeploy={handleDeploy} isDeploying={contractHook.isDeploying} deployFee={deployFee} />
        ) : (
          <Dashboard account={wallet.account} contractHook={contractHook} />
        )}

        {contractHook.deployError && (
          <div style={{
            marginTop: '16px', padding: '14px 18px',
            background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)',
            borderRadius: 'var(--radius-md)', color: 'var(--accent-red)', fontSize: '13px',
          }}>
            {contractHook.deployError}
          </div>
        )}
      </main>

      {/* Deploy Status Modal */}
      <DeployStatus
        isVisible={showStatus}
        txHash={deployResult.txHash}
        tokenId={deployResult.tokenId}
        remoteChains={deployResult.remoteChains}
        chainStatuses={deployResult.chainStatuses}
        onClose={() => setShowStatus(false)}
      />

      {/* Footer */}
      <footer style={{
        textAlign: 'center', padding: '32px 24px', position: 'relative', zIndex: 1,
        borderTop: '1px solid var(--border-primary)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
          <ArcanieLogo size={20} />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: '600', fontSize: '13px', color: 'var(--text-secondary)' }}>
            Arcanie
          </span>
        </div>
        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
          Built on XRPL EVM Sidechain &middot; Powered by Axelar Network &middot; Safety-First
        </div>
      </footer>
    </div>
  );
}
