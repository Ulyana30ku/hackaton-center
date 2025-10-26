'use client'

import { useEffect, useRef, useState } from 'react'
import { RoutePoint, RouteData } from '@/src/types/index'
import styles from './RouteMap.module.css'

interface RouteMapProps {
  points: RoutePoint[]
  onMapClick?: (coords: [number, number]) => void
  onRouteBuilt?: (routeData: RouteData) => void
  optimalRoute?: RouteData | null
}

declare global {
  interface Window {
    ymaps: any
  }
}

export default function RouteMap({ points, onMapClick, onRouteBuilt, optimalRoute }: RouteMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<any>(null)
  const placemarks = useRef<any[]>([])
  const routeLine = useRef<any>(null)
  const [selectedCoords, setSelectedCoords] = useState<[number, number] | null>(null)

  useEffect(() => {
    const loadYandexMaps = () => {
      if (!window.ymaps) {
        const script = document.createElement('script')
        script.src = 'https://api-maps.yandex.ru/2.1/?lang=ru_RU&apikey=4b9032b2-ecf2-420f-9691-b3a3aa73eb5b'
        script.async = true
        script.onload = () => {
          console.log('Yandex Maps loaded')
          initMap()
        }
        script.onerror = () => {
          console.error('Failed to load Yandex Maps')
        }
        document.head.appendChild(script)
      } else {
        initMap()
      }
    }

    const initMap = () => {
      if (!window.ymaps) {
        console.error('Yandex Maps not loaded')
        return
      }

      window.ymaps.ready(() => {
        console.log('Yandex Maps ready')
        if (mapRef.current && !mapInstance.current && window.ymaps.Map) {
          mapInstance.current = new window.ymaps.Map(mapRef.current, {
            center: [47.2313, 39.7233],
            zoom: 11,
            controls: ['zoomControl', 'fullscreenControl']
          })

          mapInstance.current.controls.add('trafficControl')
          
          // Добавляем обработчик клика на карту
          mapInstance.current.events.add('click', (e: any) => {
            const coords = e.get('coords')
            setSelectedCoords(coords)
            onMapClick?.(coords)
          })
        }
      })
    }

    loadYandexMaps()
  }, [onMapClick])

  useEffect(() => {
    if (!mapInstance.current || !window.ymaps) return

    // Очищаем предыдущие метки
    placemarks.current.forEach(placemark => {
      mapInstance.current.geoObjects.remove(placemark)
    })
    placemarks.current = []

    // Добавляем новые метки
    points.forEach((point, index) => {
      const placemark = new window.ymaps.Placemark(
        [point.lat, point.lng],
        {
          balloonContent: `
            <b>${point.title}</b><br>
            ${point.address}<br>
            Приоритет: ${point.priority}<br>
            Время: ${point.startTime} - ${point.endTime}
          `,
          hintContent: point.title
        },
        {
          preset: point.priority === 'VIP' ? 'islands#redIcon' : 'islands#blueIcon',
          draggable: false
        }
      )

      mapInstance.current.geoObjects.add(placemark)
      placemarks.current.push(placemark)
    })

    if (points.length > 0) {
      fitToBounds()
    }
  }, [points])

  // Отрисовка оптимального маршрута при его получении
  useEffect(() => {
    if (optimalRoute && mapInstance.current && window.ymaps) {
      // Очищаем предыдущий маршрут
      if (routeLine.current) {
        mapInstance.current.geoObjects.remove(routeLine.current)
        routeLine.current = null
      }

      // Создаем маршрут через Yandex MultiRouter для отображения по дорогам
      if (optimalRoute.coordinates.length > 1) {
        const waypoints = optimalRoute.coordinates.map(coord => [coord.lat, coord.lng])
        
        // Используем MultiRouter для построения маршрута по дорогам
        const multiRoute = new window.ymaps.multiRouter.MultiRoute({
          referencePoints: waypoints,
          params: {
            routingMode: 'auto' // автомобильный маршрут
          }
        }, {
          boundsAutoApply: true,
          wayPointVisible: false, // скрываем промежуточные точки
          routeActiveStrokeWidth: 4,
          routeActiveStrokeColor: '#2563EB',
          routeInactiveStrokeColor: '#999999'
        })

        mapInstance.current.geoObjects.add(multiRoute)
        routeLine.current = multiRoute
        console.log('Route drawn on map via roads with', optimalRoute.coordinates.length, 'waypoints')
      } else {
        // Fallback на простую линию если точек мало
        routeLine.current = new window.ymaps.Polyline(
          optimalRoute.coordinates.map(coord => [coord.lat, coord.lng]),
          {},
          {
            strokeColor: '#2563EB',
            strokeWidth: 4,
            strokeOpacity: 0.7
          }
        )
        mapInstance.current.geoObjects.add(routeLine.current)
        console.log('Fallback: simple polyline drawn')
      }
    }
  }, [optimalRoute])

  const displayOptimalRoute = (routeData: RouteData) => {
    // Очищаем предыдущий маршрут
    if (routeLine.current) {
      mapInstance.current.geoObjects.remove(routeLine.current)
      routeLine.current = null
    }

    // Создаем маршрут через Yandex MultiRouter для отображения по дорогам
    if (routeData.coordinates.length > 1) {
      const waypoints = routeData.coordinates.map(coord => [coord.lat, coord.lng])
      
      const multiRoute = new window.ymaps.multiRouter.MultiRoute({
        referencePoints: waypoints,
        params: {
          routingMode: 'auto'
        }
      }, {
        boundsAutoApply: true,
        wayPointVisible: false,
        routeActiveStrokeWidth: 4,
        routeActiveStrokeColor: '#2563EB'
      })

      mapInstance.current.geoObjects.add(multiRoute)
      routeLine.current = multiRoute
    }

    onRouteBuilt?.(routeData)
  }

  const fitToBounds = () => {
    if (mapInstance.current && placemarks.current.length > 0) {
      mapInstance.current.setBounds(mapInstance.current.geoObjects.getBounds())
    }
  }

  const clearRoute = () => {
    if (routeLine.current) {
      mapInstance.current.geoObjects.remove(routeLine.current)
      routeLine.current = null
    }
  }

  const clearMap = () => {
    placemarks.current.forEach(placemark => {
      mapInstance.current.geoObjects.remove(placemark)
    })
    placemarks.current = []
    clearRoute()
  }

  const removeLastPoint = () => {
    if (placemarks.current.length > 0) {
      const lastPlacemark = placemarks.current.pop()
      mapInstance.current.geoObjects.remove(lastPlacemark)
    }
  }


  return (
    <div className={styles.mapSection}>
      <div ref={mapRef} className={styles.map}></div>
      <div className={styles.mapControls}>
        <button className={styles.mapBtn} onClick={clearRoute}>
            Очистить маршрут
        </button>
        <button className={styles.mapBtn} onClick={fitToBounds}>
          Обзор всех точек
        </button>
        <button className={styles.mapBtn} onClick={removeLastPoint}>
          Удалить последнюю
        </button>
      </div>
    </div>
  )
}