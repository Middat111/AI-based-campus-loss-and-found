// The server sends UTC times. If the "Z" is missing, add it so the browser reads UTC.
function parseTime(iso) {
  return new Date(/(Z|[+-]\d\d:?\d\d)$/.test(iso) ? iso : iso + 'Z')
}

export function timeAgo(iso) {
  if (!iso) return ''
  const diff = Date.now() - parseTime(iso).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const hours = Math.floor(min / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`
  return parseTime(iso).toLocaleDateString()
}

export function formatDateTime(iso) {
  if (!iso) return ''
  return parseTime(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })
}

// Value for <input type="datetime-local"> in the user's own time zone
export function toLocalInputValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}