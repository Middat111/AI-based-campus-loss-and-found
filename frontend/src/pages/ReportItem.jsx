import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { AlertCircle, Camera, HandHeart, Loader2, MapPin, PackageSearch, Send, X } from 'lucide-react'
import AppLayout from '../components/AppLayout.jsx'
import { createItem, fetchLocations, uploadImage } from '../lib/api.js'
import { CATEGORIES } from '../lib/constants.js'
import { compressImage } from '../lib/image.js'
import { toLocalInputValue } from '../lib/format.js'

const inputClass = 'w-full rounded-lg border border-gray-400 bg-white px-4 text-base outline-none focus:ring-2 focus:ring-gold'

export default function ReportItem() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const kind = params.get('kind') === 'found' ? 'found' : 'lost'
  const fileInput = useRef(null)

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [color, setColor] = useState('')
  const [locationId, setLocationId] = useState('')
  const [locationText, setLocationText] = useState('')
  const [when, setWhen] = useState(toLocalInputValue())
  const [description, setDescription] = useState('')
  const [photo, setPhoto] = useState(null) // the (already shrunk) photo file
  const [preview, setPreview] = useState('')
  const [locations, setLocations] = useState([])
  const [error, setError] = useState('')
  const [step, setStep] = useState('') // '', 'photo', 'saving'

  useEffect(() => {
    fetchLocations().then(setLocations).catch(() => setLocations([]))
  }, [])

  useEffect(() => {
    return () => preview && URL.revokeObjectURL(preview)
  }, [preview])

  async function onPickPhoto(e) {
    const file = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!file) return
    setError('')
    try {
      const small = await compressImage(file)
      setPhoto(small)
      setPreview(URL.createObjectURL(small))
    } catch (err) {
      setError(err.message)
    }
  }

  function removePhoto() {
    setPhoto(null)
    setPreview('')
  }

  const busy = step !== ''
  const canSubmit = title.trim().length >= 3 && category !== '' && !busy

  async function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setError('')
    try {
      let image_url = null
      if (photo) {
        setStep('photo')
        image_url = await uploadImage(photo)
      }
      setStep('saving')
      const item = await createItem({
        kind,
        title: title.trim(),
        description: description.trim() || null,
        category,
        color: color.trim() || null,
        location_id: locationId ? Number(locationId) : null,
        location_text: locationText.trim() || null,
        event_time: when ? new Date(when).toISOString() : null,
        image_url,
      })
      navigate(`/items/${item.id}`, { state: { justReported: true } })
    } catch (err) {
      setError(err.message)
      setStep('')
    }
  }

  const lost = kind === 'lost'

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <h1 className="font-serif text-3xl font-bold">{lost ? 'Report a lost item' : 'Report a found item'}</h1>
        <p className="mt-2 text-muted">
          {lost ? 'The more details you give, the easier it is to match your item.' : 'Thank you for helping. Describe what you found and where you left it.'}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-white p-1.5 ring-1 ring-line" role="tablist" aria-label="Report type">
          {[
            { value: 'lost', label: 'I lost something', icon: PackageSearch },
            { value: 'found', label: 'I found something', icon: HandHeart },
          ].map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={kind === value}
              onClick={() => setParams({ kind: value })}
              className={'flex h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors ' + (kind === value ? 'bg-brand text-white' : 'text-muted hover:bg-ivory')}
            >
              <Icon size={18} aria-hidden="true" /> {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-6 rounded-2xl border border-line bg-white p-5 md:p-8">
          <div className="flex flex-col gap-2">
            <label htmlFor="title" className="text-sm font-semibold">What is it? *</label>
            <input id="title" type="text" maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Example: Black leather wallet" className={inputClass + ' h-12'} />
          </div>

          <fieldset className="flex flex-col gap-2">
            <legend className="text-sm font-semibold">Category *</legend>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={category === value}
                  onClick={() => setCategory(value)}
                  className={'flex min-h-14 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm font-semibold transition-colors ' +
                    (category === value ? 'border-brand bg-green-50 text-brand ring-2 ring-brand' : 'border-gray-300 text-ink hover:bg-ivory')}
                >
                  <Icon size={20} className="shrink-0" aria-hidden="true" /> {label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="color" className="text-sm font-semibold">Color <span className="font-normal text-muted">(optional)</span></label>
              <input id="color" type="text" maxLength={30} value={color} onChange={(e) => setColor(e.target.value)} placeholder="Example: Black" className={inputClass + ' h-12'} />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="when" className="text-sm font-semibold">{lost ? 'When did you lose it?' : 'When did you find it?'}</label>
              <input id="when" type="datetime-local" max={toLocalInputValue()} value={when} onChange={(e) => setWhen(e.target.value)} className={inputClass + ' h-12'} />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="location" className="flex items-center gap-1.5 text-sm font-semibold"><MapPin size={16} aria-hidden="true" /> {lost ? 'Where did you lose it?' : 'Where did you find it?'}</label>
            <select id="location" value={locationId} onChange={(e) => setLocationId(e.target.value)} className={inputClass + ' h-12'}>
              <option value="">Choose a place</option>
              {locations.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
            <input type="text" maxLength={150} value={locationText} onChange={(e) => setLocationText(e.target.value)} placeholder="More detail, for example: second floor, near the window" aria-label="More location detail" className={inputClass + ' h-12'} />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="description" className="text-sm font-semibold">Description <span className="font-normal text-muted">(optional)</span></label>
            <textarea id="description" rows={4} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Any marks, stickers, brand or what is inside" className={inputClass + ' py-3'} />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Photo <span className="font-normal text-muted">(optional, but it helps a lot)</span></span>
            <input ref={fileInput} type="file" accept="image/*" onChange={onPickPhoto} className="hidden" aria-label="Choose a photo" />
            {preview ? (
              <div className="relative overflow-hidden rounded-xl border border-line">
                <img src={preview} alt="Selected photo preview" className="max-h-72 w-full object-contain bg-ivory" />
                <button type="button" onClick={removePhoto} aria-label="Remove photo" className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-full bg-ink/80 text-white hover:bg-ink">
                  <X size={20} aria-hidden="true" />
                </button>
              </div>
            ) : (
              <button type="button" onClick={() => fileInput.current && fileInput.current.click()} className="flex h-36 flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-400 text-muted transition-colors hover:border-brand hover:text-brand">
                <Camera size={30} aria-hidden="true" />
                <span className="font-semibold">Take or choose a photo</span>
                <span className="text-xs">JPG or PNG</span>
              </button>
            )}
          </div>

          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-800">
              <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <button type="submit" disabled={!canSubmit} className="flex h-12 items-center justify-center gap-2 rounded-lg bg-brand text-base font-semibold text-white transition-colors hover:bg-brand-light disabled:cursor-not-allowed disabled:bg-gray-300 disabled:text-muted">
            {busy ? <Loader2 size={18} className="animate-spin" aria-hidden="true" /> : <Send size={18} aria-hidden="true" />}
            {step === 'photo' ? 'Uploading photo...' : step === 'saving' ? 'Saving report...' : canSubmit ? 'Submit report' : 'Add a title and category'}
          </button>
        </form>
      </div>
    </AppLayout>
  )
}