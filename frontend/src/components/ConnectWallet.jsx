/**
 * ConnectWallet — Arcanie wallet connection
 */
import React from "react";
import { shortenAddress } from "../utils/formatting.mjs";

export default function ConnectWallet({
  account, balance, isConnecting, isCorrectChain, error,
  onConnect, onDisconnect, onSwitchChain,
}) {
  if (!account) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {error && (
          <span style={{ fontSize: '12px', color: 'var(--accent-red)', maxWidth: '160px', textAlign: 'right' }}>
            {error}
          </span>
        )}
        <button onClick={onConnect} disabled={isConnecting} className="arcanie-btn" style={{
          padding: '10px 20px', borderRadius: 'var(--radius-full)',
          background: 'var(--gradient-primary)', color: 'white',
          fontSize: '13px', opacity: isConnecting ? 0.7 : 1,
          fontFamily: 'var(--font-body)',
        }}>
          {isConnecting ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ display: 'inline-block', width: '12px', height: '12px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }} />
              Connecting...
            </span>
          ) : 'Connect Wallet'}
        </button>
      </div>
    );
  }

  if (!isCorrectChain) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div style={{
          padding: '6px 12px', borderRadius: 'var(--radius-full)',
          background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)',
          fontSize: '12px', color: 'var(--accent-yellow)', fontWeight: '500',
        }}>
          Wrong Network
        </div>
        <button onClick={onSwitchChain} className="arcanie-btn" style={{
          padding: '8px 16px', borderRadius: 'var(--radius-full)',
          background: 'var(--accent-yellow)', color: '#000',
          fontSize: '12px', fontFamily: 'var(--font-body)',
        }}>
          Switch
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      {/* Balance pill */}
      <div style={{
        padding: '7px 14px', borderRadius: 'var(--radius-full)',
        background: 'var(--bg-glass)', border: '1px solid var(--border-primary)',
        fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)',
        fontFamily: 'var(--font-body)',
      }}>
        {parseFloat(balance || 0).toFixed(2)} <span style={{ color: 'var(--text-tertiary)', fontWeight: '400', fontSize: '11px' }}>XRP</span>
      </div>

      {/* Address pill */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        padding: '7px 8px 7px 12px', borderRadius: 'var(--radius-full)',
        background: 'var(--bg-glass)', border: '1px solid var(--border-primary)',
      }}>
        <div style={{
          width: '8px', height: '8px', borderRadius: '50%',
          background: 'var(--accent-green)',
          boxShadow: '0 0 8px rgba(16, 185, 129, 0.5)',
        }} />
        <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}>
          {shortenAddress(account)}
        </span>
        <button onClick={onDisconnect} className="arcanie-btn" style={{
          padding: '3px 8px', borderRadius: 'var(--radius-full)',
          background: 'rgba(255,255,255,0.06)', color: 'var(--text-tertiary)',
          fontSize: '12px', fontFamily: 'var(--font-body)', lineHeight: '1',
        }}>
          &#x2715;
        </button>
      </div>
    </div>
  );
}
