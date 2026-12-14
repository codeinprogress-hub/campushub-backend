export type ResourceType = 'ROOM' | 'EQUIPMENT' | 'LAB'

export type Resource = {
  id: string
  name: string
  type: ResourceType
  location: string
  isAvailable: boolean
}

export type Reservation = {
  id: string
  resourceId: string
  userId: string
  startTime: string
  endTime: string
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED'
}

export type ApiError = {
  code: string
  message: string
}

/** Empty in local Vite (proxy). Set VITE_API_BASE_URL in production, e.g. https://api.example.com */
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? ''

function apiUrl(path: string): string {
  return `${API_BASE}${path}`
}

const tokenCache = new Map<string, string>()

async function readError(response: Response): Promise<ApiError> {
  try {
    const body = (await response.json()) as Partial<ApiError>
    if (typeof body.message === 'string' && typeof body.code === 'string') {
      return { code: body.code, message: body.message }
    }
  } catch {
    // Fall through to a generic message when the body is not JSON.
  }
  return { code: 'REQUEST_FAILED', message: 'The reservation service is unavailable.' }
}

export async function fetchAuthToken(userId: string): Promise<string> {
  const key = userId.trim()
  const cached = tokenCache.get(key)
  if (cached) return cached

  const response = await fetch(apiUrl('/api/v1/auth/token'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId: key }),
  })
  if (!response.ok) throw await readError(response)
  const body = (await response.json()) as { token: string }
  tokenCache.set(key, body.token)
  return body.token
}

function authHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }
}

export async function fetchResources(type: ResourceType | 'ALL'): Promise<Resource[]> {
  const query = type === 'ALL' ? '' : `?type=${encodeURIComponent(type)}`
  const response = await fetch(apiUrl(`/api/v1/resources${query}`))
  if (!response.ok) throw await readError(response)
  return (await response.json()) as Resource[]
}

export async function fetchBookings(userId: string): Promise<Reservation[]> {
  const token = await fetchAuthToken(userId)
  const response = await fetch(apiUrl(`/api/v1/reservations/user/${encodeURIComponent(userId)}`), {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw await readError(response)
  return (await response.json()) as Reservation[]
}

export async function createReservation(input: {
  resourceId: string
  userId: string
  startTime: string
  endTime: string
}): Promise<Reservation> {
  const token = await fetchAuthToken(input.userId)
  const response = await fetch(apiUrl('/api/v1/reservations'), {
    method: 'POST',
    headers: authHeaders(token),
    body: JSON.stringify(input),
  })
  if (!response.ok) throw await readError(response)
  return (await response.json()) as Reservation
}
