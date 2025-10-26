'use client'

import { useState } from 'react'
import Sidebar from '@/src/components/navigate/Sidebar/Sidebar'
import RouteMap from '@/src/components/navigate/RouteMap/RouteMap'
import RouteInput from '@/src/components/navigate/RouteInput/RouteInput'
import RouteResults from '@/src/components/navigate/RouteResults/RouteResults'
import RouteSchedule from '@/src/components/navigate/RouteSchedule/RouteSchedule'
import Notification from '@/src/components/ui/Notification/Notification'
import { useNotifications } from '@/src/utils/notifications'
import { RoutePoint, RouteData } from '@/src/types/index'

export default function AppPage() {
  const [points, setPoints] = useState<RoutePoint[]>([])
  const [optimalRoute, setOptimalRoute] = useState<RouteData | null>(null)
  const [naiveRoute, setNaiveRoute] = useState<RouteData | null>(null)
  const [selectedCoords, setSelectedCoords] = useState<[number, number] | null>(null)
  const [activeTab, setActiveTab] = useState<'upload' | 'manual' | 'map'>('upload')
  const { notifications, removeNotification } = useNotifications()

  const handleOptimizeRoute = (route: RouteData) => {
    setOptimalRoute(route)
  }

  const handleShowNaiveRoute = (route: RouteData) => {
    setNaiveRoute(route)
  }

  const handleMapClick = (coords: [number, number] | null) => {
    setSelectedCoords(coords)
  }

  const handleRouteBuilt = (routeData: RouteData) => {
    setOptimalRoute(routeData)
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo">
          <h1>AI Маршрутизатор</h1>
        </div>
        <div className="header-info">
          <span className="time-saved">Сэкономлено: <strong>0 мин</strong></span>
        </div>
      </header>

      <div className="app-main-content">
        <Sidebar 
          points={points}
          setPoints={setPoints}
          onOptimizeRoute={handleOptimizeRoute}
          onShowNaiveRoute={handleShowNaiveRoute}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          selectedCoords={selectedCoords}
          onMapClick={handleMapClick}
        />
        
        <main className="app-content">
          <RouteMap 
            points={points} 
            onMapClick={handleMapClick}
            onRouteBuilt={handleRouteBuilt}
            optimalRoute={optimalRoute}
          />
          <RouteResults optimalRoute={optimalRoute} naiveRoute={naiveRoute} />
          <RouteSchedule schedule={optimalRoute?.schedule || []} />
        </main>
      </div>
      
      <Notification 
        notifications={notifications} 
        onRemove={removeNotification} 
      />
    </div>
  )
}