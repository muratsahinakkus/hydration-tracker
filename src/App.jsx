import { useState } from 'react'
import { useStore, getRatio, getStatus } from './useStore'
import PersonCard from './PersonCard'
import './index.css'

const SORT_OPTIONS = [
  { key: 'name',    label: 'İsim' },
  { key: 'water',   label: 'Su' },
  { key: 'alcohol', label: 'Alkol' },
  { key: 'ratio',   label: 'Oran' },
]

function sortPeople(people, sortKey, sortDir) {
  return [...people].sort((a, b) => {
    let aVal, bVal
    if (sortKey === 'name') {
      aVal = a.name.toLowerCase()
      bVal = b.name.toLowerCase()
    } else if (sortKey === 'ratio') {
      // null (no alcohol) sorts as -Infinity so they go to bottom when desc
      const ra = getRatio(a)
      const rb = getRatio(b)
      aVal = ra === null ? -Infinity : ra === Infinity ? 1e9 : ra
      bVal = rb === null ? -Infinity : rb === Infinity ? 1e9 : rb
    } else {
      aVal = a[sortKey]
      bVal = b[sortKey]
    }
    if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
    if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
    return 0
  })
}

function AddPersonModal({ onAdd, onClose }) {
  const [name, setName] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    if (name.trim()) {
      onAdd(name)
      onClose()
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50 p-4"
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-xl">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Kişi Ekle</h2>
        <form onSubmit={handleSubmit}>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="İsim girin..."
            className="w-full border border-gray-300 rounded-xl px-4 py-3 text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-blue-400 mb-4"
          />
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold active:bg-gray-200"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 py-3 rounded-xl bg-blue-500 text-white font-semibold active:bg-blue-600 disabled:opacity-40"
            >
              Ekle
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function App() {
  const { people, addPerson, removePerson, renamePerson, increment, decrement } = useStore()
  const [showModal, setShowModal] = useState(false)
  const [sortKey, setSortKey] = useState('name')
  const [sortDir, setSortDir] = useState('asc')

  function handleSort(key) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  const sorted = sortPeople(people, sortKey, sortDir)

  const dangerCount = people.filter(p => getStatus(p) === 'danger').length
  const redCount    = people.filter(p => getStatus(p) === 'red').length

  return (
    <div className="min-h-screen bg-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">Etkinlik Takip</h1>
            <p className="text-xs text-gray-500">{people.length} kişi kayıtlı</p>
          </div>
          <div className="flex items-center gap-2">
            {dangerCount > 0 && (
              <span className="bg-red-900 text-white text-xs font-bold px-2 py-1 rounded-full">
                ⚠ {dangerCount}
              </span>
            )}
            {redCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                {redCount}
              </span>
            )}
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-500 text-white font-semibold px-4 py-2 rounded-xl text-sm active:bg-blue-600 shadow-sm"
            >
              + Ekle
            </button>
          </div>
        </div>
      </header>

      {/* Sort bar */}
      {people.length > 1 && (
        <div className="bg-white border-b border-gray-200 sticky top-[61px] z-30">
          <div className="max-w-2xl mx-auto px-4 py-2 flex gap-1 overflow-x-auto">
            <span className="text-xs text-gray-500 flex items-center pr-1 flex-shrink-0">Sırala:</span>
            {SORT_OPTIONS.map(opt => (
              <button
                key={opt.key}
                onClick={() => handleSort(opt.key)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                  sortKey === opt.key
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-600 active:bg-gray-200'
                }`}
              >
                {opt.label}
                {sortKey === opt.key && (
                  <span>{sortDir === 'asc' ? '↑' : '↓'}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 py-4 space-y-3">
        {people.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-5xl mb-4">🎉</div>
            <p className="text-gray-500 text-lg font-medium">Henüz kimse eklenmedi</p>
            <p className="text-gray-400 text-sm mt-1">Başlamak için "+ Ekle" butonuna bas</p>
          </div>
        ) : (
          sorted.map(person => (
            <PersonCard
              key={person.id}
              person={person}
              onRemove={removePerson}
              onRename={renamePerson}
              onIncrement={increment}
              onDecrement={decrement}
            />
          ))
        )}
      </main>

      {/* Legend */}
      {people.length > 0 && (
        <footer className="max-w-2xl mx-auto px-4 py-6">
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Oran Eşikleri (Alkol/Su)</p>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-gray-300 flex-shrink-0" />
                <span className="text-gray-600">Hiç alkol yok</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-green-400 flex-shrink-0" />
                <span className="text-gray-600">≤ 1.0 — Dengeli</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-yellow-400 flex-shrink-0" />
                <span className="text-gray-600">1.0 – 2.0 — Dikkat</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-red-500 flex-shrink-0" />
                <span className="text-gray-600">&gt; 2.0 — Yüksek Risk</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-red-900 flex-shrink-0" />
                <span className="text-gray-600">Su = 0, Alkol &gt; 0 — Tehlikeli ⚠</span>
              </div>
            </div>
          </div>
        </footer>
      )}

      {showModal && (
        <AddPersonModal onAdd={addPerson} onClose={() => setShowModal(false)} />
      )}
    </div>
  )
}
