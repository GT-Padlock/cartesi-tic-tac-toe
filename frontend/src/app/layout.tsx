import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { headers } from 'next/headers'
import { type ReactNode } from 'react'
import { cookieToInitialState } from 'wagmi'

import { getConfig } from '../wagmi'
import { Providers } from './providers'
import { AutoSwitchChain } from './components/AutoSwitch'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Cartesi Tic-Tac-Toe',
  description: 'Tic-Tac-Toe game on Cartesi Rollups.',
}

export default async function RootLayout(props: { children: ReactNode }) {
  const initialState = cookieToInitialState(
    getConfig(),
    (await headers()).get('cookie'),
  )
  return (
    <html lang="en">
      <body className={`${inter.className}`}>
        <Providers initialState={initialState}>
          {props.children}
          <AutoSwitchChain/>
        </Providers>
      </body>
    </html>
  )
}
