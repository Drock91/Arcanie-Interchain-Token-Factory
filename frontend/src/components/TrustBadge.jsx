/**
 * TrustBadge — Arcanie trust score indicator
 */
import React from "react";
import { getTrustScoreColor } from "../utils/formatting.mjs";

export default function TrustBadge({ score, size = "medium" }) {
  const info = getTrustScoreColor(score);

  const sizes = {
    small:  { padding: '3px 10px', fontSize: '11px', dot: '6px', gap: '5px' },
    medium: { padding: '5px 14px', fontSize: '13px', dot: '8px', gap: '6px' },
    large:  { padding: '8px 18px', fontSize: '15px', dot: '10px', gap: '8px' },
  };
  const s = sizes[size] || sizes.medium;

  const colorMap = {
    'High Trust':   { color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)',  border: 'rgba(16, 185, 129, 0.25)', glow: 'rgba(16, 185, 129, 0.3)' },
    'Medium Trust':  { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)',  border: 'rgba(245, 158, 11, 0.25)', glow: 'rgba(245, 158, 11, 0.3)' },
    'Low Trust':    { color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)',  border: 'rgba(249, 115, 22, 0.25)', glow: 'rgba(249, 115, 22, 0.3)' },
    'Caution':      { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)',   border: 'rgba(239, 68, 68, 0.25)',  glow: 'rgba(239, 68, 68, 0.3)' },
  };
  const c = colorMap[info.label] || colorMap['Caution'];

  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: s.gap,
      padding: s.padding, borderRadius: 'var(--radius-full)',
      background: c.bg, border: `1px solid ${c.border}`,
      fontFamily: 'var(--font-body)', fontWeight: '600',
      fontSize: s.fontSize, color: c.color,
      transition: 'all 0.3s ease',
    }} title={`Trust Score: ${score}/100 — ${info.label}`}>
      <div style={{
        width: s.dot, height: s.dot, borderRadius: '50%',
        background: c.color, boxShadow: `0 0 6px ${c.glow}`,
      }} />
      <span>{score}</span>
      {size !== 'small' && (
        <span style={{ opacity: 0.7, fontSize: `calc(${s.fontSize} - 1px)` }}>{info.label}</span>
      )}
    </div>
  );
}
