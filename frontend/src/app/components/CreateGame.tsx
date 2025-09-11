import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAccount, useWaitForTransactionReceipt, useWriteContract } from 'wagmi';
import { isAddress, stringToHex } from 'viem';
import { InputBox__factory } from "@cartesi/rollups";


const dappAddress = process.env.NEXT_PUBLIC_CARTESI_DAPP_ADDR as `0x${string}`;
const inputBoxAddress = process.env.NEXT_PUBLIC_CARTESI_INPUT_BOX_ADDR as `0x${string}`;

const successMark = (
  <svg className="w-4 h-4 text-green-500 dark:text-green-400 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
    <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 8.207-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 0 1 1.414 1.414Z"/>
  </svg>
)

const loadingMark = (
  <div role="status">
      <svg aria-hidden="true" className="w-4 h-4 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/><path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/></svg>
      <span className="sr-only">Loading...</span>
  </div>
)

function calcGameId(addr0:string, addr1:string) {
  addr0 = addr0.toLowerCase()
  addr1 = addr1.toLowerCase()

  if (addr0 < addr1) {
    return `${addr0}-${addr1}`
  }

  return `${addr1}-${addr0}`
}

function CreateGame() {
  const router = useRouter();
  const account = useAccount();
  const { data: hash, writeContract, isPending  } = useWriteContract();
  const { isLoading, isSuccess } = 
    useWaitForTransactionReceipt({ hash });
  
  const [opponentAddress, setOpponentAddress] = useState("");
  const [move, setMove] = useState<number|null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);

  
  useEffect(() => {
    if (isSuccess) {
      if (!account.address) return;

      const gameId = calcGameId(account.address, opponentAddress);
      setTimeout(() => setIsRedirecting(true), 4000);
      setTimeout(() => router.push(`/play/${gameId}`), 5000);
    }
  }, [isSuccess])


  function createGameTx() {
    if (!isAddress(opponentAddress)) {
      alert("Invalid opponent address!");
      return;
    }
    if (move === null) {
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
        disabled={isLoading}
        >
          {move == 0? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(1)}
        disabled={isLoading}
        >
          {move == 1? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(2)}
        disabled={isLoading}
        >
          {move == 2? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(3)}
        disabled={isLoading}
        >
          {move == 3? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(4)}
        disabled={isLoading}
        >
          {move == 4? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(5)}
        disabled={isLoading}
        >
          {move == 5? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(6)}
        disabled={isLoading}
        >
          {move == 6? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(7)}
        disabled={isLoading}
        >
          {move == 7? "X":" "}
        </button>
        <button className='w-16 h-10 border hover:cursor-pointer hover:bg-gray-200'
        onClick={() => setMove(8)}
        disabled={isLoading}
        >
          {move == 8? "X":" "}
        </button>
      </div>

      {
        !isLoading && !isSuccess?
          <div className='mt-4 flex justify-end'>
            <button
            className='p-2 rounded-lg w-18 flex justify-center bg-green-500 hover:bg-green-700 text-white hover:cursor-pointer'
            onClick={createGameTx}
            >
              {isPending? loadingMark: "Create"}
              
            </button>
          </div>
        :
          <div className='flex justify-center p-2'>
            <ul className="max-w-md space-y-2 text-gray-500 list-inside dark:text-gray-400">
              <li className="flex items-center gap-2">
                  {isSuccess ? successMark : loadingMark}
                  Sending Game Creation Tx
              </li>
              <li className="flex items-center gap-2">
                  {isRedirecting ? successMark : loadingMark}
                  Redirecting to Game Page
              </li>
            </ul>
          </div>

      }
    </div>
  )
}

export default CreateGame