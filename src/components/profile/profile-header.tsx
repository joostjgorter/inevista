'use client'

import { useState } from 'react'
import Link from 'next/link'
import { MapPin, Calendar, Edit3, UserMinus, UserPlus } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { createClient } from '@/lib/supabase/client'
import { generateAvatarUrl } from '@/lib/utils'
import type { Profile } from '@/lib/types'
import { toast } from 'sonner'

interface ProfileHeaderProps {
  profile: Profile
  currentUserId?: string
  isFollowing?: boolean
  followersCount?: number
  followingCount?: number
  momentsCount?: number
}

export function ProfileHeader({
  profile,
  currentUserId,
  isFollowing: initialIsFollowing = false,
  followersCount: initialFollowers = 0,
  followingCount = 0,
  momentsCount = 0,
}: ProfileHeaderProps) {
  const supabase = createClient()
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing)
  const [followersCount, setFollowersCount] = useState(initialFollowers)
  const [loadingFollow, setLoadingFollow] = useState(false)

  const isOwnProfile = currentUserId === profile.user_id

  const initials = profile.display_name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const handleFollowToggle = async () => {
    if (!currentUserId) {
      toast.error('Sign in to follow users')
      return
    }

    setLoadingFollow(true)
    try {
      if (isFollowing) {
        await supabase
          .from('follows')
          .delete()
          .eq('follower_user_id', currentUserId)
          .eq('following_user_id', profile.user_id)
        setIsFollowing(false)
        setFollowersCount((c) => Math.max(0, c - 1))
        toast.success(`Unfollowed ${profile.display_name}`)
      } else {
        await supabase.from('follows').insert({
          follower_user_id: currentUserId,
          following_user_id: profile.user_id,
        })
        setIsFollowing(true)
        setFollowersCount((c) => c + 1)
        toast.success(`Following ${profile.display_name} 🎉`)
      }
    } catch {
      toast.error('Something went wrong')
    } finally {
      setLoadingFollow(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Avatar + action */}
      <div className="flex items-start justify-between">
        <Avatar className="h-20 w-20 ring-4 ring-background shadow-lg">
          <AvatarImage
            src={profile.avatar_url ?? generateAvatarUrl(profile.username)}
            alt={profile.display_name}
          />
          <AvatarFallback className="text-xl">{initials}</AvatarFallback>
        </Avatar>

        {isOwnProfile ? (
          <Button variant="outline" size="sm" asChild>
            <Link href="/settings/account">
              <Edit3 className="h-4 w-4" />
              Edit profile
            </Link>
          </Button>
        ) : (
          <Button
            variant={isFollowing ? 'outline' : 'default'}
            size="sm"
            onClick={handleFollowToggle}
            loading={loadingFollow}
          >
            {isFollowing ? (
              <>
                <UserMinus className="h-4 w-4" />
                Unfollow
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Follow
              </>
            )}
          </Button>
        )}
      </div>

      {/* Name + username */}
      <div>
        <h1 className="text-xl font-bold">{profile.display_name}</h1>
        <p className="text-sm text-muted-foreground">@{profile.username}</p>
      </div>

      {/* Bio */}
      {profile.bio && (
        <p className="text-sm text-foreground leading-relaxed">{profile.bio}</p>
      )}

      {/* T1D profile fields */}
      <div className="flex flex-wrap gap-2">
        {profile.insulin_method && (
          <Badge variant="outline" className="text-xs">
            💉 {profile.insulin_method}
          </Badge>
        )}
        {profile.cgm && (
          <Badge variant="outline" className="text-xs">
            📡 CGM user
          </Badge>
        )}
        {profile.years_with_t1d != null && (
          <Badge variant="outline" className="text-xs">
            <Calendar className="h-3 w-3 mr-1" />
            {profile.years_with_t1d} yr{profile.years_with_t1d !== 1 ? 's' : ''} with T1D
          </Badge>
        )}
        {profile.country && (
          <Badge variant="outline" className="text-xs">
            <MapPin className="h-3 w-3 mr-1" />
            {profile.country}
          </Badge>
        )}
      </div>

      {/* Stats */}
      <div className="flex gap-6 pt-1">
        <div className="text-center">
          <p className="text-lg font-bold">{momentsCount}</p>
          <p className="text-xs text-muted-foreground">Moments</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold">{followersCount}</p>
          <p className="text-xs text-muted-foreground">Followers</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold">{followingCount}</p>
          <p className="text-xs text-muted-foreground">Following</p>
        </div>
      </div>
    </div>
  )
}
