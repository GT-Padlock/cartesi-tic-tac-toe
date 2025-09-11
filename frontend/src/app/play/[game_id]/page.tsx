'use client'

import Connect from '@/app/components/Connect'
import { InputBox__factory } from '@cartesi/rollups'
import { useQuery } from '@tanstack/react-query'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { hexToString, stringToHex } from 'viem'
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from 'wagmi'


const dappAddress = process.env.NEXT_PUBLIC_CARTESI_DAPP_ADDR as `0x${string}`;
const inputBoxAddress = process.env.NEXT_PUBLIC_CARTESI_INPUT_BOX_ADDR as `0x${string}`;


interface Game {
  board:Array<string>,
  turn_count:number,
  player_turn:`0x${string}`
}

async function getGame(game_id:string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_CARTESI_NODE_URL}/inspect/games/${game_id}`,
      {
          method: "GET",
      }
  )

  const res_json = await res.json();
  if (res_json.reports.length == 0) {
    return null;
  }

  const payload_str = hexToString(res_json.reports[0].payload);
  return JSON.parse(payload_str) as Game;
}

function Play({ params }: { params: { game_id: string } }) {
  const account = useAccount();
  const { data: hash, writeContract  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = 
    useWaitForTransactionReceipt({ hash });

  const { isPending, isError, data, error } = useQuery(
    { queryKey: [`game-${params.game_id}`], queryFn: () => getGame(params.game_id), refetchInterval: 5000 }
  )

  const [move, setMove] = useState<number|null>(null);
  const router = useRouter();

  function makeMoveTx() {
    if (!account.address) {
      return;
    }
    if (move === null) {
      alert("Please, make a move!");
      return;
    }

    if (data?.player_turn.toLowerCase() != account.address.toLowerCase()) {
      alert("It is not your turn!");
      return;
    }

    const payload = {
      "op": "move",
      "game_id": params.game_id,
      "move": move
    }

    const payload_hex = stringToHex(JSON.stringify(payload));

    writeContract({
      address: inputBoxAddress,
      abi: InputBox__factory.abi,
      functionName: 'addInput',
      args: [dappAddress, payload_hex],
    });
    setMove(null);
  }


  if (isError) {
      return (
          <div>
              <div>Failed to fetch game info!</div>
              <div>{error.message}</div>
          </div>
      );
  }

  if (isPending) {
      return (
          <div>
              Loading game state...
          </div>
      )
  }


  // game finished due to a player move
  if (data === null && isConfirmed) {
    router.push("/");
    return (
      <div>Game {params.game_id} finished!</div>
    )
  }

  if (!data) {
    return (
      <div>Game {params.game_id} not found!</div>
    )
  }

  return (
    <main className='p-4'>
      <Link href="/">
        <h1 className='text-3xl mb-8 font-bold'>Cartesi Tic-Tac-Toe</h1>
      </Link>
      {
        account.status != 'connected'?
          <Connect/>
        :
          <div className='w-fit'>            
            <div className='grid grid-cols-2'>
              <span>Turn:</span>
              <span>{data.turn_count}</span>
              <span>Player Turn:</span>
              <span>{data.player_turn.substring(0,7)}...{data.player_turn.substring(data.player_turn.length-5)}</span>
            </div>
            <div className='grid grid-cols-3 w-fit'>
              {data.board.map((value, index) => {
                const mark = data.turn_count % 2 != 0? "X":"O";
                return (
                  <button disabled={value != " "} key={index} className={`${move == index? "text-red-500":""} w-16 h-10 border hover:cursor-pointer hover:bg-gray-200`}
                  onClick={() => setMove(index)}
                  >

                    {move == index? mark:value}
                  </button>
                )
              })}
            </div>

            <div className='mt-4 flex justify-end'>
              <button
              className='p-2 rounded-lg bg-green-500 hover:bg-green-700 text-white hover:cursor-pointer'
              onClick={makeMoveTx}
              >
                Confirm
              </button>
            </div>
            {isConfirming && <div>Waiting for confirmation...</div>}
            {isConfirmed && <div>Transaction confirmed!</div>}
          </div>
      }
    </main>
  )
}

export default Play
