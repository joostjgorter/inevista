import { TrendingUp, BarChart2, Tag, Utensils } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MedicalDisclaimer } from '@/components/common/medical-disclaimer'
import { CATEGORY_META, CATEGORIES } from '@/lib/constants'
import type { MomentCategory } from '@/lib/types'

export const metadata = { title: 'Community Insights' }

interface CategoryCount {
  category: MomentCategory
  count: number
}

interface TagCount {
  tag: string
  count: number
}

export default async function InsightsPage() {
  const supabase = await createClient()

  // Fetch community moments for stats (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

  const { data: moments } = await supabase
    .from('moments')
    .select('category, tags, carbs, glucose_before, glucose_after')
    .eq('privacy_level', 'Community')
    .gte('occurred_at', thirtyDaysAgo.toISOString())

  const allMoments = moments ?? []

  // Category counts
  const categoryCounts: Record<string, number> = {}
  for (const cat of CATEGORIES) categoryCounts[cat] = 0
  allMoments.forEach((m) => {
    if (m.category in categoryCounts) categoryCounts[m.category]++
  })
  const sortedCategories: CategoryCount[] = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category: category as MomentCategory, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  // Tag frequency
  const tagCounts: Record<string, number> = {}
  allMoments.forEach((m) => {
    if (Array.isArray(m.tags)) {
      m.tags.forEach((tag: string) => {
        tagCounts[tag] = (tagCounts[tag] ?? 0) + 1
      })
    }
  })
  const topTags: TagCount[] = Object.entries(tagCounts)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)

  // Meal stats
  const mealMoments = allMoments.filter((m) => m.category === 'Meal' && m.carbs != null)
  const avgCarbs =
    mealMoments.length > 0
      ? Math.round(mealMoments.reduce((sum, m) => sum + (m.carbs ?? 0), 0) / mealMoments.length)
      : null

  // Glucose stats (for moments with both before/after)
  const glucosePairs = allMoments.filter(
    (m) => m.glucose_before != null && m.glucose_after != null,
  )
  const avgGlucoseBefore =
    glucosePairs.length > 0
      ? (glucosePairs.reduce((sum, m) => sum + (m.glucose_before ?? 0), 0) / glucosePairs.length).toFixed(1)
      : null

  // Hypo count this week
  const oneWeekAgo = new Date()
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
  const { count: hypoCount } = await supabase
    .from('moments')
    .select('count')
    .eq('privacy_level', 'Community')
    .eq('category', 'Hypo')
    .gte('occurred_at', oneWeekAgo.toISOString())
    .single()

  const totalMoments = allMoments.length

  return (
    <div className="feed-container py-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold">Community Insights</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Aggregated, anonymous patterns from the Ostrava community — last 30 days.
        </p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-3xl font-bold text-primary">{totalMoments}</p>
            <p className="text-sm text-muted-foreground mt-1">Moments shared</p>
            <p className="text-xs text-muted-foreground">past 30 days</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-3xl font-bold text-primary">{hypoCount ?? 0}</p>
            <p className="text-sm text-muted-foreground mt-1">Hypos reported</p>
            <p className="text-xs text-muted-foreground">past 7 days</p>
          </CardContent>
        </Card>
        {avgCarbs != null && (
          <Card>
            <CardContent className="pt-5">
              <p className="text-3xl font-bold text-amber-600">{avgCarbs}g</p>
              <p className="text-sm text-muted-foreground mt-1">Avg carbs per meal</p>
              <p className="text-xs text-muted-foreground">in meal moments</p>
            </CardContent>
          </Card>
        )}
        {avgGlucoseBefore != null && (
          <Card>
            <CardContent className="pt-5">
              <p className="text-3xl font-bold text-sky-600">{avgGlucoseBefore}</p>
              <p className="text-sm text-muted-foreground mt-1">Avg glucose before</p>
              <p className="text-xs text-muted-foreground">mmol/L</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Top categories */}
      {sortedCategories.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart2 className="h-5 w-5 text-primary" />
              Most shared categories
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {sortedCategories.map(({ category, count }, i) => {
              const meta = CATEGORY_META[category]
              const maxCount = sortedCategories[0]?.count ?? 1
              const pct = Math.round((count / maxCount) * 100)
              return (
                <div key={category} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span>{meta.icon}</span>
                      <span className="font-medium">{category}</span>
                    </span>
                    <span className="text-muted-foreground">{count} moments</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${meta.bgColor} border ${meta.textColor}`}
                      style={{ width: `${pct}%`, opacity: 0.8 }}
                    />
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      )}

      {/* Top tags */}
      {topTags.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Tag className="h-5 w-5 text-primary" />
              Trending topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {topTags.map(({ tag, count }) => (
                <a
                  key={tag}
                  href={`/discover?tag=${tag}`}
                  className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm hover:border-primary/50 hover:text-primary transition-colors"
                >
                  <span className="text-muted-foreground">#{tag}</span>
                  <span className="text-xs font-semibold text-primary">{count}</span>
                </a>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Placeholder for future insights */}
      <Card className="border-dashed">
        <CardContent className="pt-6 text-center space-y-2">
          <TrendingUp className="h-8 w-8 text-muted-foreground/50 mx-auto" />
          <p className="text-sm font-medium text-muted-foreground">More insights coming soon</p>
          <p className="text-xs text-muted-foreground">
            {/* Future: AI-powered pattern detection, CGM trend insights, weekly digests */}
            Weekly trends, glucose patterns, and community challenges are on the roadmap.
          </p>
        </CardContent>
      </Card>

      <MedicalDisclaimer />
    </div>
  )
}
