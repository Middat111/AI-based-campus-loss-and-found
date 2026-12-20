import { useEffect, useState } from 'react'
import { BellRing, MapPinned, ScanSearch, ShieldCheck } from 'lucide-react'

const features = [
  { icon: ScanSearch, title: 'Photo and text matching', text: 'AI compares your item with every found report.' },
  { icon: BellRing, title: 'Alerts when something fits', text: 'No need to keep checking the website.' },
  { icon: ShieldCheck, title: 'Verified claims', text: 'Only the real owner can answer the questions.' },
]

// Shared page frame for Login and Signup: green panel + the form on the right.
export default function AuthLayout({ children }) {
  const [activeFeature, setActiveFeature] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setActiveFeature((i) => (i + 1) % features.length), 3000)
    return () => clearInterval(timer)
  }, [])

  return (
    <div className="flex min-h-screen flex-col bg-ivory font-sans text-ink md:flex-row">
      <section className="flex flex-col justify-between gap-6 bg-brand px-6 py-6 text-white md:w-1/2 md:gap-10 md:p-14">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gold text-brand">
            <MapPinned size={22} aria-hidden="true" />
          </span>
          <span className="font-serif text-xl font-semibold md:text-2xl">Campus Lost &amp; Found</span>
        </div>

        <div className="flex max-w-xl flex-col gap-7">
          <h1 className="font-serif text-2xl font-bold leading-tight md:text-5xl">
            Lost something on campus? Let&apos;s bring it home.
          </h1>
          <p className="hidden text-lg leading-relaxed text-green-100 md:block">
            Upload a photo or write a few words. We compare it with everything found across the
            library, hostels and blocks, and alert you when something fits.
          </p>
          <div className="hidden flex-col gap-3 md:flex">
            {features.map((f, i) => {
              const Icon = f.icon
              return (
                <div
                  key={f.title}
                  className={
                    'flex items-start gap-4 rounded-xl border px-5 py-4 transition-colors ' +
                    (i === activeFeature ? 'border-gold bg-brand-light' : 'border-green-800')
                  }
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-brand">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <div className="font-semibold">{f.title}</div>
                    <div className="mt-1 text-sm text-green-100">{f.text}</div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <p className="hidden text-sm text-green-200 md:block">
          For verified students and staff of the university only
        </p>
      </section>

      <section className="flex flex-1 items-start justify-center px-4 py-6 md:w-1/2 md:items-center md:p-12">
        {children}
      </section>
    </div>
  )
}