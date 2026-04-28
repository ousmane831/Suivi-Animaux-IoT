from rest_framework import permissions


class IsAnimalOwner(permissions.BasePermission):
    """Permission to only allow owners of an animal to access it."""
    
    def has_object_permission(self, request, view, obj):
        # Read permissions are allowed to owner
        return obj.owner == request.user


class IsGeoFenceOwner(permissions.BasePermission):
    """Permission to only allow owners of the animal's geofence to access it."""
    
    def has_object_permission(self, request, view, obj):
        return obj.animal.owner == request.user



