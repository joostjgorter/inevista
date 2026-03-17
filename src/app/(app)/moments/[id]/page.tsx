import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, Globe, Users, Lock } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { CommentSection } from '@/components/moments/comment-section'
import { MedicalDisclaimer } from '@/components/common/medical-disclaimer'
import { getCategoryMeta, formatDateTime, generateAvatarUrl, formatGlucose, glucoseDelta } from '@/lib/utils'
import type { Moment, Comment } from '@/lib/types'

interface Props {
  params: Promise<{ id: string }>
}

const PRIVACY_ICONS = {
  Private: Lock,
  Friends: Users,
  Community: Globe,
}

export default async function MomentPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: momentData } = await supabase
    .from('moments')
    .select(`
      *,
      profile:profiles!moments_user_id_fkey(*),
      reactions_count:reactions(count),
      comments_count:comments(count)
    `)
    .eq('id', id)
    .single()

  if (!momentData) notFound()

  const moment: Moment = {
    ...momentData,
    reactions_count: (momentData.reactions_count as unknown as { count: number }[])[0]?.count ?? 0,
    comments_count: (momentData.comments_count as unknown as { count: number }[])[0]?.count ?? 0,
  }

  // Load comments with author profiles
  const { data: commentsData } = await supabase
    .from('comments')
    .select(`
      *,
      profile:profiles!comments_user_id_fkey(*)
    `)
    .eq('moment_id', id)
    .order('created_at', { ascending: true })

  const comments = (commentsData ?? []) as Comment[]

  const meta = getCategoryMeta(moment.category)
  const profile = moment.profile
  const PrivacyIcon = PRIVACY_ICONS[moment.privacy_level]

  const initials = profile?.display_name
    ? profile.display_name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const delta = glucoseDelta(moment.glucose_before, moment.glucose_after)

  return (
    <div className="feed-container py-4">
      {/* Back button */}
      <Link
        href="/home"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to feed
      </Link>

      <article className="space-y-6">
        {/* Header */}
        <div className="flex items-start gap-3">
          <Link href={`/profile/${profile?.username}`}>
            <Avatar className="h-12 w-12">
              <AvatarImage
                src={profile?.avatar_url ?? generateAvatarUrl(profile?.username ?? 'user')}
                alt={profile?.display_name}
              />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          </Link>
          <div className="flex-1 min-w-0">
            <Link href={`/profile/${profile?.username}`} className="hover:underline">
              <p className="font-semibold">{profile?.display_name}</p>
            </Link>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-0.5">
              <Calendar className="h-3 w-3" />
              <span>{formatDateTime(moment.occurred_at)}</span>
              <span>·</span>
              <PrivacyIcon className="h-3 w-3" />
              <span>{moment.privacy_level}</span>
            </div>
          </div>
          <div className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium ${meta.bgColor} ${meta.textColor}`}>
            <span>{meta.icon}</span>
            <span>{moment.category}</span>
          </div>
        </div>

        {/* Title + description */}
        <div>
          <h1 className="text-2xl font-bold leading-tight mb-3">{moment.title}</h1>
          {moment.description && (
            <p className="text-foreground leading-relaxed whitespace-pre-wrap">{moment.description}</p>
          )}
        </div>

        {/* Structured data */}
        {(moment.glucose_before != null || moment.glucose_after != null || moment.carbs != null || moment.insulin_units != null || moment.duration_minutes != null) && (
          <div className="rounded-2xl border border-border bg-muted/30 p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
              📊 Logged data
            </p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {moment.glucose_before != null && (
                <div>
                  <p className="text-xs text-muted-foreground">Glucose before</p>
                  <p className="font-semibold">{formatGlucose(moment.glucose_before)}</p>
                </div>
              )}
              {moment.glucose_after != null && (
                <div>
                  <p className="text-xs text-muted-foreground">Glucose after</p>
                  <p className="font-semibold">
                    {formatGlucose(moment.glucose_after)}
                    {delta && (
                      <span className={`ml-1 text-xs font-normal ${Number(delta) > 0 ? 'text-orange-600' : 'text-emerald-600'}`}>
                        ({delta})
                      </span>
                    )}
                  </p>
                </div>
              )}
              {moment.carbs != null && (
                <div>
                  <p className="text-xs text-muted-foreground">Carbs</p>
                  <p className="font-semibold">{moment.carbs}g</p>
                </div>
              )}
              {moment.insulin_units != null && (
                <div>
                  <p className="text-xs text-muted-foreground">Insulin</p>
                  <p className="font-semibold">{moment.insulin_units} units</p>
                </div>
              )}
              {moment.duration_minutes != null && (
                <div>
                  <p className="text-xs text-muted-foreground">Duration</p>
                  <p className="font-semibold">{moment.duration_minutes} min</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tags */}
        {moment.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {moment.tags.map((tag) => (
              <Link
                key={tag}
                href={`/discover?tag=${tag}`}
                className="text-sm text-primary hover:text-primary/80 hover:underline"
              >
                #{tag}
              </Link>
            ))}
          </div>
        )}

        {/* Reactions summary */}
        <div className="flex items-center gap-3 text-sm text-muted-foreground py-2 border-t border-border/50">
          <span>{moment.reactions_count} reactions</span>
          <span>·</span>
          <span>{moment.comments_count} comments</span>
        </div>

        <MedicalDisclaimer compact />

        {/* Comments */}
        <CommentSection
          momentId={moment.id}
          initialComments={comments}
          currentUserId={user?.id}
        />
      </article>
    </div>
  )
}
