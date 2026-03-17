'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ChevronDown, ChevronUp, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { MedicalDisclaimer } from '@/components/common/medical-disclaimer'
import { createClient } from '@/lib/supabase/client'
import { momentSchema, type MomentInput } from '@/lib/validations'
import { CATEGORIES, CATEGORY_META, PRIVACY_META, SUGGESTED_TAGS } from '@/lib/constants'
import { parseTagsInput, cn } from '@/lib/utils'
import type { MomentCategory, PrivacyLevel } from '@/lib/types'
import { toast } from 'sonner'

interface MomentFormProps {
  userId: string
}

export function MomentForm({ userId }: MomentFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const [showStructured, setShowStructured] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<MomentCategory>('Meal')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MomentInput>({
    resolver: zodResolver(momentSchema),
    defaultValues: {
      privacy_level: 'Friends',
      category: 'Meal',
    },
  })

  const privacyLevel = watch('privacy_level')

  const onSubmit = async (data: MomentInput) => {
    setIsLoading(true)
    try {
      const tags = parseTagsInput(data.tags ?? '')
      const { data: moment, error } = await supabase
        .from('moments')
        .insert({
          user_id: userId,
          title: data.title,
          description: data.description || null,
          category: data.category,
          tags,
          privacy_level: data.privacy_level,
          occurred_at: data.occurred_at ? new Date(data.occurred_at).toISOString() : new Date().toISOString(),
          carbs: data.carbs ?? null,
          insulin_units: data.insulin_units ?? null,
          glucose_before: data.glucose_before ?? null,
          glucose_after: data.glucose_after ?? null,
          duration_minutes: data.duration_minutes ?? null,
          notes: data.notes || null,
        })
        .select('id')
        .single()

      if (error) throw error
      toast.success('Moment logged! 🎉')
      router.push(`/moments/${moment.id}`)
    } catch (err) {
      console.error(err)
      toast.error('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Category picker */}
      <div className="space-y-2">
        <Label>Category *</Label>
        <div className="grid grid-cols-5 gap-2">
          {CATEGORIES.map((cat) => {
            const meta = CATEGORY_META[cat]
            const isSelected = selectedCategory === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat)
                  setValue('category', cat)
                }}
                className={cn(
                  'flex flex-col items-center gap-1 rounded-xl p-2 text-xs font-medium transition-all border-2',
                  isSelected
                    ? `border-current ${meta.bgColor} ${meta.textColor}`
                    : 'border-transparent bg-muted text-muted-foreground hover:bg-muted/80',
                )}
              >
                <span className="text-lg">{meta.icon}</span>
                <span className="truncate w-full text-center">{cat}</span>
              </button>
            )
          })}
        </div>
        {errors.category && <p className="text-xs text-destructive">{errors.category.message}</p>}
      </div>

      {/* Title */}
      <div className="space-y-2">
        <Label htmlFor="title">Title *</Label>
        <Input
          id="title"
          placeholder="What happened? Keep it short and honest."
          error={errors.title?.message}
          {...register('title')}
        />
        {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          placeholder="Share the details — what did you learn, how did it feel, what would you do differently?"
          className="min-h-[120px]"
          {...register('description')}
        />
      </div>

      {/* Tags */}
      <div className="space-y-2">
        <Label htmlFor="tags">Tags</Label>
        <Input
          id="tags"
          placeholder="pizza running night-hypo (space or comma separated)"
          {...register('tags')}
        />
        <div className="flex flex-wrap gap-1.5 mt-2">
          {SUGGESTED_TAGS.slice(0, 8).map((tag) => (
            <button
              key={tag}
              type="button"
              className="text-xs text-primary hover:text-primary/80 hover:bg-primary/10 rounded-full px-2 py-0.5 transition-colors"
              onClick={() => {
                const current = watch('tags') ?? ''
                const tags = parseTagsInput(current)
                if (!tags.includes(tag)) {
                  setValue('tags', [...tags, tag].join(' '))
                }
              }}
            >
              +{tag}
            </button>
          ))}
        </div>
      </div>

      {/* Privacy */}
      <div className="space-y-2">
        <Label>Visibility</Label>
        <div className="grid grid-cols-3 gap-2">
          {(Object.entries(PRIVACY_META) as [PrivacyLevel, typeof PRIVACY_META[PrivacyLevel]][]).map(([level, meta]) => (
            <button
              key={level}
              type="button"
              onClick={() => setValue('privacy_level', level)}
              className={cn(
                'flex flex-col items-center gap-1 rounded-xl p-3 text-xs font-medium border-2 transition-all',
                privacyLevel === level
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-transparent bg-muted text-muted-foreground hover:bg-muted/80',
              )}
            >
              <span className="text-lg">{meta.icon}</span>
              <span>{meta.label}</span>
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {PRIVACY_META[privacyLevel as PrivacyLevel]?.description ?? ''}
        </p>
      </div>

      {/* Date/time */}
      <div className="space-y-2">
        <Label htmlFor="occurred_at">When did this happen?</Label>
        <Input
          id="occurred_at"
          type="datetime-local"
          {...register('occurred_at')}
        />
      </div>

      {/* Structured data (collapsible) */}
      <div className="rounded-xl border border-border overflow-hidden">
        <button
          type="button"
          onClick={() => setShowStructured(!showStructured)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-muted-foreground hover:bg-muted/50 transition-colors"
        >
          <span>📊 Add glucose & insulin data (optional)</span>
          {showStructured ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showStructured && (
          <div className="px-4 pb-4 space-y-4 border-t border-border bg-muted/20">
            <p className="text-xs text-muted-foreground pt-3">
              All fields are optional. Your data stays under your control.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="glucose_before" className="text-xs">Glucose before (mmol/L)</Label>
                <Input
                  id="glucose_before"
                  type="number"
                  step="0.1"
                  placeholder="e.g. 6.2"
                  {...register('glucose_before', { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="glucose_after" className="text-xs">Glucose after (mmol/L)</Label>
                <Input
                  id="glucose_after"
                  type="number"
                  step="0.1"
                  placeholder="e.g. 8.5"
                  {...register('glucose_after', { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="carbs" className="text-xs">Carbs (g)</Label>
                <Input
                  id="carbs"
                  type="number"
                  step="1"
                  placeholder="e.g. 45"
                  {...register('carbs', { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="insulin_units" className="text-xs">Insulin (units)</Label>
                <Input
                  id="insulin_units"
                  type="number"
                  step="0.5"
                  placeholder="e.g. 4.5"
                  {...register('insulin_units', { valueAsNumber: true })}
                />
              </div>
              <div className="space-y-1.5 col-span-2">
                <Label htmlFor="duration_minutes" className="text-xs">Duration (minutes)</Label>
                <Input
                  id="duration_minutes"
                  type="number"
                  step="1"
                  placeholder="e.g. 45"
                  {...register('duration_minutes', { valueAsNumber: true })}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notes" className="text-xs">Private notes</Label>
              <Textarea
                id="notes"
                placeholder="Notes just for you..."
                className="min-h-[80px] text-sm"
                {...register('notes')}
              />
            </div>
          </div>
        )}
      </div>

      <MedicalDisclaimer compact />

      <Button type="submit" className="w-full" loading={isLoading}>
        {isLoading ? 'Logging…' : 'Log this Moment'}
      </Button>
    </form>
  )
}
