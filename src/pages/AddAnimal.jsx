import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { animalService, herdService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const AddAnimal = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    species: 'cow',
    tag_id: '',
    herd: '', // Ajout du champ troupeau
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [herds, setHerds] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadHerds();
  }, []);

  const loadHerds = async () => {
    try {
      const data = await herdService.getAll();
      setHerds(data.results || data);
    } catch (err) {
      console.error('Error loading herds:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const animalData = {
        name: formData.name.trim(),
        species: formData.species,
        tag_id: formData.tag_id.trim() || null,
        herd: formData.herd ? parseInt(formData.herd) : null, // Assignation au troupeau
        owner: user.id,
      };
      
      console.log('Sending animal data:', animalData);
      await animalService.create(animalData);
      navigate('/animals', { state: { refresh: true } });
    } catch (err) {
      console.error('Animal creation error:', err.response?.data);
      setError(err.response?.data?.message || 'Erreur lors de l\'ajout de l\'animal');
      setLoading(false);
    }
  };

  const speciesOptions = [
    { value: 'cow', label: '🐄 Vache', icon: '🐄' },
    { value: 'sheep', label: '🐑 Mouton', icon: '🐑' },
    { value: 'goat', label: '🐐 Chèvre', icon: '🐐' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🐄 Ajouter un animal au troupeau
          </h1>
          <p className="text-gray-600">
            Créez un animal et assignez-le directement à un troupeau pour une gestion optimisée
          </p>
        </div>

        <div className="card">
          {error && (
            <ErrorMessage message={error} className="mb-6" />
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="species" className="label">
                🐄 Espèce
              </label>
              <select
                id="species"
                name="species"
                value={formData.species}
                onChange={handleChange}
                className="input"
                required
                disabled={loading}
              >
                {speciesOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="name" className="label">
                📝 Nom de l'animal
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="input"
                placeholder="Ex: Betsy, Daisy, etc."
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="tag_id" className="label">
                🏷️ Numéro d'identification (optionnel)
              </label>
              <input
                id="tag_id"
                name="tag_id"
                type="text"
                value={formData.tag_id}
                onChange={handleChange}
                className="input"
                placeholder="Ex: TAG001, 12345, etc."
                disabled={loading}
              />
              <p className="text-sm text-gray-500 mt-2">
                Numéro du collier GPS ou de l'identification physique
              </p>
            </div>

            <div>
              <label htmlFor="herd" className="label">
                🐄 Troupeau * (Recommandé)
              </label>
              <select
                id="herd"
                name="herd"
                value={formData.herd}
                onChange={handleChange}
                className="input"
                disabled={loading}
              >
                <option value="">Sélectionner un troupeau</option>
                {herds.map((herd) => (
                  <option key={herd.id} value={herd.id}>
                    🐄 {herd.name} ({herd.animals_count || 0} animaux)
                  </option>
                ))}
              </select>
              <p className="text-sm text-gray-500 mt-2">
                Assigner l'animal à un troupeau permet une meilleure gestion et des alertes groupées
              </p>
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <LoadingSpinner size="sm" className="mr-2" />
                    Ajout en cours...
                  </span>
                ) : (
                  '🐄 Créer et assigner au troupeau'
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('/animals')}
                className="btn btn-secondary flex-1"
                disabled={loading}
              >
                Annuler
              </button>
            </div>
          </form>
        </div>

        {/* Guide d'utilisation */}
        <div className="mt-8 card border-blue-200 bg-blue-50">
          <h2 className="text-xl font-bold text-blue-800 mb-4">
            💡 Guide d'utilisation
          </h2>
          <div className="space-y-3 text-sm text-blue-700">
            <p>
              <strong>1. Assignation au troupeau :</strong> Sélectionnez un troupeau pour assigner immédiatement l'animal.
            </p>
            <p>
              <strong>2. Gestion optimisée :</strong> Les animaux assignés à un troupeau bénéficient d'alertes groupées.
            </p>
            <p>
              <strong>3. Zones de sécurité :</strong> Vous pourrez créer des zones pour tout le troupeau.
            </p>
            <p>
              <strong>4. Suivi temps réel :</strong> L'animal apparaîtra immédiatement sur la carte avec sa position.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddAnimal;
