from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User, Role, UserRole


class RoleSerializer(serializers.ModelSerializer):
    """Serializer for Role model."""
    
    class Meta:
        model = Role
        fields = ['id', 'name', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']


class UserRoleSerializer(serializers.ModelSerializer):
    """Serializer for UserRole model."""
    
    role_name = serializers.CharField(source='role.get_name_display', read_only=True)
    assigned_by_email = serializers.EmailField(source='assigned_by.email', read_only=True)
    
    class Meta:
        model = UserRole
        fields = ['id', 'role', 'role_name', 'assigned_by', 'assigned_by_email', 'created_at']
        read_only_fields = ['id', 'assigned_by', 'created_at']


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model (read operations)."""
    
    role_name = serializers.CharField(source='role.get_name_display', read_only=True)
    role = RoleSerializer(read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 'phone', 
                  'role', 'role_name', 'created_at', 'name']
        read_only_fields = ['id', 'created_at']
    
    name = serializers.SerializerMethodField()
    
    def get_name(self, obj):
        """Get user's full name or email."""
        if obj.first_name or obj.last_name:
            return f"{obj.first_name} {obj.last_name}".strip()
        return obj.email


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer for user registration."""
    
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password]
    )
    password2 = serializers.CharField(
        write_only=True,
        required=True,
        label='Confirm Password'
    )
    role = serializers.SlugRelatedField(
        slug_field='name',
        queryset=Role.objects.all(),
        required=False,
        help_text="Role assigned to user (admin only)"
    )
    
    class Meta:
        model = User
        fields = ['email', 'username', 'password', 'password2', 'phone', 
                  'first_name', 'last_name', 'role']
        extra_kwargs = {
            'username': {'required': False},  # Will be generated from email if not provided
            'first_name': {'required': False},
            'last_name': {'required': False},
        }
    
    def validate(self, attrs):
        """Validate that passwords match and generate username if not provided."""
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Les mots de passe ne correspondent pas."})
        
        # Generate username from email if not provided
        if not attrs.get('username') and attrs.get('email'):
            attrs['username'] = attrs['email'].split('@')[0]
        
        return attrs
    
    def create(self, validated_data):
        """Create a new user with role."""
        role_data = validated_data.pop('role', None)
        validated_data.pop('password2')
        password = validated_data.pop('password')
        
        user = User.objects.create_user(password=password, **validated_data)
        
        # Handle role assignment
        if role_data:
            if self.context['request'].user.is_authenticated and self.context['request'].user.is_admin_user:
                UserRole.objects.create(user=user, role=role_data, 
                                      assigned_by=self.context['request'].user)
            else:
                # Non-admin users get 'owner' role by default
                owner_role = Role.objects.get(name='owner')
                UserRole.objects.create(user=user, role=owner_role)
        else:
            # Default role assignment
            if self.context['request'].user.is_authenticated and self.context['request'].user.is_admin_user:
                # Admin can choose, default to 'secondary_user' for admin-created users
                default_role = Role.objects.get(name='secondary_user')
            else:
                # Self-registration defaults to 'owner'
                default_role = Role.objects.get(name='owner')
            
            if self.context['request'].user.is_authenticated:
                UserRole.objects.create(user=user, role=default_role, 
                                      assigned_by=self.context['request'].user)
            else:
                UserRole.objects.create(user=user, role=default_role)
        
        return user


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for user profile update."""
    
    role_name = serializers.CharField(source='role.get_name_display', read_only=True)
    role = RoleSerializer(read_only=True)
    
    class Meta:
        model = User
        fields = ['email', 'username', 'first_name', 'last_name', 'phone', 'role', 'role_name']


class UserRoleAssignmentSerializer(serializers.ModelSerializer):
    """Serializer for assigning roles to users (admin only)."""
    
    role = serializers.SlugRelatedField(
        slug_field='name',
        queryset=Role.objects.all()
    )
    user_email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = UserRole
        fields = ['id', 'user', 'user_email', 'role', 'assigned_by', 'created_at']
        read_only_fields = ['id', 'assigned_by', 'created_at']
    
    def create(self, validated_data):
        """Create or update user role assignment."""
        user = validated_data['user']
        role = validated_data['role']
        assigned_by = self.context['request'].user
        
        # Remove existing role if any
        UserRole.objects.filter(user=user).delete()
        
        # Create new role assignment
        user_role = UserRole.objects.create(
            user=user, 
            role=role, 
            assigned_by=assigned_by
        )
        
        return user_role
