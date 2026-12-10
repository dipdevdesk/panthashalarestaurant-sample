import { useEffect, useState } from 'react'
import { restaurant, type Dish } from '../data/restaurant'

export type CartLine = { dishId: string; quantity: number }
export type Fulfilment = 'delivery' | 'pickup'
const CART_KEY = 'panthashala-cart-v1'

export function validWhatsAppNumber(value: string): boolean {
  return /^\d{8,15}$/.test(value)
}

export function cleanPhone(value: string): string {
  return value.replace(/[\s().-]/g, '')
}

export function validCustomerPhone(value: string): boolean {
  const cleaned = cleanPhone(value)
  return /^\+?[1-9]\d{6,14}$/.test(cleaned)
}

export function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

export function formatMoney(amount: number): string {
  if (!Number.isFinite(amount)) return 'Price unavailable'
  try { return new Intl.NumberFormat(restaurant.locale, { style: 'currency', currency: restaurant.currency, maximumFractionDigits: 2 }).format(amount) }
  catch { return `${amount.toFixed(2)} ${restaurant.currency}` }
}

export function safeHttpsUrl(value: string): string | null {
  try { const url = new URL(value.trim()); return url.protocol === 'https:' ? url.toString() : null }
  catch { return null }
}

export function hasValidCoordinates(): boolean {
  return restaurant.latitude !== null && restaurant.longitude !== null && Number.isFinite(restaurant.latitude) && Number.isFinite(restaurant.longitude) && restaurant.latitude >= -90 && restaurant.latitude <= 90 && restaurant.longitude >= -180 && restaurant.longitude <= 180
}

export function getValidMenu() {
  const seen = new Set<string>()
  return restaurant.menu.filter(dish => {
    if (!dish || typeof dish.id !== 'string' || !dish.id.trim() || seen.has(dish.id) || typeof dish.name !== 'string' || !dish.name.trim() || typeof dish.category !== 'string' || !dish.category.trim()) return false
    seen.add(dish.id)
    return true
  })
}

export function getDishPrice(dish: Dish): number | null {
  return typeof dish.price === 'number' && Number.isFinite(dish.price) && dish.price >= 0 ? dish.price : null
}

export function useRestaurantCart() {
  const [items, setItems] = useState<CartLine[]>(() => {
    try {
      const saved = window.localStorage.getItem(CART_KEY)
      const parsed: unknown = saved ? JSON.parse(saved) : []
      if (!Array.isArray(parsed)) return []
      return parsed.filter((line): line is CartLine => Boolean(line) && typeof line.dishId === 'string' && Number.isInteger(line.quantity) && line.quantity > 0).map(line => ({ ...line, quantity: Math.min(99, line.quantity) }))
    } catch {
      return []
    }
  })

  useEffect(() => {
    try { window.localStorage.setItem(CART_KEY, JSON.stringify(items)) }
    catch { /* Cart remains available in memory for this page session. */ }
  }, [items])

  const add = (dish: Dish) => {
    if (!dish.id || dish.available === false || getDishPrice(dish) === null) return
    setItems(current => {
      const found = current.find(line => line.dishId === dish.id)
      return found ? current.map(line => line.dishId === dish.id ? { ...line, quantity: Math.min(99, line.quantity + 1) } : line) : [...current, { dishId: dish.id, quantity: 1 }]
    })
  }
  const setQuantity = (dishId: string, quantity: number) => setItems(current => quantity <= 0 ? current.filter(line => line.dishId !== dishId) : current.map(line => line.dishId === dishId ? { ...line, quantity: Math.min(99, Math.floor(quantity)) } : line))
  const remove = (dishId: string) => setItems(current => current.filter(line => line.dishId !== dishId))
  const clear = () => setItems([])
  const validMenu = getValidMenu()
  const lines = items.map(line => ({ ...line, dish: validMenu.find(dish => dish.id === line.dishId) })).filter((line): line is CartLine & { dish: Dish } => Boolean(line.dish && getDishPrice(line.dish) !== null && line.dish.available !== false))
  const subtotal = lines.reduce((sum, line) => sum + (getDishPrice(line.dish) ?? 0) * line.quantity, 0)
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  return { items, lines, subtotal, count, add, setQuantity, remove, clear }
}

export function whatsappUrl(message: string): string | null {
  if (!validWhatsAppNumber(restaurant.whatsappNumber)) return null
  return `https://wa.me/${restaurant.whatsappNumber}?text=${encodeURIComponent(message)}`
}

export function mapsDirectionsUrl(): string | null {
  const customDirections = safeHttpsUrl(restaurant.googleMapsDirectionsUrl)
  const placeUrl = safeHttpsUrl(restaurant.googleMapsPlaceUrl)
  if (customDirections) return customDirections
  if (placeUrl) return placeUrl
  if (hasValidCoordinates()) {
    return `https://www.google.com/maps/dir/?api=1&destination=${restaurant.latitude},${restaurant.longitude}`
  }
  if (restaurant.address.trim()) return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(restaurant.address)}`
  return null
}

export function mapsEmbedUrl(): string | null {
  const customEmbed = safeHttpsUrl(restaurant.googleMapsEmbedUrl)
  if (customEmbed) return customEmbed
  if (hasValidCoordinates()) {
    return `https://www.google.com/maps?q=${restaurant.latitude},${restaurant.longitude}&output=embed`
  }
  if (restaurant.address.trim()) return `https://www.google.com/maps?q=${encodeURIComponent(restaurant.address)}&output=embed`
  return null
}

export function localDateString(date = new Date()): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}
