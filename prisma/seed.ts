import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('password123', 10)

  const alice = await prisma.user.upsert({
    where: { email: 'alice@example.com' },
    update: {},
    create: { email: 'alice@example.com', password, name: 'Alice Chen' },
  })

  const bob = await prisma.user.upsert({
    where: { email: 'bob@example.com' },
    update: {},
    create: { email: 'bob@example.com', password, name: 'Bob Smith' },
  })

  const project = await prisma.project.create({
    data: {
      name: 'Product Launch Q1',
      description: 'Complete product launch including marketing, engineering, and design milestones.',
      color: '#3b82f6',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      members: { create: [{ userId: alice.id, role: 'owner' }, { userId: bob.id, role: 'member' }] },
      tasks: {
        create: [
          { title: 'Set up CI/CD pipeline', status: 'done', priority: 'high', assigneeId: bob.id },
          { title: 'Design system components', status: 'in-progress', priority: 'high', assigneeId: alice.id },
          { title: 'Write API documentation', status: 'todo', priority: 'medium' },
          { title: 'User acceptance testing', status: 'todo', priority: 'high', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) },
          { title: 'Performance optimization', status: 'todo', priority: 'low' },
        ],
      },
    },
  })

  console.log('Seeded:', project.name)
}

main().catch(console.error).finally(() => prisma.$disconnect())
