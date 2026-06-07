'use client'
import { useState } from 'react'
import { TaskCard } from './TaskCard'
import { NewTaskModal } from './NewTaskModal'

const columns = [
  { id: 'todo', label: 'To Do', color: 'bg-gray-100' },
  { id: 'in-progress', label: 'In Progress', color: 'bg-blue-50' },
  { id: 'review', label: 'In Review', color: 'bg-yellow-50' },
  { id: 'done', label: 'Done', color: 'bg-green-50' },
]

interface Task {
  id: string; title: string; description: string; status: string; priority: string
  dueDate: Date | string | null; assignee: { id: string; name: string } | null
}

interface Props {
  project: { id: string; members: { user: { id: string; name: string } }[]; tasks?: Task[] }
  currentUserId: string
}

export function ProjectBoard({ project }: Props) {
  const [tasks, setTasks] = useState<Task[]>((project as { id: string; members: { user: { id: string; name: string } }[]; tasks?: Task[] } & { tasks: Task[] }).tasks || [])
  const [showModal, setShowModal] = useState<string | null>(null)

  async function updateTaskStatus(taskId: string, newStatus: string) {
    await fetch(`/api/tasks/${taskId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: newStatus }) })
    setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, status: newStatus } : t))
  }

  async function deleteTask(taskId: string) {
    await fetch(`/api/tasks/${taskId}`, { method: 'DELETE' })
    setTasks((prev) => prev.filter((t) => t.id !== taskId))
  }

  function onTaskCreated(task: Task) {
    setTasks((prev) => [...prev, task])
    setShowModal(null)
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id)
          return (
            <div key={col.id} className={`${col.color} rounded-xl p-3`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-700">{col.label}</span>
                <span className="bg-white text-gray-500 text-xs px-2 py-0.5 rounded-full">{colTasks.length}</span>
              </div>
              <div className="space-y-2 min-h-24">
                {colTasks.map((task) => (
                  <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} onDelete={deleteTask} />
                ))}
              </div>
              <button onClick={() => setShowModal(col.id)} className="mt-2 w-full text-left text-xs text-gray-400 hover:text-gray-600 py-1 px-2 rounded hover:bg-white/50 transition-colors">
                + Add task
              </button>
            </div>
          )
        })}
      </div>

      {showModal && (
        <NewTaskModal
          projectId={project.id}
          defaultStatus={showModal}
          members={project.members.map((m) => m.user)}
          onClose={() => setShowModal(null)}
          onCreated={onTaskCreated}
        />
      )}
    </>
  )
}
