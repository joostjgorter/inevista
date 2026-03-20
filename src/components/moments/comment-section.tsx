'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import Link from 'next/link'
import { Send, Trash2 } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { createClient } from '@/lib/supabase/client'
import { commentSchema, type CommentInput } from '@/lib/validations'
import { formatRelativeTime, generateAvatarUrl } from '@/lib/utils'
import type { Comment } from '@/lib/types'
import { toast } from 'sonner'

interface CommentSectionProps {
  momentId: string
  initialComments: Comment[]
  currentUserId?: string
}

export function CommentSection({ momentId, initialComments, currentUserId }: CommentSectionProps) {
  const supabase = createClient()
  const [comments, setComments] = useState<Comment[]>(initialComments)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CommentInput>({
    resolver: zodResolver(commentSchema),
  })

  const onSubmit = async (data: CommentInput) => {
    if (!currentUserId) {
      toast.error('Sign in to comment')
      return
    }

    setIsSubmitting(true)
    try {
      const { data: comment, error } = await supabase
        .from('comments')
        .insert({
          moment_id: momentId,
          user_id: currentUserId,
          body: data.body,
        })
        .select(`
          *,
          profile:profiles!comments_user_id_fkey(*)
        `)
        .single()

      if (error) throw error
      setComments((prev) => [...prev, comment])
      reset()
    } catch (err) {
      console.error(err)
      toast.error('Could not post comment')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (commentId: string) => {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId)
      .eq('user_id', currentUserId!)

    if (!error) {
      setComments((prev) => prev.filter((c) => c.id !== commentId))
      toast.success('Comment deleted')
    }
  }

  return (
    <div id="comments" className="space-y-4">
      <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
        {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
      </h3>

      {/* Comment list */}
      <div className="space-y-4">
        {comments.map((comment) => {
          const isOwn = comment.user_id === currentUserId
          const initials = comment.profile?.display_name
            ? comment.profile.display_name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
            : '?'

          return (
            <div key={comment.id} className="flex gap-3 animate-fade-in">
              <Link href={`/profile/${comment.profile?.username}`}>
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarImage
                    src={comment.profile?.avatar_url ?? generateAvatarUrl(comment.profile?.username ?? 'user')}
                    alt={comment.profile?.display_name}
                  />
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
              </Link>
              <div className="flex-1 min-w-0">
                <div className="rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <Link href={`/profile/${comment.profile?.username}`} className="font-semibold text-xs hover:underline">
                      {comment.profile?.display_name}
                    </Link>
                    {isOwn && (
                      <button
                        onClick={() => handleDelete(comment.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                  <p className="text-sm text-foreground leading-relaxed">{comment.body}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-1 pl-4">
                  {formatRelativeTime(comment.created_at)}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Comment form */}
      {currentUserId ? (
        <form onSubmit={handleSubmit(onSubmit)} className="flex gap-3">
          <div className="flex-1">
            <Textarea
              placeholder="Share a thought or experience…"
              className="min-h-[80px] text-sm rounded-2xl"
              error={errors.body?.message}
              {...register('body')}
            />
            {errors.body && <p className="text-xs text-destructive mt-1">{errors.body.message}</p>}
          </div>
          <Button
            type="submit"
            size="icon"
            className="shrink-0 self-end"
            loading={isSubmitting}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground text-center py-4">
          <Link href="/login" className="text-primary hover:underline">Sign in</Link> to join the conversation
        </p>
      )}
    </div>
  )
}
