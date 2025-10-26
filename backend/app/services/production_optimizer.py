import numpy as np
import sys
import os
from typing import List, Dict
import datetime

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from utils.data_loader import UniversalDataLoader

class ProductionRouteOptimizer:
    def __init__(self):
        self.name = "Production Route Optimizer"
        self.max_working_hours = 10
        self.max_points_per_day = 15
        
    def calculate_distance_matrix(self, points: List[Dict]) -> np.ndarray:
        n = len(points)
        coords = np.array([[p['lat'], p['lon']] for p in points])
        
        lat_diff = coords[:, 0:1] - coords[:, 0]
        lon_diff = coords[:, 1:2] - coords[:, 1]
        
        distances_km = np.sqrt((lat_diff * 111) ** 2 + (lon_diff * 111) ** 2)
        time_matrix = (distances_km / 25) * 60
        np.fill_diagonal(time_matrix, 0)
        time_matrix = np.maximum(time_matrix, 10)
        
        return time_matrix
    
    def optimize_realistic_route(self, points: List[Dict]) -> Dict:
        time_matrix = self.calculate_distance_matrix(points)
        optimized_route = self._find_realistic_route(points, time_matrix)
        metrics = self._calculate_realistic_metrics(optimized_route, points, time_matrix)
        
        return {
            'route': optimized_route,
            'metrics': metrics,
            'time_matrix': time_matrix.tolist(),
            'algorithm': 'production_optimizer'
        }
    
    def _find_realistic_route(self, points: List[Dict], time_matrix: np.ndarray) -> List[int]:
        n = len(points)
        client_levels = self._convert_client_levels(points)
        
        priority_scores = []
        for i in range(n):
            level = client_levels[i]
            priority = level * 100 + (100 - i)
            priority_scores.append((priority, i))
        
        priority_scores.sort(reverse=True)
        sorted_points = [idx for _, idx in priority_scores]
        
        max_points = min(self.max_points_per_day, n)
        return sorted_points[:max_points]
    
    def _convert_client_levels(self, points: List[Dict]) -> List[int]:
        level_mapping = {'VIP': 3, 'STANDART': 2, 'ЭКОНОМ': 1, 'ECONOM': 1}
        levels = []
        
        for point in points:
            level_str = str(point['client_level']).upper().strip()
            if level_str in level_mapping:
                levels.append(level_mapping[level_str])
            else:
                levels.append(2)
        
        return levels
    
    def _format_time(self, minutes: float) -> str:
        total_minutes = int(round(minutes))
        hours = total_minutes // 60
        mins = total_minutes % 60
        return f"{hours:02d}:{mins:02d}"
    
    def _minutes_to_time(self, minutes_from_midnight: int) -> str:
        hours = minutes_from_midnight // 60
        minutes = minutes_from_midnight % 60
        return f"{hours:02d}:{minutes:02d}"
    
    def _calculate_realistic_metrics(self, route: List[int], points: List[Dict], 
                                   time_matrix: np.ndarray) -> Dict:
        total_travel_time = 0
        total_service_time = 0
        time_window_violations = 0
        
        start_time = datetime.datetime.now().replace(hour=9, minute=0, second=0, microsecond=0)
        current_time = start_time
        max_end_time = start_time + datetime.timedelta(hours=self.max_working_hours)
        
        route_details = []
        completed_points = []
        
        for i, point_idx in enumerate(route):
            point = points[point_idx]
            
            if current_time > max_end_time:
                break
            
            arrival_time_str = current_time.strftime("%H:%M")
            
            status = "on_time"
            work_start = datetime.datetime.now().replace(
                hour=point['work_start'] // 60, 
                minute=point['work_start'] % 60, 
                second=0, 
                microsecond=0
            )
            work_end = datetime.datetime.now().replace(
                hour=point['work_end'] // 60, 
                minute=point['work_end'] % 60, 
                second=0, 
                microsecond=0
            )
            
            if current_time < work_start:
                status = "early"
                time_window_violations += 1
                current_time = work_start
            elif current_time > work_end:
                status = "late"
                time_window_violations += 1
            
            service_time_minutes = 45
            departure_time = current_time + datetime.timedelta(minutes=service_time_minutes)
            departure_time_str = departure_time.strftime("%H:%M")
            
            point_info = {
                'id': point['id'],
                'address': point['address'],
                'arrival_time': arrival_time_str,
                'departure_time': departure_time_str,
                'status': status,
                'client_level': point['client_level'],
                'coordinates': [point['lat'], point['lon']],
                'service_duration': service_time_minutes
            }
            
            route_details.append(point_info)
            completed_points.append(point_idx)
            total_service_time += service_time_minutes
            
            if i < len(route) - 1:
                next_idx = route[i + 1]
                travel_time_minutes = time_matrix[point_idx][next_idx]
                total_travel_time += travel_time_minutes
                current_time = departure_time + datetime.timedelta(minutes=travel_time_minutes)
            else:
                current_time = departure_time
        
        finish_time_str = current_time.strftime("%H:%M")
        total_working_minutes = (current_time - start_time).total_seconds() / 60
        
        vip_count = sum(1 for idx in completed_points if str(points[idx]['client_level']).upper() == 'VIP')
        standard_count = sum(1 for idx in completed_points if str(points[idx]['client_level']).upper() == 'STANDART')
        
        return {
            'route_details': route_details,
            'completed_points': completed_points,
            'total_travel_time': round(total_travel_time, 1),
            'total_service_time': total_service_time,
            'total_time': round(total_working_minutes, 1),
            'time_window_violations': time_window_violations,
            'start_time': start_time.strftime("%H:%M"),
            'finish_time': finish_time_str,
            'vip_count': vip_count,
            'standard_count': standard_count,
            'total_points_completed': len(completed_points)
        }

def test_production_optimizer():
    loader = UniversalDataLoader()
    points = loader.load_data("data/clients.csv")
    
    print(f"Всего точек в базе: {len(points)}")
    
    optimizer = ProductionRouteOptimizer()
    result = optimizer.optimize_realistic_route(points)
    
    print(f"Маршрут из {result['metrics']['total_points_completed']} точек")
    
    print(f"Маршрут на день:")
    for i, detail in enumerate(result['metrics']['route_details']):
        status_icon = "" if detail['status'] == "on_time" else "!"
        level = str(detail['client_level'])
        
        print(f"   {i+1:2d}. {detail['arrival_time']} | {level:8s} | {detail['address'][:35]} | {status_icon}")
    
    metrics = result['metrics']
    total_hours = metrics['total_time'] / 60
    travel_hours = metrics['total_travel_time'] / 60
    
    print(f"Время:")
    print(f"  Общее: {metrics['total_time']:5.1f} мин ({total_hours:.1f} ч)")
    print(f"  В пути: {metrics['total_travel_time']:5.1f} мин ({travel_hours:.1f} ч)")
    print(f"  На встречах: {metrics['total_service_time']:5.1f} мин")
    print(f"  Окончание: {metrics['finish_time']:>8}")
    
    print(f"Качество:")
    print(f"  Выполнено точек: {metrics['total_points_completed']}")
    print(f"  VIP клиентов: {metrics['vip_count']}")
    print(f"  Standart клиентов: {metrics['standard_count']}")
    print(f"  Нарушения: {metrics['time_window_violations']}")

if __name__ == "__main__":
    test_production_optimizer()