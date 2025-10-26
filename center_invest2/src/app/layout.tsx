import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'AI Маршрутизатор | ЦЕНТР-ИНВЕСТ',
  description: 'Оптимизация бизнес-маршрутов с искусственным интеллектом',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  )
}