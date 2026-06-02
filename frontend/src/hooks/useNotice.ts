import { useState, useCallback, useEffect, useRef } from 'react'
import { ANIMATION } from '../constants/marketplace'

interface UseNoticeOptions {
  duration?: number
}

export function useNotice(options: UseNoticeOptions = {}) {
  const { duration = ANIMATION.toastDuration } = options

  const [notice, setNotice] = useState('')
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const showNotice = useCallback((message: string) => {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    setNotice(message)

    // Auto-clear after duration
    timeoutRef.current = setTimeout(() => {
      setNotice('')
    }, duration)
  }, [duration])

  const clearNotice = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    setNotice('')
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return {
    notice,
    showNotice,
    clearNotice,
  }
}
