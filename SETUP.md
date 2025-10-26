# 🚀 Быстрый старт AI Route Optimizer

## Текущее состояние

✅ **Backend**: Запущен на `http://localhost:8000`  
✅ **Frontend**: Запущен на `http://localhost:3000`  
✅ **CORS**: Настроен  
✅ **API**: Полностью интегрирован  

## 🔗 Как использовать

1. Откройте браузер: `http://localhost:3000`
2. Перейдите на `/navigate`
3. Добавьте точки маршрута (CSV, вручную или с карты)
4. Нажмите "Построить оптимальный маршрут"

## 📡 API Endpoints (localhost:8000)

- `GET /` - Статус API
- `GET /health` - Проверка здоровья
- `GET /ml-status` - Статус ML компонентов
- `POST /optimize-with-coordinates` - Оптимизация маршрута
- `POST /compare-algorithms` - Сравнение алгоритмов
- `POST /upload-csv` - Загрузка CSV

## 🛠️ Если нужно перезапустить

### Backend:
```bash
cd backend
python -m app.main
```

### Frontend:
```bash
cd center_invest2
npm run dev
```

## 🧪 Тест API

```bash
curl http://localhost:8000/
```

Должен вернуть:
```json
{
  "message": "AI Route Optimizer API",
  "status": "active",
  "ml_available": true,
  "version": "2.1.0"
}
```

## ✅ Что работает

- ✅ Добавление точек через CSV
- ✅ Добавление точек вручную
- ✅ Оптимизация маршрута
- ✅ Сравнение алгоритмов
- ✅ Визуализация на карте
- ✅ Экспорт в CSV

## 🎯 Пример данных

Формат CSV для загрузки:
```csv
address,lat,lng,client_level,work_start,work_end
"Ростов-на-Дону, ул. Ленина, 1",47.23,39.72,VIP,09:00,18:00
"Ростов-на-Дону, ул. Большая Садовая, 1",47.24,39.73,STANDART,10:00,19:00
```

## 🆘 Проблемы?

1. Проверьте, что порты 3000 и 8000 свободны
2. Проверьте, что бэкенд запущен: `curl http://localhost:8000`
3. Проверьте `.env.local` в `center_invest2/`
