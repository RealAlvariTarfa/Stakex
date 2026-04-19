const COINGECKO_API_URL = process.env.COINGECKO_API_URL || 'https://api.coingecko.com/api/v3'

export async function fetchPrices(symbols: string[]) {
  const ids = symbols.map(symbol => {
    const map: Record<string, string> = {
      BTC: 'bitcoin',
      ETH: 'ethereum',
      SOL: 'solana',
      BNB: 'binancecoin',
      MATIC: 'matic-network',
      ADA: 'cardano',
      DOT: 'polkadot',
      AVAX: 'avalanche-2'
    }
    return map[symbol] || symbol.toLowerCase()
  }).join(',')

  const response = await fetch(`${COINGECKO_API_URL}/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`)
  const data = await response.json()

  const prices: Record<string, { price: number; change24h: number }> = {}

  for (const symbol of symbols) {
    const id = ids.split(',').find(id => {
      const reverseMap: Record<string, string> = {
        bitcoin: 'BTC',
        ethereum: 'ETH',
        solana: 'SOL',
        binancecoin: 'BNB',
        'matic-network': 'MATIC',
        cardano: 'ADA',
        polkadot: 'DOT',
        'avalanche-2': 'AVAX'
      }
      return reverseMap[id] === symbol
    })
    if (data[id]) {
      prices[symbol] = {
        price: data[id].usd,
        change24h: data[id].usd_24h_change
      }
    }
  }

  return prices
}