import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, IdCard, Loader2, LogIn } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import { login, saveSession } from '../lib/api.js'

const ROLL_PATTERN = /^\d{4}-UAM-\d{4}$/i
// Staff and admin IDs (like ADMIN-001) do not follow the student format
const STAFF_PATTERN = /^[A-Z]+-\d{3,}$/i

export default function Login() {
  const navigate = useNavigate()
  const [roll, setRoll] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const id = roll.trim()
  const idEmpty = id === ''
  const idValid = ROLL_PATTERN.test(id) || STAFF_PATTERN.test(id)
  const canSubmit = idValid && password.length >= 6 && !loading

  const border = idEmpty ? 'border-gray-400' : idValid ? 'border-brand-light' : 'border-red-700'
  const hintColor = idEmpty ? 'text-muted' : idValid ? 'text-brand' : 'text-red-700'
  const hint = idEmpty ? 'Format: 2023-UAM-1234' : idValid ? 'ID format looks right' : 'Use the format 2023-UAM-1234'

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setError('')
    setLoading(true)
    try {
      const data = await login(id.toUpperCase(), password)
      saveSession(data.access_token, { member_id: id.toUpperCase(), full_name: data.full_name, role: data.role })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-line bg-white p-6 md:p-10">
        <div>
          <h2 className="font-serif text-3xl font-bold">Welcome back</h2>
          <p className="mt-2 text-muted">Use your university roll number or staff ID.</p>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="roll" className="text-sm font-semibold">Roll number or staff ID</label>
          <div className="relative">
            <IdCard size={20} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="roll"
              type="text"
              value={roll}
              onChange={(e) => setRoll(e.target.value)}
              placeholder="2023-UAM-1234"
              autoComplete="username"
              className={'h-12 w-full rounded-lg border-2 pl-11 pr-4 text-base outline-none focus:ring-2 focus:ring-gold ' + border}
            />
          </div>
          <div className={'text-sm font-medium ' + hintColor}>{hint}</div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-semibold">Password</label>
          <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete="current-password" />
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={!canSubmit}
          className="flex h-12 items-center justify-center gap-2 rounded-lg bg-brand text-base font-semibold text-white transition-colors hover:bg-brand-light disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-muted"
        >
          {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <LogIn size={18} aria-hidden="true" />}
          {loading ? 'Signing in...' : canSubmit ? 'Sign in' : 'Enter ID and password'}
        </button>

        <div className="border-t border-line pt-5 text-sm leading-relaxed text-muted">
          New here?{' '}
          <Link to="/signup" className="font-semibold text-brand underline">Create an account</Link>{' '}
          with your roll number. An admin approves new accounts before you can sign in.
        </div>
      </form>
    </AuthLayout>
  )
}