'use client'

import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
)

interface UserData {
  balance: Record<string, number>
  stakes: any[]
  deposits: any[]
}

interface PortfolioChartProps {
  userData: UserData
}

export default function PortfolioChart({ userData }: PortfolioChartProps) {
  // Mock data for portfolio value over time
  const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']
  const data = {
    labels,
    datasets: [
      {
        label: 'Portfolio Value',
        data: [1000, 1200, 1100, 1300, 1500, 1600],
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.5)',
      },
    ],
  }

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: true,
        text: 'Portfolio Performance',
      },
    },
  }

  return (
    <div className="bg-[var(--surface)] rounded-lg p-6">
      <h2 className="text-xl font-bold text-[var(--text)] mb-4">Portfolio Chart</h2>
      <div className="flex space-x-2 mb-4">
        <button className="px-3 py-1 bg-[var(--accent)] text-white rounded">1D</button>
        <button className="px-3 py-1 bg-[var(--surface2)] text-[var(--text)] rounded">1W</button>
        <button className="px-3 py-1 bg-[var(--surface2)] text-[var(--text)] rounded">1M</button>
        <button className="px-3 py-1 bg-[var(--surface2)] text-[var(--text)] rounded">1Y</button>
      </div>
      <Line options={options} data={data} />
    </div>
  )
}