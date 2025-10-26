import pandas as pd
import numpy as np
import os
from typing import List, Dict, Any

class UniversalDataLoader:
    def __init__(self):
        self.supported_columns = {
            'номер объекта': 'id',
            'Адрес объекта': 'address', 
            'Географическая широта': 'lat',
            'Географическая долгота': 'lon',
            'Динамический критерий': 'dynamic_criteria',
            'Время начала рабочего дня': 'work_start',
            'Время окончания рабочего дня': 'work_end',
            'Время начала обеда': 'lunch_start', 
            'Время окончания обеда': 'lunch_end',
            'Уровень клиента': 'client_level'
        }
    
    def load_data(self, file_path: str = None) -> List[Dict]:
        
        if file_path and os.path.exists(file_path):
            print(f"📁 Загружаем данные из: {file_path}")
            return self._load_from_csv(file_path)
        else:
            print("📝 Файл не найден, создаем демо-данные...")
            return self._create_demo_data()
    
    def _load_from_csv(self, file_path: str) -> List[Dict]:
        try:

            encodings = ['utf-8', 'cp1251', 'windows-1251']
            df = None
            
            for encoding in encodings:
                try:
                    df = pd.read_csv(file_path, encoding=encoding)
                    print(f" Файл прочитан с кодировкой: {encoding}")
                    break
                except UnicodeDecodeError:
                    continue
            
            if df is None:
                raise Exception("Не удалось прочитать файл")
            
            print(f" Структура файла:")
            print(f"   - Колонки: {list(df.columns)}")
            print(f"   - Строк: {len(df)}")
            
            return self._process_dataframe(df)
            
        except Exception as e:
            print(f" Ошибка загрузки файла: {e}")
            return self._create_demo_data()
    
    def _process_dataframe(self, df: pd.DataFrame) -> List[Dict]:
        """Обработка DataFrame в унифицированный формат"""
        processed_data = []
        
        column_mapping = self._auto_detect_columns(df.columns)
        
        for idx, row in df.iterrows():
            point = {'original_index': idx}
            
            for csv_col, internal_col in column_mapping.items():
                if csv_col in row:
                    point[internal_col] = row[csv_col]
            
            point = self._fill_missing_fields(point)
            
            point = self._convert_time_fields(point)
            
            processed_data.append(point)
        
        print(f" Обработано {len(processed_data)} записей")
        return processed_data
    
    def _auto_detect_columns(self, csv_columns) -> Dict:
        """Автоматическое определение соответствия колонок"""
        mapping = {}
        csv_cols_lower = [str(col).lower().strip() for col in csv_columns]
        
        for internal_col_ru, internal_col_en in self.supported_columns.items():
            internal_lower = internal_col_ru.lower()
            
            # Ищем похожие названия колонок
            for i, csv_col in enumerate(csv_cols_lower):
                if (internal_lower in csv_col or 
                    csv_col in internal_lower):
                    mapping[csv_columns[i]] = internal_col_en
                    break
        
        print(f"Автоматическое сопоставление колонок: {mapping}")
        return mapping
    
    def _fill_missing_fields(self, point: Dict) -> Dict:
        """Заполнение недостающих полей значениями по умолчанию"""
        defaults = {
            'id': point.get('original_index', 0) + 1,
            'address': f"Точка {point.get('original_index', 0) + 1}",
            'lat': 55.75 + (np.random.random() - 0.5) * 0.1,
            'lon': 37.6 + (np.random.random() - 0.5) * 0.2,
            'dynamic_criteria': np.random.randint(1, 4),
            'client_level': np.random.randint(1, 4),
            'work_start': '09:00',
            'work_end': '18:00',
            'lunch_start': '13:00',
            'lunch_end': '14:00'
        }
        
        for field, default in defaults.items():
            if field not in point or pd.isna(point[field]):
                point[field] = default
        
        return point
    
    def _convert_time_fields(self, point: Dict) -> Dict:
        """Конвертация времени в минуты от полуночи"""
        time_fields = ['work_start', 'work_end', 'lunch_start', 'lunch_end']
        
        for field in time_fields:
            if field in point:
                point[field] = self._time_to_minutes(point[field])
        
        return point
    
    def _time_to_minutes(self, time_str: str) -> int:
        """Конвертация времени в минуты"""
        try:
            if pd.isna(time_str):
                return 9 * 60
                
            time_str = str(time_str).strip()
            
            if ':' in time_str:
                parts = time_str.split(':')
                hours = int(parts[0])
                minutes = int(parts[1]) if len(parts) > 1 else 0
                return hours * 60 + minutes
            elif '.' in time_str:
                hours = float(time_str)
                return int(hours * 60)
            else:
                return int(float(time_str))
                
        except Exception as e:
            print(f"⚠️ Ошибка конвертации времени '{time_str}': {e}")
            return 9 * 60
    
    def _create_demo_data(self) -> List[Dict]:
        """Создание демо-данных если файл не найден"""
        print(" Генерируем демо-данные...")
        
        demo_points = []
        for i in range(8):
            point = {
                'id': i + 1,
                'address': f'Москва, демо-адрес {i + 1}',
                'lat': 55.75 + (np.random.random() - 0.5) * 0.1,
                'lon': 37.6 + (np.random.random() - 0.5) * 0.2,
                'dynamic_criteria': np.random.randint(1, 4),
                'client_level': np.random.randint(1, 4),
                'work_start': 9 * 60,
                'work_end': 18 * 60,
                'lunch_start': 13 * 60,
                'lunch_end': 14 * 60
            }
            demo_points.append(point)
        
        return demo_points


def test_loader():
    loader = UniversalDataLoader()
    
    data = loader.load_data("/data/clients.csv")  
    
    print("\n ЗАГРУЖЕННЫЕ ДАННЫЕ:")
    print(f"Всего точек: {len(data)}")
    
    for i, point in enumerate(data[:5]):  
        print(f"\n{i+1}. ID: {point['id']}")
        print(f"   Адрес: {point['address']}")
        print(f"   Координаты: {point['lat']:.4f}, {point['lon']:.4f}")
        print(f"   Уровень клиента: {point['client_level']}")
        print(f"   Время работы: {point['work_start']//60:02d}:{point['work_start']%60:02d} - "
              f"{point['work_end']//60:02d}:{point['work_end']%60:02d}")
    
    return data

if __name__ == "__main__":
    test_loader()