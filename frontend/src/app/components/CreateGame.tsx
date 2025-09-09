import React, { useState } from 'react'
import { useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import { isAddress, stringToHex } from 'viem';
import { InputBox__factory } from "@cartesi/rollups";


const dappAddress = process.env.NEXT_PUBLIC_CARTESI_DAPP_ADDR as `0x${string}`;
const inputBoxAddress = process.env.NEXT_PUBLIC_CARTESI_INPUT_BOX_ADDR as `0x${string}`;

function CreateGame() {
  const { data: hash, writeContract  } = useWriteContract();
  const { isLoading: isConfirming, isSuccess: isConfirmed } = 
    useWaitForTransactionReceipt({ hash });
  
  const [opponentAddress, setOpponentAddress] = useState("");
  const [move, setMove] = useState<number|null>(null);


  function createGameTx() {
    if (!isAddress(opponentAddress)) {
      alert("Invalid opponent address!");
      return;
    }
    if (!move) {
      alert("Please, make a move!");
      return;
    }

    const payload = {
      "op": "create",
      "opponent": opponentAddress,
      "move": move
    }

    const payload_hex = stringToHex(JSON.stringify(payload));

    writeContract({
      address: inputBoxAddress,
      abi: InputBox__factory.abi,
      functionName: 'addInput',
      args: [dappAddress, payload_hex],
    });
  }

  return (
    <div className='w-fit'>
      <div className='flex gap-1'>
        <span>Opponent Address:</span>
        <input className='border' onChange={(e) => setOpponentAddress(e.target.value)}></input>
      </div>

      <div>First Move</div>
      <div className='grid grid-cols-3 w-fit'>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(0)}
        >
          {move == 0? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(1)}
        >
          {move == 1? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(2)}
        >
          {move == 2? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(3)}
        >
          {move == 3? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(4)}
        >
          {move == 4? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(5)}
        >
          {move == 5? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(6)}
        >
          {move == 6? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(7)}
        >
          {move == 7? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(8)}
        >
          {move == 8? "X":" "}
        </button>
      </div>

      <div className='mt-4 flex justify-end'>
        <button
        className='p-2 rounded-lg bg-green-500 hover:bg-green-700 text-white hover:cursor-pointer'
        onClick={createGameTx}
        >
          Create
        </button>
      </div>
      {isConfirming && <div>Waiting for confirmation...</div>}
      {isConfirmed && <div>Transaction confirmed!</div>}
    </div>
  )
}

export default CreateGame