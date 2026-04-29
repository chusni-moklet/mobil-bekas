'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, PlusSquare, User } from 'lucide-react'
import { cn } from '@/lib/utils'

export function BottomNav({ isAdmin }: { isAdmin?: boolean }) {
  const pathname = usePathname()

  const links = [
    { href: '/', label: 'Beranda', icon: Home },
    { href: '/katalog', label: 'Katalog', icon: Search },
    { href: '/dashboard', label: 'Jual', icon: PlusSquare },
  ]

  if (isAdmin) {
    links.push({ href: '/admin', label: 'Validasi', icon: User })
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-background border-t pb-safe">
      <div className="flex justify-around items-center h-16">
        {links.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || (href !== '/' && pathname.startsWith(href))
          
          return (
            <Link 
              key={href} 
              href={href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full space-y-1 text-xs transition-colors",
                isActive 
                  ? "text-emerald-600 font-medium" 
                  : "text-slate-500 hover:text-slate-900 dark:hover:text-slate-300"
              )}
            >
              <Icon className={cn("h-5 w-5", isActive && "fill-emerald-600/20")} />
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
