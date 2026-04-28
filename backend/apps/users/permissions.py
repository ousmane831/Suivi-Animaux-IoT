from rest_framework import permissions
from .models import Role


class IsRolePermission(permissions.BasePermission):
    """
    Permission class based on user roles.
    """
    
    def __init__(self, required_permission=None, required_roles=None):
        self.required_permission = required_permission
        self.required_roles = required_roles or []
    
    def has_permission(self, request, view):
        """
        Check if user has the required permission or role.
        """
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Check specific permission
        if self.required_permission:
            return request.user.has_permission(self.required_permission)
        
        # Check specific roles
        if self.required_roles:
            return request.user.role_name in self.required_roles
        
        return True
    
    def has_object_permission(self, request, view, obj):
        """
        Check object-level permissions.
        """
        # Admin can access everything
        if request.user.is_admin_user:
            return True
        
        # Owner can only access their own objects
        if hasattr(obj, 'owner'):
            return obj.owner == request.user
        
        # Secondary users can only access assigned objects
        if hasattr(obj, 'assigned_users'):
            return request.user in obj.assigned_users.all()
        
        return False


class IsOwner(permissions.BasePermission):
    """
    Permission to only allow owners of an object to access it.
    """
    
    def has_object_permission(self, request, view, obj):
        # Admin can access everything
        if request.user.is_admin_user:
            return True
        
        # Check if object has an owner attribute
        if hasattr(obj, 'owner'):
            return obj.owner == request.user
        
        # Check if object is the user itself
        if obj == request.user:
            return True
        
        return False


class IsAdminOrOwner(permissions.BasePermission):
    """
    Permission to allow admin or owner to access an object.
    """
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        # Admin can access everything
        if request.user.is_admin_user:
            return True
        
        # Owner can access their own objects
        if hasattr(obj, 'owner'):
            return obj.owner == request.user
        
        return False


class CanManageAnimals(permissions.BasePermission):
    """
    Permission to manage animals based on user role.
    """
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Admin can manage all animals
        if request.user.is_admin_user:
            return True
        
        # Owner can manage their own animals
        if request.user.is_owner:
            return True
        
        # Secondary users can only view assigned animals
        if request.user.is_secondary_user and request.method in permissions.SAFE_METHODS:
            return True
        
        return False
    
    def has_object_permission(self, request, view, obj):
        # Admin can access all animals
        if request.user.is_admin_user:
            return True
        
        # Owner can only access their own animals
        if request.user.is_owner and hasattr(obj, 'owner'):
            return obj.owner == request.user
        
        # Secondary users can only view assigned animals
        if request.user.is_secondary_user and request.method in permissions.SAFE_METHODS:
            if hasattr(obj, 'assigned_users'):
                return request.user in obj.assigned_users.all()
        
        return False


class CanManageGeofences(permissions.BasePermission):
    """
    Permission to manage geofences.
    """
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Admin can manage all geofences
        if request.user.is_admin_user:
            return True
        
        # Owner can manage their own geofences
        if request.user.is_owner:
            return True
        
        # Secondary users can only view geofences
        if request.user.is_secondary_user and request.method in permissions.SAFE_METHODS:
            return True
        
        return False
    
    def has_object_permission(self, request, view, obj):
        # Admin can access all geofences
        if request.user.is_admin_user:
            return True
        
        # Owner can only access their animal's geofences
        if request.user.is_owner and hasattr(obj, 'animal'):
            return obj.animal.owner == request.user
        
        # Secondary users can only view assigned animal's geofences
        if request.user.is_secondary_user and request.method in permissions.SAFE_METHODS:
            if hasattr(obj, 'animal') and hasattr(obj.animal, 'assigned_users'):
                return request.user in obj.animal.assigned_users.all()
        
        return False


class CanManageUsers(permissions.BasePermission):
    """
    Permission to manage users (admin only).
    """
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_admin_user


class CanManageDevices(permissions.BasePermission):
    """
    Permission to manage IoT devices.
    """
    
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        # Admin can manage all devices
        if request.user.is_admin_user:
            return True
        
        # Owner can manage their own devices
        if request.user.is_owner:
            return True
        
        # Secondary users can only view devices
        if request.user.is_secondary_user and request.method in permissions.SAFE_METHODS:
            return True
        
        return False


class CanViewGlobalStats(permissions.BasePermission):
    """
    Permission to view global statistics (admin only).
    """
    
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.is_admin_user


def require_permission(permission):
    """
    Decorator to require specific permission for a view.
    """
    def decorator(view_func):
        def wrapper_view(request, *args, **kwargs):
            if not request.user or not request.user.is_authenticated:
                from rest_framework.exceptions import NotAuthenticated
                raise NotAuthenticated("Authentication required")
            
            if not request.user.has_permission(permission):
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied(f"Permission '{permission}' required")
            
            return view_func(request, *args, **kwargs)
        return wrapper_view
    return decorator


def require_role(*roles):
    """
    Decorator to require specific role(s) for a view.
    """
    def decorator(view_func):
        def wrapper_view(request, *args, **kwargs):
            if not request.user or not request.user.is_authenticated:
                from rest_framework.exceptions import NotAuthenticated
                raise NotAuthenticated("Authentication required")
            
            if request.user.role_name not in roles:
                from rest_framework.exceptions import PermissionDenied
                raise PermissionDenied(f"One of roles {roles} required")
            
            return view_func(request, *args, **kwargs)
        return wrapper_view
    return decorator
