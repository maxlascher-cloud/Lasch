'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center"
      style={{ backgroundColor: '#0C0C0C' }}
    >
      <div className="w-full max-w-sm px-4">
        {/* Brand */}
        <div className="text-center mb-10">
          <h1 className="font-serif text-gold text-3xl font-semibold tracking-wide">
            Lasch Hospitality
          </h1>
          <p className="text-muted text-sm mt-2 tracking-widest uppercase font-light">
            Event Portal
          </p>
        </div>

        <div
          className="rounded-xl p-8"
          style={{ backgroundColor: '#141414', border: '1px solid #2A2A2A' }}
        >
          <h2 className="font-serif text-off-white text-xl mb-6">Sign In</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-muted mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@laschhospitality.com"
                required
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm text-muted mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
              />
            </div>

            {error && (
              <p className="text-red-400 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-md font-semibold text-sm transition-colors mt-2"
              style={{
                backgroundColor: loading ? '#8a6e2a' : '#C9A44A',
                color: '#0C0C0C',
              }}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center text-muted/50 text-xs mt-8">
          New York City · New Jersey · Miami · The Hamptons
        </p>
      </div>
    </div>
  )
}
