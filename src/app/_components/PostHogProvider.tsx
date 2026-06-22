'use client'

import posthog from 'posthog-js'
import { PostHogProvider as PHProvider } from 'posthog-js/react'

// Initialize at module-evaluation time (runs once when the JS bundle loads in
// the browser, before any React render or hydration). Using useEffect() delays
// init until after hydration, which means the capture_pageview setTimeout can
// fire while the component is mid-unmount during a redirect — events get lost.
const PH_INGESTION_HOST = 'https://us.i.posthog.com'
const PH_APP_HOST = 'https://us.posthog.com'

function resolveHost(raw: string | undefined): string {
  // Guard against the env var being set to the API key by mistake (phc_…),
  // a relative path, or an empty string — all produce 404s.
  return raw?.startsWith('https://') ? raw : PH_INGESTION_HOST
}

if (typeof window !== 'undefined') {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (key && !key.startsWith('phc_your_key')) {
    posthog.init(key, {
      api_host: resolveHost(process.env.NEXT_PUBLIC_POSTHOG_HOST),
      ui_host: PH_APP_HOST,
      person_profiles: 'identified_only',
      capture_pageview: false,   // captured manually by PostHogPageView
      capture_pageleave: true,
    })
  }
}

export default function PostHogProvider({ children }: { children: React.ReactNode }) {
  return <PHProvider client={posthog}>{children}</PHProvider>
}
