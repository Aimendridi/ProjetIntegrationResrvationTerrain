const missingSupabaseConfigMessage =
  'Missing Supabase environment variables. Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.'

const invalidSupabaseUrlMessage =
  'Invalid NEXT_PUBLIC_SUPABASE_URL. It must be a full HTTP or HTTPS URL, for example https://your-project-ref.supabase.co.'

export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()

  if (!url || !key) {
    return {
      ok: false as const,
      error: missingSupabaseConfigMessage,
    }
  }

  try {
    const parsedUrl = new URL(url)

    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return {
        ok: false as const,
        error: invalidSupabaseUrlMessage,
      }
    }
  } catch {
    return {
      ok: false as const,
      error: invalidSupabaseUrlMessage,
    }
  }

  return {
    ok: true as const,
    url,
    key,
  }
}
