const apiUrl = import.meta.env.VITE_API_URL?.replace(/\/+$/, '')

export async function apiRequest(path, { method = 'GET', body, token, onUnauthorized, signal } = {}) {
  if (!apiUrl) throw new Error('The MediSlot API URL is not configured.')
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = 'Bearer ' + token

  let response
  try {
    response = await fetch(apiUrl + path, {
      method, headers, signal, body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('Unable to connect to MediSlot. Check your connection and try again.')
  }

  if (response.status === 401 && token && !signal?.aborted) onUnauthorized?.()
  const isJson = response.headers.get('content-type')?.includes('json')
  const data = isJson ? await response.json() : null
  if (!response.ok) {
    const message = data?.message || (response.status === 409
      ? 'This time slot is already booked.'
      : 'The request failed (HTTP ' + response.status + '). Please try again.')
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return data
}
