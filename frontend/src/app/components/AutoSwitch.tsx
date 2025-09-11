"use client"

import { useEffect } from 'react'
import { useAccount, useSwitchChain } from 'wagmi'


export function AutoSwitchChain() {
  const { isConnected, chain } = useAccount()
  const { switchChain, chains } = useSwitchChain()

  useEffect(() => {
    if (!isConnected) return
    if (!process.env.NEXT_PUBLIC_CHAIN_ID) {
        throw Error("Missing NEXT_PUBLIC_CHAIN_ID environment variable.");
    }

    let expectedChainId = parseInt(process.env.NEXT_PUBLIC_CHAIN_ID);
    if (isNaN(expectedChainId)) {
        throw Error("NEXT_PUBLIC_CHAIN_ID should be an integer.");
    }

    let expectedChain = chains.find((c) => c.id === expectedChainId) || chains[0];
    if (!expectedChain) {
        throw Error(`Chain with id ${expectedChainId} not found in available chains.`);
    }

    // If user is connected but on the wrong chain
    if (chain?.id !== expectedChain.id) {
      switchChain({ chainId: expectedChain.id })
    }
  }, [isConnected, chain, switchChain])

  return null // invisible component that runs in the background
}