import type { Complexity } from '@/lib/supabase/database.types'

const MULTIPLIERS: Record<Complexity, number> = {
  Low: 0.5,
  Medium: 1.0,
  High: 1.75,
}

export function calculate(inputs: {
  deals_per_year: number
  avg_ledger_pages: number
  source_language_complexity: Complexity
  capital_per_deal_usd: number
  weeks_of_delay_per_deal: number
}) {
  const analyst_hours_per_deal =
    inputs.avg_ledger_pages * MULTIPLIERS[inputs.source_language_complexity]
  const annual_hours_lost = analyst_hours_per_deal * inputs.deals_per_year
  const annual_dead_capital_usd =
    inputs.capital_per_deal_usd * (inputs.weeks_of_delay_per_deal / 52) * inputs.deals_per_year
  return { analyst_hours_per_deal, annual_hours_lost, annual_dead_capital_usd }
}
