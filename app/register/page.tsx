"use client"

import { useState } from 'react'

export default function RegisterPage(){
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try{
      const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, name }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Registration failed')
      // simple client redirect to login
      window.location.href = '/login'
    }catch(err:any){
      setError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold mb-4">Create an account</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input className="w-full p-3 rounded border bg-input text-foreground" placeholder="Name" value={name} onChange={e=>setName(e.target.value)} />
          <input className="w-full p-3 rounded border bg-input text-foreground" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input type="password" className="w-full p-3 rounded border bg-input text-foreground" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
          {error && <div className="text-red-400">{error}</div>}
          <button className="w-full p-3 bg-accent text-accent-foreground rounded" disabled={loading}>{loading ? 'Creating...' : 'Create account'}</button>
        </form>
      </div>
    </div>
  )
}
