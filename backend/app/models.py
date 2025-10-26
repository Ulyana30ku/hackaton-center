from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import time

class AddressRequest(BaseModel):
    address: str
    priority: Optional[str] = "medium"  
    duration_minutes: Optional[int] = 60  
    time_window_start: Optional[str] = None  
    time_window_end: Optional[str] = None   

class RouteRequest(BaseModel):
    addresses: List[AddressRequest]
    start_location: Optional[str] = None 
    end_location: Optional[str] = None    
    optimization_type: str = "time"  

class RouteResponse(BaseModel):
    optimized_route: List[Dict[str, Any]]
    total_distance: float  
    total_time: float      
    polyline: Optional[str] = None
    waypoint_order: List[int]
    status: str = "success"

class Coordinate(BaseModel):
    lat: float
    lng: float
    address: Optional[str] = None