import styles from './Features.module.css'

export default function Features() {
  return (
    <section id="features" className={`${styles.section} ${styles.bgLight}`}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Преимущества для вашего бизнеса</h2>
        <p className={styles.sectionSubtitle}>
          Получите максимум от каждой рабочей поездки с помощью интеллектуального планирования
        </p>
        
        <div className={styles.featuresList}>
          <div className={styles.featureItem}>
            <div className={styles.featureNumber}>01</div>
            <div className={styles.featureContent}>
              <h3>Экономия времени</h3>
              <p>Сократите время в дороге до 65% за счет оптимизации последовательности встреч и учета пробок</p>
            </div>
          </div>
          
          <div className={styles.featureItem}>
            <div className={styles.featureNumber}>02</div>
            <div className={styles.featureContent}>
              <h3>Увеличение прибыли</h3>
              <p>Проводите на 40% больше встреч ежедневно, что напрямую влияет на вашу выручку</p>
            </div>
          </div>
          
          <div className={styles.featureItem}>
            <div className={styles.featureNumber}>03</div>
            <div className={styles.featureContent}>
              <h3>Снижение стресса</h3>
              <p>Избавьтесь от необходимости самостоятельно планировать маршруты и следить за временем</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}