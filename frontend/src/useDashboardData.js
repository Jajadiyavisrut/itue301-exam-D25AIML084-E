import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { apiRequest } from './api.js'
import { useAuth } from './context/useAuth.js'

export function useDashboardData(paths) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [revision, setRevision] = useState(0)
  const { expireSession } = useAuth()
  const { hash } = useLocation()

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    Promise.all(paths.map((path) => apiRequest(path, { signal, onUnauthorized: expireSession })))
      .then((results) => { if (!signal.aborted) setData(results) })
      .catch((failure) => { if (!signal.aborted) setError(failure.message) })
    return () => controller.abort()
  }, [paths, expireSession, revision])

  useEffect(() => {
    if (hash && data) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, data])

  function refresh() {
    setError('')
    setRevision((count) => count + 1)
  }

  return { data, error, refresh, expireSession }
}
