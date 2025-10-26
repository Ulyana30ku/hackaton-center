

Эта папка содержит все API запросы к бэкенду.

## Структура

```
src/api/
├── client.ts          # Базовый API клиент
├── routes.ts          # API функции для маршрутов
├── index.ts           # Главный файл экспорта
└── README.md          # Документация
```

## Использование

### Импорт API функций

```typescript
import { routesApi, settingsApi, analyticsApi } from '@/src/api'
```

### Примеры использования

#### Оптимизация маршрута
```typescript
const response = await routesApi.optimizeRoute({
  points: routePoints,
  considerTimeWindows: true,
  considerTraffic: true,
  considerPriorities: true,
  workStart: '09:00',
  workEnd: '18:00',
  lunchStart: '13:00',
  lunchEnd: '14:00'
})

if (response.success) {
  // Используем response.data
}
```

#### Получение настроек
```typescript
const settings = await settingsApi.getSettings()
```

#### Экспорт маршрута
```typescript
const exportResult = await routesApi.exportRoute(routeData, 'csv')
```

## Конфигурация

API клиент автоматически использует переменную окружения `NEXT_PUBLIC_API_URL` или fallback на `http://localhost:8000`.

## Обработка ошибок

Все API функции возвращают объект с полями:
- `success: boolean` - успешность запроса
- `data: T` - данные ответа
- `message?: string` - сообщение об ошибке

При ошибке API клиент автоматически переключается на fallback режим.
