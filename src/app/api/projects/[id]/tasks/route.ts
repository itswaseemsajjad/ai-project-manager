import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { title, description, status, priority, dueDate, assigneeId } = await req.json()
  const task = await prisma.task.create({
    data: {
      projectId: params.id,
      title, description, status, priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      assigneeId: assigneeId || null,
    },
    include: { assignee: { select: { id: true, name: true } } },
  })
  return NextResponse.json(task)
}
