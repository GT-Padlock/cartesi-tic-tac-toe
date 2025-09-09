import { useQuery } from '@tanstack/react-query'
import React from 'react'
import { hexToString } from 'viem'

interface GAME_RESULT_NOTICE_PAYLOAD {
    winner:string,
    game_id:string,
    timestamp:number
}

async function getNotices() {
    const graphql_query = `{
        "query": "query getNotices { notices { edges { node { index input { index } payload } } }}"
    }`

    const res = await fetch(`${process.env.NEXT_PUBLIC_CARTESI_NODE_URL}/graphql`,
        {
            method: "POST",
            headers: {"content-type": "application/json"},
            body: graphql_query
        }
    )

    const res_json = await res.json();
    return res_json.data;
}

function ResultsFeed() {
    const { isPending, isError, data, error } = useQuery({ queryKey: ['notices'], queryFn: getNotices })

    if (isError) {
        return (
            <div>
                <div>Failed to fetch notices!</div>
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

    if (data.notices.edges.length == 0) {
        return (
            <div>
                No data yet.
            </div>
        )
    }

    return (
        <div className='flex flex-col gap-2'>
            {
                data.notices.edges.map((edge:{node:{index:number, input:{index:number},payload:`0x${string}`}}) => {
                    const node = edge.node;
                    const payload_str = hexToString(node.payload);
                    const gameResult:GAME_RESULT_NOTICE_PAYLOAD = JSON.parse(payload_str);
                    const players = gameResult.game_id.split("-");
                    return (
                        <div className='bg-gray-300 p-2 rounded-lg w-fit grid grid-cols-2'>
                            <span>Game:</span>
                            <span>{players[0].substring(0,7)}...{players[0].substring(players[0].length-5)} vs {players[1].substring(0,7)}...{players[1].substring(players[1].length-5)}</span>
                            <span>Winner:</span>
                            <span>{gameResult.winner.substring(0,7)}...{gameResult.winner.substring(gameResult.winner.length-5)}</span>
                            <span>Timestamp:</span>
                            <span>{new Date(gameResult.timestamp * 1000).toLocaleString()}</span>
                        </div>
                    )
                })
            }
        </div>
    )
}

export default ResultsFeed