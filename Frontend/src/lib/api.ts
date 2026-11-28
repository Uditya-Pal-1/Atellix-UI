export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function apiCall(path: string, options: RequestInit = {}): Promise<any> {
  const res = await fetch(`${API_URL}${path}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.message || 'Request failed')
  return json
}
