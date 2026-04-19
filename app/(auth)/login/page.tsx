'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    const result = await signIn('credentials', {
      email,
      password,
      redirect: false
    })

    if (result?.error) {
      setError('Invalid credentials')
    } else {
      router.push('/dashboard')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
      <div className="bg-[var(--surface)] p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-[var(--text)]">Login to StakeX</h1>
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
          {error && <p className="text-[var(--danger)] mb-4">{error}</p>}
          <button
            type="submit"
            className="w-full bg-[var(--accent)] text-white p-2 rounded hover:bg-blue-600"
          >
            Login
          </button>
        </form>
        <p className="text-center mt-4 text-[var(--muted)]">
          Don't have an account? <Link href="/register" className="text-[var(--accent)]">Register</Link>
        </p>
      </div>
    </div>
  )
}