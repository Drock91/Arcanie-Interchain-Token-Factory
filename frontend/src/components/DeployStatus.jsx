/**
 * DeployStatus — Arcanie deployment progress modal
 */
import React from "react";
import { shortenAddress } from "../utils/formatting.mjs";

export default function DeployStatus({
  isVisible, txHash, tokenId, remoteChains, chainStatuses, onClose,
}) {
  if (!isVisible) return null;

  const statusIcon = (status) => {
    if (status === "confirmed") return { icon: '\u2713', color: 'var(--accent-green)', bg: 'rgba(16,185,129,0.1)' };
    if (status === "failed") return { icon: '\u2715', color: 'var(--accent-red)', bg: 'rgba(239,68,68,0.1)' };
    return { icon: '', color: 'var(--accent-purple-light)', bg: 'rgba(139,92,246,0.1)' };
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(8px)',
      animation: 'fadeIn 0.2s ease',
    }} onClick={onClose}>
      <div className="arcanie-card" style={{
        width: '100%', maxWidth: '480px', padding: '28px',
        background: 'rgba(12, 12, 30, 0.95)', border: '1px solid var(--border-accent)',
        boxShadow: 'var(--shadow-glow-lg)',
        animation: 'slideUp 0.3s ease',
      }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '50%', margin: '0 auto 16px',
            background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 30px rgba(139, 92, 246, 0.3)',
            animation: txHash ? 'none' : 'pulse-glow 2s ease-in-out infinite',
          }}>
            {txHash ? (
              <span style={{ fontSize: '24px', color: 'white' }}>{'\u2713'}</span>
            ) : (
              <span style={{
                display: 'inline-block', width: '24px', height: '24px',
                border: '3px solid rgba(255,255,255,0.2)', borderTopColor: 'white',
                borderRadius: '50%', animation: 'spin-slow 1s linear infinite',
              }} />
            )}
          </div>
          <h3 style={{
            fontSize: '18px', fontWeight: '700', fontFamily: 'var(--font-display)',
            color: 'var(--text-primary)', marginBottom: '4px',
          }}>
            {txHash ? 'Token Deployed!' : 'Deploying...'}
          </h3>
          {txHash && (
            <a href={`https://explorer.xrplevm.org/tx/${txHash}`} target="_blank" rel="noopener"
              style={{ fontSize: '12px', color: 'var(--accent-purple-light)', textDecoration: 'none' }}>
              View TX: {shortenAddress(txHash, 6)} &#x2197;
            </a>
          )}
        </div>

        {/* Home chain */}
        <div style={{
          padding: '12px 16px', borderRadius: 'var(--radius-sm)',
          background: 'rgba(16, 185, 129, 0.06)', border: '1px solid rgba(16, 185, 129, 0.15)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: '12px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-green)',
              boxShadow: '0 0 6px rgba(16,185,129,0.5)',
            }} />
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>
              XRPL EVM
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>(Home)</span>
          </div>
          <span style={{ fontSize: '11px', fontWeight: '600', color: 'var(--accent-green)' }}>
            {txHash ? 'Confirmed' : 'Pending...'}
          </span>
        </div>

        {/* Remote chains */}
        {remoteChains.length > 0 && (
          <div>
            <div style={{
              fontSize: '11px', fontWeight: '600', color: 'var(--text-tertiary)',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              margin: '16px 0 8px', paddingLeft: '4px',
            }}>
              Remote Chains via Axelar
            </div>
            {remoteChains.map((chain) => {
              const status = chainStatuses[chain] || "pending";
              const s = statusIcon(status);
              return (
                <div key={chain} style={{
                  padding: '10px 16px', borderRadius: 'var(--radius-sm)',
                  background: s.bg, border: '1px solid var(--border-primary)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  marginBottom: '6px',
                }}>
                  <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)' }}>
                    {chain}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {status === "pending" && (
                      <span style={{
                        display: 'inline-block', width: '10px', height: '10px',
                        border: '2px solid rgba(139,92,246,0.3)', borderTopColor: 'var(--accent-purple)',
                        borderRadius: '50%', animation: 'spin-slow 1s linear infinite',
                      }} />
                    )}
                    <span style={{ fontSize: '11px', fontWeight: '600', color: s.color, textTransform: 'capitalize' }}>
                      {status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Token ID */}
        {tokenId && (
          <div style={{
            margin: '16px 0', padding: '12px', borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-glass)', border: '1px solid var(--border-primary)',
          }}>
            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginBottom: '4px', fontWeight: '600' }}>
              Token ID
            </div>
            <div style={{
              fontSize: '11px', fontFamily: 'var(--font-mono, monospace)',
              color: 'var(--accent-purple-light)', wordBreak: 'break-all',
            }}>
              {tokenId}
            </div>
          </div>
        )}

        {/* Info */}
        <div style={{
          fontSize: '12px', color: 'var(--text-tertiary)', textAlign: 'center',
          marginTop: '16px', lineHeight: '1.6',
        }}>
          Remote chains are processed by Axelar. Track at{' '}
          <a href="https://testnet.axelarscan.io" target="_blank" rel="noopener"
            style={{ color: 'var(--accent-cyan)', textDecoration: 'none' }}>
            axelarscan.io &#x2197;
          </a>
        </div>

        {/* Close */}
        <button onClick={onClose} className="arcanie-btn" style={{
          width: '100%', marginTop: '20px', padding: '12px',
          borderRadius: 'var(--radius-sm)', fontSize: '13px',
          background: 'var(--bg-glass)', color: 'var(--text-secondary)',
          border: '1px solid var(--border-primary)',
          fontFamily: 'var(--font-body)',
        }}>
          Close
        </button>
      </div>
    </div>
  );
}
