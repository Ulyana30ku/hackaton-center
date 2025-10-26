'use client'

import { useEffect, useState } from 'react'
import styles from './Notification.module.css'

interface NotificationItem {
  id: string
  type: 'success' | 'error' | 'info' | 'warning' | 'loading'
  message: string
  duration?: number
}

interface NotificationProps {
  notifications: NotificationItem[]
  onRemove: (id: string) => void
}

export default function Notification({ notifications, onRemove }: NotificationProps) {
  return (
    <div className={styles.notifications}>
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`${styles.notification} ${styles[notification.type]}`}
          onClick={() => onRemove(notification.id)}
        >
          <span className={styles.message}>{notification.message}</span>
          {notification.type !== 'loading' && (
            <button className={styles.closeBtn}>×</button>
          )}
        </div>
      ))}
    </div>
  )
}