'use client'

import { useState } from 'react'
import { RoutePoint } from '@/src/types/index'
import styles from './RouteInput.module.css'

declare global {
  interface Window {
    ymaps: any
  }
}

interface RouteInputProps {
  activeTab: 'upload' | 'manual' | 'map'
  points: RoutePoint[]
  setPoints: (points: RoutePoint[]) => void
  onMapClick?: (coords: [number, number]) => void
  selectedCoords?: [number, number] | null
}

export default function RouteInput({ activeTab, points, setPoints, onMapClick, selectedCoords }: RouteInputProps) {
  const [manualAddress, setManualAddress] = useState('')
  const [manualPriority, setManualPriority] = useState<'Standart' | 'VIP'>('Standart')
  const [manualStartTime, setManualStartTime] = useState('10:00')
  const [manualEndTime, setManualEndTime] = useState('11:00')
  const [fileName, setFileName] = useState('Файл не выбран')
  const [isUploading, setIsUploading] = useState(false)

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      console.log('No file selected')
      return
    }

    setIsUploading(true)
    console.log('File selected:', file.name, 'Size:', file.size)
    setFileName(file.name)

    try {
      const text = await file.text()
      console.log('File content length:', text.length)
      console.log('First 200 chars:', text.substring(0, 200))
      
      const lines = text.split('\n').filter(line => line.trim())
      console.log('Lines found:', lines.length)
      
      if (lines.length < 2) {
        showNotification('Файл должен содержать заголовок и хотя бы одну строку данных', 'error')
        return
      }

      // Парсим CSV
      const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
      console.log('Headers:', headers)
      const newPoints: RoutePoint[] = []

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''))
        console.log(`Row ${i}:`, values)
        
        if (values.length !== headers.length) {
          console.warn(`Row ${i} has ${values.length} values, expected ${headers.length}`)
          continue
        }

        const row: any = {}
        headers.forEach((header, index) => {
          row[header] = values[index]
        })

        const address = row.address || row.адрес || ''
        const lat = parseFloat(row.lat || row.широта || '47.23')
        const lng = parseFloat(row.lng || row.долгота || '39.72')
        const priority = (row.priority || row.приоритет || row.client_level || 'Standart').toUpperCase()
        const startTime = row.startTime || row.время_начала || row.work_start || '10:00'
        const endTime = row.endTime || row.время_окончания || row.work_end || '11:00'
        const title = row.title || row.название || row.meeting_title || address.split(', ')[2] || 'Встреча'

        console.log(`Parsed point ${i}:`, { address, lat, lng, priority, startTime, endTime, title })

        if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
          console.warn(`Невалидные координаты в строке ${i + 1}: lat=${lat}, lng=${lng}`)
          continue
        }

        newPoints.push({
          id: `${Date.now()}-${i}`,
          address: address || `Точка ${i}`,
          lat,
          lng,
          priority: priority.includes('VIP') ? 'VIP' : 'Standart',
          startTime,
          endTime,
          title
        })
      }

      console.log('Total points parsed:', newPoints.length)
      if (newPoints.length > 0) {
        setPoints(newPoints)
        showNotification(`Загружено ${newPoints.length} точек из CSV`, 'success')
        console.log('Points set:', newPoints)
      } else {
        showNotification('Не удалось загрузить точки из CSV', 'error')
      }

    } catch (error) {
      console.error('Error parsing CSV:', error)
      showNotification('Ошибка при чтении файла CSV', 'error')
    } finally {
      setIsUploading(false)
    }
  }

  const handleLoadDemoData = () => {
    const demoPoints: RoutePoint[] = [
      {
        id: '1',
        address: "344011, г. Ростов-на-Дону, ул. Большая Садовая, д. 1",
        lat: 47.221532,
        lng: 39.704423,
        priority: "VIP",
        startTime: "09:00",
        endTime: "10:00",
        title: "Встреча с ключевым клиентом"
      },
      {
        id: '2',
        address: "344002, г. Ростов-на-Дону, пр. Буденновский, д. 15",
        lat: 47.228945,
        lng: 39.718762,
        priority: "Standart",
        startTime: "10:30",
        endTime: "11:30",
        title: "Подписание документов"
      },
      {
        id: '3',
        address: "344019, г. Ростов-на-Дону, ул. Красноармейская, д. 67",
        lat: 47.235671,
        lng: 39.689543,
        priority: "Standart",
        startTime: "12:00",
        endTime: "13:00",
        title: "Обсуждение проекта"
      },
      {
        id: '4',
        address: "344025, г. Ростов-на-Дону, пр. Ворошиловский, д. 32",
        lat: 47.246892,
        lng: 39.723456,
        priority: "Standart",
        startTime: "14:00",
        endTime: "15:00",
        title: "Презентация продукции"
      },
      {
        id: '5',
        address: "344037, г. Ростов-на-Дону, ул. Таганрогская, д. 124",
        lat: 47.258743,
        lng: 39.745672,
        priority: "Standart",
        startTime: "15:30",
        endTime: "16:30",
        title: "Встреча с партнером"
      }
    ]

    setPoints(demoPoints)
    showNotification('Демо-данные загружены! Добавлено 5 точек', 'success')
  }

  const handleAddManualAddress = async () => {
    const address = manualAddress.trim()
    if (!address) {
      showNotification('Введите адрес', 'warning')
      return
    }

    try {
      // Используем Yandex Maps для геокодирования
      if (window.ymaps) {
        window.ymaps.geocode(address).then((res: any) => {
          const firstGeoObject = res.geoObjects.get(0)
          
          if (!firstGeoObject) {
            showNotification('Адрес не найден', 'error')
            return
          }
          
          const coords = firstGeoObject.geometry.getCoordinates()
          const foundAddress = firstGeoObject.getAddressLine()
          
          const newPoint: RoutePoint = {
            id: Date.now().toString(),
            address: foundAddress,
            lat: coords[0],
            lng: coords[1],
            priority: manualPriority,
            startTime: manualStartTime,
            endTime: manualEndTime,
            title: `Встреча: ${address.split(', ')[2] || address}`
          }
          
          setPoints([...points, newPoint])
          setManualAddress('')
          showNotification('Адрес добавлен в маршрут!', 'success')
        })
      } else {
        showNotification('Карты не загружены. Попробуйте позже', 'error')
      }
    } catch (error) {
      console.error('Geocoding error:', error)
      showNotification('Ошибка при поиске адреса', 'error')
    }
  }

  const handleConfirmMapAddress = () => {
    if (!selectedCoords) {
      showNotification('Выберите точку на карте', 'warning')
      return
    }

    const title = (document.getElementById('meetingTitle') as HTMLInputElement)?.value || ''
    const priority = (document.getElementById('popupPriority') as HTMLSelectElement)?.value as 'Standart' | 'VIP' || 'Standart'
    const startTime = (document.getElementById('popupStart') as HTMLInputElement)?.value || '10:00'
    const endTime = (document.getElementById('popupEnd') as HTMLInputElement)?.value || '11:00'
    
    if (window.ymaps) {
      window.ymaps.geocode(selectedCoords).then((res: any) => {
        const firstGeoObject = res.geoObjects.get(0)
        const address = firstGeoObject ? firstGeoObject.getAddressLine() : 'Адрес не определен'
        
        const newPoint: RoutePoint = {
          id: Date.now().toString(),
          address: address,
          lat: selectedCoords[0],
          lng: selectedCoords[1],
          priority: priority,
          startTime: startTime,
          endTime: endTime,
          title: title || `Встреча в ${address.split(', ')[2] || 'выбранном месте'}`
        }
        
        setPoints([...points, newPoint])
        showNotification('Точка добавлена с карты!', 'success')
      })
    }
  }

  const showNotification = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    console.log(`${type}: ${message}`)
  }

  return (
    <div className={styles.routeInput}>
      {activeTab === 'upload' && (
        <div className={styles.tabContent}>
          <div className={styles.uploadSection}>
            <h3>📁 Загрузка данных</h3>
            <div className={styles.fileUpload}>
              <input 
                type="file" 
                id="csvFile" 
                accept=".csv" 
                style={{display: 'none'}}
                onChange={handleFileUpload}
                aria-describedby="csvFileHelp"
              />
              <button
                type="button"
                className={styles.uploadBtn}
                disabled={isUploading}
                onClick={() => {
                  console.log('Upload button clicked')
                  const fileInput = document.getElementById('csvFile') as HTMLInputElement
                  if (fileInput) {
                    console.log('File input found, triggering click')
                    fileInput.click()
                  } else {
                    console.error('File input not found')
                  }
                }}
              >
                <span>{isUploading ? '⏳ Загрузка...' : '📁 Выберите CSV файл'}</span>
              </button>
              <div id="csvFileHelp" className={styles.fileInfo}>{fileName}</div>
            </div>
            <div className={styles.demoData}>
              <button 
                className={styles.demoBtn} 
                onClick={handleLoadDemoData}
                aria-describedby="demoDataHelp"
              >
                Загрузить демо-данные (5 точек)
              </button>
              <div id="demoDataHelp" className={styles.helpText}>
                Для тестирования функционала
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Вкладка ручного ввода */}
      {activeTab === 'manual' && (
        <div className={styles.tabContent}>
          <div className={styles.manualInputSection}>
            <h3>Добавить адрес вручную</h3>
            <div className={styles.formGroup}>
              <label htmlFor="manualAddress" className={styles.label}>
                Адрес встречи
              </label>
              <input 
                id="manualAddress"
                type="text" 
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="Введите полный адрес..."
                className={styles.addressInput}
                aria-required="true"
              />
            </div>

            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label htmlFor="manualPriority" className={styles.label}>
                  Приоритет
                </label>
                <select 
                  id="manualPriority"
                  value={manualPriority}
                  onChange={(e) => setManualPriority(e.target.value as 'Standart' | 'VIP')}
                  className={styles.prioritySelect}
                >
                  <option value="Standart">Обычный</option>
                  <option value="VIP">VIP</option>
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>
                  Время встречи
                </label>
                <div className={styles.timeInputs}>
                  <div className={styles.timeGroup}>
                    <label htmlFor="manualStartTime" className={styles.timeLabel}>
                      Начало
                    </label>
                    <input 
                      id="manualStartTime"
                      type="time" 
                      value={manualStartTime}
                      onChange={(e) => setManualStartTime(e.target.value)}
                      className={styles.timeInput}
                    />
                  </div>
                  <span className={styles.timeSeparator}>до</span>
                  <div className={styles.timeGroup}>
                    <label htmlFor="manualEndTime" className={styles.timeLabel}>
                      Конец
                    </label>
                    <input 
                      id="manualEndTime"
                      type="time" 
                      value={manualEndTime}
                      onChange={(e) => setManualEndTime(e.target.value)}
                      className={styles.timeInput}
                    />
                  </div>
                </div>
              </div>
            </div>

            <button 
              className={styles.addBtn} 
              onClick={handleAddManualAddress}
              disabled={!manualAddress.trim()}
            >
              ➕ Добавить точку в маршрут
            </button>
          </div>
        </div>
      )}

      {activeTab === 'map' && (
        <div className={styles.tabContent}>
          <div className={styles.mapInputSection}>
            <h3>🗺 Выбор на карте</h3>
            <p id="mapInstructions">Кликните на карте справа, чтобы добавить встречу</p>
            
            {selectedCoords && (
              <div className={styles.mapPopup}>
                <h4>Добавить встречу</h4>
                <div className={styles.formGroup}>
                  <label htmlFor="meetingTitle" className={styles.label}>
                    Название встречи
                  </label>
                  <input 
                    id="meetingTitle"
                    type="text" 
                    placeholder="Введите название встречи"
                    className={styles.addressInput}
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="popupPriority" className={styles.label}>
                    Приоритет
                  </label>
                  <select 
                    id="popupPriority"
                    className={styles.prioritySelect}
                    defaultValue="Standart"
                  >
                    <option value="Standart">Обычная встреча</option>
                    <option value="VIP">VIP клиент</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>
                    Время встречи
                  </label>
                  <div className={styles.timeInputs}>
                    <div className={styles.timeGroup}>
                      <label htmlFor="popupStart" className={styles.timeLabel}>
                        Начало
                      </label>
                      <input 
                        id="popupStart"
                        type="time" 
                        defaultValue="10:00" 
                        className={styles.timeInput}
                      />
                    </div>
                    <span className={styles.timeSeparator}>до</span>
                    <div className={styles.timeGroup}>
                      <label htmlFor="popupEnd" className={styles.timeLabel}>
                        Конец
                      </label>
                      <input 
                        id="popupEnd"
                        type="time" 
                        defaultValue="11:00" 
                        className={styles.timeInput}
                      />
                    </div>
                  </div>
                </div>
                
                <div className={styles.popupActions}>
                  <button 
                    className={styles.addBtn} 
                    onClick={handleConfirmMapAddress}
                  >
                    ➕ Добавить встречу
                  </button>
                  <button 
                    className={styles.cancelBtn} 
                    onClick={() => onMapClick?.(null as any)}
                  >
                    Отмена
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}