'use client'
import { useState } from 'react'

const priorityColors: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-gray-100 text-gray-600',
}

const statuses = ['todo', 'in-progress', 'review', 'done']

interface Task {
  id: string; title: string; description: string; status: string; priority: string
  dueDate: Date | string | null; assignee: { id: string; name: string } | null
}

interface Props {
  task: Task
  onStatusChange: (id: string, status: string) => void
  onDelete: (id: string) => void
}

export function TaskCard({ task, onStatusChange, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false)
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'

  return (
    <div className="bg-white rounded-xl border shadow-sm p-3 cursor-pointer hover:shadow-md transition-shadow" onClick={() => setExpanded(!expanded)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-gray-900 leading-snug">{task.title}</p>
        <span className={`text-xs px-1.5 py-0.5 rounded font-medium shrink-0 ${priorityColors[task.priority]}`}>{task.priority[0].toUpperCase()}</span>
      </div>

      {expanded && (
        <div className="mt-3 space-y-3" onClick={(e) => e.stopPropagation()}>
          {task.description && <p className="text-xs text-gray-500">{task.description}</p>}
          <div className="flex items-center gap-2">
            <select value={task.status} onChange={(e) => onStatusChange(task.id, e.target.value)} className="text-xs border rounded px-2 py-1 flex-1 focus:outline-none focus:ring-1 focus:ring-indigo-500">
              {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <button onClick={() => onDelete(task.id)} className="text-xs text-red-400 hover:text-red-600">Delete</button>
          </div>
          {task.assignee && <p className="text-xs text-gray-400">👤 {task.assignee.name}</p>}
          {task.dueDate && <p className={`text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-gray-400'}`}>📅 {new Date(task.dueDate).toLocaleDateString()}{isOverdue ? ' (overdue)' : ''}</p>}
        </div>
      )}
    </div>
  )
}
