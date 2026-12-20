import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Clock, IdCard, Loader2, Phone, User, UserPlus } from 'lucide-react'
import AuthLayout from '../components/AuthLayout.jsx'
import PasswordInput from '../components/PasswordInput.jsx'
import { signup } from '../lib/api.js'

const ROLL_PATTERN = /^\d{4}-UAM-\d{4}$/i
const PHONE_PATTERN = /^\+?\d{10,15}$/

function Field({ id, label, icon: Icon, hint, hintColor = 'text-muted', children }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold">{label}</label>
      <div className="relative">
        <Icon size={20} aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
        {children}
      </div>
      {hint && <div className={'text-sm font-medium ' + hintColor}>{hint}</div>}
    </div>
  )
}

const inputClass = 'h-12 w-full rounded-lg border-2 pl-11 pr-4 text-base outline-none focus:ring-2 focus:ring-gold '

export default function Signup() {
  const [roll, setRoll] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(null) // holds the created user after success

  const id = roll.trim()
  const cleanPhone = phone.replace(/[\s-]/g, '')
  const rollOk = ROLL_PATTERN.test(id)
  const nameOk = name.trim().length >= 3
  const phoneOk = PHONE_PATTERN.test(cleanPhone)
  const passOk = password.length >= 6 && password.length <= 72
  const matchOk = confirm !== '' && confirm === password
  const canSubmit = rollOk && nameOk && phoneOk && passOk && matchOk && !loading

  const border = (empty, ok) => (empty ? 'border-gray-400' : ok ? 'border-brand-light' : 'border-red-700')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setError('')
    setLoading(true)
    try {
      const user = await signup({ member_id: id.toUpperCase(), full_name: name.trim(), phone: cleanPhone, password })
      setDone(user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    const approved = done.status === 'approved'
    return (
      <AuthLayout>
        <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-line bg-white p-8 text-center md:p-10">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-brand">
            {approved ? <CheckCircle2 size={34} aria-hidden="true" /> : <Clock size={34} aria-hidden="true" />}
          </span>
          <h2 className="font-serif text-3xl font-bold">{approved ? 'Account created' : 'Request received'}</h2>
          <p className="leading-relaxed text-muted">
            {approved
              ? `Welcome, ${done.full_name}. You can sign in now.`
              : `Thank you, ${done.full_name}. Your account is waiting for admin approval. You can sign in once it is approved.`}
          </p>
          <div className="rounded-lg bg-ivory px-4 py-2 text-sm font-semibold text-brand">{done.member_id}</div>
          <Link to="/login" className="mt-2 flex h-12 w-full items-center justify-center rounded-lg bg-brand font-semibold text-white hover:bg-brand-light">
            Go to sign in
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-line bg-white p-6 md:p-10">
        <div>
          <h2 className="font-serif text-3xl font-bold">Create your account</h2>
          <p className="mt-2 text-muted">Use your university roll number. No email needed.</p>
        </div>

        <Field id="roll" label="Roll number" icon={IdCard}
          hint={roll === '' ? 'Format: 2023-UAM-1234' : rollOk ? 'Roll number format looks right' : 'Use the format 2023-UAM-1234'}
          hintColor={roll === '' ? 'text-muted' : rollOk ? 'text-brand' : 'text-red-700'}>
          <input id="roll" type="text" value={roll} onChange={(e) => setRoll(e.target.value)} placeholder="2023-UAM-1234" autoComplete="username"
            className={inputClass + border(roll === '', rollOk)} />
        </Field>

        <Field id="name" label="Full name" icon={User}
          hint={name !== '' && !nameOk ? 'Enter at least 3 characters' : ''} hintColor="text-red-700">
          <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" autoComplete="name"
            className={inputClass + border(name === '', nameOk)} />
        </Field>

        <Field id="phone" label="Phone number" icon={Phone}
          hint={phone === '' ? 'Example: 03001234567' : phoneOk ? '' : 'Enter 10 to 15 digits'}
          hintColor={phone === '' ? 'text-muted' : 'text-red-700'}>
          <input id="phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03001234567" autoComplete="tel"
            className={inputClass + border(phone === '', phoneOk)} />
        </Field>

        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-semibold">Password</label>
          <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete="new-password" />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="confirm" className="text-sm font-semibold">Confirm password</label>
          <PasswordInput id="confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Type the password again" autoComplete="new-password" />
          {confirm !== '' && !matchOk && <div className="text-sm font-medium text-red-700">Passwords do not match</div>}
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
          {loading ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <UserPlus size={18} aria-hidden="true" />}
          {loading ? 'Creating account...' : 'Create account'}
        </button>

        <div className="border-t border-line pt-5 text-sm text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand underline">Sign in</Link>
        </div>
      </form>
    </AuthLayout>
  )
}