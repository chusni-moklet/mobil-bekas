'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LogIn, LogOut } from 'lucide-react'

export function AuthButton({ userEmail }: { userEmail: string | undefined }) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.refresh()
  }

  if (userEmail) {
    return (
      <div className="flex items-center gap-4">
        <span className="text-xs text-slate-500 hidden lg:block">{userEmail}</span>
        <button 
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-700 transition-colors"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>
    )
  }

  return (
    <Link 
      href="/login" 
      className="flex items-center gap-2 text-sm font-medium bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
    >
      <LogIn className="h-4 w-4" />
      <span>Masuk</span>
    </Link>
  )
}
