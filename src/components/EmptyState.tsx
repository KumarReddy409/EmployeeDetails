export default function EmptyState({
  title,
  message,
  cta,
  onCta,
}: {
  title: string
  message?: string
  cta?: string
  onCta?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-10 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg bg-white/50 dark:bg-gray-800/40">
      <div className="text-lg font-semibold">{title}</div>
      {message ? <div className="mt-1 text-sm text-gray-500">{message}</div> : null}
      {cta && onCta ? (
        <button onClick={onCta} className="mt-4 px-3 py-2 rounded bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900">
          {cta}
        </button>
      ) : null}
    </div>
  )
}


