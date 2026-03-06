/**
 * useDiagnosis — хук для управления жизненным циклом диагностики.
 * Состояния: idle → loading → success | error
 */

import { useState, useCallback } from 'react'
import { diagnoseImage } from '../utils/api'

export function useDiagnosis() {
  const [status, setStatus] = useState('idle')    // 'idle' | 'loading' | 'success' | 'error'
  const [result, setResult] = useState(null)
  const [error, setError]   = useState(null)

  const diagnose = useCallback(async (file) => {
    setStatus('loading')
    setResult(null)
    setError(null)

    try {
      const data = await diagnoseImage(file)
      setResult(data)
      setStatus('success')
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        err.message ||
        'Произошла неизвестная ошибка'
      setError(message)
      setStatus('error')
    }
  }, [])

  const reset = useCallback(() => {
    setStatus('idle')
    setResult(null)
    setError(null)
  }, [])

  return { status, result, error, diagnose, reset }
}