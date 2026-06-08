interface Task {
  status: string
  priority: string
  dueDate?: string | Date | null
  createdAt: string | Date
}

export interface ProjectStats {
  total: number
  done: number
  inProgress: number
  todo: number
  overdue: number
  completionRate: number
  highPriorityPending: number
  velocity: number
}

export function calculateProjectStats(tasks: Task[]): ProjectStats {
  const now = new Date()
  const done = tasks.filter((t) => t.status === 'done').length
  const inProgress = tasks.filter((t) => t.status === 'in-progress').length
  const todo = tasks.filter((t) => t.status === 'todo').length
  const overdue = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done').length
  const highPriorityPending = tasks.filter((t) => t.priority === 'high' && t.status !== 'done').length

  const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const completedLastWeek = tasks.filter((t) => t.status === 'done' && new Date(t.createdAt) >= lastWeek).length

  return {
    total: tasks.length,
    done,
    inProgress,
    todo,
    overdue,
    completionRate: tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0,
    highPriorityPending,
    velocity: completedLastWeek,
  }
}

export function getProjectHealthScore(stats: ProjectStats): number {
  let score = 100
  if (stats.overdue > 0) score -= Math.min(stats.overdue * 10, 40)
  if (stats.completionRate < 30) score -= 20
  if (stats.highPriorityPending > 3) score -= 15
  if (stats.inProgress === 0 && stats.todo > 0) score -= 10
  return Math.max(0, score)
}
