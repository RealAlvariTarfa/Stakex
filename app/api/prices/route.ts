import { NextResponse } from 'next/server'
import { fetchPrices } from '@/lib/coingecko'

export async function GET() {
  try {
    const symbols = ['BTC', 'ETH', 'SOL', 'BNB', 'MATIC', 'ADA', 'DOT', 'AVAX']
    const prices = await fetchPrices(symbols)

    return NextResponse.json({ prices })
  } catch (error) {
    console.error('Prices fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}