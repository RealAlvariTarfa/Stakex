'use client'

interface PriceData {
  [symbol: string]: {
    price: number
    change24h: number
  }
}

interface PriceTickerProps {
  prices: PriceData
}

export default function PriceTicker({ prices }: PriceTickerProps) {
  const symbols = ['BTC', 'ETH', 'SOL', 'BNB', 'MATIC', 'ADA', 'DOT', 'AVAX']

  return (
    <div className="bg-[var(--surface)] rounded-lg p-4">
      <div className="flex space-x-6 overflow-x-auto">
        {symbols.map((symbol) => {
          const price = prices[symbol]
          if (!price) return null

          const isPositive = price.change24h >= 0

          return (
            <div key={symbol} className="flex items-center space-x-2 min-w-max">
              <span className="text-[var(--text)] font-medium">{symbol}</span>
              <span className="text-[var(--text)]">${price.price.toFixed(2)}</span>
              <span className={`text-sm ${isPositive ? 'text-[var(--accent2)]' : 'text-[var(--danger)]'}`}>
                {isPositive ? '+' : ''}{price.change24h.toFixed(2)}%
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}