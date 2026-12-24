// Sends the customer's file to our Google Drive, through the script in apps-script/.
// Each file has a code, which is also in the WhatsApp order, so the two can be matched.
import { useSyncExternalStore } from 'react'
import { UPLOAD_URL } from './upload-config'

const SENT = 'nfc-dosyalar-1'
const CHUNK = 4 * 1024 * 1024 // the same as in apps-script/Code.gs
const TRIES = 3
const REMEMBER = 60 * 24 * 60 * 60 * 1000 // ms; Drive drops files after 90 days (KEEP_DAYS)
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789' // no 0/O or 1/I

export const canUpload = !!UPLOAD_URL

const codes = new Map() // the same file keeps its code
const files = new Map() // code -> { file, kind }, until the page closes
const listeners = new Set()
const NOTHING = {}
let states = null // code -> { state: 'sending' | 'sent' | 'failed', progress, final }

const savedFiles = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(SENT))
    return Array.isArray(saved) ? saved.filter(f => f?.code && Date.now() - f.at < REMEMBER) : []
  } catch { return [] }
}
const withSaved = known => ({ ...known, ...Object.fromEntries(savedFiles().map(f => [f.code, { state: 'sent' }])) })
const read = () => (states ??= withSaved())

function change(code, state) {
  states = { ...read(), [code]: state }
  if (state.state === 'sent') {
    try { localStorage.setItem(SENT, JSON.stringify([...savedFiles(), { code, at: Date.now() }].slice(-50))) } catch { /* private mode */ }
  }
  listeners.forEach(tell => tell())
}

function subscribe(tell) {
  const other = event => {
    if (event.key !== SENT) return
    states = withSaved(states)
    tell()
  }
  listeners.add(tell)
  window.addEventListener('storage', other)
  return () => {
    listeners.delete(tell)
    window.removeEventListener('storage', other)
  }
}

export const useUploads = () => useSyncExternalStore(subscribe, read, () => NOTHING)

const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), n => LETTERS[n % LETTERS.length]).join('')

const base64 = blob => new Promise((resolve, reject) => {
  const reader = new FileReader()
  reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(',') + 1))
  reader.onerror = () => reject(reader.error)
  reader.readAsDataURL(blob)
})

// A plain text body, because Apps Script cannot answer the browser's CORS preflight.
async function ask(body) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(UPLOAD_URL, { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(180_000) })
      const answer = await response.json()
      if (answer.error !== 'failed') return answer
      throw new Error('the script failed')
    } catch (error) {
      if (attempt === TRIES) throw error
      await new Promise(resolve => setTimeout(resolve, attempt * 1500))
    }
  }
}

async function send(code) {
  const { file, kind } = files.get(code)
  change(code, { state: 'sending', progress: 0 })
  try {
    let answer = await ask({ code, kind, name: file.name, size: file.size })
    const { session } = answer
    // More rounds than pieces means that Drive is not moving on.
    for (let left = Math.ceil(file.size / CHUNK) + TRIES; !answer.done; left--) {
      if (['refused', 'full'].includes(answer.error)) return change(code, { state: 'failed', final: true })
      if (answer.error || !left) throw new Error(answer.error ?? 'stuck')
      const from = answer.next
      change(code, { state: 'sending', progress: from / file.size })
      answer = await ask({ session, from, data: await base64(file.slice(from, from + CHUNK)) })
    }
    change(code, { state: 'sent' })
  } catch (error) {
    console.warn(error)
    change(code, { state: 'failed' })
  }
}

// Starts sending, and gives the file's code at once. kind: 'model' or 'logo'
export function uploadFile(file, kind) {
  if (!canUpload || !file) return ''
  const same = [kind, file.name, file.size, file.lastModified].join('/')
  const code = codes.get(same) ?? newCode()
  codes.set(same, code)
  files.set(code, { file, kind })
  if (!['sending', 'sent'].includes(read()[code]?.state)) send(code)
  return code
}

export const canRetry = code => files.has(code) && !read()[code]?.final
export const retryUpload = code => { if (read()[code]?.state === 'failed') send(code) }

if (canUpload && typeof window !== 'undefined') {
  window.addEventListener('beforeunload', event => {
    if (Object.values(read()).some(s => s.state === 'sending')) event.preventDefault()
  })
}
