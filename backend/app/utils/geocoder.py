from ..models import Coordinate


MOSCOW_LOCATIONS = {
    "красная площадь": {"lat": 55.7539, "lng": 37.6208},
    "тверская": {"lat": 55.7602, "lng": 37.6065},
    "арбат": {"lat": 55.7478, "lng": 37.5915},
    "вднх": {"lat": 55.8219, "lng": 37.6383},
    "киевский вокзал": {"lat": 55.7439, "lng": 37.5667},
    "ленинский проспект": {"lat": 55.7077, "lng": 37.5783},
    "новый арбат": {"lat": 55.7520, "lng": 37.5885},
    "лужники": {"lat": 55.7158, "lng": 37.5537},
    "сити": {"lat": 55.7494, "lng": 37.5395},
    "рижский вокзал": {"lat": 55.7932, "lng": 37.6321}
}

class Geocoder:
    def geocode(self, address: str):
        """Упрощенное геокодирование - ищет в словаре или генерирует координаты"""
        address_lower = address.lower()
        
        # Пробуем найти в словаре
        for key, coords in MOSCOW_LOCATIONS.items():
            if key in address_lower:
                return Coordinate(lat=coords["lat"], lng=coords["lng"], address=address)
        
        # Если не нашли - генерируем случайные координаты в пределах Москвы
        import random
        lat = 55.75 + random.uniform(-0.1, 0.1)  # Центр Москвы ±0.1
        lng = 37.62 + random.uniform(-0.1, 0.1)
        return Coordinate(lat=lat, lng=lng, address=address)

class MapService:
    def get_distance_matrix(self, coordinates):
        """Упрощенная матрица расстояний на основе реальных расстояний"""
        n = len(coordinates)
        distances = [[0] * n for _ in range(n)]
        durations = [[0] * n for _ in range(n)]
        
        for i in range(n):
            for j in range(n):
                if i != j:
                    # Реальное расстояние между точками (формула Haversine)
                    dist_km = self._calculate_distance(
                        coordinates[i].lat, coordinates[i].lng,
                        coordinates[j].lat, coordinates[j].lng
                    )
                    distances[i][j] = dist_km
                    
                    # Предполагаем среднюю скорость 40 км/ч в городе
                    # + добавляем случайность для имитации пробок
                    import random
                    base_time_hours = dist_km / 40
                    traffic_factor = 1 + random.uniform(0.2, 0.8)  # +20-80% из-за пробок
                    durations[i][j] = int(base_time_hours * 3600 * traffic_factor)
                    
        return {'distances': distances, 'durations': durations}
    
    def _calculate_distance(self, lat1, lon1, lat2, lon2):
        """Расчет расстояния между двумя точками в км"""
        from math import radians, sin, cos, sqrt, atan2
        
        R = 6371  # Радиус Земли в км
        
        lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
        c = 2 * atan2(sqrt(a), sqrt(1-a))
        
        return R * c
    
    def get_route_polyline(self, coordinates):
        """Генерируем упрощенную полилинию для отрисовки"""
        # Для демо просто возвращаем фиктивные данные
        # В реальном приложении здесь была бы сложная кодировка координат
        return "simulated_polyline_for_demo"