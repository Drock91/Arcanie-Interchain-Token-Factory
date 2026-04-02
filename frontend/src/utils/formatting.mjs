/**
 * Utility functions for formatting addresses, numbers, dates
 */

import { ethers } from "ethers";

/** Shorten an address: 0x1234...abcd */
export const shortenAddress = (address, chars = 4) => {
  if (!address) return "";
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`;
};

/** Format a token amount from wei to human-readable */
export const formatTokenAmount = (amount, decimals = 18) => {
  try {
    return ethers.formatUnits(amount, decimals);
  } catch {
    return "0";
  }
};

/** Parse a human-readable amount to wei */
export const parseTokenAmount = (amount, decimals = 18) => {
  try {
    return ethers.parseUnits(amount.toString(), decimals);
  } catch {
    return 0n;
  }
};

/** Format a number with commas: 1000000 -> 1,000,000 */
export const formatNumber = (num) => {
  if (!num && num !== 0) return "0";
  return Number(num).toLocaleString("en-US");
};

/** Format a timestamp to readable date */
export const formatDate = (timestamp) => {
  if (!timestamp) return "";
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

/** Get trust score color */
export const getTrustScoreColor = (score) => {
  if (score >= 80) return { bg: "#dcfce7", text: "#166534", label: "High Trust" };
  if (score >= 50) return { bg: "#fef9c3", text: "#854d0e", label: "Medium Trust" };
  if (score >= 25) return { bg: "#fed7aa", text: "#9a3412", label: "Low Trust" };
  return { bg: "#fecaca", text: "#991b1b", label: "Caution" };
};

/** Get trust score breakdown explanation */
export const getTrustBreakdown = (safety) => {
  const items = [];

  if (safety.fixedSupply) {
    items.push({ label: "Fixed Supply", points: 30, good: true });
  } else {
    items.push({ label: "Mintable Supply", points: 0, good: false });
  }

  if (safety.vestingPeriod >= 180 * 86400) {
    items.push({ label: "6+ Month Vesting", points: 30, good: true });
  } else if (safety.vestingPeriod >= 90 * 86400) {
    items.push({ label: "3+ Month Vesting", points: 25, good: true });
  } else if (safety.vestingPeriod >= 30 * 86400) {
    items.push({ label: "1+ Month Vesting", points: 15, good: true });
  } else {
    items.push({ label: "Short Vesting", points: 10, good: false });
  }

  if (safety.maxWalletPercent <= 2) {
    items.push({ label: "Strict Max Wallet (2%)", points: 15, good: true });
  } else if (safety.maxWalletPercent <= 5) {
    items.push({ label: "Max Wallet (5%)", points: 10, good: true });
  } else {
    items.push({ label: "High Max Wallet", points: 0, good: false });
  }

  return items;
};

/** Format XRP amount */
export const formatXRP = (weiAmount) => {
  try {
    const formatted = ethers.formatEther(weiAmount);
    return `${parseFloat(formatted).toFixed(4)} XRP`;
  } catch {
    return "0 XRP";
  }
};

/** Copy text to clipboard */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement("textarea");
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    return true;
  }
};
