import { useState } from 'react'
import { getStatus, formatRatio } from './useStore'

const STATUS_STYLES = {
  neutral: 'bg-white border-gray-200',
  green:   'bg-green-50 border-green-400',
  yellow:  'bg-yellow-50 border-yellow-400',
  red:     'bg-red-50 border-red-400',
  danger:  'bg-red-900 border-red-700',
}

const STATUS_BADGE = {
  neutral: null,
  green:   { text: 'Dengeli',    cls: 'bg-green-100 text-green-800' },
  yellow:  { text: 'Dikkat',     cls: 'bg-yellow-100 text-yellow-800' },
  red:     { text: 'Yüksek Risk', cls: 'bg-red-100 text-red-800' },
  danger:  { text: '⚠ TEHLİKELİ', cls: 'bg-red-800 text-white font-bold' },
}

const RATIO_COLOR = {
  neutral: 'text-gray-500',
  green:   'text-green-700',
  yellow:  'text-yellow-700',
  red:     'text-red-700',
  danger:  'text-white',
}

const NAME_COLOR = {
  neutral: 'text-gray-800',
  green:   'text-gray-800',
  yellow:  'text-gray-800',
  red:     'text-gray-800',
  danger:  'text-white',
}

function Counter({ label, value, onInc, onDec, status }) {
  const isDanger = status === 'danger'
  const btnBase = `w-9 h-9 rounded-full text-xl font-bold flex items-center justify-center select-none active:scale-95 transition-transform`
  const decBtn = isDanger
    ? 'bg-red-700 text-white'
    : 'bg-gray-100 text-gray-700 active:bg-gray-200'
  const incBtn = isDanger
    ? 'bg-red-700 text-white'
    : 'bg-gray-100 text-gray-700 active:bg-gray-200'
  const valueColor = isDanger ? 'text-white' : 'text-gray-900'

  return (
    <div className="flex flex-col items-center gap-1">
      <span className={`text-xs font-medium uppercase tracking-wide ${isDanger ? 'text-red-200' : 'text-gray-500'}`}>
        {label}
      </span>
      <div className="flex items-center gap-2">
        <button
          onClick={onDec}
          disabled={value === 0}
          className={`${btnBase} ${decBtn} disabled:opacity-30`}
          aria-label={`${label} azalt`}
        >
          −
        </button>
        <span className={`w-8 text-center text-xl font-bold tabular-nums ${valueColor}`}>
          {value}
        </span>
        <button
          onClick={onInc}
          className={`${btnBase} ${incBtn}`}
          aria-label={`${label} artır`}
        >
          +
        </button>
      </div>
    </div>
  )
}

export default function PersonCard({ person, onRemove, onRename, onIncrement, onDecrement }) {
  const [editing, setEditing] = useState(false)
  const [nameInput, setNameInput] = useState(person.name)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const status = getStatus(person)
  const cardCls = STATUS_STYLES[status]
  const badge = STATUS_BADGE[status]

  function submitRename(e) {
    e.preventDefault()
    if (nameInput.trim()) {
      onRename(person.id, nameInput)
      setEditing(false)
    }
  }

  return (
    <div className={`rounded-2xl border-2 p-4 shadow-sm transition-colors duration-500 ${cardCls}`}>
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          {editing ? (
            <form onSubmit={submitRename} className="flex gap-2">
              <input
                autoFocus
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                className="flex-1 min-w-0 border border-gray-300 rounded-lg px-2 py-1 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
              <button
                type="submit"
                className="px-3 py-1 bg-blue-500 text-white text-sm rounded-lg active:bg-blue-600"
              >
                Kaydet
              </button>
              <button
                type="button"
                onClick={() => { setEditing(false); setNameInput(person.name) }}
                className="px-3 py-1 bg-gray-200 text-gray-700 text-sm rounded-lg active:bg-gray-300"
              >
                İptal
              </button>
            </form>
          ) : (
            <div className="flex items-center gap-2">
              <span className={`text-lg font-bold truncate ${NAME_COLOR[status]}`}>
                {person.name}
              </span>
              <button
                onClick={() => { setEditing(true); setNameInput(person.name) }}
                className="text-gray-400 hover:text-gray-600 flex-shrink-0"
                aria-label="İsim düzenle"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M15.232 5.232l3.536 3.536M9 11l6.536-6.536a2 2 0 012.828 2.828L11.828 13.828A2 2 0 0110 14.414V16h1.586a2 2 0 001.414-.586l6.5-6.5" />
                </svg>
              </button>
            </div>
          )}
        </div>

        {/* Delete */}
        <div className="flex-shrink-0">
          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <span className={`text-xs ${status === 'danger' ? 'text-red-200' : 'text-gray-500'}`}>Emin misin?</span>
              <button
                onClick={() => onRemove(person.id)}
                className="px-2 py-1 bg-red-500 text-white text-xs rounded-lg"
              >
                Sil
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="px-2 py-1 bg-gray-200 text-gray-700 text-xs rounded-lg"
              >
                Hayır
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className={`p-1.5 rounded-lg ${status === 'danger' ? 'text-red-300 hover:text-white' : 'text-gray-400 hover:text-red-500'}`}
              aria-label="Kişiyi sil"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M1 7h22M8 7V4a1 1 0 011-1h6a1 1 0 011 1v3" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Counters */}
      <div className="flex items-center justify-around">
        <Counter
          label="💧 Su"
          value={person.water}
          onInc={() => onIncrement(person.id, 'water')}
          onDec={() => onDecrement(person.id, 'water')}
          status={status}
        />

        {/* Ratio */}
        <div className="flex flex-col items-center gap-1">
          <span className={`text-xs font-medium uppercase tracking-wide ${status === 'danger' ? 'text-red-200' : 'text-gray-500'}`}>
            Oran
          </span>
          <span className={`text-2xl font-bold tabular-nums ${RATIO_COLOR[status]}`}>
            {formatRatio(person)}
          </span>
          {badge && (
            <span className={`text-xs px-2 py-0.5 rounded-full ${badge.cls}`}>
              {badge.text}
            </span>
          )}
        </div>

        <Counter
          label="🍺 Alkol"
          value={person.alcohol}
          onInc={() => onIncrement(person.id, 'alcohol')}
          onDec={() => onDecrement(person.id, 'alcohol')}
          status={status}
        />
      </div>
    </div>
  )
}
