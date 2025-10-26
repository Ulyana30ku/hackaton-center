import Card from '@/src/components/ui/Card/Card'
import styles from './About.module.css'

export default function About() {
  return (
    <section id="about" className={styles.section}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>AI-решение для мобильных предпринимателей</h2>
        <p className={styles.sectionSubtitle}>
          Система автоматически строит оптимальные маршруты с учетом пробок, временных окон и приоритетов встреч
        </p>
        
        <div className={styles.featuresGrid}>
          <Card padding="lg" hover={true} className={styles.featureCard}>
            <h3>Умные алгоритмы</h3>
            <p>Graph Neural Networks анализируют сотни факторов для построения идеального маршрута</p>
          </Card>
          
          <Card padding="lg" hover={true} className={styles.featureCard}>
            <h3>Учет пробок</h3>
            <p>Актуальные данные о дорожной ситуации и интеллектуальный прогноз на день</p>
          </Card>
          
          <Card padding="lg" hover={true} className={styles.featureCard}>
            <h3>Временные окна</h3>
            <p>Автоматический учет графика работы клиентов и дедлайнов встреч</p>
          </Card>

          <Card padding="lg" hover={true} className={styles.featureCard}>
            <h3>Аналитика</h3>
            <p>Детальная статистика по эффективности маршрутов и экономии времени</p>
          </Card>
        </div>
      </div>
    </section>
  )
}