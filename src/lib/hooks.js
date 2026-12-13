import { useEffect, useState } from 'react'
import { fetchCategories } from './data'

let cache = null
// The vendor categories (Photographers, Wedding Venues, ...), fetched once
export function useCategories() {
  const [cats, setCats] = useState(cache || [])
  useEffect(() => { if (!cache) fetchCategories().then((r) => { cache = r; setCats(r) }).catch(() => {}) }, [])
  return cats
}
