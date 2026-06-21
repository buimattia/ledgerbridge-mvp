'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import type { ReconciliationEstimate } from '@/lib/supabase/database.types'
import type { EstimateState } from '@/app/actions/estimates'

interface Props {
  action: (prevState: EstimateState, formData: FormData) => Promise<EstimateState>
  estimate?: ReconciliationEstimate
}

export default function EstimateForm({ action, estimate }: Props) {
  const [state, formAction, pending] = useActionState(action, undefined)

  return (
    <form action={formAction} className="flex flex-col gap-5 max-w-lg">
      {estimate && <input type="hidden" name="id" value={estimate.id} />}

      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-medium text-zinc-700">
          Estimate name <span className="text-zinc-400 font-normal">(optional)</span>
        </label>
        <input
          id="name"
          name="name"
          type="text"
          defaultValue={estimate?.name ?? ''}
          placeholder="e.g. Q4 pipeline"
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 placeholder-zinc-400 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="deals_per_year" className="text-sm font-medium text-zinc-700">
          Deals per year
        </label>
        <input
          id="deals_per_year"
          name="deals_per_year"
          type="number"
          min="1"
          required
          defaultValue={estimate?.deals_per_year}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="avg_ledger_pages" className="text-sm font-medium text-zinc-700">
          Avg. ledger pages per deal
        </label>
        <input
          id="avg_ledger_pages"
          name="avg_ledger_pages"
          type="number"
          min="1"
          required
          defaultValue={estimate?.avg_ledger_pages}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="source_language_complexity" className="text-sm font-medium text-zinc-700">
          Source language complexity
        </label>
        <select
          id="source_language_complexity"
          name="source_language_complexity"
          required
          defaultValue={estimate?.source_language_complexity ?? 'Medium'}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500"
        >
          <option value="Low">Low — 0.5× hrs/page</option>
          <option value="Medium">Medium — 1.0× hrs/page</option>
          <option value="High">High — 1.75× hrs/page</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="capital_per_deal_usd" className="text-sm font-medium text-zinc-700">
          Capital per deal (USD)
        </label>
        <input
          id="capital_per_deal_usd"
          name="capital_per_deal_usd"
          type="number"
          min="0"
          required
          defaultValue={estimate?.capital_per_deal_usd}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="weeks_of_delay_per_deal" className="text-sm font-medium text-zinc-700">
          Weeks of delay per deal
        </label>
        <input
          id="weeks_of_delay_per_deal"
          name="weeks_of_delay_per_deal"
          type="number"
          min="0"
          step="0.5"
          required
          defaultValue={estimate?.weeks_of_delay_per_deal}
          className="rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500"
        />
      </div>

      {state?.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{state.error}</p>
      )}

      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50"
        >
          {pending ? 'Saving…' : estimate ? 'Save changes' : 'Create estimate'}
        </button>
        <Link
          href="/dashboard"
          className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}
