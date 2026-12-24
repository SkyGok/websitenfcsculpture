// The cart: kept in this browser only, shared by the home page and the designer.
import { useSyncExternalStore } from 'react'
import { models, priceOf } from './tasarla/options'

const KEY = 'nfc-sepet-1'
const EMPTY = []
const listeners = new Set()
let items = null

const usable = item => item?.id && item.count > 0 && item.design && models.some(m => m.id === item.design.model)

function read() {
  if (!items) {
    try { items = JSON.parse(localStorage.getItem(KEY))?.filter(usable) ?? EMPTY } catch { items = EMPTY }
  }
  return items
}

function write(next) {
  items = next
  try { localStorage.setItem(KEY, JSON.stringify(next)) } catch { /* private mode: kept until the page closes */ }
  listeners.forEach(tell => tell())
}

function subscribe(tell) {
  const other = event => {
    if (event.key !== KEY) return
    items = null
    tell()
  }
  listeners.add(tell)
  window.addEventListener('storage', other)
  return () => {
    listeners.delete(tell)
    window.removeEventListener('storage', other)
  }
}

export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY)

// Adding the very same design again raises its count. fileCode is the upload's code (src/upload.js).
export function addToCart({ design, logoName, fileName, fileCode, picture }) {
  const same = read().find(i => i.logoName === logoName && i.fileName === fileName && (i.fileCode ?? '') === fileCode && JSON.stringify(i.design) === JSON.stringify(design))
  if (same) return setCount(same.id, same.count + 1)
  write([...read(), { id: `${Date.now()}`, design, logoName, fileName, fileCode, picture, count: 1 }])
}

export const setCount = (id, count) =>
  write(count < 1 ? read().filter(i => i.id !== id) : read().map(i => (i.id === id ? { ...i, count: Math.min(99, count) } : i)))

export const clearCart = () => write(EMPTY)

export const cartTotal = cart => cart.reduce((sum, i) => sum + (priceOf(i.design) ?? 0) * i.count, 0)
