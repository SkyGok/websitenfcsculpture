// Takes the files customers send from the site and puts them in our Google Drive.
// Runs in Google Apps Script, not on the site: apps-script/README.md has the setup.
// It can only see the files it made itself (drive.file), never the rest of the Drive.
// Who gets an email for each file is the script property "notify", kept out of this public code.

const FOLDER_NAME = 'NFC Sculpture - Gelen dosyalar'
const KEEP_DAYS = 90 // as promised on the site's /gizlilik/ page
const MB = 1024 * 1024
const CHUNK = 4 * MB // the same as in src/upload.js; Drive wants a multiple of 256 KB
const KINDS = {
  model: { max: 60 * MB, extensions: ['stl', 'obj', '3mf', 'step', 'stp'] },
  logo: { max: 10 * MB, extensions: ['png', 'jpg', 'jpeg', 'jfif', 'webp', 'svg'] },
}
// Anyone can call this address, so a flood stops here. The site then asks for the file on WhatsApp.
const DAILY_FILES = 40 // two emails each stays under Google's 100 a day
const DAILY_BYTES = 1024 * MB
const KEEP_FREE = 3 * 1024 * MB // Gmail uses the same storage, so it must never fill up

// Run this once by hand. Running it again is harmless.
function setup() {
  ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL)
  const store = PropertiesService.getScriptProperties()
  if (!store.getProperty('notify')) throw new Error('Önce Proje ayarları > Komut dosyası özellikleri altına "notify" adıyla e-posta adreslerini ekleyin.')
  if (!folderReady()) {
    const folder = Drive.Files.create({ name: FOLDER_NAME, mimeType: 'application/vnd.google-apps.folder' })
    store.setProperty('folder', folder.id)
  }
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t))
  ScriptApp.newTrigger('removeOld').timeBased().everyDays(1).atHour(4).create()
  const link = `https://drive.google.com/drive/folders/${store.getProperty('folder')}`
  MailApp.sendEmail(store.getProperty('notify'), 'NFC Sculpture: dosya kutusu hazır', `Müşteri dosyaları bu klasöre gelecek:\n${link}`)
  console.log(`Hazır. Klasör: ${link}`)
}

function folderReady() {
  const id = PropertiesService.getScriptProperties().getProperty('folder')
  try {
    return !!id && !Drive.Files.get(id, { fields: 'trashed' }).trashed
  } catch {
    return false // deleted for good
  }
}

function doPost(event) {
  let answer
  try {
    const request = JSON.parse(event.postData.contents)
    answer = request.session ? addChunk(request) : start(request)
  } catch (error) {
    console.error(error)
    answer = { error: 'failed' }
  }
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON)
}

function start({ code, name, size, kind }) {
  const rule = Object.keys(KINDS).includes(kind) ? KINDS[kind] : null
  if (!rule || typeof name !== 'string' || !/^[A-Z0-9]{8}$/.test(code)) return { error: 'refused' }
  if (!Number.isInteger(size) || size < 1 || size > rule.max) return { error: 'refused' }
  if (!rule.extensions.includes(name.split('.').pop().toLowerCase())) return { error: 'refused' }
  if (!withinLimits(size, false)) return { error: 'full' }
  if (!folderReady()) throw new Error('The folder is gone: run setup again.')

  const safeName = name.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069/\\]/g, ' ').slice(-120)
  const response = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id', {
    method: 'post',
    contentType: 'application/json; charset=UTF-8',
    headers: {
      Authorization: `Bearer ${ScriptApp.getOAuthToken()}`,
      'X-Upload-Content-Type': 'application/octet-stream',
      'X-Upload-Content-Length': String(size),
    },
    payload: JSON.stringify({
      name: `${code} - ${safeName}`,
      parents: [PropertiesService.getScriptProperties().getProperty('folder')],
    }),
    muteHttpExceptions: true,
  })
  const headers = response.getHeaders()
  const url = headers.Location || headers.location
  if (response.getResponseCode() !== 200 || !url) throw new Error(`Drive: ${response.getResponseCode()} ${response.getContentText()}`)

  const session = Utilities.getUuid()
  keep(session, { url, size, code, kind })
  return { session, next: 0 }
}

// Passes one piece on to Drive. The answer says which byte Drive wants next, so a
// piece that was sent twice, or whose answer got lost, does no harm.
function addChunk({ session, from, data }) {
  const known = CacheService.getScriptCache().get(`s-${session}`)
  if (!known) return { error: 'expired' }
  const upload = JSON.parse(known)
  if (upload.done) return { done: true }
  const { url, size } = upload
  if (!Number.isInteger(from) || from < 0 || from >= size || from % (256 * 1024)) return { error: 'refused' }
  const length = Math.min(CHUNK, size - from)
  if (typeof data !== 'string' || data.length !== Math.ceil(length / 3) * 4) return { error: 'refused' }
  const bytes = Utilities.base64Decode(data)
  if (bytes.length !== length) return { error: 'refused' }
  // Counted once real data comes, so that opening and dropping uploads costs nothing.
  if (!upload.counted) {
    if (!withinLimits(size, true)) return { error: 'full' }
    upload.counted = true
    keep(session, upload)
  }

  let response = put(url, `bytes ${from}-${from + length - 1}/${size}`, bytes)
  if (![200, 201, 308].includes(response.getResponseCode())) response = put(url, `bytes */${size}`)
  const status = response.getResponseCode()
  if (status === 308) {
    const headers = response.getHeaders()
    const range = headers.Range || headers.range // bytes=0-4194303; missing when Drive has nothing yet
    keep(session, upload)
    return { next: range ? Number(range.split('-')[1]) + 1 : 0 }
  }
  if (status !== 200 && status !== 201) throw new Error(`Drive: ${status} ${response.getContentText()}`)
  keep(session, { ...upload, done: true })
  notify(upload, JSON.parse(response.getContentText()).id)
  return { done: true }
}

const put = (url, range, bytes) => UrlFetchApp.fetch(url, {
  method: 'put',
  contentType: 'application/octet-stream',
  headers: { 'Content-Range': range },
  payload: bytes || '',
  followRedirects: false,
  muteHttpExceptions: true,
})

const keep = (session, upload) =>
  CacheService.getScriptCache().put(`s-${session}`, JSON.stringify(upload), 21600)

// Whether a file still fits in today's limits. count: also add it to them.
function withinLimits(size, count) {
  const lock = LockService.getScriptLock()
  lock.waitLock(20000)
  try {
    const store = PropertiesService.getScriptProperties()
    const day = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd')
    const saved = JSON.parse(store.getProperty('today') || '{}')
    const today = saved.day === day ? saved : { day, files: 0, bytes: 0 }
    if (today.files >= DAILY_FILES || today.bytes + size > DAILY_BYTES) return false
    const { storageQuota } = Drive.About.get({ fields: 'storageQuota' })
    if (storageQuota.limit && storageQuota.limit - storageQuota.usage - size < KEEP_FREE) return false
    if (count) store.setProperty('today', JSON.stringify({ day, files: today.files + 1, bytes: today.bytes + size }))
    return true
  } finally {
    lock.releaseLock()
  }
}

// The file is already safe in Drive, so a failed email must not look like a failed upload.
// The file's name stays out of it: emails are not deleted after KEEP_DAYS, files are.
function notify({ code, size, kind }, id) {
  try {
    MailApp.sendEmail(PropertiesService.getScriptProperties().getProperty('notify'), `Yeni ${kind === 'logo' ? 'logo' : '3D dosya'}: ${code}`, [
      `Kod: ${code}, ${(size / MB).toFixed(1)} MB`,
      `https://drive.google.com/file/d/${id}/view`,
      '',
      'Müşteri siparişini WhatsApp’tan yollarsa mesajında aynı kod yazar.',
      `Dosya ${KEEP_DAYS} gün sonra çöp kutusuna gider. Sipariş olduysa bu klasörden başka bir klasöre taşıyın.`,
      'Tanımadığınız bir dosyayı yalnızca dilimleme programında açın.',
    ].join('\n'))
  } catch (error) {
    console.error(error)
  }
}

// Runs every night. Files moved to another folder are left alone.
function removeOld() {
  const folder = PropertiesService.getScriptProperties().getProperty('folder')
  const before = new Date(Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000).toISOString()
  const { files } = Drive.Files.list({
    q: `'${folder}' in parents and trashed = false and createdTime < '${before}'`,
    pageSize: 1000,
    fields: 'files(id)',
  })
  files.forEach(f => Drive.Files.update({ trashed: true }, f.id))
}
