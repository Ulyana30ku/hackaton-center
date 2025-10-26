import styles from './Process.module.css'

export default function Process() {
  return (
    <section id="how-it-works" className={`${styles.section} ${styles.bgLight}`}>
      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>Простое решение сложных задач</h2>
        <div className={styles.processSteps}>
          <div className={styles.step}>
            <div className={styles.stepNumber}>1</div>
            <h3>Добавьте встречи</h3>
            <p>Загрузите CSV файл или добавьте адреса вручную через удобный интерфейс</p>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNumber}>2</div>
            <h3>AI анализирует</h3>
            <p>Наша система учитывает пробки, приоритеты и временные ограничения</p>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNumber}>3</div>
            <h3>Получите маршрут</h3>
            <p>Оптимальная последовательность встреч с детальным расписанием на день</p>
          </div>
          <div className={styles.step}>
            <div className={styles.stepNumber}>4</div>
            <h3>Экономьте время</h3>
            <p>Сосредоточьтесь на бизнесе, а не на планировании маршрутов</p>
          </div>
        </div>
      </div>
    </section>
  )
}