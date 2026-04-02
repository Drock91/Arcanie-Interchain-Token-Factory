/**
 * TokenForm — Arcanie token deployment form
 */
import React, { useState, useEffect } from "react";
import ChainSelector from "./ChainSelector.jsx";
import TrustBadge from "./TrustBadge.jsx";
import { getRemoteChains } from "../config/chains.mjs";

function computeTrustScore(safety) {
  let score = 0;
  if (safety.fixedSupply) score += 30;
  if (safety.vestingDays >= 180) score += 30;
  else if (safety.vestingDays >= 90) score += 25;
  else if (safety.vestingDays >= 30) score += 15;
  else if (safety.vestingDays >= 7) score += 10;
  if (safety.cliffPercent === 0) score += 15;
  else if (safety.cliffPercent <= 5) score += 10;
  else if (safety.cliffPercent <= 10) score += 5;
  if (safety.maxWallet <= 2) score += 15;
  else if (safety.maxWallet <= 5) score += 10;
  else if (safety.maxWallet <= 10) score += 5;
  if (safety.maxTx <= 1) score += 10;
  else if (safety.maxTx <= 3) score += 7;
  else if (safety.maxTx <= 5) score += 3;
  return Math.min(score, 100);
}

function Tooltip({ text }) {
  const [show, setShow] = useState(false);
  return (
    <span style={{ position: 'relative', display: 'inline-flex' }}
      onMouseEnter={() => setShow(true)} onMouseLeave={() => setShow(false)}>
      <span style={{
        width: '16px', height: '16px', borderRadius: '50%', display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center', fontSize: '10px', fontWeight: '700',
        background: 'rgba(139, 92, 246, 0.15)', color: 'var(--accent-purple-light)',
        cursor: 'help', border: '1px solid rgba(139, 92, 246, 0.2)',
      }}>?</span>
      {show && (
        <div style={{
          position: 'absolute', bottom: '24px', left: '50%', transform: 'translateX(-50%)',
          padding: '10px 14px', borderRadius: 'var(--radius-sm)',
          background: 'rgba(15, 15, 35, 0.95)', border: '1px solid var(--border-accent)',
          backdropFilter: 'blur(12px)',
          fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5',
          width: '220px', zIndex: 100, boxShadow: 'var(--shadow-lg)',
          animation: 'fadeIn 0.15s ease',
        }}>
          {text}
        </div>
      )}
    </span>
  );
}

function SliderField({ label, value, min, max, step = 1, unit = '', tooltip, onChange }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' }}>{label}</span>
          {tooltip && <Tooltip text={tooltip} />}
        </div>
        <span style={{
          fontSize: '13px', fontWeight: '700', color: 'var(--accent-purple-light)',
          fontFamily: 'var(--font-display)',
        }}>
          {value}{unit}
        </span>
      </div>
      <div style={{ position: 'relative', height: '6px', borderRadius: '3px', background: 'rgba(255,255,255,0.06)' }}>
        <div style={{
          position: 'absolute', top: 0, left: 0, height: '100%', borderRadius: '3px',
          width: `${pct}%`, background: 'var(--gradient-primary)',
          transition: 'width 0.15s ease',
        }} />
        <input type="range" min={min} max={max} step={step} value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            position: 'absolute', top: '-6px', left: 0, width: '100%', height: '18px',
            opacity: 0, cursor: 'pointer',
          }}
        />
        {/* Thumb indicator */}
        <div style={{
          position: 'absolute', top: '50%', left: `${pct}%`,
          transform: 'translate(-50%, -50%)',
          width: '14px', height: '14px', borderRadius: '50%',
          background: 'white', boxShadow: '0 0 8px rgba(139, 92, 246, 0.4)',
          border: '2px solid var(--accent-purple)',
          pointerEvents: 'none', transition: 'left 0.15s ease',
        }} />
      </div>
    </div>
  );
}

export default function TokenForm({ onDeploy, isDeploying, deployFee }) {
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [supply, setSupply] = useState("");
  const [decimals, setDecimals] = useState(18);
  const [selectedChains, setSelectedChains] = useState([]);
  const [error, setError] = useState("");

  const [safety, setSafety] = useState({
    fixedSupply: true,
    vestingDays: 90,
    cliffPercent: 5,
    maxWallet: 3,
    maxTx: 2,
  });

  const trustScore = computeTrustScore(safety);

  const updateSafety = (field, value) => {
    setSafety((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    setError("");
    if (!name.trim()) return setError("Token name is required");
    if (!symbol.trim()) return setError("Token symbol is required");
    if (!supply || Number(supply) <= 0) return setError("Supply must be greater than 0");

    const remoteChains = getRemoteChains();
    const selectedRemote = remoteChains.filter((c) => selectedChains.includes(c.id));
    const remoteChainNames = selectedRemote.map((c) => c.axelarName);
    const remoteGasValues = selectedRemote.map(() => "100000000000000000");

    onDeploy({
      name: name.trim(),
      symbol: symbol.trim().toUpperCase(),
      decimals,
      initialSupply: supply,
      safety: {
        fixedSupply: safety.fixedSupply,
        vestingPeriod: safety.vestingDays * 86400,
        vestingCliffPercent: safety.cliffPercent,
        maxWalletPercent: safety.maxWallet,
        maxTxPercent: safety.maxTx,
      },
      remoteChains: remoteChainNames,
      remoteGasValues,
      deployFee,
    });
  };

  const inputStyle = {
    width: '100%', padding: '12px 16px', fontSize: '14px',
    fontFamily: 'var(--font-body)', color: 'var(--text-primary)',
    background: 'var(--bg-glass)', border: '1px solid var(--border-primary)',
    borderRadius: 'var(--radius-sm)', outline: 'none',
    transition: 'all 0.2s ease',
  };

  const labelStyle = {
    fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)',
    textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '6px', display: 'block',
  };

  return (
    <div style={{ animation: 'fadeIn 0.4s ease' }}>

      {/* Trust Score Banner */}
      <div className="arcanie-card" style={{
        padding: '20px 24px', marginBottom: '20px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: 'var(--gradient-card)',
      }}>
        <div>
          <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
            Live Trust Score
          </div>
          <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Adjust safety settings to maximize your token's credibility
          </div>
        </div>
        <TrustBadge score={trustScore} size="large" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

        {/* Left Column — Token Details */}
        <div className="arcanie-card" style={{ padding: '24px' }}>
          <h3 style={{
            fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)',
            fontFamily: 'var(--font-display)', marginBottom: '20px',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <span style={{ fontSize: '16px' }}>{'\u{1F4E6}'}</span> Token Details
          </h3>

          {/* Name */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Token Name</label>
            <input type="text" value={name} placeholder="e.g. Arcanie Token"
              maxLength={32} onChange={(e) => setName(e.target.value)}
              style={inputStyle}
              onFocus={(e) => { e.target.style.borderColor = 'var(--accent-purple)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.1)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--border-primary)'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          {/* Symbol */}
          <div style={{ marginBottom: '16px' }}>
            <label style={labelStyle}>Symbol</label>
            <input type="text" value={symbol} placeholder="e.g. ARC"
              maxLength={10} onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              style={{ ...inputStyle, textTransform: 'uppercase', fontWeight: '600', letterSpacing: '0.05em' }}
              onFocus={(e) => { e.target.style.borderColor = 'var(--accent-purple)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.1)'; }}
              onBlur={(e) => { e.target.style.borderColor = 'var(--border-primary)'; e.target.style.boxShadow = 'none'; }}
            />
          </div>

          {/* Supply + Decimals row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px', gap: '12px', marginBottom: '16px' }}>
            <div>
              <label style={labelStyle}>Initial Supply</label>
              <input type="number" value={supply} placeholder="1,000,000"
                onChange={(e) => setSupply(e.target.value)}
                style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = 'var(--accent-purple)'; e.target.style.boxShadow = '0 0 0 3px rgba(139,92,246,0.1)'; }}
                onBlur={(e) => { e.target.style.borderColor = 'var(--border-primary)'; e.target.style.boxShadow = 'none'; }}
              />
            </div>
            <div>
              <label style={labelStyle}>Decimals</label>
              <select value={decimals} onChange={(e) => setDecimals(Number(e.target.value))}
                style={{ ...inputStyle, cursor: 'pointer', appearance: 'none' }}>
                <option value={18}>18</option>
                <option value={8}>8</option>
                <option value={6}>6</option>
                <option value={0}>0</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Column — Safety Settings */}
        <div className="arcanie-card" style={{ padding: '24px' }}>
          <h3 style={{
            fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)',
            fontFamily: 'var(--font-display)', marginBottom: '20px',
            display: 'flex', alignItems: 'center', gap: '8px',
          }}>
            <span style={{ fontSize: '16px' }}>{'\u{1F6E1}\uFE0F'}</span> Anti-Rug Protection
          </h3>

          {/* Fixed Supply Toggle */}
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '12px 16px', borderRadius: 'var(--radius-sm)',
            background: safety.fixedSupply ? 'rgba(16, 185, 129, 0.06)' : 'var(--bg-glass)',
            border: `1px solid ${safety.fixedSupply ? 'rgba(16, 185, 129, 0.2)' : 'var(--border-primary)'}`,
            marginBottom: '20px', cursor: 'pointer',
            transition: 'all 0.2s ease',
          }} onClick={() => updateSafety('fixedSupply', !safety.fixedSupply)}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text-secondary)' }}>Fixed Supply</span>
              <Tooltip text="No one can mint more tokens after creation. Prevents inflation attacks." />
            </div>
            <div style={{
              width: '40px', height: '22px', borderRadius: '11px',
              background: safety.fixedSupply ? 'var(--accent-green)' : 'rgba(255,255,255,0.1)',
              position: 'relative', transition: 'background 0.2s ease',
            }}>
              <div style={{
                width: '18px', height: '18px', borderRadius: '50%', background: 'white',
                position: 'absolute', top: '2px',
                left: safety.fixedSupply ? '20px' : '2px',
                transition: 'left 0.2s ease',
                boxShadow: '0 1px 4px rgba(0,0,0,0.3)',
              }} />
            </div>
          </div>

          {/* Sliders */}
          <SliderField
            label="Vesting Period" value={safety.vestingDays} min={7} max={365} unit=" days"
            tooltip="How long tokens are locked with linear release. Longer = higher trust."
            onChange={(v) => updateSafety('vestingDays', v)}
          />
          <SliderField
            label="Vesting Cliff" value={safety.cliffPercent} min={0} max={25} unit="%"
            tooltip="Percentage available immediately at launch. Lower cliff = higher trust."
            onChange={(v) => updateSafety('cliffPercent', v)}
          />
          <SliderField
            label="Max Wallet" value={safety.maxWallet} min={1} max={100} unit="%"
            tooltip="Maximum % of total supply any single wallet can hold. Prevents whale dominance."
            onChange={(v) => updateSafety('maxWallet', v)}
          />
          <SliderField
            label="Max Transaction" value={safety.maxTx} min={1} max={100} unit="%"
            tooltip="Maximum % of total supply per single transaction. Prevents dump attacks."
            onChange={(v) => updateSafety('maxTx', v)}
          />

          {/* Score breakdown */}
          <div style={{
            padding: '12px', borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-glass)', fontSize: '11px', color: 'var(--text-tertiary)',
            lineHeight: '1.8',
          }}>
            <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>Score Breakdown:</span>{' '}
            Fixed Supply {safety.fixedSupply ? '+30' : '+0'} &middot;{' '}
            Vesting +{safety.vestingDays >= 180 ? 30 : safety.vestingDays >= 90 ? 25 : safety.vestingDays >= 30 ? 15 : 10} &middot;{' '}
            Cliff +{safety.cliffPercent === 0 ? 15 : safety.cliffPercent <= 5 ? 10 : safety.cliffPercent <= 10 ? 5 : 0} &middot;{' '}
            Wallet +{safety.maxWallet <= 2 ? 15 : safety.maxWallet <= 5 ? 10 : safety.maxWallet <= 10 ? 5 : 0} &middot;{' '}
            Tx +{safety.maxTx <= 1 ? 10 : safety.maxTx <= 3 ? 7 : safety.maxTx <= 5 ? 3 : 0}
          </div>
        </div>
      </div>

      {/* Chain Selection */}
      <div className="arcanie-card" style={{ padding: '24px', marginTop: '20px' }}>
        <h3 style={{
          fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)',
          fontFamily: 'var(--font-display)', marginBottom: '16px',
          display: 'flex', alignItems: 'center', gap: '8px',
        }}>
          <span style={{ fontSize: '16px' }}>{'\u{1F310}'}</span> Deploy to Chains
          <span style={{
            fontSize: '11px', fontWeight: '500', color: 'var(--text-tertiary)', fontFamily: 'var(--font-body)',
          }}>
            (optional — home chain is always XRPL EVM)
          </span>
        </h3>
        <ChainSelector selected={selectedChains} onChange={setSelectedChains} />
      </div>

      {/* Error */}
      {error && (
        <div style={{
          marginTop: '16px', padding: '12px 16px', borderRadius: 'var(--radius-sm)',
          background: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)',
          color: 'var(--accent-red)', fontSize: '13px',
        }}>
          {error}
        </div>
      )}

      {/* Deploy Button */}
      <button onClick={handleSubmit} disabled={isDeploying} className="arcanie-btn" style={{
        width: '100%', marginTop: '20px', padding: '18px',
        borderRadius: 'var(--radius-md)', fontSize: '16px', fontWeight: '700',
        fontFamily: 'var(--font-display)',
        background: isDeploying ? 'rgba(139, 92, 246, 0.3)' : 'var(--gradient-primary)',
        color: 'white', cursor: isDeploying ? 'not-allowed' : 'pointer',
        boxShadow: isDeploying ? 'none' : '0 0 30px rgba(139, 92, 246, 0.2)',
        letterSpacing: '0.01em',
        transition: 'all 0.3s ease',
      }}>
        {isDeploying ? (
          <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
            <span style={{
              display: 'inline-block', width: '16px', height: '16px',
              border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white',
              borderRadius: '50%', animation: 'spin-slow 1s linear infinite',
            }} />
            Deploying — Check MetaMask...
          </span>
        ) : (
          <span>
            Deploy Token &middot; {deployFee} XRP
          </span>
        )}
      </button>
    </div>
  );
}
