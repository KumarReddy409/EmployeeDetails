import { useEffect, useMemo, useRef, useState } from 'react'
import { sbListenEmployees as listenEmployees } from '../services/supabase'
import type { Employee } from '../types'

interface BaseProps {
  placeholder?: string
  disabled?: boolean
  className?: string
}

interface SingleProps extends BaseProps {
  value: string
  onChange: (id: string) => void
  values?: undefined
  onChangeValues?: undefined
}

interface MultiProps extends BaseProps {
  value?: undefined
  onChange?: undefined
  values: string[]
  onChangeValues: (ids: string[]) => void
}

type Props = SingleProps | MultiProps

export default function SearchableEmployeeSelect(props: Props) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const rootRef = useRef<HTMLDivElement | null>(null)

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!open) return
    function onDocMouseDown(e: MouseEvent) {
      const el = rootRef.current
      if (!el) return
      if (e.target instanceof Node && !el.contains(e.target)) {
        setOpen(false)
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onDocMouseDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    const unsub = listenEmployees(setEmployees)
    return () => unsub()
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return employees
    return employees.filter(e =>
      e.name.toLowerCase().includes(q) || (e.email ?? '').toLowerCase().includes(q)
    )
  }, [query, employees])

  function toggle(id: string) {
    if ('values' in props) {
      const exists = props.values.includes(id)
      const next = exists ? props.values.filter(x => x !== id) : [...props.values, id]
      props.onChangeValues(next)
    } else {
      props.onChange(id)
      setOpen(false)
    }
  }

  const labelSingle = useMemo(() => {
    if (!('value' in props)) return ''
    const e = employees.find(x => x.id === props.value)
    return e ? `${e.name}${e.email ? ` • ${e.email}` : ''}` : ''
  }, [employees, props])

  const labelsMulti = useMemo(() => {
    if (!('values' in props)) return [] as {id: string; name: string}[]
    return props.values.map(id => {
      const e = employees.find(x => x.id === id)
      return { id, name: e ? e.name : 'Unknown' }
    })
  }, [employees, props])

  return (
    <div ref={rootRef} className={`relative ${props.className ?? ''}`}>
      <div className="flex flex-wrap gap-1 items-center">
        {'values' in props && labelsMulti.length > 0 && labelsMulti.map(chip => (
          <span key={chip.id} className="px-2 py-1 rounded-full text-xs bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300">
            {chip.name}
          </span>
        ))}
        <input
          onFocus={() => setOpen(true)}
          value={query}
          onChange={e=>setQuery(e.target.value)}
          placeholder={('value' in props && labelSingle) ? labelSingle : (props.placeholder ?? 'Search employee')}
          disabled={props.disabled}
          className="flex-1 min-w-[180px] px-3 py-2 rounded border border-gray-300 dark:border-gray-700 bg-transparent"
        />
      </div>
      {open && (
        <div className="absolute z-10 mt-1 w-full max-h-64 overflow-auto rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow">
          {filtered.length === 0 ? (
            <div className="p-2 text-sm text-gray-500">No results</div>
          ) : filtered.map(e => {
            const selected = 'values' in props ? props.values.includes(e.id) : props.value === e.id
            return (
              <button
                type="button"
                key={e.id}
                onClick={()=>toggle(e.id)}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 ${selected ? 'bg-violet-50 dark:bg-violet-900/20' : ''}`}
              >
                <div className="font-medium">{e.name}</div>
                <div className="text-xs text-gray-500">{e.email ?? ''}</div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
