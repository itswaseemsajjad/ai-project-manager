'use client'
import { useState } from 'react'

interface Task { id: string; title: string; status: string; priority: string }

interface Props {
  projectId: string
  projectName: string
  tasks: Task[]
}

interface AITask {
  title: string; description: string; priority: string; estimatedDays: number
}

interface Analysis {
  score: number; risks: string[]; recommendations: string[]
}

export function AIAssistant({ projectId, projectName, tasks }: Props) {
  const [tab, setTab] = useState<'generate' | 'analyze'>('generate')
  const [prompt, setPrompt] = useState('')
  const [aiTasks, setAiTasks] = useState<AITask[]>([])
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)

  async function generateTasks() {
    setLoading(true)
    const res = await fetch('/api/ai/tasks', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, projectName, existingTasks: tasks }),
    })
    const data = await res.json()
    setAiTasks(data.tasks || [])
    setLoading(false)
  }

  async function addAllTasks() {
    setCreating(true)
    for (const task of aiTasks) {
      await fetch(`/api/projects/${projectId}/tasks`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: task.title, description: task.description, priority: task.priority, status: 'todo' }),
      })
    }
    setAiTasks([])
    setPrompt('')
    setCreating(false)
    window.location.reload()
  }

  async function analyzeProject() {
    setLoading(true)
    const res = await fetch('/api/ai/analyze', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ projectName, tasks, deadline: null }),
    })
    const data = await res.json()
    setAnalysis(data)
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
      <div className="flex border-b">
        {[{ id: 'generate', label: '🤖 Generate' }, { id: 'analyze', label: '📊 Analyze' }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id as 'generate' | 'analyze')} className={`flex-1 py-3 text-sm font-medium transition-colors ${tab === t.id ? 'bg-indigo-50 text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {tab === 'generate' && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">Describe what needs to be done and AI will create tasks for you.</p>
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} rows={3} placeholder="e.g. Set up user authentication with email verification and password reset..." className="w-full border rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none" />
            <button onClick={generateTasks} disabled={loading || !prompt.trim()} className="w-full bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
              {loading ? '🤖 Generating...' : '🤖 Generate Tasks'}
            </button>

            {aiTasks.length > 0 && (
              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-gray-700">{aiTasks.length} tasks generated:</p>
                  <button onClick={addAllTasks} disabled={creating} className="text-xs bg-green-600 text-white px-3 py-1 rounded-lg hover:bg-green-700 disabled:opacity-50">
                    {creating ? 'Adding...' : 'Add All'}
                  </button>
                </div>
                {aiTasks.map((t, i) => (
                  <div key={i} className="bg-gray-50 rounded-lg p-2.5">
                    <p className="text-xs font-medium text-gray-900">{t.title}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${t.priority === 'high' ? 'bg-red-100 text-red-700' : t.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>{t.priority}</span>
                      <span className="text-xs text-gray-400">~{t.estimatedDays}d</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'analyze' && (
          <div className="space-y-3">
            <p className="text-xs text-gray-500">Get AI insights about your project health and risks.</p>
            <button onClick={analyzeProject} disabled={loading} className="w-full bg-indigo-600 text-white py-2.5 rounded-xl text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
              {loading ? '📊 Analyzing...' : '📊 Analyze Project'}
            </button>

            {analysis && (
              <div className="space-y-3">
                <div className="text-center">
                  <div className={`text-4xl font-bold ${analysis.score >= 70 ? 'text-green-600' : analysis.score >= 40 ? 'text-yellow-600' : 'text-red-600'}`}>{analysis.score}</div>
                  <p className="text-xs text-gray-500">Health Score</p>
                  <div className="h-2 bg-gray-100 rounded-full mt-2 overflow-hidden">
                    <div className={`h-full rounded-full ${analysis.score >= 70 ? 'bg-green-500' : analysis.score >= 40 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${analysis.score}%` }} />
                  </div>
                </div>

                {analysis.risks?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-red-600 mb-1">⚠️ Risks</p>
                    {analysis.risks.map((r, i) => <p key={i} className="text-xs text-gray-600 mb-1">• {r}</p>)}
                  </div>
                )}

                {analysis.recommendations?.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-indigo-600 mb-1">💡 Recommendations</p>
                    {analysis.recommendations.map((r, i) => <p key={i} className="text-xs text-gray-600 mb-1">• {r}</p>)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
