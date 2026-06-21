'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { calculate } from '@/lib/estimates'
import { captureServerEvent } from '@/lib/posthog'
import type { Complexity } from '@/lib/supabase/database.types'

export type EstimateState = { error?: string } | undefined

function parseFormData(formData: FormData) {
  return {
    name: (formData.get('name') as string) || null,
    deals_per_year: Number(formData.get('deals_per_year')),
    avg_ledger_pages: Number(formData.get('avg_ledger_pages')),
    source_language_complexity: formData.get('source_language_complexity') as Complexity,
    capital_per_deal_usd: Number(formData.get('capital_per_deal_usd')),
    weeks_of_delay_per_deal: Number(formData.get('weeks_of_delay_per_deal')),
  }
}

export async function createEstimate(
  prevState: EstimateState,
  formData: FormData
): Promise<EstimateState> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const inputs = parseFormData(formData)
  const computed = calculate(inputs)

  const { error } = await supabase.from('reconciliation_estimates').insert({
    user_id: user.id,
    ...inputs,
    ...computed,
  })

  if (error) return { error: error.message }

  await captureServerEvent(user.id, 'estimate_created', {
    source_language_complexity: inputs.source_language_complexity,
    annual_dead_capital_usd: computed.annual_dead_capital_usd,
  })

  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function updateEstimate(
  prevState: EstimateState,
  formData: FormData
): Promise<EstimateState> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const id = formData.get('id') as string
  const inputs = parseFormData(formData)
  const computed = calculate(inputs)

  const { error } = await supabase
    .from('reconciliation_estimates')
    .update({ ...inputs, ...computed })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) return { error: error.message }

  revalidatePath('/dashboard')
  redirect('/dashboard')
}

export async function deleteEstimate(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const id = formData.get('id') as string
  await supabase
    .from('reconciliation_estimates')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  revalidatePath('/dashboard')
}
