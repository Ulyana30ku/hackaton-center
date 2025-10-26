import { apiClient, ApiResponse } from './client'
import { RoutePoint, RouteData } from '@/src/types'


export interface OptimizeRouteRequest {
  points: RoutePoint[]
  optimization_type?: string
  start_time?: string
}


export interface OptimizeRouteResponse {
  optimized_route: Array<{
    order: number
    address: string
    coordinates: { lat: number; lng: number }
    priority: string
    title: string
    available_start: string
    available_end: string
    estimated_arrival: string
    meeting_end: string
    meeting_duration: number
    travel_time_to_next: number
    status: string
  }>
  total_distance: number
  total_time: number
  waypoint_order: number[]
  status: string
  algorithm: string
}


export const routesApi = {

  async optimizeRoute(request: OptimizeRouteRequest): Promise<ApiResponse<OptimizeRouteResponse>> {

    const backendRequest = {
      points: request.points.map(point => ({
        address: point.address,
        lat: point.lat,
        lng: point.lng,
        priority: point.priority.toLowerCase() === 'vip' ? 'high' : 'medium',
        available_start: point.startTime,
        available_end: point.endTime,
        title: point.title,
        meeting_duration: 45
      })),
      optimization_type: request.optimization_type || 'time',
      start_time: request.start_time || '09:00'
    }

    return apiClient.post<OptimizeRouteResponse>('/optimize-with-coordinates', backendRequest)
  },


  async compareAlgorithms(points: RoutePoint[]): Promise<ApiResponse<any>> {
    const backendRequest = {
      points: points.map(point => ({
        address: point.address,
        lat: point.lat,
        lng: point.lng,
        priority: point.priority.toLowerCase() === 'vip' ? 'high' : 'medium',
        available_start: point.startTime,
        available_end: point.endTime,
        title: point.title,
        meeting_duration: 45
      })),
      optimization_type: 'time',
      start_time: '09:00'
    }

    return apiClient.post('/compare-algorithms', backendRequest)
  },

  async getMLStatus(): Promise<ApiResponse<{
    ml_available: boolean
    optimizer_type: string
    features: {
      gnn_optimization: boolean
      csv_processing: boolean
      production_optimizer: boolean
      real_coordinates: boolean
    }
  }>> {
    return apiClient.get('/ml-status')
  },


  async uploadCSV(file: File): Promise<ApiResponse<any>> {
    const formData = new FormData()
    formData.append('file', file)


    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/upload-csv`, {
      method: 'POST',
      body: formData
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return {
      data,
      success: true
    }
  }
}


export const settingsApi = {

  async saveSettings(settings: {
    workHours: { start: string; end: string }
    lunchBreak: { start: string; end: string }
    preferences: {
      considerTraffic: boolean
      considerTimeWindows: boolean
      considerPriorities: boolean
    }
  }): Promise<ApiResponse<{ success: boolean }>> {
    return apiClient.post('/settings', settings)
  },


  async getSettings(): Promise<ApiResponse<{
    workHours: { start: string; end: string }
    lunchBreak: { start: string; end: string }
    preferences: {
      considerTraffic: boolean
      considerTimeWindows: boolean
      considerPriorities: boolean
    }
  }>> {
    return apiClient.get('/settings')
  }
}


export const analyticsApi = {

  async getRouteStats(): Promise<ApiResponse<{
    totalRoutes: number
    averageTimeSaved: string
    totalDistanceSaved: string
    mostFrequentDestinations: Array<{
      address: string
      visits: number
    }>
  }>> {
    return apiClient.get('/analytics/stats')
  },

  async getRouteHistory(): Promise<ApiResponse<Array<{
    id: string
    date: string
    pointsCount: number
    totalTime: string
    totalDistance: string
    timeSaved: string
  }>>> {
    return apiClient.get('/analytics/history')
  }
}
