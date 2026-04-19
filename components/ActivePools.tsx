'use client'

import { useEffect, useState } from 'react'

interface Pool {
  id: string
  name: string
  symbol: string
  apy: number
  tvl: number
  lockDays: number
}

export default function ActivePools() {
  const [pools, setPools] = useState<Pool[]>([])

  useEffect(() => {
    const fetchPools = async () => {
      try {
        const response = await fetch('/api/pools')
        const data = await response.json()
        setPools(data.pools)
      } catch (error) {
        console.error('Failed to fetch pools:', error)
      }
    }

    fetchPools()
  }, [])

  return (
    <div className="bg-[var(--surface)] rounded-lg p-6">
      <h2 className="text-xl font-bold text-[var(--text)] mb-4">Active Pools</h2>
      <div className="space-y-4">
        {pools.map((pool) => (
          <div key={pool.id} className="flex items-center justify-between p-4 bg-[var(--surface2)] rounded-lg">
            <div>
              <h3 className="text-[var(--text)] font-medium">{pool.name}</h3>
              <p className="text-[var(--muted)] text-sm">TVL: ${pool.tvl.toLocaleString()}</p>
              <p className="text-[var(--muted)] text-sm">APY: {pool.apy}%</p>
            </div>
            <button className="bg-[var(--accent)] text-white px-4 py-2 rounded hover:bg-blue-600">
              Stake Now
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}