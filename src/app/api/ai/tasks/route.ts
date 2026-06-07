import { NextResponse } from 'next/server'
import { openai } from '@/lib/openai'

export async function POST(req: Request) {
  const { prompt, projectName, existingTasks } = await req.json()

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a project management AI. Given a project description and existing tasks, generate a list of specific, actionable tasks. Return JSON array with objects having: title (string), description (string), priority ("high"|"medium"|"low"), estimatedDays (number).`,
      },
      {
        role: 'user',
        content: `Project: ${projectName}\nExisting tasks: ${existingTasks.map((t: { title: string }) => t.title).join(', ')}\n\nGenerate tasks for: ${prompt}\n\nReturn only valid JSON array.`,
      },
    ],
    max_tokens: 1000,
    response_format: { type: 'json_object' },
  })

  const content = completion.choices[0].message.content || '{}'
  const parsed = JSON.parse(content)
  const tasks = Array.isArray(parsed.tasks) ? parsed.tasks : Array.isArray(parsed) ? parsed : []

  return NextResponse.json({ tasks })
}
