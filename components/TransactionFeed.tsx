'use client'

interface Deposit {
  id: string
  asset: string
  amount: number
  txHash: string | null
  status: string
  confirmations: number
  createdAt: string
}

interface TransactionFeedProps {
  deposits: Deposit[]
}

export default function TransactionFeed({ deposits }: TransactionFeedProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'text-green-500'
      case 'verifying': return 'text-blue-500'
      case 'pending': return 'text-yellow-500'
      default: return 'text-gray-500'
    }
  }

  return (
    <div className="bg-[var(--surface)] rounded-lg p-6">
      <h2 className="text-xl font-bold text-[var(--text)] mb-4">Live Transaction Feed</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-[var(--text)]">
          <thead>
            <tr className="border-b border-[var(--border)]">
              <th className="text-left p-2">Tx Hash</th>
              <th className="text-left p-2">Asset</th>
              <th className="text-left p-2">Amount</th>
              <th className="text-left p-2">Time</th>
              <th className="text-left p-2">Confirmations</th>
              <th className="text-left p-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {deposits.slice(0, 10).map((deposit) => (
              <tr key={deposit.id} className="border-b border-[var(--border)]">
                <td className="p-2 font-mono text-sm">
                  {deposit.txHash ? `${deposit.txHash.slice(0, 10)}...` : 'N/A'}
                </td>
                <td className="p-2">{deposit.asset}</td>
                <td className="p-2">{deposit.amount}</td>
                <td className="p-2">{new Date(deposit.createdAt).toLocaleString()}</td>
                <td className="p-2">{deposit.confirmations}</td>
                <td className="p-2">
                  <span className={`px-2 py-1 rounded text-xs ${getStatusColor(deposit.status)}`}>
                    {deposit.status}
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