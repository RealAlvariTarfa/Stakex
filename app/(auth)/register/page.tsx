'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })

      const data = await response.json()

      if (response.ok) {
        router.push('/login')
      } else {
        setError(data.error)
      }
    } catch (error) {
      setError('An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
      <div className="bg-[var(--surface)] p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-[var(--text)]">Register for StakeX</h1>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-[var(--text)] mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-[var(--text)] mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-[var(--text)] mb-2">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full p-2 bg-[var(--surface2)] border border-[var(--border)] rounded text-[var(--text)]"
              required
            />
          </div>
          {error && <p className="text-[var(--danger)] mb-4">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[var(--accent)] text-white p-2 rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="text-center mt-4 text-[var(--muted)]">
          Already have an account? <Link href="/login" className="text-[var(--accent)]">Login</Link>
        </p>
      </div>
    </div>
  )
}