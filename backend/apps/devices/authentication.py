from rest_framework import authentication, exceptions
from .models import Device


class DeviceAPIKeyAuthentication(authentication.BaseAuthentication):
    """
    Custom authentication for IoT devices using API Key.
    """
    
    def authenticate(self, request):
        api_key = request.META.get('HTTP_X_API_KEY') or request.META.get('HTTP_AUTHORIZATION')
        
        if not api_key:
            return None
        
        # Remove 'Bearer' prefix if present
        if api_key.startswith('Bearer '):
            api_key = api_key[7:]
        
        try:
            device = Device.objects.get(api_key=api_key, is_active=True)
        except Device.DoesNotExist:
            raise exceptions.AuthenticationFailed('Clé API invalide ou dispositif inactif')
        
        return (device, None)  # (user, token)



