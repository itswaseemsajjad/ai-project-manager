interface Task {
  id: string
  title: string
  status: string
  priority: string
  dueDate?: string | Date | null
  assigneeId?: string | null
  tags?: string
}

export interface TaskFilter {
  status?: string[]
  priority?: string[]
  assigneeId?: string
  overdue?: boolean
  search?: string
}

export function filterTasks(tasks: Task[], filter: TaskFilter): Task[] {
  return tasks.filter((task) => {
    if (filter.status && filter.status.length > 0 && !filter.status.includes(task.status)) return false
    if (filter.priority && filter.priority.length > 0 && !filter.priority.includes(task.priority)) return false
    if (filter.assigneeId && task.assigneeId !== filter.assigneeId) return false
    if (filter.overdue && !(task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done')) return false
    if (filter.search && !task.title.toLowerCase().includes(filter.search.toLowerCase())) return false
    return true
  })
}

export function sortTasks(tasks: Task[], sortBy: 'priority' | 'dueDate' | 'created' | 'title'): Task[] {
  const priorityOrder = { high: 0, medium: 1, low: 2 }
  return [...tasks].sort((a, b) => {
    switch (sortBy) {
      case 'priority':
        return (priorityOrder[a.priority as keyof typeof priorityOrder] || 1) - (priorityOrder[b.priority as keyof typeof priorityOrder] || 1)
      case 'dueDate':
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      case 'title':
        return a.title.localeCompare(b.title)
      default:
        return 0
    }
  })
}
