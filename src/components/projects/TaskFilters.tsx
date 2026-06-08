'use client'
import { useState } from 'react'
import { TaskFilter } from '@/lib/taskFilters'

interface Props {
  onFilterChange: (filter: TaskFilter) => void
}

export function TaskFilters({ onFilterChange }: Props) {
  const [search, setSearch] = useState('')
  const [priority, setPriority] = useState<string[]>([])
  const [overdue, setOverdue] = useState(false)

  function togglePriority(p: string) {
    const updated = priority.includes(p) ? priority.filter((x) => x !== p) : [...priority, p]
    setPriority(updated)
    onFilterChange({ search, priority: updated, overdue })
  }

  function handleSearch(value: string) {
    setSearch(value)
    onFilterChange({ search: value, priority, overdue })
  }

  function handleOverdue(checked: boolean) {
    setOverdue(checked)
    onFilterChange({ search, priority, overdue: checked })
  }

  return (
    <div className="flex flex-wrap items-center gap-3 mb-4">
      <input
        value={search}
        onChange={(e) => handleSearch(e.target.value)}
        placeholder="Search tasks..."
        className="border rounded-xl px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48"
      />
      <div className="flex gap-1.5">
        {['high', 'medium', 'low'].map((p) => (
          <button
            key={p}
            onClick={() => togglePriority(p)}
            className={`px-2.5 py-1 rounded-full text-xs font-medium transition-colors capitalize ${
              priority.includes(p)
                ? p === 'high' ? 'bg-red-600 text-white' : p === 'medium' ? 'bg-yellow-500 text-white' : 'bg-gray-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {p}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-1.5 text-sm text-gray-600 cursor-pointer">
        <input type="checkbox" checked={overdue} onChange={(e) => handleOverdue(e.target.checked)} className="accent-red-600" />
        Overdue only
      </label>
    </div>
  )
}
