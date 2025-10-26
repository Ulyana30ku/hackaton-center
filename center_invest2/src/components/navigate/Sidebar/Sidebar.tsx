'use client'

import { useState } from 'react'
import RouteInput from '../RouteInput/RouteInput'
import Button from '@/src/components/ui/Button/Button'
import Card from '@/src/components/ui/Card/Card'
import Input from '@/src/components/ui/Input/Input'
import { RoutePoint, RouteData } from '@/src/types'
import { routesApi, OptimizeRouteRequest } from '@/src/api'

import styles from './Sidebar.module.css'

interface SidebarProps {
  points: RoutePoint[]
  setPoints: (points: RoutePoint[]) => void
  onOptimizeRoute: (route: RouteData) => void
  onShowNaiveRoute: (route: RouteData) => void
  activeTab: 'upload' | 'manual' | 'map'
  setActiveTab: (tab: 'upload' | 'manual' | 'map') => void
  selectedCoords?: [number, number] | null
  onMapClick?: (coords: [number, number] | null) => void
}

export default function Sidebar({ 
  points, 
  setPoints, 
  onOptimizeRoute, 
  onShowNaiveRoute, 
  activeTab, 
  setActiveTab, 
  selectedCoords, 
  onMapClick 
}: SidebarProps) {
  const [isOptimizing, setIsOptimizing] = useState(false)
  const [settings, setSettings] = useState({
    considerTimeWindows: true,
    considerTraffic: true,
    considerPriorities: true,
    workStart: '09:00',
    workEnd: '18:00',
    lunchStart: '13:00',
    lunchEnd: '14:00'
  })


  const success = (message: string) => console.log('SUCCESS:', message)
  const error = (message: string) => console.log('ERROR:', message)
  const info = (message: string) => console.log('INFO:', message)
  const warning = (message: string) => console.log('WARNING:', message)
  const loading = (message: string) => {
    console.log('LOADING:', message)
    return 'loading-id'
  }
  const updateLoading = (id: string, message: string, type: string) => {
    console.log(`UPDATE ${type.toUpperCase()}:`, message)
  }

  const handleOptimizeRoute = async () => {
    if (points.length === 0) {
      warning('Добавьте точки маршрута')
      return
    }

    setIsOptimizing(true)
    const loadingId = loading('AI строит оптимальный маршрут...')

    try {

      const requestData: OptimizeRouteRequest = {
        points: points,
        optimization_type: 'time',
        start_time: settings.workStart
      }


      const response = await routesApi.optimizeRoute(requestData)
      
      if (response.success) {

        const backendData = response.data
        const routeData: RouteData = {
          totalTime: `${Math.floor(backendData.total_time / 60)}ч ${Math.round(backendData.total_time % 60)}мин`,
          totalDistance: `${backendData.total_distance.toFixed(1)} км`,
          pointsCount: backendData.optimized_route.length,
          coordinates: backendData.optimized_route.map(p => p.coordinates),
          schedule: backendData.optimized_route.map(p => ({
            time: `${p.estimated_arrival} - ${p.meeting_end}`,
            address: p.address,
            priority: p.priority,
            title: p.title
          }))
        }
        
        onOptimizeRoute(routeData)
        updateLoading(loadingId, 'Оптимальный маршрут построен!', 'success')
      } else {
        throw new Error(response.message || 'Ошибка при построении маршрута')
      }
      
    } catch (err) {
      console.error('Backend error:', err)
      

      const mockRoute: RouteData = {
        totalTime: '3ч 20мин',
        totalDistance: '85 км',
        pointsCount: points.length,
        coordinates: points.map(p => ({ lat: p.lat, lng: p.lng })),
        schedule: points.map((p, i) => ({
          time: `${p.startTime} - ${p.endTime}`,
          address: p.address,
          priority: p.priority,
          title: p.title
        }))
      }

      onOptimizeRoute(mockRoute)
      updateLoading(loadingId, 'Демо: Маршрут построен!', 'success')
      warning('Бэкенд недоступен, показан демо-результат')
    } finally {
      setIsOptimizing(false)
    }
  }

  const handleShowNaiveRoute = async () => {
    if (points.length === 0) {
      warning('Сначала добавьте точки')
      return
    }

    try {

      const response = await routesApi.compareAlgorithms(points)
      
      if (response.success && response.data.naive_route) {

        const backendData = response.data.naive_route
        const routeData: RouteData = {
          totalTime: `${Math.floor(backendData.total_time / 60)}ч ${Math.round(backendData.total_time % 60)}мин`,
          totalDistance: `${backendData.total_distance.toFixed(1)} км`,
          pointsCount: backendData.optimized_route.length,
          coordinates: backendData.optimized_route.map(p => p.coordinates),
          schedule: backendData.optimized_route.map(p => ({
            time: `${p.estimated_arrival} - ${p.meeting_end}`,
            address: p.address,
            priority: p.priority,
            title: p.title
          }))
        }
        
        onShowNaiveRoute(routeData)
        info('Наивный маршрут показан для сравнения')
      } else {
        throw new Error('Не удалось получить наивный маршрут')
      }
    } catch (err) {
      console.error('Backend error for naive route:', err)
      

      const mockRoute: RouteData = {
        totalTime: '4ч 45мин',
        totalDistance: '120 км',
        pointsCount: points.length,
        coordinates: points.map(p => ({ lat: p.lat, lng: p.lng })),
        schedule: points.map((p, i) => ({
          time: `${p.startTime} - ${p.endTime}`,
          address: p.address,
          priority: p.priority,
          title: p.title
        }))
      }

      onShowNaiveRoute(mockRoute)
      info('Демо: Наивный маршрут показан для сравнения')
    }
  }

  const handleExportRoute = async () => {
    if (points.length === 0) {
      warning('Нет данных для экспорта')
      return
    }

    try {
      let csvContent = "Адрес,Широта,Долгота,Приоритет,Время начала,Время окончания,Название\n"
      
      points.forEach(point => {
        csvContent += `"${point.address}",${point.lat},${point.lng},${point.priority},${point.startTime},${point.endTime},"${point.title}"\n`
      })
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const link = document.createElement("a")
      const url = URL.createObjectURL(blob)
      link.setAttribute("href", url)
      link.setAttribute("download", "маршрут.csv")
      link.style.visibility = 'hidden'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      success('Маршрут экспортирован локально')
    } catch (fallbackErr) {
      error('Ошибка при экспорте данных')
    }
  }

  const handleClearAll = () => {
    if (points.length === 0) {
      info('Нет точек для очистки')
      return
    }

    setPoints([])
    info('Все точки очищены')
  }

  const handleRemovePoint = (index: number) => {
    const newPoints = points.filter((_, i) => i !== index)
    setPoints(newPoints)
    info('Точка удалена')
  }

  const handleSettingChange = (key: keyof typeof settings, value: any) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }

  return (
    <div className={styles.sidebar}>
      <Card padding="md" className={styles.inputMethodsTabs}>
        <div className={styles.tabButtons}>
          <Button 
            variant={activeTab === 'upload' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('upload')}
            fullWidth
          >
            CSV
          </Button>
          <Button 
            variant={activeTab === 'manual' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('manual')}
            fullWidth
          >
            Ввод
          </Button>
          <Button 
            variant={activeTab === 'map' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('map')}
            fullWidth
          >
            Карта
          </Button>
        </div>
        
        <RouteInput 
          activeTab={activeTab}
          points={points}
          setPoints={setPoints}
          onMapClick={onMapClick}
          selectedCoords={selectedCoords}
        />
      </Card>

      <Card padding="md" className={styles.settingsSection}>
        <h3>Настройки маршрута</h3>
        
        <div className={styles.settingsGrid}>
          <div className={styles.settingItem}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={settings.considerTimeWindows}
                onChange={(e) => handleSettingChange('considerTimeWindows', e.target.checked)}
                className={styles.checkbox}
              />
              <span className={styles.checkboxText}>Учитывать временные окна</span>
            </label>
          </div>
          
          <div className={styles.settingItem}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={settings.considerTraffic}
                onChange={(e) => handleSettingChange('considerTraffic', e.target.checked)}
                className={styles.checkbox}
              />
              <span className={styles.checkboxText}>Учитывать пробки</span>
            </label>
          </div>
          
          <div className={styles.settingItem}>
            <label className={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={settings.considerPriorities}
                onChange={(e) => handleSettingChange('considerPriorities', e.target.checked)}
                className={styles.checkbox}
              />
              <span className={styles.checkboxText}>Учитывать приоритеты клиентов</span>
            </label>
          </div>
        </div>
        
        <div className={styles.timeSettings}>
          <h4>Рабочие часы</h4>
          <div className={styles.timeInputs}>
            <Input
              type="time"
              value={settings.workStart}
              onChange={(value) => handleSettingChange('workStart', value)}
              size="sm"
              className={styles.timeInput}
            />
            <span className={styles.timeSeparator}>до</span>
            <Input
              type="time"
              value={settings.workEnd}
              onChange={(value) => handleSettingChange('workEnd', value)}
              size="sm"
              className={styles.timeInput}
            />
          </div>
          
          <h4>Обеденный перерыв</h4>
          <div className={styles.timeInputs}>
            <Input
              type="time"
              value={settings.lunchStart}
              onChange={(value) => handleSettingChange('lunchStart', value)}
              size="sm"
              className={styles.timeInput}
            />
            <span className={styles.timeSeparator}>до</span>
            <Input
              type="time"
              value={settings.lunchEnd}
              onChange={(value) => handleSettingChange('lunchEnd', value)}
              size="sm"
              className={styles.timeInput}
            />
          </div>
        </div>
      </Card>

      <Card padding="md" className={styles.actionsSection}>
        <Button 
          variant="primary" 
          onClick={handleOptimizeRoute}
          fullWidth
          loading={isOptimizing}
          size="lg"
        >
          Построить оптимальный маршрут
        </Button>
        
        <Button 
          variant="secondary" 
          onClick={handleShowNaiveRoute}
          fullWidth
          size="lg"
        >
          Показать наивный маршрут
        </Button>

        <div className={styles.actionButtons}>
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={handleExportRoute}
            disabled={points.length === 0}
          >
            Экспорт
          </Button>
          <Button 
            variant="danger" 
            size="sm" 
            onClick={handleClearAll}
            disabled={points.length === 0}
          >
            Очистить все
          </Button>
        </div>
      </Card>

      <Card padding="md" className={styles.pointsList}>
        <div className={styles.pointsHeader}>
          <h3>Точки маршрута</h3>
          <span className={styles.pointsCount}>({points.length})</span>
        </div>
        
        <div className={styles.pointsContainer}>
          {points.length === 0 ? (
            <div className={styles.emptyPoints}>
              <div className={styles.emptyIcon}>📍</div>
              <p>Нет добавленных точек</p>
              <p className={styles.emptyHint}>Добавьте точки через вкладки выше</p>
            </div>
          ) : (
            points.map((point, index) => (
              <Card 
                key={`${point.id}-${index}`} 
                padding="sm" 
                className={`${styles.pointItem} ${point.priority === 'VIP' ? styles.vip : ''}`}
              >
                <div className={styles.pointContent}>
                  <div className={styles.pointMain}>
                    <div className={styles.pointNumber}>{index + 1}</div>
                    <div className={styles.pointInfo}>
                      <div className={styles.pointTitle}>{point.title}</div>
                      <div className={styles.pointAddress}>{point.address}</div>
                    </div>
                  </div>
                  
                  <div className={styles.pointMeta}>
                    <div className={styles.pointTime}>
                      {point.startTime} - {point.endTime}
                    </div>
                    <div className={`${styles.pointPriority} ${point.priority === 'VIP' ? styles.vip : ''}`}>
                      {point.priority}
                    </div>
                  </div>
                  
                  <Button 
                    variant="danger"
                    size="sm"
                    onClick={() => handleRemovePoint(index)}
                    className={styles.removeButton}
                  >
                    🗑️
                  </Button>
                </div>
              </Card>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}