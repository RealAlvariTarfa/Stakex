import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  try {
    const pools = await prisma.pool.findMany({
      where: { active: true }
    })

    return NextResponse.json({ pools })
  } catch (error) {
    console.error('Pools fetch error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}