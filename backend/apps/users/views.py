from rest_framework import generics, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from django.contrib.auth import get_user_model
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import filters
from .serializers import (
    UserSerializer,
    UserRegistrationSerializer,
    UserProfileSerializer,
    RoleSerializer,
    UserRoleSerializer,
    UserRoleAssignmentSerializer
)
from .permissions import (
    IsAdminOrOwner,
    CanManageUsers,
    IsRolePermission
)
from .models import Role, UserRole

User = get_user_model()


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Custom token serializer to include user data and accept email."""
    
    def validate(self, attrs):
        # If 'email' is provided instead of 'username', find user by email
        if 'email' in attrs and 'username' not in attrs:
            email = attrs.pop('email')
            try:
                user = User.objects.get(email=email)
                attrs['username'] = user.username
            except User.DoesNotExist:
                # Raise proper authentication error for non-existent user
                from rest_framework.exceptions import AuthenticationFailed
                raise AuthenticationFailed('No active account found with this email')
        
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data


class CustomTokenObtainPairView(TokenObtainPairView):
    """Custom token view using our serializer."""
    serializer_class = CustomTokenObtainPairSerializer


class UserRegistrationView(generics.CreateAPIView):
    """View for user registration."""
    queryset = User.objects.all()
    permission_classes = [AllowAny]
    serializer_class = UserRegistrationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Generate token for the new user
        from rest_framework_simplejwt.tokens import RefreshToken
        refresh = RefreshToken.for_user(user)
        
        return Response({
            'token': str(refresh.access_token),
            'user': UserSerializer(user).data,
            'message': 'Inscription réussie'
        }, status=status.HTTP_201_CREATED)


class UserProfileView(generics.RetrieveUpdateAPIView):
    """View for user profile (get and update)."""
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated, IsAdminOrOwner]

    def get_object(self):
        return self.request.user


class UserProfileUpdateView(generics.UpdateAPIView):
    """View for updating user profile."""
    serializer_class = UserProfileSerializer
    permission_classes = [IsAuthenticated, IsAdminOrOwner]

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        return Response({
            'user': UserSerializer(instance).data,
            'message': 'Profil mis à jour avec succès'
        })


class RoleViewSet(viewsets.ReadOnlyModelViewSet):
    """ViewSet for Role model (read-only for all users)."""
    queryset = Role.objects.all()
    serializer_class = RoleSerializer
    permission_classes = [IsAuthenticated]
    ordering = ['name']


class UserRoleViewSet(viewsets.ModelViewSet):
    """ViewSet for UserRole model (admin only)."""
    queryset = UserRole.objects.all()
    serializer_class = UserRoleAssignmentSerializer
    permission_classes = [IsAuthenticated, CanManageUsers]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['role']
    search_fields = ['user__email', 'user__first_name', 'user__last_name']
    ordering_fields = ['created_at', 'user__email']
    ordering = ['-created_at']
    
    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context


class UserViewSet(viewsets.ModelViewSet):
    """ViewSet for User model (admin only for management)."""
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [IsAuthenticated, CanManageUsers]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['role__name']
    search_fields = ['email', 'first_name', 'last_name']
    ordering_fields = ['created_at', 'email']
    ordering = ['-created_at']
    
    def get_permissions(self):
        """Allow users to view their own profile."""
        if self.action == 'retrieve':
            # Users can view their own profile
            if self.kwargs.get('pk') == 'me':
                return [IsAuthenticated()]
        return [permission() for permission in self.permission_classes]
    
    def get_object(self):
        """Handle special 'me' endpoint for current user."""
        if self.kwargs.get('pk') == 'me':
            return self.request.user
        return super().get_object()
    
    @action(detail=False, methods=['get'], permission_classes=[IsAuthenticated])
    def me(self, request):
        """Get current user profile with role and permissions."""
        serializer = UserSerializer(request.user)
        return Response({
            'user': serializer.data,
            'role_name': request.user.role_name,
            'permissions': self._get_user_permissions(request.user)
        })
    
    def _get_user_permissions(self, user):
        """Get all permissions for the user based on their role."""
        if not user.role:
            return []
        
        role_permissions = {
            'owner': [
                'view_own_animals', 'create_animals', 'update_own_animals', 'delete_own_animals',
                'manage_geofences', 'receive_alerts', 'view_animal_history'
            ],
            'secondary_user': [
                'view_assigned_animals', 'receive_alerts'
            ],
            'admin': [
                'view_all_animals', 'manage_all_users', 'manage_devices', 'view_global_stats',
                'manage_global_alerts', 'block_devices', 'assign_roles'
            ]
        }
        
        return role_permissions.get(user.role_name, [])
