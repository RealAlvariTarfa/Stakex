import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

export default async function AdminPage() {
  const session = await getServerSession(authOptions)

  if (!session || process.env.ADMIN_SECRET !== 'your-admin-password') {
    redirect('/dashboard')
  }

  const users = await prisma.user.findMany({
    include: {
      stakes: { include: { pool: true } },
      deposits: true
    }
  })

  const deposits = await prisma.deposit.findMany({
    include: { user: true },
    orderBy: { createdAt: 'desc' }
  })

  const pools = await prisma.pool.findMany()

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-[var(--text)] mb-8">Admin Panel</h1>
      
      <div className="space-y-8">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text)] mb-4">Users</h2>
          <div className="bg-[var(--surface)] rounded-lg overflow-hidden">
            <table className="w-full text-[var(--text)]">
              <thead className="bg-[var(--surface2)]">
                <tr>
                  <th className="text-left p-4">Email</th>
                  <th className="text-left p-4">Balance</th>
                  <th className="text-left p-4">Stakes</th>
                  <th className="text-left p-4">Deposits</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-t border-[var(--border)]">
                    <td className="p-4">{user.email}</td>
                    <td className="p-4">{JSON.stringify(user.balance)}</td>
                    <td className="p-4">{user.stakes.length}</td>
                    <td className="p-4">{user.deposits.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-[var(--text)] mb-4">Deposits</h2>
          <div className="bg-[var(--surface)] rounded-lg overflow-hidden">
            <table className="w-full text-[var(--text)]">
              <thead className="bg-[var(--surface2)]">
                <tr>
                  <th className="text-left p-4">User</th>
                  <th className="text-left p-4">Asset</th>
                  <th className="text-left p-4">Amount</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {deposits.map((deposit) => (
                  <tr key={deposit.id} className="border-t border-[var(--border)]">
                    <td className="p-4">{deposit.user.email}</td>
                    <td className="p-4">{deposit.asset}</td>
                    <td className="p-4">{deposit.amount}</td>
                    <td className="p-4">{deposit.status}</td>
                    <td className="p-4">
                      {deposit.status !== 'confirmed' && (
                        <button className="bg-[var(--accent)] text-white px-3 py-1 rounded text-sm">
                          Confirm
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-[var(--text)] mb-4">Pools</h2>
          <div className="bg-[var(--surface)] rounded-lg overflow-hidden">
            <table className="w-full text-[var(--text)]">
              <thead className="bg-[var(--surface2)]">
                <tr>
                  <th className="text-left p-4">Name</th>
                  <th className="text-left p-4">Symbol</th>
                  <th className="text-left p-4">APY</th>
                  <th className="text-left p-4">TVL</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pools.map((pool) => (
                  <tr key={pool.id} className="border-t border-[var(--border)]">
                    <td className="p-4">{pool.name}</td>
                    <td className="p-4">{pool.symbol}</td>
                    <td className="p-4">{pool.apy}%</td>
                    <td className="p-4">${pool.tvl.toLocaleString()}</td>
                    <td className="p-4">
                      <button className="bg-[var(--accent)] text-white px-3 py-1 rounded text-sm">
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}