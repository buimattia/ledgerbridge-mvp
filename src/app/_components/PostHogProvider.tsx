'use client'

import posthog from 'posthog-js'
import { PostHogProvider as PHProvider } from 'posthog-js/react'

// Initialize at module-evaluation time (runs once when the JS bundle loads in
// the browser, before any React render or hydration). Using useEffect() delays
// init until after hydration, which means the capture_pageview setTimeout can
// fire while the component is mid-unmount during a redirect — events get lost.
if (typeof window !== 'undefined') {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY
  if (key && !key.startsWith('phc_your_key')) {
    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://us.i.posthog.com',
      person_profiles: 'identified_only',
      capture_pageview: false,   // captured manually by PostHogPageView
      capture_pageleave: true,
    })
  }
}

export default function PostHogProvider({ children }: { children: React.ReactNode }) {
  return <PHProvider client={posthog}>{children}</PHProvider>
}
