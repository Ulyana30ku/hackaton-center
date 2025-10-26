import Link from 'next/link'
import styles from './Demo.module.css'

export default function Demo() {
  return (
    <section id="demo" className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Убедитесь в эффективности</h2>
        <p className={styles.sectionSubtitle}>Сравните обычное планирование с AI-оптимизацией</p>
        
        <div className={styles.demoComparison}>
          <div className={styles.comparisonItem}>
            <h3>Обычное планирование</h3>
            <div className={styles.routeBad}>
              <div className={styles.routePoint}>🏢 Офис</div>
              <div className={styles.routePoint}>Клиент A (10km)</div>
              <div className={styles.routePoint}>Клиент C (15km)</div>
              <div className={styles.routePoint}>Клиент B (8km)</div>
              <div className={styles.routeTotal}>4ч 20мин | 33km</div>
            </div>
          </div>
          <div className={styles.comparisonArrow}>→</div>
          <div className={styles.comparisonItem}>
            <h3>AI Маршрутизатор</h3>
            <div className={styles.routeGood}>
              <div className={styles.routePoint}>Офис</div>
              <div className={styles.routePoint}>Клиент B (5km)</div>
              <div className={styles.routePoint}>Клиент A (7km)</div>
              <div className={styles.routePoint}>Клиент C (6km)</div>
              <div className={styles.routeTotal}>2ч 50мин | 18km</div>
            </div>
          </div>
        </div>
        
        <div className={styles.demoCta}>
          <Link href="/app" className={styles.btnPrimary}>Попробовать бесплатно</Link>
          <p className={styles.ctaNote}>Демо-версия с тестовыми данными</p>
        </div>
      </div>
    </section>
  )
}