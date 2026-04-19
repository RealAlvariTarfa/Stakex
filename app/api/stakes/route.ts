import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { poolId, amount } = await request.json()

    if (!poolId || !amount) {
      return NextResponse.json({ error: 'Pool ID and amount are required' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const pool = await prisma.pool.findUnique({
      where: { id: poolId }
    })

    if (!pool) {
      return NextResponse.json({ error: 'Pool not found' }, { status: 404 })
    }

    const balance = (user.balance as Record<string, number>)[pool.symbol] || 0
    if (balance < parseFloat(amount)) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 })
    }

    const unlockDate = new Date()
    unlockDate.setDate(unlockDate.getDate() + pool.lockDays)

    const stake = await prisma.stake.create({
      data: {
        userId: user.id,
        poolId,
        amount: parseFloat(amount),
        asset: pool.symbol,
        unlockDate
      }
    })

    // Deduct from balance
    const newBalance = { ...user.balance as Record<string, number> }
    newBalance[pool.symbol] = (newBalance[pool.symbol] || 0) - parseFloat(amount)
    await prisma.user.update({
      where: { id: user.id },
      data: { balance: newBalance }
    })

    return NextResponse.json({ stake })
  } catch (error) {
    console.error('Stake creation error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { stakes: { include: { pool: true } } }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ stakes: user.stakes, balance: user.balance })
  } catch (error) {
    console.error('Stakes fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}