import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json([], { status: 401 })
  const memberships = await prisma.projectMember.findMany({
    where: { userId: session.user.id },
    include: { project: { include: { tasks: true, members: true } } },
  })
  return NextResponse.json(memberships.map((m) => m.project))
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { name, description, color, deadline } = await req.json()
  const project = await prisma.project.create({
    data: {
      name, description, color,
      deadline: deadline ? new Date(deadline) : null,
      members: { create: { userId: session.user.id, role: 'owner' } },
    },
  })
  return NextResponse.json(project)
}
