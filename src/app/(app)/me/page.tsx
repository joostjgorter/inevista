import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { ProfileHeader } from '@/components/profile/profile-header'
import { MomentCard } from '@/components/moments/moment-card'
import { EmptyState } from '@/components/common/empty-state'
import { Button } from '@/components/ui/button'
import { Settings, Download } from 'lucide-react'
import type { Moment } from '@/lib/types'

export const metadata = { title: 'My Profile' }

export default async function MePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single()

  if (!profile) redirect('/onboarding')

  const [followersResult, followingResult, momentsResult] = await Promise.all([
    supabase.from('follows').select('count').eq('following_user_id', user.id).single(),
    supabase.from('follows').select('count').eq('follower_user_id', user.id).single(),
    supabase.from('moments').select('count').eq('user_id', user.id).single(),
  ])

  const followersCount = (followersResult.data as unknown as { count: number })?.count ?? 0
  const followingCount = (followingResult.data as unknown as { count: number })?.count ?? 0
  const momentsCount = (momentsResult.data as unknown as { count: number })?.count ?? 0

  const { data: momentsData } = await supabase
    .from('moments')
    .select(`
      *,
      profile:profiles!moments_user_id_fkey(*),
      reactions_count:reactions(count),
      comments_count:comments(count)
    `)
    .eq('user_id', user.id)
    .order('occurred_at', { ascending: false })
    .limit(30)

  const moments: Moment[] = (momentsData ?? []).map((m) => ({
    ...m,
    reactions_count: (m.reactions_count as unknown as { count: number }[])[0]?.count ?? 0,
    comments_count: (m.comments_count as unknown as { count: number }[])[0]?.count ?? 0,
  }))

  return (
    <div className="feed-container py-6">
      <ProfileHeader
        profile={profile}
        currentUserId={user.id}
        followersCount={followersCount}
        followingCount={followingCount}
        momentsCount={momentsCount}
      />

      {/* Quick actions */}
      <div className="flex gap-2 mt-5">
        <Button variant="outline" size="sm" asChild className="flex-1">
          <Link href="/settings/account">
            <Settings className="h-4 w-4" />
            Edit profile
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild className="flex-1">
          <Link href="/settings/account#export">
            <Download className="h-4 w-4" />
            Export data
          </Link>
        </Button>
      </div>

      <div className="mt-6">
        {moments.length === 0 ? (
          <EmptyState
            icon="📓"
            title="Start logging your Moments"
            description="Every meal, every hypo, every win — log it here and learn from your patterns."
            action={{ label: 'Log your first Moment', href: '/moments/new' }}
          />
        ) : (
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              Your Moments
            </h2>
            {moments.map((moment) => (
              <MomentCard
                key={moment.id}
                moment={moment}
                currentUserId={user.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
