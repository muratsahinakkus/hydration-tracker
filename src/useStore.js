import { useState, useEffect } from 'react'

const STORAGE_KEY = 'hydration-tracker-v1'

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveState(people) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(people))
}

let nextId = Date.now()

export function useStore() {
  const [people, setPeople] = useState(loadState)

  useEffect(() => {
    saveState(people)
  }, [people])

  function addPerson(name) {
    const trimmed = name.trim()
    if (!trimmed) return
    setPeople(prev => [...prev, { id: nextId++, name: trimmed, water: 0, alcohol: 0 }])
  }

  function removePerson(id) {
    setPeople(prev => prev.filter(p => p.id !== id))
  }

  function renamePerson(id, name) {
    const trimmed = name.trim()
    if (!trimmed) return
    setPeople(prev => prev.map(p => p.id === id ? { ...p, name: trimmed } : p))
  }

  function increment(id, field) {
    setPeople(prev => prev.map(p => p.id === id ? { ...p, [field]: p[field] + 1 } : p))
  }

  function decrement(id, field) {
    setPeople(prev => prev.map(p => p.id === id ? { ...p, [field]: Math.max(0, p[field] - 1) } : p))
  }

  return { people, addPerson, removePerson, renamePerson, increment, decrement }
}

export function getRatio(person) {
  const { water, alcohol } = person
  if (alcohol === 0) return null          // no alcohol — safe
  if (water === 0) return Infinity        // alcohol but no water — most dangerous
  return alcohol / water
}

export function getStatus(person) {
  const ratio = getRatio(person)
  if (ratio === null) return 'neutral'    // no alcohol yet
  if (ratio === Infinity) return 'danger' // no water at all
  if (ratio <= 1) return 'green'
  if (ratio <= 2) return 'yellow'
  return 'red'
}

export function formatRatio(person) {
  const ratio = getRatio(person)
  if (ratio === null) return '—'
  if (ratio === Infinity) return '∞'
  return ratio.toFixed(2)
}
