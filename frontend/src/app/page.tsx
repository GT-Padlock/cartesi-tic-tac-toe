'use client'

import { useState } from 'react'
import { useAccount, useConnect, useDisconnect } from 'wagmi'
import ResultsFeed from './components/ResultsFeed'
import PlayerGames from './components/PlayerGames'
import CreateGame from './components/CreateGame'
import Connect from './components/Connect'

enum APP_STATE {
  RESULTS_FEED,
  ONGOING_GAMES,
  CREATE_GAME
}

function App() {
  const account = useAccount()
  const { disconnect } = useDisconnect()

  const [appState, setAppState] = useState(APP_STATE.RESULTS_FEED);


  return (
    <main className='p-4'>
      <h1 className='text-3xl mb-8 font-bold'>Cartesi Tic-Tac-Toe</h1>
      {
        account.status != 'connected'?
          <Connect/>
        :
          <div>
            <div className='w-fit'>
              <div className='mb-2 flex justify-end'>
                <button
                 className='p-2 rounded-lg bg-red-500 hover:bg-red-700 text-white hover:cursor-pointer'
                 onClick={() => {disconnect(); setAppState(APP_STATE.RESULTS_FEED);}}
                >
                  Disconnect
                </button>
              </div>
              
              <div className='flex gap-2 mb-4'>
                <button 
                 className='p-2 rounded-lg bg-blue-500 hover:bg-blue-700 text-white hover:cursor-pointer'
                 onClick={() => setAppState(APP_STATE.RESULTS_FEED)}
                >
                  Results Feed
                </button>
                
                <button 
                 className='p-2 rounded-lg bg-blue-500 hover:bg-blue-700 text-white hover:cursor-pointer'
                 onClick={() => setAppState(APP_STATE.ONGOING_GAMES)}
                >
                  My Games
                </button>
                
                <button 
                 className='p-2 rounded-lg bg-blue-500 hover:bg-blue-700 text-white hover:cursor-pointer'
                 onClick={() => setAppState(APP_STATE.CREATE_GAME)}
                >
                  Create Game
                </button>
              </div>
            </div>

            {
              appState == APP_STATE.RESULTS_FEED?
                <ResultsFeed/>
              :
                appState == APP_STATE.ONGOING_GAMES?
                  <PlayerGames/>
                :
                  <CreateGame/>
            }
          </div>
      }
    </main>
  )
}

export default App
