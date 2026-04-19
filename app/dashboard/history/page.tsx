'use client'

import { useEffect, useState } from 'react'

interface Transaction {
  id: string
  createdAt: string
  type: string
  asset: string
  amount: number
  txHash: string | null
  status: string
}

export default function HistoryPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [filter, setFilter] = useState({ type: '', asset: '' })

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const [depositsRes, stakesRes] = await Promise.all([
          fetch('/api/deposits'),
          fetch('/api/stakes')
        ])
        const depositsData = await depositsRes.json()
        const stakesData = await stakesRes.json()

        const deposits: Transaction[] = depositsData.deposits.map((d: any) => ({
          id: d.id,
          createdAt: d.createdAt,
          type: 'Deposit',
          asset: d.asset,
          amount: d.amount,
          txHash: d.txHash,
          status: d.status
        }))

        const stakes: Transaction[] = stakesData.stakes.flatMap((s: any) => [
          {
            id: `stake-${s.id}`,
            createdAt: s.startDate,
            type: 'Stake',
            asset: s.asset,
            amount: s.amount,
            txHash: null,
            status: s.status
          },
          ...(s.rewardAccrued > 0 ? [{
            id: `reward-${s.id}`,
            createdAt: s.startDate,
            type: 'Reward',
            asset: s.asset,
            amount: s.rewardAccrued,
            txHash: null,
            status: 'completed'
          }] : [])
        ])

        const allTransactions = [...deposits, ...stakes].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )

        setTransactions(allTransactions)
      } catch (error) {
        console.error('Failed to fetch history:', error)
      }
    }

    fetchHistory()
  }, [])

  const filteredTransactions = transactions.filter(t => {
    if (filter.type && t.type !== filter.type) return false
    if (filter.asset && t.asset !== filter.asset) return false
    return true
  })

  const uniqueTypes = [...new Set(transactions.map(t => t.type))]
  const uniqueAssets = [...new Set(transactions.map(t => t.asset))]

  return (
    <div>
      <h1 className="text-3xl font-bold text-[var(--text)] mb-8">Transaction History</h1>
      
      <div className="bg-[var(--surface)] rounded-lg p-6 mb-6">
        <div className="flex space-x-4 mb-4">
          <select
            value={filter.type}
            onChange={(e) => setFilter(prev => ({ ...prev, type: e.target.value }))}
            className="p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
          >
            <option value="">All Types</option>
            {uniqueTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <select
            value={filter.asset}
            onChange={(e) => setFilter(prev => ({ ...prev, asset: e.target.value }))}
            className="p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
          >
            <option value="">All Assets</option>
            {uniqueAssets.map(asset => (
              <option key={asset} value={asset}>{asset}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-[var(--surface)] rounded-lg overflow-hidden">
        <table className="w-full text-[var(--text)]">
          <thead className="bg-[var(--surface2)]">
            <tr>
              <th className="text-left p-4">Date</th>
              <th className="text-left p-4">Type</th>
              <th className="text-left p-4">Asset</th>
              <th className="text-left p-4">Amount</th>
              <th className="text-left p-4">Tx Hash</th>
              <th className="text-left p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredTransactions.slice(0, 20).map((transaction) => (
              <tr key={transaction.id} className="border-t border-[var(--border)]">
                <td className="p-4">{new Date(transaction.createdAt).toLocaleDateString()}</td>
                <td className="p-4">{transaction.type}</td>
                <td className="p-4">{transaction.asset}</td>
                <td className="p-4">{transaction.amount}</td>
                <td className="p-4 font-mono text-sm">
                  {transaction.txHash ? `${transaction.txHash.slice(0, 10)}...` : 'N/A'}
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs ${
                    transaction.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                    transaction.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                    'bg-blue-500/20 text-blue-400'
                  }`}>
                    {transaction.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}