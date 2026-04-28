import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { animalService } from '../services/api';
import { formatDate, formatBatteryLevel, getBatteryColorClass, getBatteryBgColorClass, getStatusBadgeClass } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import AnimalMap from '../components/AnimalMap';
import { getCachedPositions, cachePositions } from '../utils/storage';

const AnimalDetail = () => {
  const { id } = useParams();
  const [animal, setAnimal] = useState(null);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadAnimal();
    loadLocations();
  }, [id]);

  const loadAnimal = async () => {
    try {
      const data = await animalService.getById(id);
      setAnimal(data);
    } catch (err) {
      setError('Erreur lors du chargement de l\'animal');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadLocations = async () => {
    try {
      // Vérifier le cache d'abord
      const cached = getCachedPositions(id);
      if (cached) {
        setLocations(cached);
      }

      const data = await animalService.getLocations(id, { limit: 100 });
      const locationsData = data.results || data;
      setLocations(locationsData);
      cachePositions(id, locationsData);
    } catch (err) {
      console.error('Erreur lors du chargement des positions:', err);
      // Utiliser le cache si disponible
      const cached = getCachedPositions(id);
      if (cached) {
        setLocations(cached);
      }
    }
  };

  const getAnimalIcon = (type) => {
    const icons = {
      cow: '🐄',
      vache: '🐄',
      sheep: '🐑',
      mouton: '🐑',
      goat: '🐐',
      chèvre: '🐐',
    };
    return icons[type?.toLowerCase()] || '🐄';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error && !animal) {
    return <ErrorMessage message={error} />;
  }

  if (!animal) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">Animal non trouvé</p>
        <Link to="/animals" className="btn btn-primary mt-4">
          Retour à la liste
        </Link>
      </div>
    );
  }

  const currentLocation = locations.length > 0 ? locations[0] : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <Link to="/animals" className="icon-btn text-primary-600">
          ←
        </Link>
        <h2 className="text-2xl font-bold text-gray-800">Détails de l'animal</h2>
        <Link 
          to={`/animals/${animal.id}/edit`}
          className="icon-btn text-blue-600 ml-auto"
          title="Modifier l'animal"
        >
          ✏️
        </Link>
      </div>

      {/* Informations principales */}
      <div className="card">
        <div className="flex items-start space-x-6">
          <div className="text-7xl">
            {getAnimalIcon(animal.species)}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
              <h3 className="text-3xl font-bold text-gray-800">
                {animal.name}
              </h3>
              <span className={getStatusBadgeClass(animal.status)}>
                {animal.status === 'normal' ? '✓ Normal' : '⚠ Alerte'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 mb-1">Espèce</p>
                <p className="font-semibold text-gray-800 capitalize">
                  {animal.species === 'cow' ? 'Vache' : 
                   animal.species === 'sheep' ? 'Mouton' : 
                   animal.species === 'goat' ? 'Chèvre' : 
                   animal.species_display || animal.species || 'Non spécifié'}
                </p>
              </div>

              {animal.tag_id && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">N° d'identification</p>
                  <p className="font-semibold text-gray-800">
                    {animal.tag_id}
                  </p>
                </div>
              )}

                      {animal.battery_level !== null && animal.battery_level !== undefined && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Batterie du capteur</p>
                  <div className="flex items-center space-x-2">
                    <span className={`font-semibold ${getBatteryColorClass(animal.battery_level)}`}>
                      {formatBatteryLevel(animal.battery_level)}
                    </span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-24">
                      <div
                        className={`h-2 rounded-full ${getBatteryBgColorClass(animal.battery_level)}`}
                        style={{ width: `${animal.battery_level}%` }}
                      />
                    </div>
                  </div>
                </div>
              )}

              {animal.last_seen && (
                <div>
                  <p className="text-sm text-gray-500 mb-1">Dernière vue</p>
                  <p className="font-semibold text-gray-800">
                    {formatDate(animal.last_seen)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Position actuelle */}
      {currentLocation && (
        <div className="card">
          <h4 className="text-lg font-bold text-gray-800 mb-4">📍 Position actuelle</h4>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-500 mb-1">Latitude</p>
              <p className="font-semibold">{currentLocation.latitude.toFixed(6)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Longitude</p>
              <p className="font-semibold">{currentLocation.longitude.toFixed(6)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500 mb-1">Date</p>
              <p className="font-semibold">Actuellement</p>
            </div>
            {currentLocation.accuracy && (
              <div>
                <p className="text-sm text-gray-500 mb-1">Précision</p>
                <p className="font-semibold">±{Math.round(currentLocation.accuracy)}m</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Carte avec historique */}
      {locations.length > 0 && (
        <div className="card">
          <h4 className="text-lg font-bold text-gray-800 mb-4">🗺️ Carte et historique</h4>
          <div className="h-96 rounded-xl overflow-hidden">
            <AnimalMap
              animal={animal}
              locations={locations}
              currentLocation={currentLocation}
            />
          </div>
        </div>
      )}

      {/* Historique des positions */}
      {locations.length > 0 && (
        <div className="card">
          <h4 className="text-lg font-bold text-gray-800 mb-4">📋 Historique récent</h4>
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {locations.slice(0, 10).map((location, index) => (
              <div
                key={location.id || index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <span className="text-xl">📍</span>
                  <div>
                    <p className="font-semibold text-sm">
                      {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(location.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnimalDetail;
