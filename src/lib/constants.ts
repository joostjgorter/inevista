import type { MomentCategory } from './types'

// ─── Moment categories with visual metadata ────────────────────────────────────

export const CATEGORY_META: Record<
  MomentCategory,
  { icon: string; color: string; bgColor: string; textColor: string; description: string }
> = {
  Meal: {
    icon: '🍽️',
    color: 'amber',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-700',
    description: 'Food, carbs, and meal management',
  },
  Exercise: {
    icon: '🏃',
    color: 'emerald',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    description: 'Workouts, activity, and movement',
  },
  Hypo: {
    icon: '📉',
    color: 'red',
    bgColor: 'bg-red-50',
    textColor: 'text-red-700',
    description: 'Low glucose experiences',
  },
  Hyper: {
    icon: '📈',
    color: 'orange',
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    description: 'High glucose experiences',
  },
  Night: {
    icon: '🌙',
    color: 'indigo',
    bgColor: 'bg-indigo-50',
    textColor: 'text-indigo-700',
    description: 'Overnight management and sleep',
  },
  Stress: {
    icon: '⚡',
    color: 'purple',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-700',
    description: 'Emotional and physical stress',
  },
  Travel: {
    icon: '✈️',
    color: 'sky',
    bgColor: 'bg-sky-50',
    textColor: 'text-sky-700',
    description: 'Traveling with T1D',
  },
  Experiment: {
    icon: '🧪',
    color: 'teal',
    bgColor: 'bg-teal-50',
    textColor: 'text-teal-700',
    description: 'Trying new approaches or tech',
  },
  Win: {
    icon: '🏆',
    color: 'yellow',
    bgColor: 'bg-yellow-50',
    textColor: 'text-yellow-700',
    description: 'Celebrating a success',
  },
  Question: {
    icon: '💬',
    color: 'blue',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    description: 'Asking the community',
  },
}

export const CATEGORIES: MomentCategory[] = [
  'Meal',
  'Exercise',
  'Hypo',
  'Hyper',
  'Night',
  'Stress',
  'Travel',
  'Experiment',
  'Win',
  'Question',
]

// ─── Reaction types ────────────────────────────────────────────────────────────

export const REACTION_META = {
  Support: { emoji: '💙', label: 'Support' },
  Useful: { emoji: '💡', label: 'Useful' },
  Relatable: { emoji: '🤝', label: 'Relatable' },
} as const

// ─── Privacy levels ────────────────────────────────────────────────────────────

export const PRIVACY_META = {
  Private: {
    icon: '🔒',
    label: 'Private',
    description: 'Only you can see this',
  },
  Friends: {
    icon: '👥',
    label: 'Friends',
    description: 'Only your followers can see this',
  },
  Community: {
    icon: '🌍',
    label: 'Community',
    description: 'Visible to everyone in Ostrava',
  },
} as const

// ─── Suggested tags ────────────────────────────────────────────────────────────

export const SUGGESTED_TAGS = [
  'pizza',
  'running',
  'night-hypo',
  'stress',
  'workday',
  'travel',
  'correction',
  'insulin-timing',
  'carb-counting',
  'pump-issue',
  'sensor-fail',
  'dawn-phenomenon',
  'exercise-hypo',
  'sick-day',
  'alcohol',
  'coffee',
  'restaurant',
  'sports',
  'weekend',
  'work-from-home',
]

// ─── Medical disclaimer ────────────────────────────────────────────────────────

export const MEDICAL_DISCLAIMER =
  'Ostrava is a peer-support and lifestyle platform for people with Type 1 Diabetes. It does not provide medical advice and is not a medical device. Always consult your healthcare team for medical decisions.'
