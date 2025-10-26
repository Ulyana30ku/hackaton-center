import numpy as np
import sys
import os
from typing import List, Dict


try:
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
    TORCH_AVAILABLE = True
    print(" PyTorch доступен")
except ImportError:
    TORCH_AVAILABLE = False
    print(" PyTorch не установлен, используем упрощенную версию")

class SimpleGNN:
    """Упрощенный GNN-оптимизатор (работает без PyTorch)"""
    
    def __init__(self):
        self.name = "Simple GNN Optimizer"
        
    def optimize_route(self, points: List[Dict], time_matrix: np.ndarray) -> List[int]:
        """Оптимизация маршрута с GNN-подходом"""
        print("Упрощенная GNN оптимизация...")
        
        n = len(points)
        
        node_embeddings = self._create_node_embeddings(points)
        
        attention_scores = self._calculate_attention(node_embeddings, time_matrix)
        
        route = self._build_route_from_attention(attention_scores, points, time_matrix)
        
        return route
    
    def _create_node_embeddings(self, points: List[Dict]) -> np.ndarray:
        """Создание упрощенных node embeddings"""
        n = len(points)
        embeddings = []
        
        for point in points:
            # Простые features как в GNN
            features = [
                point['lat'],
                point['lon'],
                self._convert_client_level(point['client_level']),
                point['work_start'] / (24*60),
                point['work_end'] / (24*60),
                point.get('dynamic_criteria', 1)
            ]
            embeddings.append(features)
        
        return np.array(embeddings)
    
    def _calculate_attention(self, embeddings: np.ndarray, time_matrix: np.ndarray) -> np.ndarray:
        """Упрощенный расчет attention scores"""
        n = len(embeddings)
        attention = np.zeros((n, n))
        
        for i in range(n):
            for j in range(n):
                if i != j:
                    # Упрощенный attention на основе схожести и расстояния
                    similarity = np.dot(embeddings[i], embeddings[j])
                    distance_penalty = 1.0 / (time_matrix[i][j] + 1)
                    attention[i][j] = similarity * distance_penalty
        
        return attention
    
    def _build_route_from_attention(self, attention: np.ndarray, points: List[Dict], 
                                  time_matrix: np.ndarray) -> List[int]:
        """Построение маршрута на основе attention"""
        n = len(points)
        unvisited = set(range(n))
        route = []
        
        vip_points = [i for i in range(n) if self._convert_client_level(points[i]['client_level']) == 3]
        start_point = vip_points[0] if vip_points else 0
        
        route.append(start_point)
        unvisited.remove(start_point)
        current_point = start_point
        
        while unvisited:
            best_next = None
            best_score = -float('inf')
            
            for next_point in unvisited:
                attention_score = attention[current_point][next_point]
                client_level = self._convert_client_level(points[next_point]['client_level'])
                travel_penalty = time_matrix[current_point][next_point] / 30.0
                
                total_score = attention_score + client_level * 10 - travel_penalty
                
                if total_score > best_score:
                    best_score = total_score
                    best_next = next_point
            
            route.append(best_next)
            unvisited.remove(best_next)
            current_point = best_next
        
        return route
    
    def _convert_client_level(self, level_str: str) -> int:
        level_mapping = {'VIP': 3, 'STANDART': 2, 'ЭКОНОМ': 1, 'ECONOM': 1}
        level_clean = str(level_str).upper().strip()
        return level_mapping.get(level_clean, 2)

class RealGNNOptimizer:
    """Настоящий GNN оптимизатор (если PyTorch доступен)"""
    
    def __init__(self):
        if TORCH_AVAILABLE:
            self.model = self._create_gnn_model()
            self.name = "Real GNN Optimizer"
        else:
            self.model = SimpleGNN()
            self.name = "Simple GNN Optimizer"
    
    def _create_gnn_model(self):
        """Создание простой GNN модели"""
        class SimpleGNNModel(nn.Module):
            def __init__(self, input_dim=6, hidden_dim=32, output_dim=16):
                super(SimpleGNNModel, self).__init__()
                self.fc1 = nn.Linear(input_dim, hidden_dim)
                self.fc2 = nn.Linear(hidden_dim, hidden_dim)
                self.fc3 = nn.Linear(hidden_dim, output_dim)
                self.output = nn.Linear(output_dim, 1)
                
            def forward(self, x):
                x = F.relu(self.fc1(x))
                x = F.relu(self.fc2(x))
                x = F.relu(self.fc3(x))
                return self.output(x).squeeze(-1)
        
        return SimpleGNNModel()
    
    def optimize_route(self, points: List[Dict], time_matrix: np.ndarray) -> List[int]:
        """Универсальная оптимизация маршрута"""
        if TORCH_AVAILABLE:
            return self._optimize_with_torch(points, time_matrix)
        else:
            return self.model.optimize_route(points, time_matrix)
    
    def _optimize_with_torch(self, points: List[Dict], time_matrix: np.ndarray) -> List[int]:
        """Оптимизация с использованием PyTorch"""
        print("🧠 Настоящая GNN оптимизация с PyTorch...")
        
        n = len(points)
        x = self._prepare_features(points)
        
        # Forward pass
        self.model.eval()
        with torch.no_grad():
            if TORCH_AVAILABLE:
                x_tensor = torch.FloatTensor(x)
                scores = self.model(x_tensor).numpy()
            else:
                scores = np.random.randn(n)
        
        unvisited = set(range(n))
        route = []
        
        start_point = np.argmax(scores)
        route.append(start_point)
        unvisited.remove(start_point)
        current_point = start_point
        
        while unvisited:
            best_next = None
            best_score = -float('inf')
            
            for next_point in unvisited:
                gnn_score = scores[next_point]
                client_level = self._convert_client_level(points[next_point]['client_level'])
                travel_penalty = time_matrix[current_point][next_point] / 20.0
                
                total_score = gnn_score + client_level * 5 - travel_penalty
                
                if total_score > best_score:
                    best_score = total_score
                    best_next = next_point
            
            route.append(best_next)
            unvisited.remove(best_next)
            current_point = best_next
        
        return route
    
    def _prepare_features(self, points: List[Dict]) -> np.ndarray:
        """Подготовка features для GNN"""
        features = []
        for point in points:
            feat = [
                point['lat'] / 90.0,
                point['lon'] / 180.0,
                self._convert_client_level(point['client_level']) / 3.0,
                point['work_start'] / (24*60),
                point['work_end'] / (24*60),
                point.get('dynamic_criteria', 1) / 3.0
            ]
            features.append(feat)
        return np.array(features)
    
    def _convert_client_level(self, level_str: str) -> int:
        level_mapping = {'VIP': 3, 'STANDART': 2, 'ЭКОНОМ': 1, 'ECONOM': 1}
        level_clean = str(level_str).upper().strip()
        return level_mapping.get(level_clean, 2)

def test_gnn_optimizer():
    """Тестирование GNN оптимизатора"""
    print(" ТЕСТИРУЕМ GNN ОПТИМИЗАТОР")
    print("=" * 50)
    
    loader = UniversalDataLoader()
    points = loader.load_data("data/clients.csv")[:10]
    
    print(f" Точки для оптимизации: {len(points)}")
    
    optimizer = RealGNNOptimizer()
    print(f" Используется: {optimizer.name}")
    
    time_matrix = np.random.uniform(5, 30, (len(points), len(points)))
    np.fill_diagonal(time_matrix, 0)
    
    route = optimizer.optimize_route(points, time_matrix)
    
    print(f"\nGNN-ОПТИМИЗИРОВАННЫЙ МАРШРУТ:")
    for i, point_idx in enumerate(route):
        point = points[point_idx]
        level_icon = "" * (3 if 'VIP' in str(point['client_level']).upper() else 2)
        print(f"   {i+1:2d}. {point['address'][:35]} | {level_icon}")
    
    vip_count = sum(1 for idx in route if 'VIP' in str(points[idx]['client_level']).upper())
    print(f"\n ЭФФЕКТИВНОСТЬ:")
    print(f"   • VIP клиентов: {vip_count}/{len(route)}")
    print(f"   • Доля VIP: {vip_count/len(route)*100:.1f}%")

if __name__ == "__main__":
    test_gnn_optimizer()