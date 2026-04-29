import Link from 'next/link'
import { Car, Menu, UserCircle } from 'lucide-react'
import { AuthButton } from './AuthButton'
import { createClient } from '@/lib/supabase/server'

export async function Navbar() {
  const supabase = await createClient()
  const { data: { session } } = await supabase.auth.getSession()

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center space-x-2">
            <Car className="h-6 w-6 text-emerald-600" />
            <span className="font-bold text-xl text-slate-900 dark:text-slate-50">Mokas Malang</span>
          </Link>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/katalog" className="text-sm font-medium hover:text-emerald-600 transition-colors">
            Katalog Mobil
          </Link>
          <Link href="/dashboard" className="text-sm font-medium hover:text-emerald-600 transition-colors">
            Jual Mobil
          </Link>
          
          {session?.user?.email === 'chusniarin12@gmail.com' && (
            <>
              <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
              <Link href="/admin" className="text-sm font-medium hover:text-emerald-600 transition-colors">
                Validasi Admin
              </Link>
            </>
          )}

          <AuthButton userEmail={session?.user?.email} />
        </div>

        {/* Mobile menu icon (optional if using BottomNav) */}
        <div className="md:hidden flex items-center gap-4">
          <AuthButton userEmail={session?.user?.email} />
        </div>
      </div>
    </nav>
  )
}
