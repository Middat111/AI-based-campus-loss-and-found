// All calls to the FastAPI backend go through this file.
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const TOKEN_KEY = 'clf_token'
const USER_KEY = 'clf_user'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function saveSession(token, user) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  } catch {
    /* storage blocked: user simply has to log in again later */
  }
}

export function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  } catch {
    /* ignore */
  }
}

// Turns whatever FastAPI sends back into one readable sentence.
function readableError(data, status) {
  const d = data && data.detail
  if (typeof d === 'string') return d
  if (Array.isArray(d) && d.length > 0) {
    const first = d[0]
    const field = Array.isArray(first.loc) ? first.loc[first.loc.length - 1] : ''
    const msg = String(first.msg || 'Invalid value').replace(/^Value error, /, '')
    return field && field !== 'body' ? `${field}: ${msg}` : msg
  }
  if (status === 401) return 'Session expired. Please sign in again.'
  return 'Something went wrong. Please try again.'
}

async function request(path, options = {}) {
  let res
  try {
    res = await fetch(API_URL + path, options)
  } catch {
    throw new Error('Cannot reach the server. Check your internet connection and that the backend is running.')
  }
  let data = null
  try {
    data = await res.json()
  } catch {
    /* response had no JSON body */
  }
  if (!res.ok) {
    const err = new Error(readableError(data, res.status))
    err.status = res.status
    throw err
  }
  return data
}

export function signup({ member_id, full_name, phone, password }) {
  return request('/auth/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ member_id, full_name, phone, password }),
  })
}

export function login(member_id, password) {
  // The backend uses the standard OAuth2 form (username + password)
  const body = new URLSearchParams()
  body.set('username', member_id)
  body.set('password', password)
  return request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  })
}

export function fetchMe() {
  return request('/auth/me', { headers: { Authorization: `Bearer ${getToken()}` } })
}