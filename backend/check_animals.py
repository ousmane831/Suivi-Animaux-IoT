from apps.animals.models import Animal
animals = Animal.objects.all()
print(f'Animaux dans la base ({animals.count()}):')
for animal in animals[:5]:  # Limiter à 5 pour la lisibilité
    print(f'  ID: {animal.id}, Nom: {animal.name}, Espece: {animal.species}, Proprietaire: {animal.owner.email if animal.owner else "None"}')
