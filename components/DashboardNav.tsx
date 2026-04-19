'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'

const navItems = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/dashboard/deposit', label: 'Deposit' },
  { href: '/dashboard/earn', label: 'Earn' },
  { href: '/dashboard/history', label: 'History' },
]

export default function DashboardNav() {
  const pathname = usePathname()

  return (
    <nav className="bg-[var(--surface)] border-b border-[var(--border)]">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link href="/dashboard" className="text-xl font-bold text-[var(--text)]">
              StakeX
            </Link>
            <div className="flex space-x-4">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium ${
                    pathname === item.href
                      ? 'bg-[var(--accent)] text-white'
                      : 'text-[var(--muted)] hover:text-[var(--text)]'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="text-[var(--muted)] hover:text-[var(--text)]"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}