import { RouteData } from '@/src/types/index'
import styles from './RouteResults.module.css'

interface RouteResultsProps {
  optimalRoute: RouteData | null
  naiveRoute: RouteData | null
}

export default function RouteResults({ optimalRoute, naiveRoute }: RouteResultsProps) {
  const calculateSavings = () => {
    if (!optimalRoute || !naiveRoute) return null

    const optimalTime = parseTime(optimalRoute.totalTime)
    const naiveTime = parseTime(naiveRoute.totalTime)
    const optimalDistance = parseDistance(optimalRoute.totalDistance)
    const naiveDistance = parseDistance(naiveRoute.totalDistance)

    return {
      timeSaved: formatTime(naiveTime - optimalTime),
      distanceSaved: `${naiveDistance - optimalDistance} км`,
      extraMeetings: `+${Math.floor((naiveTime - optimalTime) / 30)}`
    }
  }

  const parseTime = (timeStr: string): number => {
    const hoursMatch = timeStr.match(/(\d+)ч/)
    const minutesMatch = timeStr.match(/(\d+)мин/)
    const hours = hoursMatch ? parseInt(hoursMatch[1]) : 0
    const minutes = minutesMatch ? parseInt(minutesMatch[1]) : 0
    return hours * 60 + minutes
  }

  const parseDistance = (distanceStr: string): number => {
    const match = distanceStr.match(/(\d+)/)
    return match ? parseInt(match[1]) : 0
  }

  const formatTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}ч ${mins}мин`
  }

  const savings = calculateSavings()

  return (
    <div className={styles.comparisonSection}>
      <div className={styles.comparisonCards}>
        <div className={styles.card}>
          <h3>Оптимальный маршрут (GNN)</h3>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.label}>Общее время:</span>
              <span className={styles.value}>
                {optimalRoute?.totalTime || '-'}
              </span>
            </div>
            <div className={styles.stat}>
              <span className={styles.label}>Расстояние:</span>
              <span className={styles.value}>
                {optimalRoute?.totalDistance || '-'}
              </span>
            </div>
            <div className={styles.stat}>
              <span className={styles.label}>Количество точек:</span>
              <span className={styles.value}>
                {optimalRoute?.pointsCount || '-'}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <h3>Обычный маршрут</h3>
          <div className={styles.stats}>
            <div className={styles.stat}>
              <span className={styles.label}>Общее время:</span>
              <span className={styles.value}>
                {naiveRoute?.totalTime || '-'}
              </span>
            </div>
            <div className={styles.stat}>
              <span className={styles.label}>Расстояние:</span>
              <span className={styles.value}>
                {naiveRoute?.totalDistance || '-'}
              </span>
            </div>
            <div className={styles.stat}>
              <span className={styles.label}>Количество точек:</span>
              <span className={styles.value}>
                {naiveRoute?.pointsCount || '-'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {savings && (
        <div className={styles.savingsCard}>
          <h3>Ваша выгода</h3>
          <div className={styles.savingsStats}>
            <div className={styles.savingItem}>
              <span className={styles.savingLabel}>Экономия времени:</span>
              <span className={styles.savingValue}>{savings.timeSaved}</span>
            </div>
            <div className={styles.savingItem}>
              <span className={styles.savingLabel}>Экономия расстояния:</span>
              <span className={styles.savingValue}>{savings.distanceSaved}</span>
            </div>
            <div className={styles.savingItem}>
              <span className={styles.savingLabel}>Доп. встречи в день:</span>
              <span className={styles.savingValue}>{savings.extraMeetings}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}