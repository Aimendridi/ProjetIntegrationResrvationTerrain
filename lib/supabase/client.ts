import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseConfig } from '@/lib/supabase/config'

function createMissingConfigClient(error: Error) {
  return new Proxy(
    function missingSupabaseConfig() {},
    {
      get() {
        return createMissingConfigClient(error)
      },
      apply() {
        return Promise.reject(error)
      },
    },
  )
}

export function createClient() {
  const config = getSupabaseConfig()

  if (!config.ok) {
    return createMissingConfigClient(new Error(config.error)) as ReturnType<typeof createBrowserClient>
  }

  return createBrowserClient(config.url, config.key)
}
