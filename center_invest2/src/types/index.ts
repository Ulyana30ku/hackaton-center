export interface RoutePoint {
    id: string
    address: string
    lat: number
    lng: number
    priority: 'Standart' | 'VIP'
    startTime: string
    endTime: string
    title: string
  }
  
  export interface RouteData {
    totalTime: string
    totalDistance: string
    pointsCount: number
    coordinates: Array<{ lat: number; lng: number }>
    schedule: Array<{
      time: string
      address: string
      priority: string
      title: string
    }>
  }
  
  export interface MapPopupData {
    coords: [number, number]
    address: string
  }


export interface ButtonProps {
    variant?: 'primary' | 'secondary' | 'danger' | 'success'
    size?: 'sm' | 'md' | 'lg'
    disabled?: boolean
    loading?: boolean
    fullWidth?: boolean
  }
  
  export interface InputProps {
    type?: 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'time'
    label?: string
    error?: string
    disabled?: boolean
    required?: boolean
    size?: 'sm' | 'md' | 'lg'
    icon?: string
  }
  
  export interface ModalProps {
    size?: 'sm' | 'md' | 'lg' | 'xl'
    showCloseButton?: boolean
    closeOnOverlayClick?: boolean
  }
  
  export interface NotificationProps {
    position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
  }