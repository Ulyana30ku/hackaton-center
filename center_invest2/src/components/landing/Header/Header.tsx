import Link from 'next/link'
import Button from '@/src/components/ui/Button/Button'
import styles from './Header.module.css'

export default function Header() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav}>
        <div className={styles.navBrand}>
          <div className={styles.logo}>ЦЕНТР-ИНВЕСТ</div>
          <span className={styles.productName}>AI Маршрутизатор</span>
        </div>
        <div className={styles.navLinks}>
          <a href="#about" className={styles.navLink}>О продукте</a>
          <a href="#features" className={styles.navLink}>Преимущества</a>
          <a href="#how-it-works" className={styles.navLink}>Как работает</a>
          <Button variant="primary" size="sm">
            <Link href="/navigate">Попробовать</Link>
          </Button>
        </div>
      </nav>
    </header>
  )
}