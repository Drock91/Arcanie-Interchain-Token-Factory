/**
 * ChainSelector — Arcanie chain selection grid
 */
import React from "react";
import { getEvmRemoteChains, getNonEvmChains, getUnsupportedChains, estimateTotalGas } from "../config/chains.mjs";

const CHAIN_ICONS = {
  ethereum:  { symbol: '\u039E', color: '#627eea' },
  polygon:   { symbol: '\u25B2', color: '#8247e5' },
  base:      { symbol: '\u25CF', color: '#0052ff' },
  avalanche: { symbol: '\u2666', color: '#e84142' },
  bnb:       { symbol: '\u25C6', color: '#f0b90b' },
  arbitrum:  { symbol: '\u25B3', color: '#28a0f0' },
  stellar:   { symbol: '\u2605', color: '#06b6d4' },
  solana:    { symbol: '\u25C9', color: '#14f195' },
};

function ChainCard({ chain, selected, onToggle }) {
  const icon = CHAIN_ICONS[chain.id] || { symbol: '\u25CB', color: '#8b8ba7' };

  return (
    <button onClick={() => onToggle(chain.id)} className="arcanie-btn" style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
      padding: '16px 12px', borderRadius: 'var(--radius-md)',
      background: selected ? `${icon.color}12` : 'var(--bg-glass)',
      border: `1px solid ${selected ? `${icon.color}40` : 'var(--border-primary)'}`,
      cursor: 'pointer', position: 'relative', width: '100%',
      transition: 'all 0.2s ease',
      boxShadow: selected ? `0 0 16px ${icon.color}15` : 'none',
      fontFamily: 'var(--font-body)',
    }}>
      {/* Checkmark */}
      {selected && (
        <div style={{
          position: 'absolute', top: '8px', right: '8px',
          width: '16px', height: '16px', borderRadius: '50%',
          background: icon.color, display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '10px', color: 'white', fontWeight: '700',
        }}>
          &#x2713;
        </div>
      )}

      {/* Icon */}
      <div style={{
        width: '36px', height: '36px', borderRadius: '50%',
        background: `${icon.color}18`, border: `1px solid ${icon.color}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '16px', color: icon.color,
      }}>
        {icon.symbol}
      </div>

      {/* Name */}
      <div style={{
        fontSize: '12px', fontWeight: '600',
        color: selected ? 'var(--text-primary)' : 'var(--text-secondary)',
      }}>
        {chain.shortName || chain.name}
      </div>

      {/* Gas estimate */}
      <div style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
        ~{chain.estimatedGasCost} XRP
      </div>
    </button>
  );
}

export default function ChainSelector({ selected = [], onChange }) {
  const evmChains = getEvmRemoteChains();
  const nonEvmChains = getNonEvmChains();
  const unsupported = getUnsupportedChains();

  const toggle = (chainId) => {
    if (selected.includes(chainId)) {
      onChange(selected.filter((c) => c !== chainId));
    } else {
      onChange([...selected, chainId]);
    }
  };

  const totalGas = estimateTotalGas(selected, "0");

  return (
    <div>
      {/* EVM Chains */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{
          fontSize: '11px', fontWeight: '600', color: 'var(--text-tertiary)',
          textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px',
        }}>
          EVM Chains
        </div>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '8px',
        }}>
          {evmChains.map((chain) => (
            <ChainCard key={chain.id} chain={chain} selected={selected.includes(chain.id)} onToggle={toggle} />
          ))}
        </div>
      </div>

      {/* Non-EVM Chains */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{
          fontSize: '11px', fontWeight: '600', color: 'var(--text-tertiary)',
          textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          Non-EVM Chains
          <span style={{
            fontSize: '9px', padding: '2px 8px', borderRadius: 'var(--radius-full)',
            background: 'rgba(6, 182, 212, 0.1)', border: '1px solid rgba(6, 182, 212, 0.2)',
            color: 'var(--accent-cyan)', fontWeight: '600', letterSpacing: '0.05em',
          }}>
            VIA AXELAR
          </span>
        </div>
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '8px',
        }}>
          {nonEvmChains.map((chain) => (
            <ChainCard key={chain.id} chain={chain} selected={selected.includes(chain.id)} onToggle={toggle} />
          ))}
        </div>
      </div>

      {/* Coming Soon */}
      {unsupported.length > 0 && (
        <div style={{ marginBottom: '16px' }}>
          <div style={{
            fontSize: '11px', fontWeight: '600', color: 'var(--text-tertiary)',
            textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '10px',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            Coming Soon
            <span style={{
              fontSize: '9px', padding: '2px 8px', borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 255, 255, 0.04)', border: '1px solid var(--border-primary)',
              color: 'var(--text-tertiary)', fontWeight: '600',
            }}>
              UNTRUSTED ON TESTNET
            </span>
          </div>
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '8px',
          }}>
            {unsupported.map((chain) => {
              const icon = CHAIN_ICONS[chain.id] || { symbol: '\u25CB', color: '#8b8ba7' };
              return (
                <div key={chain.id} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px',
                  padding: '16px 12px', borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-glass)', border: '1px solid var(--border-primary)',
                  opacity: 0.4, cursor: 'not-allowed',
                }}>
                  <div style={{
                    width: '36px', height: '36px', borderRadius: '50%',
                    background: `${icon.color}10`, border: `1px solid ${icon.color}20`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '16px', color: icon.color,
                  }}>
                    {icon.symbol}
                  </div>
                  <div style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-tertiary)' }}>
                    {chain.shortName || chain.name}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary */}
      {selected.length > 0 && (
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '12px 16px', borderRadius: 'var(--radius-sm)',
          background: 'rgba(139, 92, 246, 0.06)', border: '1px solid rgba(139, 92, 246, 0.15)',
          fontSize: '13px',
        }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            <strong style={{ color: 'var(--accent-purple-light)' }}>{selected.length}</strong> chain{selected.length !== 1 ? 's' : ''} selected
          </span>
          <span style={{ color: 'var(--text-secondary)' }}>
            Est. gas: <strong style={{ color: 'var(--accent-purple-light)' }}>~{totalGas} XRP</strong>
          </span>
        </div>
      )}
    </div>
  );
}
