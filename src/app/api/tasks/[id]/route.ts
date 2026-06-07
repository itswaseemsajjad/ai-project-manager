import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const data = await req.json()
  const task = await prisma.task.update({
    where: { id: params.id },
    data: { ...data, dueDate: data.dueDate ? new Date(data.dueDate) : undefined },
    include: { assignee: { select: { id: true, name: true } } },
  })
  return NextResponse.json(task)
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  await prisma.task.delete({ where: { id: params.id } })
  return NextResponse.json({ ok: true })
}
