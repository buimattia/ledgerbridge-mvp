import EstimateForm from '../_components/EstimateForm'
import { createEstimate } from '@/app/actions/estimates'

export default function NewEstimatePage() {
  return (
    <>
      <h1 className="text-xl font-semibold text-zinc-900 mb-8">New estimate</h1>
      <EstimateForm action={createEstimate} />
    </>
  )
}
