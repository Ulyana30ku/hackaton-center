import { RoutePoint } from '@/src/types'

declare global {
  interface Window {
    ymaps: any
  }
}


export interface Coordinates {
  lat: number
  lng: number
}


export interface GeocodedAddress {
  address: string
  coordinates: Coordinates
}


export const loadYandexMaps = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (window.ymaps) {
      resolve()
      return
    }

    const script = document.createElement('script');
    script.src = 'https://api-maps.yandex.ru/2.1/?apikey=4b9032b2-ecf2-420f-9691-b3a3aa73eb5b&lang=ru_RU'
    script.onload = () => console.log('Yandex Maps loaded');
    script.onerror = () => console.error('Failed to load Yandex Maps');
    document.head.appendChild(script);
  })
}

export const geocodeAddress = async (address: string): Promise<GeocodedAddress> => {
  if (!window.ymaps) {
    await loadYandexMaps()
  }

  return new Promise((resolve, reject) => {
    window.ymaps.geocode(address, {
      results: 1
    }).then((res: any) => {
      const firstGeoObject = res.geoObjects.get(0)
      
      if (!firstGeoObject) {
        reject(new Error('Адрес не найден'))
        return
      }
      
      const coords = firstGeoObject.geometry.getCoordinates()
      const foundAddress = firstGeoObject.getAddressLine()
      
      resolve({
        address: foundAddress,
        coordinates: {
          lat: coords[0],
          lng: coords[1]
        }
      })
    }).catch((error: Error) => {
      reject(error)
    })
  })
}

export const reverseGeocode = async (coords: Coordinates): Promise<string> => {
  if (!window.ymaps) {
    await loadYandexMaps()
  }

  return new Promise((resolve, reject) => {
    window.ymaps.geocode([coords.lat, coords.lng], {
      results: 1
    }).then((res: any) => {
      const firstGeoObject = res.geoObjects.get(0)
      
      if (!firstGeoObject) {
        reject(new Error('Адрес не найден'))
        return
      }
      
      resolve(firstGeoObject.getAddressLine())
    }).catch((error: Error) => {
      reject(error)
    })
  })
}

export const calculateDistance = (coord1: Coordinates, coord2: Coordinates): number => {
  const R = 6371
  const dLat = (coord2.lat - coord1.lat) * Math.PI / 180
  const dLng = (coord2.lng - coord1.lng) * Math.PI / 180
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(coord1.lat * Math.PI / 180) * Math.cos(coord2.lat * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export const calculateBounds = (points: RoutePoint[]): Coordinates[] => {
  if (points.length === 0) {
    return [
      { lat: 47.221532, lng: 39.704423 },
      { lat: 47.258743, lng: 39.745672 }
    ]
  }

  const lats = points.map(p => p.lat)
  const lngs = points.map(p => p.lng)
  
  return [
    { lat: Math.min(...lats) - 0.01, lng: Math.min(...lngs) - 0.01 },
    { lat: Math.max(...lats) + 0.01, lng: Math.max(...lngs) + 0.01 }
  ]
}

export const createPlacemark = (point: RoutePoint, index: number) => {
  return new window.ymaps.Placemark(
    [point.lat, point.lng],
    {
      balloonContent: `
        <b>${point.title}</b><br>
        ${point.address}<br>
        Приоритет: ${point.priority}<br>
        Время: ${point.startTime} - ${point.endTime}<br>
        Порядок: ${index + 1}
      `,
      hintContent: `${index + 1}. ${point.title}`
    },
    {
      preset: point.priority === 'VIP' ? 'islands#redIcon' : 'islands#blueIcon',
      draggable: false
    }
  )
}

export const createRouteLine = (coordinates: Coordinates[], color: string = '#2563EB') => {
  return new window.ymaps.Polyline(
    coordinates.map(coord => [coord.lat, coord.lng]),
    {},
    {
      strokeColor: color,
      strokeWidth: 4,
      strokeOpacity: 0.7
    }
  )
}

export const isValidCoordinates = (lat: number, lng: number): boolean => {
  return (
    lat >= -90 && lat <= 90 &&
    lng >= -180 && lng <= 180 &&
    !isNaN(lat) && !isNaN(lng)
  )
}

export const getCenterPoint = (points: RoutePoint[]): Coordinates => {
  if (points.length === 0) {
    return { lat: 47.2313, lng: 39.7233 }
  }

  const avgLat = points.reduce((sum, p) => sum + p.lat, 0) / points.length
  const avgLng = points.reduce((sum, p) => sum + p.lng, 0) / points.length

  return { lat: avgLat, lng: avgLng }
}