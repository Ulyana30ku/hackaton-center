# AI Route Optimizer 🚀

Интеллектуальная система оптимизации маршрутов с использованием GNN и ML алгоритмов.

## 🏗️ Архитектура

- **Backend**: FastAPI + GNN оптимизатор (Python)
- **Frontend**: Next.js + TypeScript (React)
- **ML**: PyTorch Geometric для оптимизации маршрутов

## 🚀 Быстрый старт

### 1. Запуск Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # или venv\Scripts\activate на Windows
pip install -r requirements.txt
python -m app.main
```

Backend будет доступен на `http://localhost:8000`

### 2. Запуск Frontend

```bash
cd center_invest2
npm install
npm run dev
```

Frontend будет доступен на `http://localhost:3000`

### 3. Проверка работы

Откройте браузер на `http://localhost:3000` и перейдите на страницу `/navigate`

## 📡 API Endpoints

Backend предоставляет следующие эндпоинты:

- `GET /` - Информация о API
- `GET /health` - Проверка здоровья сервиса
- `GET /ml-status` - Статус ML компонентов
- `POST /optimize-with-coordinates` - Оптимизация маршрута с координатами
- `POST /compare-algorithms` - Сравнение алгоритмов оптимизации
- `POST /upload-csv` - Обработка CSV файлов

## 🔧 Конфигурация

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend

Настройка CORS уже включена для работы с фронтендом.

##  Функционал

- Добавление точек маршрута (CSV, вручную, с карты)
- Оптимизация маршрута с учетом:
  - Приоритетов клиентов
  - Временных окон
  - Пробок
  - Использованием GNN алгоритмов
-  Сравнение алгоритмов оптимизации
-  Визуализация маршрута на карте
-  Экспорт маршрута в CSV

##  Технологии

**Backend:**
- FastAPI
- PyTorch Geometric
- NetworkX
- Pandas

**Frontend:**
- Next.js 14
- TypeScript
- Leaflet для карт
- TailwindCSS

##  Примеры использования

### Добавление точек через CSV

Формат CSV:
```csv
address,lat,lng,client_level,work_start,work_end
"Ростов-на-Дону, ул. Ленина, 1",47.23,39.72,VIP,09:00,18:00
```

### Оптимизация маршрута

```javascript
const response = await routesApi.optimizeRoute({
  points: [
    {
      address: "Ростов-на-Дону, ул. Ленина, 1",
      lat: 47.23,
      lng: 39.72,
      priority: "VIP",
      startTime: "09:00",
      endTime: "18:00",
      title: "Клиент 1"
    }
  ],
  optimization_type: "time",
  start_time: "09:00"
})
```

##  Доработки

- [x] Интеграция Frontend и Backend
- [x] API endpoints
- [x] Обработка координат
- [x] CORS настройка
- [ ] Аутентификация
- [ ] История маршрутов
- [ ] Аналитика

##  Лицензия

MIT
