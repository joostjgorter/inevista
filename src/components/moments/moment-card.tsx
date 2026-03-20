'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Heart, MessageCircle, Bookmark, MoreHorizontal, Lock, Users, Globe, ChevronDown } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { cn, formatRelativeTime, getCategoryMeta, generateAvatarUrl, formatGlucose } from '@/lib/utils'
import { REACTION_META } from '@/lib/constants'
import type { Moment, ReactionType } from '@/lib/types'
import { toast } from 'sonner'

interface MomentCardProps {
  moment: Moment
  currentUserId?: string
  onDelete?: (id: string) => void
}

const PRIVACY_ICONS = {
  Private: Lock,
  Friends: Users,
  Community: Globe,
}

export function MomentCard({ moment, currentUserId, onDelete }: MomentCardProps) {
  const supabase = createClient()
  const [userReaction, setUserReaction] = useState<ReactionType | null>(moment.user_reaction ?? null)
  const [reactionsCount, setReactionsCount] = useState(moment.reactions_count ?? 0)
  const [showReactions, setShowReactions] = useState(false)
  const [isSaved, setIsSaved] = useState(moment.is_saved ?? false)

  const meta = getCategoryMeta(moment.category)
  const profile = moment.profile
  const isOwner = currentUserId === moment.user_id
  const PrivacyIcon = PRIVACY_ICONS[moment.privacy_level]

  const initials = profile?.display_name
    ? profile.display_name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : '?'

  const handleReact = async (type: ReactionType) => {
    if (!currentUserId) {
      toast.error('Sign in to react to moments')
      return
    }

    if (userReaction === type) {
      // Remove reaction
      await supabase
        .from('reactions')
        .delete()
        .eq('moment_id', moment.id)
        .eq('user_id', currentUserId)
      setUserReaction(null)
      setReactionsCount((c) => Math.max(0, c - 1))
    } else {
      if (userReaction) {
        // Update reaction type
        await supabase
          .from('reactions')
          .update({ type })
          .eq('moment_id', moment.id)
          .eq('user_id', currentUserId)
      } else {
        // New reaction
        await supabase.from('reactions').insert({
          moment_id: moment.id,
          user_id: currentUserId,
          type,
        })
        setReactionsCount((c) => c + 1)
      }
      setUserReaction(type)
    }
    setShowReactions(false)
  }

  const handleSave = async () => {
    if (!currentUserId) return
    if (isSaved) {
      await supabase
        .from('saved_moments')
        .delete()
        .eq('moment_id', moment.id)
        .eq('user_id', currentUserId)
      setIsSaved(false)
      toast.success('Removed from saved')
    } else {
      await supabase.from('saved_moments').insert({
        moment_id: moment.id,
        user_id: currentUserId,
      })
      setIsSaved(true)
      toast.success('Saved!')
    }
  }

  const handleDelete = async () => {
    if (!isOwner) return
    const { error } = await supabase.from('moments').delete().eq('id', moment.id)
    if (!error) {
      onDelete?.(moment.id)
      toast.success('Moment deleted')
    }
  }

  return (
    <article className="rounded-2xl border border-border bg-card shadow-sm hover:shadow-md transition-shadow animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 pb-3">
        <Link href={`/profile/${profile?.username}`}>
          <Avatar className="h-10 w-10 ring-2 ring-transparent hover:ring-primary/30 transition-all">
            <AvatarImage
              src={profile?.avatar_url ?? generateAvatarUrl(profile?.username ?? 'user')}
              alt={profile?.display_name}
            />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Link>

        <div className="min-w-0 flex-1">
          <Link href={`/profile/${profile?.username}`} className="hover:underline">
            <p className="font-semibold text-sm truncate">{profile?.display_name}</p>
          </Link>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>@{profile?.username}</span>
            <span>·</span>
            <span>{formatRelativeTime(moment.occurred_at)}</span>
            <span>·</span>
            <PrivacyIcon className="h-3 w-3" />
          </div>
        </div>

        {/* Category badge */}
        <div className={cn('flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium', meta.bgColor, meta.textColor)}>
          <span>{meta.icon}</span>
          <span>{moment.category}</span>
        </div>
      </div>

      {/* Content */}
      <Link href={`/moments/${moment.id}`} className="block px-4 pb-3 group">
        <h2 className="font-semibold text-base leading-snug group-hover:text-primary transition-colors mb-1">
          {moment.title}
        </h2>
        {moment.description && (
          <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
            {moment.description}
          </p>
        )}
      </Link>

      {/* Structured data chips */}
      {(moment.glucose_before != null || moment.glucose_after != null || moment.carbs != null || moment.insulin_units != null) && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {moment.glucose_before != null && (
            <span className="text-xs bg-muted rounded-full px-2.5 py-1 text-muted-foreground">
              Before: {formatGlucose(moment.glucose_before)}
            </span>
          )}
          {moment.glucose_after != null && (
            <span className="text-xs bg-muted rounded-full px-2.5 py-1 text-muted-foreground">
              After: {formatGlucose(moment.glucose_after)}
            </span>
          )}
          {moment.carbs != null && (
            <span className="text-xs bg-muted rounded-full px-2.5 py-1 text-muted-foreground">
              {moment.carbs}g carbs
            </span>
          )}
          {moment.insulin_units != null && (
            <span className="text-xs bg-muted rounded-full px-2.5 py-1 text-muted-foreground">
              {moment.insulin_units}u insulin
            </span>
          )}
        </div>
      )}

      {/* Tags */}
      {moment.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-3">
          {moment.tags.slice(0, 5).map((tag) => (
            <Link
              key={tag}
              href={`/discover?tag=${tag}`}
              className="text-xs text-primary hover:text-primary/80 hover:underline"
            >
              #{tag}
            </Link>
          ))}
        </div>
      )}

      {/* Footer: reactions & comments */}
      <div className="flex items-center gap-1 px-3 pb-3 border-t border-border/50 pt-3">
        {/* Reaction button with dropdown */}
        <div className="relative">
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'h-8 gap-1.5 rounded-l-xl rounded-r-none px-2.5 text-xs',
                userReaction ? 'text-primary bg-primary/10' : 'text-muted-foreground',
              )}
              onClick={() => userReaction ? handleReact(userReaction) : setShowReactions(!showReactions)}
            >
              {userReaction ? (
                <>
                  <span>{REACTION_META[userReaction].emoji}</span>
                  <span>{REACTION_META[userReaction].label}</span>
                </>
              ) : (
                <>
                  <Heart className="h-4 w-4" />
                  <span>{reactionsCount > 0 ? reactionsCount : 'Support'}</span>
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                'h-8 rounded-r-xl rounded-l-none px-1.5 border-l border-border/50',
                userReaction ? 'text-primary bg-primary/10' : 'text-muted-foreground',
              )}
              onClick={() => setShowReactions(!showReactions)}
            >
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>
          </div>

          {showReactions && (
            <div className="absolute bottom-full mb-2 left-0 flex gap-1.5 bg-white border border-border rounded-2xl shadow-lg p-2 z-10">
              {(Object.entries(REACTION_META) as [ReactionType, typeof REACTION_META[ReactionType]][]).map(([type, meta]) => (
                <button
                  key={type}
                  onClick={() => handleReact(type)}
                  className={cn(
                    'flex flex-col items-center gap-0.5 px-2.5 py-1.5 rounded-xl text-xs transition-colors',
                    userReaction === type
                      ? 'bg-primary/10 text-primary'
                      : 'hover:bg-muted text-muted-foreground',
                  )}
                >
                  <span className="text-lg">{meta.emoji}</span>
                  <span className="font-medium">{meta.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Comments */}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 gap-1.5 rounded-xl px-2.5 text-xs text-muted-foreground"
          asChild
        >
          <Link href={`/moments/${moment.id}#comments`}>
            <MessageCircle className="h-4 w-4" />
            <span>{moment.comments_count ?? 0}</span>
          </Link>
        </Button>

        {/* Save */}
        {currentUserId && (
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              'h-8 rounded-xl px-2.5 ml-auto text-xs',
              isSaved ? 'text-primary' : 'text-muted-foreground',
            )}
            onClick={handleSave}
          >
            <Bookmark className={cn('h-4 w-4', isSaved && 'fill-primary')} />
          </Button>
        )}

        {/* Owner: delete */}
        {isOwner && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 rounded-xl px-2.5 text-xs text-muted-foreground hover:text-destructive"
            onClick={handleDelete}
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        )}
      </div>
    </article>
  )
}
