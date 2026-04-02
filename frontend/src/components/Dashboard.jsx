/**
 * Dashboard — Arcanie token management view
 */
import React, { useState, useEffect } from "react";
import TrustBadge from "./TrustBadge.jsx";
import {
  shortenAddress, formatTokenAmount, formatDate, formatNumber, copyToClipboard,
} from "../utils/formatting.mjs";

function StatCard({ label, value, icon }) {
  return (
    <div className="arcanie-card" style={{ padding: '20px 24px', flex: 1, minWidth: '140px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
        <span style={{ fontSize: '14px' }}>{icon}</span>
        <span style={{
          fontSize: '11px', fontWeight: '600', color: 'var(--text-tertiary)',
          textTransform: 'uppercase', letterSpacing: '0.08em',
        }}>{label}</span>
      </div>
      <div style={{
        fontSize: '28px', fontWeight: '800', fontFamily: 'var(--font-display)',
        background: 'var(--gradient-primary)',
        backgroundClip: 'text', WebkitBackgroundClip: 'text',
        color: 'transparent', WebkitTextFillColor: 'transparent',
      }}>
        {value}
      </div>
    </div>
  );
}

function TokenCard({ token }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async (text) => {
    await copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="arcanie-card" style={{
      marginBottom: '12px', overflow: 'hidden',
      transition: 'all 0.3s ease',
    }}>
      {/* Header */}
      <div onClick={() => setExpanded(!expanded)} style={{
        padding: '16px 20px', cursor: 'pointer',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        transition: 'background 0.2s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '40px', height: '40px', borderRadius: '50%',
            background: 'var(--gradient-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '16px', fontWeight: '800', color: 'white',
            fontFamily: 'var(--font-display)',
          }}>
            {(token.symbol || '?')[0]}
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>
                {token.name}
              </span>
              <span style={{
                fontSize: '11px', fontWeight: '600', padding: '2px 8px', borderRadius: 'var(--radius-full)',
                background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-purple-light)',
                border: '1px solid rgba(139, 92, 246, 0.15)',
              }}>
                {token.symbol}
              </span>
            </div>
            <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '2px' }}>
              {formatNumber(formatTokenAmount(token.initialSupply, token.decimals))} tokens &middot;{' '}
              {token.remoteChains?.length || 0} chain{(token.remoteChains?.length || 0) !== 1 ? 's' : ''} &middot;{' '}
              {formatDate(token.deployedAt)}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <TrustBadge score={token.trustScore || 0} size="small" />
          <span style={{
            fontSize: '18px', color: 'var(--text-tertiary)',
            transform: expanded ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s ease', display: 'inline-block',
          }}>
            &#x25BE;
          </span>
        </div>
      </div>

      {/* Expanded Details */}
      {expanded && (
        <div style={{
          padding: '0 20px 20px', borderTop: '1px solid var(--border-primary)',
          animation: 'fadeIn 0.2s ease',
        }}>
          {/* Safety Grid */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
            gap: '8px', margin: '16px 0',
          }}>
            {[
              { label: 'Supply', value: token.safety?.fixedSupply ? 'Fixed' : 'Mintable', color: token.safety?.fixedSupply ? 'var(--accent-green)' : 'var(--accent-red)' },
              { label: 'Vesting', value: `${Math.round((token.safety?.vestingPeriod || 0) / 86400)}d`, color: 'var(--accent-cyan)' },
              { label: 'Max Wallet', value: `${token.safety?.maxWalletPercent || 0}%`, color: 'var(--accent-purple-light)' },
              { label: 'Max TX', value: `${token.safety?.maxTxPercent || 0}%`, color: 'var(--accent-blue)' },
            ].map(item => (
              <div key={item.label} style={{
                padding: '10px 14px', borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-glass)', border: '1px solid var(--border-primary)',
              }}>
                <div style={{ fontSize: '10px', color: 'var(--text-tertiary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: '14px', fontWeight: '700', color: item.color, fontFamily: 'var(--font-display)', marginTop: '2px' }}>
                  {item.value}
                </div>
              </div>
            ))}
          </div>

          {/* Token Address */}
          {token.tokenAddress && (
            <div style={{
              padding: '12px 16px', borderRadius: 'var(--radius-sm)',
              background: 'var(--bg-glass)', border: '1px solid var(--border-primary)',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginBottom: '12px',
            }}>
              <div>
                <div style={{ fontSize: '10px', color: 'var(--text-tertiary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Token Address (XRPL EVM)
                </div>
                <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono, monospace)', color: 'var(--accent-purple-light)', marginTop: '4px' }}>
                  {token.tokenAddress}
                </div>
              </div>
              <button onClick={() => handleCopy(token.tokenAddress)} className="arcanie-btn" style={{
                padding: '6px 12px', borderRadius: 'var(--radius-sm)',
                background: 'rgba(139, 92, 246, 0.1)', color: 'var(--accent-purple-light)',
                fontSize: '11px', fontFamily: 'var(--font-body)',
                border: '1px solid rgba(139, 92, 246, 0.2)',
              }}>
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          )}

          {/* Remote Chains */}
          {token.remoteChains?.length > 0 && (
            <div>
              <div style={{ fontSize: '10px', color: 'var(--text-tertiary)', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                Deployed Chains
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {token.remoteChains.map((chain) => (
                  <span key={chain} style={{
                    padding: '4px 10px', borderRadius: 'var(--radius-full)',
                    background: 'rgba(139, 92, 246, 0.08)',
                    border: '1px solid rgba(139, 92, 246, 0.15)',
                    fontSize: '11px', fontWeight: '500', color: 'var(--accent-purple-light)',
                  }}>
                    {chain}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Dashboard({ account, contractHook }) {
  const [tokens, setTokens] = useState([]);
  const [totalDeploys, setTotalDeploys] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (account) {
      setLoading(true);
      Promise.all([
        contractHook.getMyTokens(account).catch(() => []),
        contractHook.getTotalDeployments().catch(() => 0),
      ]).then(([t, d]) => {
        setTokens(t);
        setTotalDeploys(Number(d));
        setLoading(false);
      });
    }
  }, [account]);

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>
      {/* Stats */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
        <StatCard icon={'\u{1F4E6}'} label="Your Tokens" value={tokens.length} />
        <StatCard icon={'\u{1F30D}'} label="Platform Total" value={totalDeploys} />
        <StatCard icon={'\u26D3\uFE0F'} label="Chains" value="9+" />
      </div>

      {/* Token List */}
      {loading ? (
        <div className="arcanie-card" style={{ padding: '48px', textAlign: 'center' }}>
          <span style={{
            display: 'inline-block', width: '24px', height: '24px',
            border: '3px solid rgba(139,92,246,0.2)', borderTopColor: 'var(--accent-purple)',
            borderRadius: '50%', animation: 'spin-slow 1s linear infinite',
          }} />
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '12px' }}>
            Loading your tokens...
          </div>
        </div>
      ) : tokens.length === 0 ? (
        <div className="arcanie-card" style={{ padding: '60px 24px', textAlign: 'center' }}>
          <div style={{
            width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 16px',
            background: 'var(--bg-glass)', border: '1px solid var(--border-primary)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px',
          }}>
            {'\u{1F4E6}'}
          </div>
          <h3 style={{
            fontSize: '16px', fontWeight: '700', color: 'var(--text-primary)',
            fontFamily: 'var(--font-display)', marginBottom: '8px',
          }}>
            No tokens yet
          </h3>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', maxWidth: '320px', margin: '0 auto' }}>
            Deploy your first safety-first token to see it here.
          </p>
        </div>
      ) : (
        tokens.map((token, i) => <TokenCard key={token.tokenId || i} token={token} />)
      )}
    </div>
  );
}
