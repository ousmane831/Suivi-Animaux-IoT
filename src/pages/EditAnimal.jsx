import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { animalService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

const EditAnimal = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    species: 'cow',
    tag_id: '',
  });

  useEffect(() => {
    loadAnimal();
  }, [id]);

  const loadAnimal = async () => {
    try {
      const data = await animalService.getById(id);
      setAnimal(data);
      setFormData({
        name: data.name,
        species: data.species,
        tag_id: data.tag_id || '',
      });
    } catch (err) {
      setError('Animal non trouvé');
    } finally {
      setLoading(false);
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
    setSaving(true);

    try {
      const animalData = {
        name: formData.name.trim(),
        species: formData.species,
        tag_id: formData.tag_id.trim() || null,
        owner: user.id,
      };
      
      await animalService.update(id, animalData);
      navigate(`/animals/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour');
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet animal ? Cette action est irréversible.')) {
      return;
    }

    try {
      await animalService.delete(id);
      // Rediriger vers la liste avec un signal de rafraîchissement
      navigate('/animals', { state: { refresh: true } });
    } catch (err) {
      setError('Erreur lors de la suppression');
    }
  };

  const speciesOptions = [
    { value: 'cow', label: '🐄 Vache', icon: '🐄' },
    { value: 'sheep', label: '🐑 Mouton', icon: '🐑' },
    { value: 'goat', label: '🐐 Chèvre', icon: '🐐' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!animal) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="card text-center py-12">
          <p className="text-gray-600 mb-4">Animal non trouvé</p>
          <button 
            onClick={() => navigate('/animals')}
            className="btn btn-primary"
          >
            Retour à la liste
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Modifier {animal.name}
          </h1>
          <p className="text-gray-600">
            Mettez à jour les informations de cet animal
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
                disabled={saving}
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
                disabled={saving}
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
                disabled={saving}
              />
              <p className="text-sm text-gray-500 mt-2">
                Numéro du collier GPS ou de l'identification physique
              </p>
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                className="btn btn-primary flex-1"
                disabled={saving}
              >
                {saving ? (
                  <span className="flex items-center justify-center">
                    <LoadingSpinner size="sm" className="mr-2" />
                    Mise à jour...
                  </span>
                ) : (
                  'Enregistrer les modifications'
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate(`/animals/${id}`)}
                className="btn btn-secondary flex-1"
                disabled={saving}
              >
                Annuler
              </button>
            </div>
          </form>
        </div>

        {/* Actions dangereuses */}
        <div className="mt-8 card border-red-200 bg-red-50">
          <h2 className="text-xl font-bold text-red-800 mb-4">
            ⚠️ Actions dangereuses
          </h2>
          <div className="space-y-3 text-sm text-red-700">
            <p>
              La suppression d'un animal est <strong>irréversible</strong> et entraînera :
            </p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>La perte de toutes les données de l'animal</li>
              <li>La suppression de l'historique des positions</li>
              <li>La suppression de toutes les zones de sécurité associées</li>
              <li>La perte de l'historique des alertes</li>
            </ul>
          </div>
          
          <button
            onClick={handleDelete}
            className="btn btn-danger w-full mt-4"
            disabled={saving}
          >
            🗑️ Supprimer définitivement cet animal
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditAnimal;
