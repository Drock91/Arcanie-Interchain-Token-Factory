/**
 * useWallet - MetaMask connection hook for XRPL EVM
 */

import { useState, useEffect, useCallback } from "react";
import { ethers } from "ethers";
import { getHomeChain } from "../config/chains.mjs";

const HOME_CHAIN = getHomeChain();

export function useWallet() {
  const [account, setAccount] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [balance, setBalance] = useState("0");
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  const isCorrectChain = chainId === HOME_CHAIN.testnet.chainId;

  /** Connect to MetaMask */
  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError("MetaMask not detected. Please install MetaMask.");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await browserProvider.send("eth_requestAccounts", []);
      const network = await browserProvider.getNetwork();
      const walletSigner = await browserProvider.getSigner();
      const walletBalance = await browserProvider.getBalance(accounts[0]);

      setProvider(browserProvider);
      setSigner(walletSigner);
      setAccount(accounts[0]);
      setChainId(Number(network.chainId));
      setBalance(ethers.formatEther(walletBalance));
    } catch (err) {
      setError(err.message || "Failed to connect wallet");
    } finally {
      setIsConnecting(false);
    }
  }, []);

  /** Disconnect wallet */
  const disconnect = useCallback(() => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setBalance("0");
    setError(null);
  }, []);

  /** Switch to XRPL EVM network */
  const switchToHomeChain = useCallback(async () => {
    if (!window.ethereum) return;

    const hexChainId = "0x" + HOME_CHAIN.testnet.chainId.toString(16);

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: hexChainId }],
      });
    } catch (switchError) {
      // Chain not added yet — add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: hexChainId,
                chainName: HOME_CHAIN.name + " Testnet",
                nativeCurrency: {
                  name: HOME_CHAIN.nativeToken,
                  symbol: HOME_CHAIN.nativeToken,
                  decimals: 18,
                },
                rpcUrls: [HOME_CHAIN.testnet.rpcUrl],
                blockExplorerUrls: [HOME_CHAIN.testnet.explorerUrl],
              },
            ],
          });
        } catch (addError) {
          setError("Failed to add XRPL EVM network to MetaMask");
        }
      } else {
        setError("Failed to switch network");
      }
    }
  }, []);

  /** Listen for account and chain changes */
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnect();
      } else {
        setAccount(accounts[0]);
        // Refresh balance
        if (provider) {
          provider.getBalance(accounts[0]).then((bal) => {
            setBalance(ethers.formatEther(bal));
          });
        }
      }
    };

    const handleChainChanged = (newChainId) => {
      setChainId(Number(newChainId));
      // Refresh provider on chain change
      connect();
    };

    window.ethereum.on("accountsChanged", handleAccountsChanged);
    window.ethereum.on("chainChanged", handleChainChanged);

    return () => {
      window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      window.ethereum.removeListener("chainChanged", handleChainChanged);
    };
  }, [provider, connect, disconnect]);

  /** Auto-connect if previously connected */
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum
        .request({ method: "eth_accounts" })
        .then((accounts) => {
          if (accounts.length > 0) {
            connect();
          }
        })
        .catch(() => {});
    }
  }, [connect]);

  return {
    account,
    provider,
    signer,
    chainId,
    balance,
    isConnecting,
    isCorrectChain,
    error,
    connect,
    disconnect,
    switchToHomeChain,
  };
}
