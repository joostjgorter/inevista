import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ProfileHeader } from '@/components/profile/profile-header'
import { MomentCard } from '@/components/moments/moment-card'
import { EmptyState } from '@/components/common/empty-state'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Moment } from '@/lib/types'

interface Props {
  params: Promise<{ username: string }>
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // Load profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username.toLowerCase())
    .single()

  if (!profile) notFound()

  // Access control: private account — only owner can view
  if (profile.account_visibility === 'private' && profile.user_id !== user?.id) {
    return (
      <div className="feed-container py-8">
        <ProfileHeader profile={profile} currentUserId={user?.id} />
        <div className="mt-8">
          <EmptyState
            icon="🔒"
            title="This account is private"
            description="Follow this user to see their Moments."
          />
        </div>
      </div>
    )
  }

  // Load stats
  const [followersResult, followingResult, momentsResult, isFollowingResult] = await Promise.all([
    supabase.from('follows').select('count').eq('following_user_id', profile.user_id).single(),
    supabase.from('follows').select('count').eq('follower_user_id', profile.user_id).single(),
    supabase.from('moments').select('count').eq('user_id', profile.user_id).single(),
    user
      ? supabase
          .from('follows')
          .select('id')
          .eq('follower_user_id', user.id)
          .eq('following_user_id', profile.user_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ])

  const followersCount = (followersResult.data as unknown as { count: number })?.count ?? 0
  const followingCount = (followingResult.data as unknown as { count: number })?.count ?? 0
  const momentsCount = (momentsResult.data as unknown as { count: number })?.count ?? 0
  const isFollowing = !!isFollowingResult.data

  // Load moments
  const isOwner = user?.id === profile.user_id
  const privacyFilter = isOwner
    ? ['Private', 'Friends', 'Community']
    : isFollowing
    ? ['Friends', 'Community']
    : ['Community']

  const { data: momentsData } = await supabase
    .from('moments')
    .select(`
      *,
      profile:profiles!moments_user_id_fkey(*),
      reactions_count:reactions(count),
      comments_count:comments(count)
    `)
    .eq('user_id', profile.user_id)
    .in('privacy_level', privacyFilter)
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
        currentUserId={user?.id}
        isFollowing={isFollowing}
        followersCount={followersCount}
        followingCount={followingCount}
        momentsCount={momentsCount}
      />

      <div className="mt-6">
        {moments.length === 0 ? (
          <EmptyState
            icon="📓"
            title={isOwner ? 'You haven't logged any Moments yet' : 'No public Moments yet'}
            description={isOwner ? 'Start by logging your first T1D moment.' : undefined}
            action={isOwner ? { label: 'Log your first Moment', href: '/moments/new' } : undefined}
          />
        ) : (
          <div className="space-y-4">
            {moments.map((moment) => (
              <MomentCard
                key={moment.id}
                moment={moment}
                currentUserId={user?.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
