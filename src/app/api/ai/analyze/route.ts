import { NextResponse } from 'next/server'
import { openai } from '@/lib/openai'

export async function POST(req: Request) {
  const { projectName, tasks, deadline } = await req.json()

  const taskSummary = tasks.map((t: { status: string; title: string; priority: string }) => `- [${t.status}] ${t.title} (${t.priority} priority)`).join('\n')
  const doneCount = tasks.filter((t: { status: string }) => t.status === 'done').length
  const inProgressCount = tasks.filter((t: { status: string }) => t.status === 'in-progress').length
  const todoCount = tasks.filter((t: { status: string }) => t.status === 'todo').length

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: 'You are a project management expert. Analyze project status and provide concise insights. Be direct and actionable.',
      },
      {
        role: 'user',
        content: `Analyze project "${projectName}":
- ${doneCount} done, ${inProgressCount} in-progress, ${todoCount} todo
- Deadline: ${deadline || 'not set'}

Tasks:
${taskSummary}

Provide: 1) Health score (0-100), 2) Key risks (max 3), 3) Recommendations (max 3). Return JSON: {score: number, risks: string[], recommendations: string[]}`,
      },
    ],
    max_tokens: 400,
    response_format: { type: 'json_object' },
  })

  const parsed = JSON.parse(completion.choices[0].message.content || '{}')
  return NextResponse.json(parsed)
}
