import Link from 'next/link'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.footerContent}>
          <div className={styles.footerBrand}>
            <div className={styles.logo}>ЦЕНТР-ИНВЕСТ</div>
            <p>Инновационные решения для бизнеса</p>
          </div>
          <div className={styles.footerLinks}>
            <div className={styles.footerColumn}>
              <h4>Продукт</h4>
              <a href="#about">О системе</a>
              <a href="#features">Возможности</a>
              <a href="#how-it-works">Как работает</a>
            </div>
            <div className={styles.footerColumn}>
              <h4>Компания</h4>
              <a href="#">О банке</a>
              <a href="#">Контакты</a>
              <a href="#">Документация</a>
            </div>
            <div className={styles.footerColumn}>
              <h4>Контакты</h4>
              <p>г. Ростов-на-Дону</p>
              <p>+7 (863) 200-00-00</p>
              <p>ai-routes@centrinvest.ru</p>
            </div>
          </div>
        </div>
        <div className={styles.footerCopyright}>
          <p>© 2024 ЦЕНТР-ИНВЕСТ. Все права защищены.</p>
        </div>
      </div>
    </footer>
  )
}