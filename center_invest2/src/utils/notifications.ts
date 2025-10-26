import { useState, useCallback } from 'react'

export interface Notification {
  id: string
  type: 'success' | 'error' | 'info' | 'warning' | 'loading'
  message: string
  duration?: number
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([])

  const addNotification = useCallback((type: Notification['type'], message: string, duration = 3000) => {
    const id = Math.random().toString(36).substr(2, 9)
    const notification: Notification = { id, type, message, duration }
    
    setNotifications(prev => [...prev, notification])
    
    if (duration > 0) {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id))
      }, duration)
    }
    
    return id
  }, [])

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id))
  }, [])

  const updateNotification = useCallback((id: string, message: string, type: Notification['type']) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, message, type } : n)
    )
  }, [])

  const success = useCallback((message: string) => addNotification('success', message), [addNotification])
  const error = useCallback((message: string) => addNotification('error', message), [addNotification])
  const info = useCallback((message: string) => addNotification('info', message), [addNotification])
  const warning = useCallback((message: string) => addNotification('warning', message), [addNotification])
  const loading = useCallback((message: string) => addNotification('loading', message, 0), [addNotification])
  const updateLoading = useCallback((id: string, message: string, type: Notification['type']) => {
    updateNotification(id, message, type)
    setTimeout(() => removeNotification(id), 2000)
  }, [updateNotification, removeNotification])

  return {
    notifications,
    success,
    error,
    info,
    warning,
    loading,
    updateLoading,
    removeNotification
  }
}
