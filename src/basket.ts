import { useSyncExternalStore } from 'react'

// What is in the basket. Both the flavours and the Shop add to the same list, and a flavour is the same product wherever it is added from.
export type BasketItem = { id: string; name: string; price: number; bg: string[]; img: string; alt: string; qty: number }
export type Product = Pick<BasketItem, 'name' | 'price' | 'bg' | 'img' | 'alt'>

const MAX = 99
const keyOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-')

let items: BasketItem[] = []
const subs = new Set<() => void>()
const set = (next: BasketItem[]) => { items = next; subs.forEach(f => f()) }

export const basket = {
  add(p: Product, n = 1) {
    const id = keyOf(p.name)
    const have = items.find(i => i.id === id)
    if (have) set(items.map(i => (i.id === id ? { ...i, qty: Math.min(MAX, i.qty + n) } : i)))
    else set([...items, { id, name: p.name, price: p.price, bg: p.bg, img: p.img, alt: p.alt, qty: Math.min(MAX, n) }])
  },
  setQty(id: string, qty: number) { set(items.map(i => (i.id === id ? { ...i, qty: Math.max(1, Math.min(MAX, qty)) } : i))) },
  remove(id: string) { set(items.filter(i => i.id !== id)) },
}

export const useBasket = () => useSyncExternalStore(cb => { subs.add(cb); return () => { subs.delete(cb) } }, () => items)
export const qtyOf = (list: BasketItem[], name: string) => list.find(i => i.id === keyOf(name))?.qty ?? 0
