'use client'

import { useState } from 'react'
import Modal from '@/src/components/ui/Modal/Modal'
import Input, { Select } from '@/src/components/ui/Input/Input'
import Button from '@/src/components/ui/Button/Button'
import { RoutePoint } from '@/src/types/index'
import styles from './MapPopup.module.css'

interface MapPopupProps {
  isOpen: boolean
  coords: [number, number] | null
  onClose: () => void
  onConfirm: (point: Omit<RoutePoint, 'id'>) => void
}

export default function MapPopup({ isOpen, onClose, onConfirm, coords }: MapPopupProps) {
  const [meetingTitle, setMeetingTitle] = useState('')
  const [priority, setPriority] = useState<'Standart' | 'VIP'>('Standart')
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('11:00')

  const handleConfirm = () => {
    if (!coords) return

    const newPoint: Omit<RoutePoint, 'id'> = {
      address: `Координаты: ${coords[0].toFixed(6)}, ${coords[1].toFixed(6)}`,
      lat: coords[0],
      lng: coords[1],
      priority: priority,
      startTime: startTime,
      endTime: endTime,
      title: meetingTitle || `Встреча в выбранном месте`
    }

    onConfirm(newPoint)
    handleClose()
  }

  const handleClose = () => {
    setMeetingTitle('')
    setPriority('Standart')
    setStartTime('10:00')
    setEndTime('11:00')
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Добавить встречу"
      size="sm"
    >
      <div className={styles.popupContent}>
        <Input
          value={meetingTitle}
          onChange={setMeetingTitle}
          placeholder="Название встречи (необязательно)"
          label="Название встречи"
        />
        
        <Select
          value={priority}
          onChange={(value) => setPriority(value as 'Standart' | 'VIP')}
          options={[
            { value: 'Standart', label: 'Обычная встреча' },
            { value: 'VIP', label: 'VIP клиент' }
          ]}
          label="Приоритет"
        />
        
        <div className={styles.timeInputs}>
          <Input
            type="time"
            value={startTime}
            onChange={setStartTime}
            label="Начало"
          />
          <Input
            type="time"
            value={endTime}
            onChange={setEndTime}
            label="Окончание"
          />
        </div>
        
        <div className={styles.popupActions}>
          <Button variant="secondary" onClick={handleClose}>
            Отмена
          </Button>
          <Button variant="primary" onClick={handleConfirm}>
            Добавить встречу
          </Button>
        </div>
      </div>
    </Modal>
  )
}