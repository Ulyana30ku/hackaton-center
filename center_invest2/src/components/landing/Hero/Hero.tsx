import Link from 'next/link'
import Button from '@/src/components/ui/Button/Button'
import Card from '@/src/components/ui/Card/Card'
import styles from './Hero.module.css'

export default function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroContent}>
        <h1 className={styles.heroTitle}>Оптимизация бизнес-маршрутов с искусственным интеллектом</h1>
        <p className={styles.heroSubtitle}>
          Увеличивайте количество встреч, экономьте время на дорогу, повышайте эффективность вашего бизнеса
        </p>
        
        <div className={styles.heroActions}>
          <Button variant="primary" size="lg">
            <Link href="/navigate">Начать использовать</Link>
          </Button>
        </div>
        
        <div className={styles.heroStats}>
          <Card padding="sm" className={styles.statCard}>
            <div className={styles.stat}>
              <div className={styles.statNumber}>+40%</div>
              <div className={styles.statLabel}>клиентских встреч</div>
            </div>
          </Card>
          <Card padding="sm" className={styles.statCard}>
            <div className={styles.stat}>
              <div className={styles.statNumber}>-65%</div>
              <div className={styles.statLabel}>времени в пробках</div>
            </div>
          </Card>
          <Card padding="sm" className={styles.statCard}>
            <div className={styles.stat}>
              <div className={styles.statNumber}>1.5 ч</div>
              <div className={styles.statLabel}>экономия в день</div>
            </div>
          </Card>
        </div>
      </div>
      <div className={styles.heroVisual}>
        <Card padding="lg" className={styles.mockup}>
          <div className={styles.mockupPlaceholder}>📱 Интерфейс приложения</div>
        </Card>
      </div>
    </section>
  )
}