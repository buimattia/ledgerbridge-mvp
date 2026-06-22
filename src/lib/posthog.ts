import { PostHog } from 'posthog-node'

export async function captureServerEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>
) {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (!key || key.startsWith('phc_your_key')) return

  // Fresh client per call: avoids stale singleton state in warm serverless
  // invocations. flushAt:1 queues & immediately flushes on capture().
  const rawHost = process.env.NEXT_PUBLIC_POSTHOG_HOST
  const host = rawHost?.startsWith('https://') ? rawHost : 'https://us.i.posthog.com'

  const client = new PostHog(key, {
    host,
    flushAt: 1,
    flushInterval: 0,
  })

  try {
    client.capture({ distinctId, event, properties })
    await client.flush()
  } catch (err) {
    console.error('[PostHog] server capture failed:', err)
  }
}
