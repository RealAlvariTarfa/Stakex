'use client'

import { useEffect, useState } from 'react'
import PriceTicker from '@/components/PriceTicker'
import StatsCards from '@/components/StatsCards'
import PortfolioChart from '@/components/charts/PortfolioChart'
import ActivePools from '@/components/ActivePools'
import TransactionFeed from '@/components/TransactionFeed'

interface PriceData {
  [symbol: string]: {
    price: number
    change24h: number
  }
}

interface UserData {
  balance: Record<string, number>
  stakes: any[]
  deposits: any[]
}

export default function DashboardPage() {
  const [prices, setPrices] = useState<PriceData>({})
  const [userData, setUserData] = useState<UserData | null>(null)
  const [ws, setWs] = useState<WebSocket | null>(null)

  useEffect(() => {
    // Fetch prices every 10 seconds
    const fetchPrices = async () => {
      try {
        const response = await fetch('/api/prices')
        const data = await response.json()
        setPrices(data.prices)
      } catch (error) {
        console.error('Failed to fetch prices:', error)
      }
    }

    fetchPrices()
    const interval = setInterval(fetchPrices, 10000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    // Fetch user data
    const fetchUserData = async () => {
      try {
        const [stakesRes, depositsRes] = await Promise.all([
          fetch('/api/stakes'),
          fetch('/api/deposits')
        ])
        const stakesData = await stakesRes.json()
        const depositsData = await depositsRes.json()

        setUserData({
          balance: stakesData.balance,
          stakes: stakesData.stakes,
          deposits: depositsData.deposits
        })
      } catch (error) {
        console.error('Failed to fetch user data:', error)
      }
    }

    fetchUserData()
  }, [])

  useEffect(() => {
    // WebSocket connection
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001'
    const websocket = new WebSocket(wsUrl)

    websocket.onopen = () => {
      console.log('WebSocket connected')
    }

    websocket.onmessage = (event) => {
      const data = JSON.parse(event.data)
      // Update deposits or stakes if needed
      if (userData) {
        const updatedDeposits = userData.deposits.map(d =>
          d.id === data.depositId ? { ...d, status: data.status, confirmations: data.confirmations } : d
        )
        setUserData({ ...userData, deposits: updatedDeposits })
      }
    }

    websocket.onclose = () => {
      console.log('WebSocket disconnected')
    }

    setWs(websocket)

    return () => {
      websocket.close()
    }
  }, [userData])

  if (!userData) {
    return <div className="text-center text-[var(--text)]">Loading...</div>
  }

  return (
    <div className="space-y-8">
      <PriceTicker prices={prices} />
      <StatsCards userData={userData} prices={prices} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <PortfolioChart userData={userData} />
        <ActivePools />
      </div>
      <TransactionFeed deposits={userData.deposits} />
    </div>
  )
}