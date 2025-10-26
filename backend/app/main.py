from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
import uvicorn
import random
from math import radians, sin, cos, sqrt, atan2
import datetime
import pandas as pd
import numpy as np
import os
import json
import sys
import requests
import os

YANDEX_FUNCTION_URL = os.getenv('YANDEX_FUNCTION_URL', 'https://functions.yandexcloud.net/d4e9hnglvq40gfsh691h')

current_dir = os.path.dirname(os.path.abspath(__file__))
sys.path.append(current_dir)

try:
    from services.gnn_optimizer import RealGNNOptimizer
    from services.production_optimizer import ProductionRouteOptimizer
    from utils.data_loader import UniversalDataLoader
    ML_COMPONENTS_AVAILABLE = True
    print(" ML компоненты загружены")
except ImportError as e:
    print(f" ML компоненты недоступны: {e}")
    ML_COMPONENTS_AVAILABLE = False

class AddressRequest(BaseModel):
    address: str
    priority: Optional[str] = "medium"
    meeting_time: Optional[str] = None
    time_window_start: Optional[str] = None
    time_window_end: Optional[str] = None

class FrontendPoint(BaseModel):
    address: str
    lat: float
    lng: float
    priority: str
    available_start: str
    available_end: str
    title: str
    meeting_duration: int = 45

class RouteRequest(BaseModel):
    addresses: List[AddressRequest]
    start_location: Optional[str] = None
    end_location: Optional[str] = None
    optimization_type: str = "time"

class FrontendRouteRequest(BaseModel):
    points: List[FrontendPoint]
    optimization_type: str = "time"
    start_time: str = "09:00"

class RouteResponse(BaseModel):
    optimized_route: List[Dict[str, Any]]
    total_distance: float
    total_time: float
    polyline: Optional[str] = None
    waypoint_order: List[int]
    status: str = "success"
    algorithm: str

class Coordinate(BaseModel):
    lat: float
    lng: float
    address: Optional[str] = None

class CSVUploadResponse(BaseModel):
    message: str
    points_loaded: int
    sample_data: List[Dict]
    algorithm_used: str
    optimized_route: List[Dict]  
    metrics: Optional[Dict] = None

class ComparisonResponse(BaseModel):
    gnn_route: Dict[str, Any]
    naive_route: Dict[str, Any]
    comparison: Dict[str, Any]

async def send_telegram_notification(notification_type: str, data: Dict):
    """Отправка уведомления через Яндекс Функцию"""
    try:
        payload = {
            'type': notification_type,
            'data': data
        }
        
        response = requests.post(
            YANDEX_FUNCTION_URL,
            json=payload,
            headers={'Content-Type': 'application/json'}
        )
        
        return response.status_code == 200
    except Exception as e:
        print(f" Ошибка отправки уведомления: {e}")
        return False

class HybridRouteOptimizer:
    def __init__(self):        
        if ML_COMPONENTS_AVAILABLE:
            self.gnn_optimizer = RealGNNOptimizer()
            self.production_optimizer = ProductionRouteOptimizer()
            self.data_loader = UniversalDataLoader()
            self.ml_available = True
            print(" Гибридный оптимизатор с ML инициализирован")
        else:
            self.ml_available = False
            print(" Гибридный оптимизатор работает без ML компонентов")
    
    def _haversine_distance(self, lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        R = 6371
        lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
        dlat = lat2 - lat1
        dlon = lon2 - lon1
        a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
        c = 2 * atan2(sqrt(a), sqrt(1-a))
        return R * c
    
    def optimize_route(self, addresses: List[AddressRequest]) -> Dict[str, Any]:
        """Оптимизация маршрута по адресам (для обратной совместимости)"""
        try:
            points = []
            for i, addr in enumerate(addresses):
                lat = 47.23 + random.uniform(-0.05, 0.05)
                lng = 39.72 + random.uniform(-0.05, 0.05)
                
                point = FrontendPoint(
                    address=addr.address,
                    lat=lat,
                    lng=lng,
                    priority=addr.priority,
                    available_start=addr.time_window_start or "09:00",
                    available_end=addr.time_window_end or "18:00",
                    title=f"Точка {i+1}",
                    meeting_duration=45
                )
                points.append(point)
            
            return self.optimize_with_coordinates(points)
            
        except Exception as e:
            return {"error": f"Ошибка оптимизации: {str(e)}"}
    
    def optimize_with_coordinates(self, points: List[FrontendPoint], start_time: str = "09:00") -> Dict[str, Any]:
        if len(points) < 2:
            return {"error": "Недостаточно точек для построения маршрута"}
        
        if self.ml_available and len(points) >= 3:
            try:
                print(" Используем GNN оптимизацию с реальными координатами...")
                route_indices = self._gnn_optimize_with_coordinates(points)
                result = self._format_realistic_schedule(route_indices, points, start_time, "gnn")
            except Exception as e:
                print(f" GNN оптимизация не удалась: {e}")
                result = self._priority_optimize_with_coordinates(points, start_time)
        else:
            result = self._priority_optimize_with_coordinates(points, start_time)
        
        return result
    
    def _gnn_optimize_with_coordinates(self, points: List[FrontendPoint]) -> List[int]:
        ml_points = []
        for i, point in enumerate(points):
            ml_point = {
                'id': i + 1,
                'address': point.address,
                'lat': point.lat,
                'lon': point.lng,
                'client_level': self._convert_priority_to_level(point.priority),
                'work_start': self._time_to_minutes(point.available_start),
                'work_end': self._time_to_minutes(point.available_end),
                'dynamic_criteria': random.randint(1, 3)
            }
            ml_points.append(ml_point)
        
        time_matrix = self._create_realistic_time_matrix(points)
        route_indices = self.gnn_optimizer.optimize_route(ml_points, time_matrix)
        return route_indices
    
    def _priority_optimize_with_coordinates(self, points: List[FrontendPoint], start_time: str) -> Dict[str, Any]:
        n = len(points)
        
        # УЛУЧШЕННЫЙ АЛГОРИТМ - сортируем по приоритету и времени
        point_indices = list(range(n))
        point_indices.sort(key=lambda i: (
            -self._get_priority_score(points[i].priority),
            self._time_to_minutes(points[i].available_start)
        ))
        
        route_indices = []
        current_time = self._parse_time(start_time)
        
        for point_idx in point_indices:
            point = points[point_idx]
            
            travel_time = 0
            if route_indices:
                last_point_idx = route_indices[-1]
                dist = self._haversine_distance(
                    points[last_point_idx].lat, points[last_point_idx].lng,
                    point.lat, point.lng
                )
                travel_time = (dist / 30 * 60) * 1.5
            
            arrival_time = current_time + datetime.timedelta(minutes=travel_time)
            
            available_start = self._parse_time(point.available_start)
            if arrival_time < available_start:
                arrival_time = available_start
            
            available_end = self._parse_time(point.available_end)
            meeting_end = arrival_time + datetime.timedelta(minutes=point.meeting_duration)
            
            if meeting_end <= available_end:
                route_indices.append(point_idx)
                current_time = meeting_end
        
        if len(route_indices) < 2:
            route_indices = self._fallback_optimization(points)
        
        return self._format_realistic_schedule(route_indices, points, start_time, "improved_priority")
    
    def _fallback_optimization(self, points: List[FrontendPoint]) -> List[int]:
        """Резервный алгоритм когда улучшенный не справляется"""
        n = len(points)
        distance_matrix = [[0.0] * n for _ in range(n)]
        
        for i in range(n):
            for j in range(n):
                if i != j:
                    distance_matrix[i][j] = self._haversine_distance(
                        points[i].lat, points[i].lng,
                        points[j].lat, points[j].lng
                    )
        
        start_point = self._find_start_point(points)
        route_indices = [start_point]
        visited = [False] * n
        visited[start_point] = True
        current = start_point
        
        while len(route_indices) < n:
            best_next = None
            best_score = -float('inf')
            
            for next_point in range(n):
                if not visited[next_point]:
                    dist = distance_matrix[current][next_point]
                    priority_score = self._get_priority_score(points[next_point].priority)
                    
                    # Улучшенная формула оценки
                    score = (priority_score * 15) - (dist * 2)
                    
                    if score > best_score:
                        best_score = score
                        best_next = next_point
            
            if best_next is not None:
                route_indices.append(best_next)
                visited[best_next] = True
                current = best_next
            else:
                break
        
        return route_indices
    
    def _format_realistic_schedule(self, route_indices: List[int], points: List[FrontendPoint], 
                                 start_time: str, algorithm: str) -> Dict[str, Any]:
        total_distance = 0
        optimized_points = []
        
        current_time = self._parse_time(start_time)
        
        for i, point_idx in enumerate(route_indices):
            point = points[point_idx]
            
            arrival_time = current_time
            
            available_start = self._parse_time(point.available_start)
            if arrival_time < available_start:
                arrival_time = available_start
            
            available_end = self._parse_time(point.available_end)
            status = "on_time"
            if arrival_time > available_end:
                status = "late"
            
            meeting_end = arrival_time + datetime.timedelta(minutes=point.meeting_duration)
            
            travel_time_to_next = datetime.timedelta(minutes=0)
            if i < len(route_indices) - 1:
                next_point_idx = route_indices[i + 1]
                dist = self._haversine_distance(
                    point.lat, point.lng,
                    points[next_point_idx].lat, points[next_point_idx].lng
                )
                travel_time = (dist / 30 * 60) * 1.5
                travel_time_to_next = datetime.timedelta(minutes=travel_time)
                total_distance += dist
            
            point_data = {
                'order': i + 1,
                'address': point.address,
                'coordinates': {'lat': point.lat, 'lng': point.lng},
                'priority': point.priority,
                'title': point.title,
                'available_start': point.available_start,
                'available_end': point.available_end,
                'estimated_arrival': arrival_time.strftime("%H:%M"),
                'meeting_end': meeting_end.strftime("%H:%M"),
                'meeting_duration': point.meeting_duration,
                'travel_time_to_next': round(travel_time_to_next.total_seconds() / 60, 1),
                'status': status
            }
            
            optimized_points.append(point_data)
            current_time = meeting_end + travel_time_to_next
        
        total_working_minutes = (current_time - self._parse_time(start_time)).total_seconds() / 60
        
        return {
            'optimized_route': optimized_points,
            'total_distance': round(total_distance, 2),
            'total_time': round(total_working_minutes, 1),
            'waypoint_order': route_indices,
            'status': 'success',
            'algorithm': algorithm
        }
    
    def _find_start_point(self, points: List[FrontendPoint]) -> int:
        max_priority = -1
        start_index = 0
        
        for i, point in enumerate(points):
            priority_score = self._get_priority_score(point.priority)
            if priority_score > max_priority:
                max_priority = priority_score
                start_index = i
        
        return start_index
    
    def _get_priority_score(self, priority: str) -> int:
        priority_scores = {'high': 3, 'medium': 2, 'low': 1}
        return priority_scores.get(priority, 2)
    
    def _convert_priority_to_level(self, priority: str) -> str:
        priority_map = {'high': 'VIP', 'medium': 'STANDART', 'low': 'ECONOM'}
        return priority_map.get(priority, 'STANDART')
    
    def _time_to_minutes(self, time_str: str) -> int:
        try:
            if ':' in time_str:
                parts = time_str.split(':')
                hours = int(parts[0])
                minutes = int(parts[1]) if len(parts) > 1 else 0
                return hours * 60 + minutes
            else:
                return 9 * 60  
        except:
            return 9 * 60
    
    def _create_realistic_time_matrix(self, points: List[FrontendPoint]) -> np.ndarray:
        n = len(points)
        time_matrix = np.zeros((n, n))
        
        for i in range(n):
            for j in range(n):
                if i != j:
                    dist = self._haversine_distance(
                        points[i].lat, points[i].lng,
                        points[j].lat, points[j].lng
                    )
                    
                    base_time = (dist / 40 * 60)
                    traffic_factor = self._calculate_universal_traffic(dist)
                    time_matrix[i][j] = base_time * traffic_factor
        
        return time_matrix
    
    def _calculate_universal_traffic(self, distance_km: float) -> float:
        if distance_km < 2:
            return 2.0  
        elif distance_km < 5:
            return 1.7  
        elif distance_km < 15:
            return 1.4  
        elif distance_km < 50:
            return 1.1  
        else:
            return 1.0  
    
    def _parse_time(self, time_str: str) -> datetime.datetime:
        try:
            hours, minutes = map(int, time_str.split(':'))
            return datetime.datetime.now().replace(hour=hours, minute=minutes, second=0, microsecond=0)
        except:
            return datetime.datetime.now().replace(hour=9, minute=0, second=0, microsecond=0)
    
    def optimize_from_csv(self, file_path: str = None) -> Dict[str, Any]:
        if not self.ml_available:
            return {"error": "ML компоненты недоступны"}
        
        try:
            points = self.data_loader.load_data(file_path)
            
            if len(points) < 2:
                return {"error": "Недостаточно данных в файле"}
            
            print(f" Загружено {len(points)} точек из CSV")
            
            result = self.production_optimizer.optimize_realistic_route(points)
            
            optimized_addresses = []
            
            for i, detail in enumerate(result['metrics']['route_details']):
                addr_data = {
                    'order': i + 1,
                    'address': detail['address'],
                    'coordinates': {
                        'lat': detail['coordinates'][0],
                        'lng': detail['coordinates'][1]
                    },
                    'priority': 'high' if 'VIP' in str(detail['client_level']).upper() else 'medium',
                    'estimated_arrival': detail['arrival_time'],
                    'departure_time': detail['departure_time'],
                    'status': detail['status']
                }
                optimized_addresses.append(addr_data)
            
            return {
                'optimized_route': optimized_addresses,
                'total_distance': result['metrics']['total_travel_time'] / 60 * 40,
                'total_time': result['metrics']['total_time'],
                'waypoint_order': result['metrics']['completed_points'],
                'status': 'success',
                'algorithm': 'production_optimizer',
                'metrics': result['metrics']
            }
            
        except Exception as e:
            return {"error": f"Ошибка обработки CSV: {str(e)}"}
    
    def compare_algorithms(self, points: List[FrontendPoint]) -> Dict[str, Any]:
        gnn_result = self.optimize_with_coordinates(points)
        naive_result = self._naive_route_with_coordinates(points)
        
        naive_time = naive_result.get('total_time', 0) or 1
        naive_distance = naive_result.get('total_distance', 0) or 1
        
        comparison = {
            'gnn_total_time': gnn_result.get('total_time', 0),
            'naive_total_time': naive_result.get('total_time', 0),
            'gnn_total_distance': gnn_result.get('total_distance', 0),
            'naive_total_distance': naive_result.get('total_distance', 0),
            'time_improvement': round((naive_time - gnn_result.get('total_time', 0)) / naive_time * 100, 1),
            'distance_improvement': round((naive_distance - gnn_result.get('total_distance', 0)) / naive_distance * 100, 1)
        }
        
        return {
            'gnn_route': gnn_result,
            'naive_route': naive_result,
            'comparison': comparison
        }
    
    def _naive_route_with_coordinates(self, points: List[FrontendPoint]) -> Dict[str, Any]:
        route_indices = list(range(len(points)))
        return self._format_realistic_schedule(route_indices, points, "09:00", "naive")

app = FastAPI(
    title="AI Route Optimizer API",
    description="Интеллектуальная оптимизация маршрутов с использованием GNN и ML алгоритмов", 
    version="2.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"],
)

optimizer = HybridRouteOptimizer()

@app.get("/")
async def root():
    return {
        "message": "AI Route Optimizer API", 
        "status": "active",
        "ml_available": ML_COMPONENTS_AVAILABLE,
        "version": "2.1.0",
        "features": ["gnn_optimization", "csv_processing", "real_coordinates", "algorithm_comparison"]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "ml_components": ML_COMPONENTS_AVAILABLE}

# Добавьте новые Pydantic модели
class NotificationRequest(BaseModel):
    type: str
    data: dict
    chat_id: Optional[str] = None

class TelegramTestRequest(BaseModel):
    chat_id: str
    message: str

# Добавьте эти endpoint после существующих endpoints:

@app.post("/test-notification")
async def test_notification(request: NotificationRequest):
    """Endpoint для тестирования уведомлений через Swagger"""
    try:
        success = await send_telegram_notification(request.type, request.data)
        
        return {
            "status": "success" if success else "error",
            "message": "Notification sent to Telegram",
            "type": request.type,
            "data_sent": request.data
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/send-telegram-message")
async def send_telegram_message_direct(request: TelegramTestRequest):
    """Прямая отправка сообщения в Telegram (для тестирования)"""
    try:
        success = await send_telegram_notification('test_message', {
            'chat_id': request.chat_id,
            'message': request.message
        })
        
        return {
            "status": "success" if success else "error",
            "message": "Message sent to Telegram",
            "chat_id": request.chat_id
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/telegram-test")
async def telegram_test():
    """Простой тест Telegram уведомлений"""
    test_data = {
        "type": "optimization_start",
        "data": {
            "points_count": 3,
            "optimization_type": "time",
            "start_time": "09:00"
        }
    }
    
    try:
        success = await send_telegram_notification(test_data['type'], test_data['data'])
        return {
            "status": "success" if success else "error",
            "test_data": test_data,
            "message": "Test notification sent"
        }
    except Exception as e:
        return {"status": "error", "error": str(e)}

@app.get("/test-yandex-function")
async def test_yandex_function():
    """Проверка доступности Яндекс Функции"""
    try:
        response = requests.get(YANDEX_FUNCTION_URL, timeout=5)
        return {
            "status": "success",
            "yandex_function_status": response.status_code,
            "response_text": response.text[:200]  # первые 200 символов
        }
    except Exception as e:
        return {
            "status": "error", 
            "error": str(e)
        }

@app.post("/optimize-route", response_model=RouteResponse)
async def optimize_route(route_request: RouteRequest):
    try:
        result = optimizer.optimize_route(route_request.addresses)
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        return RouteResponse(**result)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")

@app.post("/optimize-with-coordinates", response_model=RouteResponse)
async def optimize_with_coordinates(route_request: FrontendRouteRequest):
    try:
        await send_telegram_notification('optimization_start', {
            'points_count': len(route_request.points),
            'optimization_type': route_request.optimization_type,
            'start_time': route_request.start_time
        })
        
        result = optimizer.optimize_with_coordinates(
            route_request.points, 
            route_request.start_time
        )
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        await send_telegram_notification('optimization_complete', {
            'route': result
        })
        
        await send_telegram_notification('route_details', {
            'route': result
        })
        
        return RouteResponse(**result)
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка оптимизации: {str(e)}")

@app.post("/compare-algorithms")
async def compare_algorithms(route_request: FrontendRouteRequest):
    try:
        result = optimizer.compare_algorithms(route_request.points)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Ошибка сравнения: {str(e)}")

@app.post("/upload-csv", response_model=CSVUploadResponse)
async def upload_csv(file: UploadFile = File(...)):
    if not ML_COMPONENTS_AVAILABLE:
        raise HTTPException(status_code=400, detail="ML компоненты недоступны")
    
    try:
        file_path = f"/tmp/{file.filename}"
        with open(file_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)
        
        result = optimizer.optimize_from_csv(file_path)
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        os.remove(file_path)
        
        return CSVUploadResponse(
            message="Файл успешно обработан",
            points_loaded=len(result['optimized_route']),
            sample_data=result['optimized_route'][:3],
            algorithm_used=result.get('algorithm', 'unknown'),
            optimized_route=result['optimized_route'],
            metrics=result.get('metrics')
        )
        
    except Exception as e:
        if os.path.exists(file_path):
            os.remove(file_path)
        raise HTTPException(status_code=500, detail=f"Ошибка обработки файла: {str(e)}")

@app.get("/ml-status")
async def ml_status():
    return {
        "ml_available": ML_COMPONENTS_AVAILABLE,
        "optimizer_type": "hybrid" if ML_COMPONENTS_AVAILABLE else "simple",
        "features": {
            "gnn_optimization": ML_COMPONENTS_AVAILABLE,
            "csv_processing": ML_COMPONENTS_AVAILABLE,
            "production_optimizer": ML_COMPONENTS_AVAILABLE,
            "real_coordinates": True
        }
    }

if __name__ == "__main__":
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )