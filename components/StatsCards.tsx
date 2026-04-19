'use client'

interface UserData {
  balance: Record<string, number>
  stakes: any[]
  deposits: any[]
}

interface PriceData {
  [symbol: string]: {
    price: number
    change24h: number
  }
}

interface StatsCardsProps {
  userData: UserData
  prices: PriceData
}

export default function StatsCards({ userData, prices }: StatsCardsProps) {
  const totalStaked = userData.stakes.reduce((sum, stake) => sum + stake.amount, 0)
  const rewardsEarned = userData.stakes.reduce((sum, stake) => sum + stake.rewardAccrued, 0)
  const averageAPY = userData.stakes.length > 0
    ? userData.stakes.reduce((sum, stake) => sum + stake.pool.apy, 0) / userData.stakes.length
    : 0
  const pendingDeposits = userData.deposits.filter(d => d.status !== 'confirmed').length

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="bg-[var(--surface)] rounded-lg p-6">
        <h3 className="text-[var(--muted)] text-sm">Total Staked</h3>
        <p className="text-2xl font-bold text-[var(--text)]">${totalStaked.toFixed(2)}</p>
      </div>
      <div className="bg-[var(--surface)] rounded-lg p-6">
        <h3 className="text-[var(--muted)] text-sm">Rewards Earned</h3>
        <p className="text-2xl font-bold text-[var(--accent2)]">${rewardsEarned.toFixed(2)}</p>
      </div>
      <div className="bg-[var(--surface)] rounded-lg p-6">
        <h3 className="text-[var(--muted)] text-sm">Average APY</h3>
        <p className="text-2xl font-bold text-[var(--accent3)]">{averageAPY.toFixed(1)}%</p>
      </div>
      <div className="bg-[var(--surface)] rounded-lg p-6">
        <h3 className="text-[var(--muted)] text-sm">Pending Deposits</h3>
        <p className="text-2xl font-bold text-[var(--accent)]">{pendingDeposits}</p>
      </div>
    </div>
  )
}