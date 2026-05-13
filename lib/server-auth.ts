import { cookies } from 'next/headers'

export type AuthTokenPayload = {
  userId?: string
  email?: string
  role?: string
}

export async function getAuthTokenPayload() {
  const cookieStore = await cookies()
  const token = cookieStore.get('auth_token')?.value

  if (!token) {
    return null
  }

  try {
    return JSON.parse(Buffer.from(token, 'base64').toString('utf8')) as AuthTokenPayload
  } catch {
    return null
  }
}
