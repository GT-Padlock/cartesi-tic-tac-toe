import { useQuery } from '@tanstack/react-query';
import React from 'react'
import { useAccount } from 'wagmi';
import { hexToString } from 'viem';
import Link from 'next/link';


async function getPlayerGames(player_addr:`0x${string}` | undefined) {
    if (!player_addr) return;

    const res = await fetch(`${process.env.NEXT_PUBLIC_CARTESI_NODE_URL}/inspect/players/${player_addr}`,
        {
            method: "GET",
        }
    )

    const res_json = await res.json();
    if (res_json.reports.length == 0) {
      return [];
    }

    const payload_str = hexToString(res_json.reports[0].payload);
    return JSON.parse(payload_str);
}

function PlayerGames() {
    const account = useAccount()
    const { isPending, isError, data, error } = useQuery(
      { queryKey: ['player_inspect'], queryFn: () => getPlayerGames(account.address) }
    )

    if (isError) {
        return (
            <div>
                <div>Failed to fetch player games!</div>
                <div>{error.message}</div>
            </div>
        );
    }

    if (isPending) {
        return (
            <div>
                Loading...
            </div>
        )
    }

    if (data.length == 0) {
        return (
            <div>
                No ongoing matches.
            </div>
        )
    }

    
    return (
        <div className='w-fit flex flex-col gap-2'>
          <div className='mb-4'>Retrieved using inspect</div>
          {data.map((game_id: string, index: number) => {
            const players = game_id.split("-");
            const opponent = players[0].toLowerCase() == account.address?.toLowerCase()? players[1]:players[0];
            return (
              <Link href={`/play/${game_id}`} key={game_id}>
                <div className='p-2 rounded-lg bg-green-600 hover:bg-green-700 flex flex-col text-white'>
                  <span className='text-lg font-bold'>Game-{index+1}</span>
                  <span className='text-sm'>Opponent: {opponent.substring(0,7)}...{opponent.substring(opponent.length-5)}</span>
                </div>
              </Link>
            )
          })}
        </div>
    )
}

export default PlayerGames