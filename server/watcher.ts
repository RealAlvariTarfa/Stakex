import { Connection, PublicKey, clusterApiUrl } from '@solana/web3.js'
import { Alchemy, Network } from 'alchemy-sdk'
import { prisma } from '../lib/prisma'
import { ADMIN_WALLETS } from '../config/wallets'
import { broadcast } from './ws'

// Alchemy setup for ETH
const alchemy = new Alchemy({
  apiKey: process.env.ALCHEMY_API_KEY,
  network: Network.ETH_MAINNET,
})

// Solana setup
const solanaConnection = new Connection(clusterApiUrl('mainnet-beta'), 'confirmed')

async function watchBTC() {
  const btcAddress = ADMIN_WALLETS.BTC

  setInterval(async () => {
    try {
      const response = await fetch(`https://blockstream.info/api/address/${btcAddress}/txs`)
      const txs = await response.json()

      for (const tx of txs) {
        // Check if we already processed this tx
        const existing = await prisma.deposit.findFirst({
          where: { txHash: tx.txid, asset: 'BTC' }
        })

        if (existing) continue

        // Find matching pending deposit
        const pendingDeposits = await prisma.deposit.findMany({
          where: { asset: 'BTC', status: 'pending' }
        })

        for (const deposit of pendingDeposits) {
          const txTime = new Date(tx.status.block_time * 1000)
          const depositTime = new Date(deposit.createdAt)
          const timeDiff = Math.abs(txTime.getTime() - depositTime.getTime())

          // Match within 30 minutes and amount
          if (timeDiff < 30 * 60 * 1000 && Math.abs(tx.vout[0].value / 100000000 - deposit.amount) < 0.0001) {
            await prisma.deposit.update({
              where: { id: deposit.id },
              data: {
                txHash: tx.txid,
                status: tx.status.confirmed ? 'confirmed' : 'verifying',
                confirmations: tx.status.confirmed ? 3 : 1,
                detectedAt: txTime,
                confirmedAt: tx.status.confirmed ? txTime : null
              }
            })

            if (tx.status.confirmed) {
              // Credit user balance
              const user = await prisma.user.findUnique({
                where: { id: deposit.userId }
              })
              if (user) {
                const balance = user.balance as Record<string, number>
                balance.BTC = (balance.BTC || 0) + deposit.amount
                await prisma.user.update({
                  where: { id: user.id },
                  data: { balance }
                })
              }
            }

            broadcast({
              userId: deposit.userId,
              txHash: tx.txid,
              asset: 'BTC',
              amount: deposit.amount,
              status: tx.status.confirmed ? 'confirmed' : 'verifying',
              confirmations: tx.status.confirmed ? 3 : 1,
              timestamp: new Date().toISOString()
            })
            break
          }
        }
      }
    } catch (error) {
      console.error('BTC watcher error:', error)
    }
  }, 30000)
}

async function watchETH() {
  const ethAddress = ADMIN_WALLETS.ETH

  alchemy.ws.on(alchemy.ws.filters.address(ethAddress), async (tx) => {
    try {
      // Check for ERC-20 transfers
      if (tx.to === ethAddress) {
        // Native ETH transfer
        await processETHTransfer(tx, 'ETH')
      }

      // Check for ERC-20 transfers
      if (tx.logs) {
        for (const log of tx.logs) {
          if (log.topics[0] === '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef' &&
              log.topics[2] === `0x000000000000000000000000${ethAddress.slice(2).toLowerCase()}`) {
            // Transfer to admin address
            const contractAddress = log.address.toLowerCase()
            if (contractAddress === '0xdac17f958d2ee523a2206206994597c13d831ec7') {
              await processERC20Transfer(tx, 'USDT', log)
            } else if (contractAddress === '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48') {
              await processERC20Transfer(tx, 'USDC', log)
            }
          }
        }
      }
    } catch (error) {
      console.error('ETH watcher error:', error)
    }
  })
}

async function processETHTransfer(tx: any, asset: string) {
  // Similar logic as BTC
  const pendingDeposits = await prisma.deposit.findMany({
    where: { asset, status: 'pending' }
  })

  for (const deposit of pendingDeposits) {
    const txTime = new Date(tx.timestamp * 1000)
    const depositTime = new Date(deposit.createdAt)
    const timeDiff = Math.abs(txTime.getTime() - depositTime.getTime())

    if (timeDiff < 15 * 60 * 1000 && Math.abs(parseFloat(tx.value) / 1e18 - deposit.amount) < 0.001) {
      const confirmations = tx.confirmations || 0
      const status = confirmations >= 12 ? 'confirmed' : 'verifying'

      await prisma.deposit.update({
        where: { id: deposit.id },
        data: {
          txHash: tx.hash,
          status,
          confirmations,
          detectedAt: txTime,
          confirmedAt: status === 'confirmed' ? txTime : null
        }
      })

      if (status === 'confirmed') {
        const user = await prisma.user.findUnique({
          where: { id: deposit.userId }
        })
        if (user) {
          const balance = user.balance as Record<string, number>
          balance[asset] = (balance[asset] || 0) + deposit.amount
          await prisma.user.update({
            where: { id: user.id },
            data: { balance }
          })
        }
      }

      broadcast({
        userId: deposit.userId,
        txHash: tx.hash,
        asset,
        amount: deposit.amount,
        status,
        confirmations,
        timestamp: new Date().toISOString()
      })
      break
    }
  }
}

async function processERC20Transfer(tx: any, asset: string, log: any) {
  // Similar logic
  const amount = parseFloat(log.data) / (asset === 'USDT' ? 1e6 : 1e6) // USDT and USDC have 6 decimals

  const pendingDeposits = await prisma.deposit.findMany({
    where: { asset, status: 'pending' }
  })

  for (const deposit of pendingDeposits) {
    const txTime = new Date(tx.timestamp * 1000)
    const depositTime = new Date(deposit.createdAt)
    const timeDiff = Math.abs(txTime.getTime() - depositTime.getTime())

    if (timeDiff < 15 * 60 * 1000 && Math.abs(amount - deposit.amount) < 0.001) {
      const confirmations = tx.confirmations || 0
      const status = confirmations >= 12 ? 'confirmed' : 'verifying'

      await prisma.deposit.update({
        where: { id: deposit.id },
        data: {
          txHash: tx.hash,
          status,
          confirmations,
          detectedAt: txTime,
          confirmedAt: status === 'confirmed' ? txTime : null
        }
      })

      if (status === 'confirmed') {
        const user = await prisma.user.findUnique({
          where: { id: deposit.userId }
        })
        if (user) {
          const balance = user.balance as Record<string, number>
          balance[asset] = (balance[asset] || 0) + deposit.amount
          await prisma.user.update({
            where: { id: user.id },
            data: { balance }
          })
        }
      }

      broadcast({
        userId: deposit.userId,
        txHash: tx.hash,
        asset,
        amount: deposit.amount,
        status,
        confirmations,
        timestamp: new Date().toISOString()
      })
      break
    }
  }
}

async function watchSOL() {
  const solAddress = new PublicKey(ADMIN_WALLETS.SOL)

  solanaConnection.onAccountChange(solAddress, async (accountInfo) => {
    try {
      // Get recent transactions
      const signatures = await solanaConnection.getConfirmedSignaturesForAddress2(solAddress, { limit: 10 })

      for (const sig of signatures) {
        const tx = await solanaConnection.getParsedTransaction(sig.signature)
        if (!tx) continue

        // Check if we already processed
        const existing = await prisma.deposit.findFirst({
          where: { txHash: sig.signature, asset: 'SOL' }
        })

        if (existing) continue

        // Parse SOL transfers
        const instructions = tx.transaction.message.instructions
        for (const ix of instructions) {
          if ('parsed' in ix && ix.parsed.type === 'transfer') {
            const amount = ix.parsed.info.lamports / 1e9 // Convert lamports to SOL
            const destination = ix.parsed.info.destination

            if (destination === ADMIN_WALLETS.SOL) {
              await processSOLTransfer(sig.signature, amount, tx.slot)
              break
            }
          }
        }
      }
    } catch (error) {
      console.error('SOL watcher error:', error)
    }
  })
}

async function processSOLTransfer(txHash: string, amount: number, slot: number) {
  const pendingDeposits = await prisma.deposit.findMany({
    where: { asset: 'SOL', status: 'pending' }
  })

  for (const deposit of pendingDeposits) {
    const txTime = new Date() // Approximate
    const depositTime = new Date(deposit.createdAt)
    const timeDiff = Math.abs(txTime.getTime() - depositTime.getTime())

    if (timeDiff < 15 * 60 * 1000 && Math.abs(amount - deposit.amount) < 0.001) {
      // SOL is finalized quickly
      const status = 'confirmed'
      const confirmations = 1

      await prisma.deposit.update({
        where: { id: deposit.id },
        data: {
          txHash,
          status,
          confirmations,
          detectedAt: txTime,
          confirmedAt: txTime
        }
      })

      const user = await prisma.user.findUnique({
        where: { id: deposit.userId }
      })
      if (user) {
        const balance = user.balance as Record<string, number>
        balance.SOL = (balance.SOL || 0) + deposit.amount
        await prisma.user.update({
          where: { id: user.id },
          data: { balance }
        })
      }

      broadcast({
        userId: deposit.userId,
        txHash,
        asset: 'SOL',
        amount: deposit.amount,
        status,
        confirmations,
        timestamp: new Date().toISOString()
      })
      break
    }
  }
}

// Start watchers
watchBTC()
watchETH()
watchSOL()

console.log('Blockchain watchers started')
console.log(`WebSocket server running on port ${WS_PORT}`)