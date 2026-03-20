import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow, format } from 'date-fns'
import type { MomentCategory } from './types'
import { CATEGORY_META } from './constants'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatRelativeTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatDateTime(date: string | Date): string {
  return format(new Date(date), 'MMM d, yyyy · h:mm a')
}

export function formatDate(date: string | Date): string {
  return format(new Date(date), 'MMM d, yyyy')
}

export function getCategoryMeta(category: MomentCategory) {
  return CATEGORY_META[category]
}

export function generateAvatarUrl(username: string): string {
  return `https://api.dicebear.com/9.x/initials/svg?seed=${encodeURIComponent(username)}&backgroundColor=0369a1&textColor=ffffff`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function parseTagsInput(input: string): string[] {
  return input
    .split(/[\s,]+/)
    .map((t) => t.trim().toLowerCase().replace(/^#/, ''))
    .filter(Boolean)
}

export function formatTagsForDisplay(tags: string[]): string {
  return tags.map((t) => `#${t}`).join(' ')
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength).trim() + '…'
}

export function glucoseDelta(before: number | null, after: number | null): string | null {
  if (before == null || after == null) return null
  const delta = after - before
  const sign = delta > 0 ? '+' : ''
  return `${sign}${delta.toFixed(1)}`
}

/** Returns mmol/L display string (app uses mmol/L by default, but stores raw numbers) */
export function formatGlucose(value: number | null): string | null {
  if (value == null) return null
  return `${value} mmol/L`
}
