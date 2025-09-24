import { useEffect, useRef } from 'react'

interface Props {
  value: string
  onChange: (val: string) => void
  className?: string
  placeholder?: string
  disabled?: boolean
}

export default function DatePicker({ value, onChange, className, placeholder, disabled }: Props) {
  const ref = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    const el = ref.current
    const win: any = window as any
    if (!el) return
    if (win && typeof win.flatpickr === 'function') {
      const fp = win.flatpickr(el, {
        dateFormat: 'Y-m-d',
        defaultDate: value || undefined,
        allowInput: true,
        onChange: (selected: Date[]) => {
          if (selected && selected[0]) {
            const d = selected[0]
            const yyyy = d.getFullYear()
            const mm = String(d.getMonth() + 1).padStart(2, '0')
            const dd = String(d.getDate()).padStart(2, '0')
            onChange(`${yyyy}-${mm}-${dd}`)
          }
        },
      })
      return () => { fp?.destroy?.() }
    }
  }, [])

  // Keep input value in sync if it's externally changed
  useEffect(() => {
    const el = ref.current as any
    if (el && el._flatpickr) {
      el._flatpickr.setDate(value || null, true)
    }
  }, [value])

  // Fallback to native date input if flatpickr is not loaded
  const win: any = window as any
  const hasFlatpickr = win && typeof win.flatpickr === 'function'
  if (!hasFlatpickr) {
    return (
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`form-control bg-transparent ${className ?? ''}`}
        placeholder={placeholder}
        disabled={disabled}
      />
    )
  }

  return (
    <input
      ref={ref}
      type="text"
      defaultValue={value}
      onChange={(e) => onChange((e.target as HTMLInputElement).value)}
      className={`form-control bg-transparent ${className ?? ''}`}
      placeholder={placeholder}
      disabled={disabled}
    />
  )
}
