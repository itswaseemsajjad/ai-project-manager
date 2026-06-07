import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  if (session) redirect('/dashboard')

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <span className="bg-indigo-100 text-indigo-700 text-sm font-medium px-4 py-1.5 rounded-full">AI-Powered</span>
        <h1 className="text-5xl font-bold text-gray-900 mt-6 mb-6">
          Project Management <span className="text-indigo-600">Reimagined</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          Create tasks with natural language, get AI-powered deadline predictions, and keep your team aligned — all in one platform.
        </p>
        <div className="flex gap-4 justify-center mb-16">
          <Link href="/auth/register" className="bg-indigo-600 text-white font-semibold px-8 py-3 rounded-full hover:bg-indigo-700 shadow-lg">Get Started Free</Link>
          <Link href="/auth/signin" className="border border-gray-300 text-gray-700 font-semibold px-8 py-3 rounded-full hover:bg-gray-50">Sign In</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '🤖', title: 'AI Task Creation', desc: 'Describe what needs to be done in plain English — AI breaks it into actionable tasks' },
            { icon: '📊', title: 'Smart Prioritization', desc: 'AI analyzes your backlog and suggests optimal task ordering based on deadlines and dependencies' },
            { icon: '🎯', title: 'Project Health Score', desc: 'Real-time analysis of project velocity, blockers, and completion probability' },
          ].map((f) => (
            <div key={f.title} className="bg-white rounded-2xl p-6 shadow-sm border">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
