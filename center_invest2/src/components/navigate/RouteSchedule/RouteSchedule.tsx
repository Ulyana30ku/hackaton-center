import Card from '@/src/components/ui/Card/Card'
import { RouteData } from '@/src/types/index'
import styles from './RouteSchedule.module.css'

interface RouteScheduleProps {
  schedule: Array<{
    time: string
    address: string
    priority: string
    title: string
  }>
}

export default function RouteSchedule({ schedule }: RouteScheduleProps) {
    return (
      <Card padding="lg" className={styles.routeDetails}>
        <h3>Детализированный план дня</h3>
        <div className={styles.schedule}>
          {schedule.length === 0 ? (
            <Card padding="lg" className={styles.emptySchedule}>
              <p>Маршрут еще не построен</p>
              <p className={styles.hint}>Добавьте точки и нажмите "Построить оптимальный маршрут"</p>
            </Card>
          ) : (
            schedule.map((item, index) => (
              <Card 
                key={index} 
                padding="md" 
                className={`${styles.scheduleItem} ${item.priority === 'VIP' ? styles.vip : ''}`}
              >
                <div className={styles.scheduleTime}>{item.time}</div>
                <div className={styles.scheduleAddress}>
                  <strong>{item.title}</strong>
                  <div className={styles.addressDetail}>{item.address}</div>
                </div>
                <div className={`${styles.schedulePriority} ${item.priority === 'VIP' ? styles.vip : ''}`}>
                  {item.priority}
                </div>
              </Card>
            ))
          )}
        </div>
      </Card>
    )
  }