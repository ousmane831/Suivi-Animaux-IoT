# Tester l'API

## Test de connexion avec curl

### Inscription
```bash
curl -X POST http://localhost:8000/api/auth/register/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "testpass123",
    "password2": "testpass123",
    "phone": "+221 77 123 45 67"
  }'
```

### Connexion avec email
```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "testpass123"
  }'
```

### Connexion avec username
```bash
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "testpass123"
  }'
```

## Test avec Python requests

```python
import requests

# Inscription
response = requests.post('http://localhost:8000/api/auth/register/', json={
    'username': 'testuser',
    'email': 'test@example.com',
    'password': 'testpass123',
    'password2': 'testpass123',
    'phone': '+221 77 123 45 67'
})
print(response.json())

# Connexion
response = requests.post('http://localhost:8000/api/auth/login/', json={
    'email': 'test@example.com',
    'password': 'testpass123'
})
token = response.json()['access']
print(f"Token: {token}")
```



