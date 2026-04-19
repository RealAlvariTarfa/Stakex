import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  await prisma.pool.createMany({
    data: [
      { name: 'Ethereum 2.0', symbol: 'ETH', apy: 8.4, tvl: 1200000, lockDays: 30 },
      { name: 'Solana Stake', symbol: 'SOL', apy: 12.1, tvl: 840000, lockDays: 14 },
      { name: 'Cardano Pool', symbol: 'ADA', apy: 5.8, tvl: 320000, lockDays: 7 },
      { name: 'Polkadot NPoS', symbol: 'DOT', apy: 14.6, tvl: 610000, lockDays: 30 },
      { name: 'Avalanche', symbol: 'AVAX', apy: 9.2, tvl: 450000, lockDays: 21 },
      { name: 'Polygon PoS', symbol: 'MATIC', apy: 7.5, tvl: 290000, lockDays: 7 },
    ],
  })
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })