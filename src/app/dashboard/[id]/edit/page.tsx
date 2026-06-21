import { notFound } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import EstimateForm from '../../_components/EstimateForm'
import { updateEstimate } from '@/app/actions/estimates'

export default async function EditEstimatePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: estimate } = await supabase
    .from('reconciliation_estimates')
    .select('*')
    .eq('id', id)
    .eq('user_id', user?.id ?? '')
    .single()

  if (!estimate) notFound()

  return (
    <>
      <h1 className="text-xl font-semibold text-zinc-900 mb-8">
        Edit estimate{estimate.name ? `: ${estimate.name}` : ''}
      </h1>
      <EstimateForm action={updateEstimate} estimate={estimate} />
    </>
  )
}
