"""
Services for location-related business logic.
"""
import math
from typing import Tuple
from django.utils import timezone
from apps.devices.models import Device
from apps.animals.models import GeoFence
from apps.alerts.models import Alert
from django.conf import settings


def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points on Earth (Haversine formula).
    Returns distance in meters.
    
    Args:
        lat1, lon1: Latitude and longitude of first point in decimal degrees
        lat2, lon2: Latitude and longitude of second point in decimal degrees
    
    Returns:
        Distance in meters
    """
    # Radius of the Earth in meters
    R = 6371000
    
    # Convert latitude and longitude from degrees to radians
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)
    
    # Haversine formula
    a = math.sin(delta_phi / 2) ** 2 + \
        math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2) ** 2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    
    distance = R * c
    return distance


def check_geofence(latitude: float, longitude: float, device: Device) -> bool:
    """
    Check if a location is within any active geofence for the device's animal.
    Returns True if within at least one geofence, False otherwise.
    
    Args:
        latitude: Latitude of the location
        longitude: Longitude of the location
        device: Device object
    
    Returns:
        True if location is within a geofence, False otherwise
    """
    if not settings.GEOFENCE_RADIUS_CHECK_ENABLED:
        return True
    
    geofences = GeoFence.objects.filter(
        animal=device.animal,
        is_active=True
    )
    
    for geofence in geofences:
        if geofence.contains_point(latitude, longitude):
            return True
    
    return False


def check_suspicious_movement(device: Device, latitude: float, longitude: float) -> bool:
    """
    Check if the movement is suspicious (too fast or unusual pattern).
    Simple implementation: check if distance from last location is unusually large.
    
    Args:
        device: Device object
        latitude: Current latitude
        longitude: Current longitude
    
    Returns:
        True if movement is suspicious, False otherwise
    """
    last_location = device.locations.order_by('-timestamp').first()
    
    if not last_location:
        return False
    
    # Calculate time difference in hours
    time_diff = (timezone.now() - last_location.timestamp).total_seconds() / 3600
    
    if time_diff > 24:  # More than 24 hours, don't check
        return False
    
    # Calculate distance
    distance = calculate_distance(
        last_location.latitude,
        last_location.longitude,
        latitude,
        longitude
    )
    
    # If movement is more than 50km in less than 1 hour, it's suspicious
    # (animals don't move that fast normally)
    if time_diff < 1 and distance > 50000:
        return True
    
    # If movement is more than 20km per hour average, it's suspicious
    if time_diff > 0 and (distance / 1000) / time_diff > 20:
        return True
    
    return False


def create_location_from_device(
    device: Device,
    latitude: float,
    longitude: float,
    accuracy: float = None,
    battery_level: int = None
) -> 'Location':
    """
    Create a location record from device data and trigger alert checks.
    
    Args:
        device: Device object
        latitude: Latitude
        longitude: Longitude
        accuracy: GPS accuracy in meters
        battery_level: Battery level percentage
    
    Returns:
        Location object
    """
    from apps.locations.models import Location
    
    # Create location
    location = Location.objects.create(
        device=device,
        latitude=latitude,
        longitude=longitude,
        accuracy=accuracy,
        battery_level=battery_level,
    )
    
    # Check geofencing
    is_within_geofence = check_geofence(latitude, longitude, device)
    
    if not is_within_geofence:
        # Create zone exit alert
        from apps.alerts.models import Alert
        Alert.objects.create(
            animal=device.animal,
            alert_type=Alert.AlertType.ZONE_EXIT,
            message=f"{device.animal.name} est sorti de la zone de sécurité",
            severity=Alert.Severity.WARNING,
        )
    
    # Check battery level
    if battery_level is not None and battery_level < settings.ALERT_BATTERY_THRESHOLD:
        from apps.alerts.models import Alert
        # Check if we already have a recent battery alert (avoid spam)
        recent_battery_alert = Alert.objects.filter(
            animal=device.animal,
            alert_type=Alert.AlertType.BATTERY_LOW,
            is_read=False,
            created_at__gte=timezone.now() - timezone.timedelta(hours=6)
        ).exists()
        
        if not recent_battery_alert:
            Alert.objects.create(
                animal=device.animal,
                alert_type=Alert.AlertType.BATTERY_LOW,
                message=f"Batterie faible pour {device.animal.name}: {battery_level}%",
                severity=Alert.Severity.WARNING,
            )
    
    # Check suspicious movement
    if check_suspicious_movement(device, latitude, longitude):
        from apps.alerts.models import Alert
        Alert.objects.create(
            animal=device.animal,
            alert_type=Alert.AlertType.SUSPICIOUS_MOVEMENT,
            message=f"Mouvement suspect détecté pour {device.animal.name}",
            severity=Alert.Severity.CRITICAL,
        )
    
    return location
