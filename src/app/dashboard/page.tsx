import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { deleteEstimate } from '@/app/actions/estimates'

function fmt$( n: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n)
}

function fmtHrs(n: number) {
  return `${new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 }).format(n)} hrs`
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: estimates } = await supabase
    .from('reconciliation_estimates')
    .select('*')
    .order('created_at', { ascending: false })

  return (
    <>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-zinc-900">Reconciliation Estimates</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Estimate dead capital and analyst hours in your deal pipeline.
          </p>
        </div>
        <Link
          href="/dashboard/new"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
        >
          New estimate
        </Link>
      </div>

      {!estimates || estimates.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-sm text-zinc-400">No estimates yet.</p>
          <Link
            href="/dashboard/new"
            className="mt-3 inline-block text-sm font-medium text-zinc-900 hover:underline"
          >
            Create your first estimate →
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-xl border border-zinc-200 bg-white">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3 text-right">Deals/yr</th>
                <th className="px-4 py-3 text-right">Dead capital/yr</th>
                <th className="px-4 py-3 text-right">Hours lost/yr</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {estimates.map((est) => (
                <tr key={est.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 font-medium text-zinc-900">
                    {est.name ?? <span className="text-zinc-400 font-normal">Unnamed</span>}
                  </td>
                  <td className="px-4 py-3 text-right text-zinc-600">{est.deals_per_year}</td>
                  <td className="px-4 py-3 text-right font-medium text-zinc-900">
                    {fmt$(est.annual_dead_capital_usd)}
                  </td>
                  <td className="px-4 py-3 text-right text-zinc-600">
                    {fmtHrs(est.annual_hours_lost)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/dashboard/${est.id}/edit`}
                        className="text-zinc-500 hover:text-zinc-900"
                      >
                        Edit
                      </Link>
                      <form action={deleteEstimate}>
                        <input type="hidden" name="id" value={est.id} />
                        <button
                          type="submit"
                          className="text-red-400 hover:text-red-600"
                        >
                          Delete
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
