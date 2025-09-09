import React from 'react'
import { useConnect } from 'wagmi'

function Connect() {
    const { connectors, connect, status, error } = useConnect()
    
    return (
        <div className='flex-1 flex items-center'>
            <div>
                <h3 className='text-2xl'>Connect to play</h3>
                <div className='flex gap-2'>
                {connectors.map((connector) => (
                    <button
                    disabled={status == 'pending'} // disabled if connecting
                    key={connector.uid}
                    className='p-2 rounded-lg bg-blue-500 hover:bg-blue-700 text-white hover:cursor-pointer'
                    onClick={() => connect({ connector })}
                    >
                    {connector.name}
                    </button>
                ))}
                </div>
                <div className={`${status != "pending"? "opacity-0":""}`}>
                Connecting...
                </div>
            </div>
        </div>
    )
}

export default Connect