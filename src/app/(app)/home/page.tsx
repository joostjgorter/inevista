import { createClient } from '@/lib/supabase/server'
import { MomentCard } from '@/components/moments/moment-card'
import { EmptyState } from '@/components/common/empty-state'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Moment } from '@/lib/types'

export const metadata = { title: 'Home' }

async function getCommunityFeed(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data } = await supabase
    .from('moments')
    .select(`
      *,
      profile:profiles!moments_user_id_fkey(*),
      reactions_count:reactions(count),
      comments_count:comments(count)
    `)
    .eq('privacy_level', 'Community')
    .order('occurred_at', { ascending: false })
    .limit(30)

  return (data ?? []).map((m) => ({
    ...m,
    reactions_count: (m.reactions_count as unknown as { count: number }[])[0]?.count ?? 0,
    comments_count: (m.comments_count as unknown as { count: number }[])[0]?.count ?? 0,
  })) as Moment[]
}

async function getFriendsFeed(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
) {
  // Get people the user follows
  const { data: follows } = await supabase
    .from('follows')
    .select('following_user_id')
    .eq('follower_user_id', userId)

  const followingIds = (follows ?? []).map((f) => f.following_user_id)
  if (followingIds.length === 0) return []

  const { data } = await supabase
    .from('moments')
    .select(`
      *,
      profile:profiles!moments_user_id_fkey(*),
      reactions_count:reactions(count),
      comments_count:comments(count)
    `)
    .in('user_id', followingIds)
    .in('privacy_level', ['Community', 'Friends'])
    .order('occurred_at', { ascending: false })
    .limit(30)

  return (data ?? []).map((m) => ({
    ...m,
    reactions_count: (m.reactions_count as unknown as { count: number }[])[0]?.count ?? 0,
    comments_count: (m.comments_count as unknown as { count: number }[])[0]?.count ?? 0,
  })) as Moment[]
}

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [communityFeed, friendsFeed] = await Promise.all([
    getCommunityFeed(supabase),
    user ? getFriendsFeed(supabase, user.id) : Promise.resolve([]),
  ])

  // Get current user's reactions to show on cards
  let userReactions: Record<string, string> = {}
  if (user && communityFeed.length > 0) {
    const momentIds = communityFeed.map((m) => m.id)
    const { data: reactions } = await supabase
      .from('reactions')
      .select('moment_id, type')
      .eq('user_id', user.id)
      .in('moment_id', momentIds)
    userReactions = Object.fromEntries((reactions ?? []).map((r) => [r.moment_id, r.type]))
  }

  const communityMoments = communityFeed.map((m) => ({
    ...m,
    user_reaction: userReactions[m.id] ?? null,
  }))

  return (
    <div className="feed-container py-4">
      <Tabs defaultValue="community">
        <TabsList className="w-full mb-5">
          <TabsTrigger value="community" className="flex-1">Community</TabsTrigger>
          <TabsTrigger value="friends" className="flex-1">Following</TabsTrigger>
        </TabsList>

        <TabsContent value="community">
          {communityMoments.length === 0 ? (
            <EmptyState
              icon="🌱"
              title="The community feed is empty"
              description="Be the first to share a Moment with the community."
              action={{ label: 'Log your first Moment', href: '/moments/new' }}
            />
          ) : (
            <div className="space-y-4">
              {communityMoments.map((moment) => (
                <MomentCard
                  key={moment.id}
                  moment={moment}
                  currentUserId={user?.id}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="friends">
          {friendsFeed.length === 0 ? (
            <EmptyState
              icon="👥"
              title="No posts from people you follow"
              description="Follow others to see their Moments here, or discover the community feed."
              action={{ label: 'Discover people', href: '/discover' }}
            />
          ) : (
            <div className="space-y-4">
              {friendsFeed.map((moment) => (
                <MomentCard
                  key={moment.id}
                  moment={moment}
                  currentUserId={user?.id}
                />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
