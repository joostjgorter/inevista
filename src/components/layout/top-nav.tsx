'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Bell, LogOut, Settings } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/lib/types'
import { generateAvatarUrl } from '@/lib/utils'

interface TopNavProps {
  profile?: Profile | null
}

export function TopNav({ profile }: TopNavProps) {
  const router = useRouter()
  const supabase = createClient()

  const initials = profile?.display_name
    ? profile.display_name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '?'

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="flex items-center justify-between px-4 py-3 max-w-lg mx-auto">
        {/* Logo */}
        <Link href="/home" className="flex items-center gap-2">
          <span className="text-xl">🩸</span>
          <span className="text-lg font-bold text-primary tracking-tight">Ostrava</span>
        </Link>

        {/* Right actions */}
        <div className="flex items-center gap-1">
          {/* Future: notifications - placeholder */}
          <Button variant="ghost" size="icon-sm" className="text-muted-foreground" disabled>
            <Bell className="h-5 w-5" />
          </Button>

          <Link href="/settings/account">
            <Button variant="ghost" size="icon-sm" className="text-muted-foreground">
              <Settings className="h-5 w-5" />
            </Button>
          </Link>

          <Link href="/me">
            <Avatar className="h-8 w-8 cursor-pointer ring-2 ring-transparent hover:ring-primary/30 transition-all">
              <AvatarImage
                src={profile?.avatar_url ?? generateAvatarUrl(profile?.username ?? 'user')}
                alt={profile?.display_name}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </Link>

          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground"
            onClick={handleSignOut}
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  )
}
