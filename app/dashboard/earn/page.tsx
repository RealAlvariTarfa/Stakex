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

interface StakeModalProps {
  pool: Pool
  onClose: () => void
}

function StakeModal({ pool, onClose }: StakeModalProps) {
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(false)

  const handleStake = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/stakes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          poolId: pool.id,
          amount: parseFloat(amount)
        })
      })

      if (response.ok) {
        onClose()
        // Refresh page or update state
        window.location.reload()
      }
    } catch (error) {
      console.error('Failed to stake:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-[var(--surface)] rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-[var(--text)] mb-4">Stake {pool.name}</h2>
        <div className="mb-4">
          <label className="block text-[var(--text)] mb-2">Amount</label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            className="w-full p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
          />
        </div>
        <div className="text-sm text-[var(--muted)] mb-4">
          Lock period: {pool.lockDays} days | APY: {pool.apy}%
        </div>
        <div className="flex space-x-2">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-[var(--surface2)] text-[var(--text)] rounded"
          >
            Cancel
          </button>
          <button
            onClick={handleStake}
            disabled={loading || !amount}
            className="flex-1 px-4 py-2 bg-[var(--accent)] text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Staking...' : 'Stake'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function EarnPage() {
  const [pools, setPools] = useState<Pool[]>([])
  const [selectedPool, setSelectedPool] = useState<Pool | null>(null)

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
    <div>
      <h1 className="text-3xl font-bold text-[var(--text)] mb-8">Staking Pools</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pools.map((pool) => (
          <div key={pool.id} className="bg-[var(--surface)] rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-bold text-[var(--text)]">{pool.name}</h3>
              <span className="text-[var(--muted)]">{pool.symbol}</span>
            </div>
            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">TVL</span>
                <span className="text-[var(--text)]">${pool.tvl.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">APY</span>
                <span className="text-[var(--accent3)] font-bold">{pool.apy}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--muted)]">Lock Period</span>
                <span className="text-[var(--text)]">{pool.lockDays} days</span>
              </div>
            </div>
            <button
              onClick={() => setSelectedPool(pool)}
              className="w-full bg-[var(--accent)] text-white py-2 rounded hover:bg-blue-600"
            >
              Stake Now
            </button>
          </div>
        ))}
      </div>

      {selectedPool && (
        <StakeModal
          pool={selectedPool}
          onClose={() => setSelectedPool(null)}
        />
      )}
    </div>
  )
}