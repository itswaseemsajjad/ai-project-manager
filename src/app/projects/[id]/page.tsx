import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { notFound, redirect } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { ProjectBoard } from '@/components/projects/ProjectBoard'
import { AIAssistant } from '@/components/projects/AIAssistant'

export default async function ProjectPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/auth/signin')

  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: {
      tasks: {
        include: { assignee: { select: { id: true, name: true } }, comments: { include: { user: { select: { name: true } } } } },
        orderBy: { createdAt: 'asc' },
      },
      members: { include: { user: { select: { id: true, name: true, email: true } } } },
    },
  })

  if (!project) notFound()

  const totalTasks = project.tasks.length
  const doneTasks = project.tasks.filter((t) => t.status === 'done').length
  const pct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-4 h-4 rounded-full" style={{ background: project.color }} />
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
            {project.description && <p className="text-gray-500 text-sm">{project.description}</p>}
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">{pct}% complete</p>
              <div className="w-32 h-2 bg-gray-200 rounded-full mt-1">
                <div className="h-full rounded-full bg-indigo-600" style={{ width: `${pct}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          <div className="xl:col-span-3">
            <ProjectBoard project={project} currentUserId={session.user.id} />
          </div>
          <div>
            <AIAssistant projectId={project.id} projectName={project.name} tasks={project.tasks.map((t) => ({ id: t.id, title: t.title, status: t.status, priority: t.priority }))} />
          </div>
        </div>
      </div>
    </div>
  )
}
