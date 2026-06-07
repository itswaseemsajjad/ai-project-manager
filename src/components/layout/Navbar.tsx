'use client'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'

export function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-xl font-bold text-indigo-600">📋 ProjectAI</Link>
          {session && (
            <>
              <Link href="/dashboard" className={`text-sm font-medium ${pathname === '/dashboard' ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600'}`}>Dashboard</Link>
              <Link href="/projects/new" className={`text-sm font-medium ${pathname === '/projects/new' ? 'text-indigo-600' : 'text-gray-600 hover:text-indigo-600'}`}>New Project</Link>
            </>
          )}
        </div>
        <div className="flex items-center gap-4">
          {session ? (
            <>
              <span className="text-sm text-gray-500">{session.user.name}</span>
              <button onClick={() => signOut()} className="text-sm text-gray-500 hover:text-red-500">Sign Out</button>
            </>
          ) : (
            <Link href="/auth/signin" className="bg-indigo-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-indigo-700">Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  )
}
