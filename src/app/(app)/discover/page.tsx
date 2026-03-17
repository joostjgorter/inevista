import Link from 'next/link'
import { Search } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { MomentCard } from '@/components/moments/moment-card'
import { EmptyState } from '@/components/common/empty-state'
import { Badge } from '@/components/ui/badge'
import { CATEGORIES, CATEGORY_META, SUGGESTED_TAGS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import type { Moment, MomentCategory } from '@/lib/types'

export const metadata = { title: 'Discover' }

interface Props {
  searchParams: Promise<{ category?: string; tag?: string; q?: string }>
}

export default async function DiscoverPage({ searchParams }: Props) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let query = supabase
    .from('moments')
    .select(`
      *,
      profile:profiles!moments_user_id_fkey(*),
      reactions_count:reactions(count),
      comments_count:comments(count)
    `)
    .eq('privacy_level', 'Community')
    .order('occurred_at', { ascending: false })

  if (params.category) {
    query = query.eq('category', params.category as MomentCategory)
  }

  if (params.tag) {
    query = query.contains('tags', [params.tag])
  }

  if (params.q) {
    query = query.or(`title.ilike.%${params.q}%,description.ilike.%${params.q}%`)
  }

  const { data: momentsData } = await query.limit(40)

  const moments: Moment[] = (momentsData ?? []).map((m) => ({
    ...m,
    reactions_count: (m.reactions_count as unknown as { count: number }[])[0]?.count ?? 0,
    comments_count: (m.comments_count as unknown as { count: number }[])[0]?.count ?? 0,
  }))

  return (
    <div className="feed-container py-4">
      <h1 className="text-xl font-bold mb-4">Discover</h1>

      {/* Search bar */}
      <form method="GET" className="relative mb-5">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          name="q"
          defaultValue={params.q ?? ''}
          placeholder="Search moments, tags, experiences…"
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
        />
      </form>

      {/* Category filter */}
      <div className="overflow-x-auto scrollbar-hide mb-5">
        <div className="flex gap-2 pb-1">
          <Link
            href="/discover"
            className={cn(
              'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors border',
              !params.category
                ? 'bg-primary text-white border-primary'
                : 'border-border bg-card text-muted-foreground hover:border-primary/50',
            )}
          >
            All
          </Link>
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat]
            const isActive = params.category === cat
            return (
              <Link
                key={cat}
                href={`/discover?category=${cat}`}
                className={cn(
                  'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors border',
                  isActive
                    ? `${meta.bgColor} ${meta.textColor} border-current`
                    : 'border-border bg-card text-muted-foreground hover:border-primary/30',
                )}
              >
                <span>{meta.icon}</span>
                {cat}
              </Link>
            )
          })}
        </div>
      </div>

      {/* Tag cloud */}
      <div className="mb-5">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
          Trending tags
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SUGGESTED_TAGS.slice(0, 12).map((tag) => (
            <Link
              key={tag}
              href={`/discover?tag=${tag}`}
              className={cn(
                'text-xs px-2.5 py-1 rounded-full border transition-colors',
                params.tag === tag
                  ? 'bg-primary text-white border-primary'
                  : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary',
              )}
            >
              #{tag}
            </Link>
          ))}
        </div>
      </div>

      {/* Active filters */}
      {(params.category || params.tag || params.q) && (
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xs text-muted-foreground">Filtered:</span>
          {params.category && (
            <Badge variant="default" className="text-xs">
              {CATEGORY_META[params.category as MomentCategory]?.icon} {params.category}
            </Badge>
          )}
          {params.tag && <Badge variant="default" className="text-xs">#{params.tag}</Badge>}
          {params.q && <Badge variant="default" className="text-xs">"{params.q}"</Badge>}
          <Link href="/discover" className="text-xs text-muted-foreground hover:text-destructive ml-auto">
            Clear filters
          </Link>
        </div>
      )}

      {/* Results */}
      {moments.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No moments found"
          description="Try different filters or be the first to share on this topic."
          action={{ label: 'Log a Moment', href: '/moments/new' }}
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
  )
}
