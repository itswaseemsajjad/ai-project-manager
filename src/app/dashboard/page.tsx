import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/signin')

  const memberships = await prisma.projectMember.findMany({
    where: { userId: session.user.id },
    include: {
      project: {
        include: {
          tasks: true,
          members: { include: { user: { select: { name: true } } } },
        },
      },
    },
  })

  const myTasks = await prisma.task.findMany({
    where: { assigneeId: session.user.id, status: { not: 'done' } },
    include: { project: { select: { name: true, color: true } } },
    orderBy: { dueDate: 'asc' },
    take: 5,
  })

  const projects = memberships.map((m) => m.project)
  const totalTasks = projects.reduce((s, p) => s + p.tasks.length, 0)
  const doneTasks = projects.reduce((s, p) => s + p.tasks.filter((t) => t.status === 'done').length, 0)
  const overdueTasks = projects.reduce((s, p) => s + p.tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length, 0)

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Welcome back, {session.user.name?.split(' ')[0]} 👋</h1>
          <p className="text-gray-500">Here&apos;s your project overview</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Projects', value: projects.length, icon: '📁', color: 'text-indigo-600' },
            { label: 'Total Tasks', value: totalTasks, icon: '✅', color: 'text-blue-600' },
            { label: 'Completed', value: doneTasks, icon: '🎯', color: 'text-green-600' },
            { label: 'Overdue', value: overdueTasks, icon: '⚠️', color: overdueTasks > 0 ? 'text-red-600' : 'text-gray-400' },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border">
              <p className="text-gray-500 text-xs mb-2">{stat.icon} {stat.label}</p>
              <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">My Projects</h2>
              <Link href="/projects/new" className="text-sm text-indigo-600 font-medium hover:text-indigo-700">+ New Project</Link>
            </div>
            <div className="space-y-3">
              {projects.length === 0 ? (
                <div className="bg-white rounded-xl border p-8 text-center">
                  <p className="text-gray-500 mb-4">No projects yet</p>
                  <Link href="/projects/new" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700">Create Project</Link>
                </div>
              ) : (
                projects.map((project) => {
                  const done = project.tasks.filter((t) => t.status === 'done').length
                  const pct = project.tasks.length > 0 ? Math.round((done / project.tasks.length) * 100) : 0
                  return (
                    <Link key={project.id} href={`/projects/${project.id}`} className="block bg-white rounded-xl border p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-3 h-3 rounded-full" style={{ background: project.color }} />
                        <span className="font-medium text-gray-900">{project.name}</span>
                        <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${project.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{project.status}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs text-gray-500">{pct}%</span>
                        <span className="text-xs text-gray-400">{done}/{project.tasks.length} tasks</span>
                      </div>
                    </Link>
                  )
                })
              )}
            </div>
          </div>

          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">My Tasks</h2>
            <div className="space-y-3">
              {myTasks.length === 0 ? (
                <div className="bg-white rounded-xl border p-8 text-center text-gray-500">No tasks assigned to you</div>
              ) : (
                myTasks.map((task) => (
                  <Link key={task.id} href={`/projects/${task.project.id}`} className="block bg-white rounded-xl border p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background: task.project.color }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 text-sm truncate">{task.title}</p>
                        <p className="text-xs text-gray-400">{task.project.name}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${task.priority === 'high' ? 'bg-red-100 text-red-700' : task.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>{task.priority}</span>
                        {task.dueDate && <span className="text-xs text-gray-400">{new Date(task.dueDate).toLocaleDateString()}</span>}
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
