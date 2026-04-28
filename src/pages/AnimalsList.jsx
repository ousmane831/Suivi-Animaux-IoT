import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { animalService } from '../services/api';
import { formatDate, formatBatteryLevel, getBatteryColorClass, getStatusBadgeClass } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useOffline } from '../hooks/useOffline';
import { getCachedAnimals, cacheAnimals } from '../utils/storage';
import { REFRESH_INTERVALS } from '../utils/constants';

const AnimalsList = () => {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isOnline = useOffline();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    loadAnimals();
    const interval = setInterval(loadAnimals, REFRESH_INTERVALS.ANIMALS_LIST);
    return () => clearInterval(interval);
  }, []);

  // Recharger quand on revient sur cette page (ex: après suppression)
  useEffect(() => {
    if (location.state?.refresh) {
      loadAnimals();
    }
  }, [location.state]);

 const loadAnimals = async () => {
  try {
    setLoading(true);
    setError('');

    const data = await animalService.getAll();
    console.log('API response:', data); // <-- pour debug

    // Assurer qu'on obtient toujours un tableau
    const animalsArray = Array.isArray(data.results)
      ? data.results
      : Array.isArray(data)
      ? data
      : [];

    console.log('animalsArray:', animalsArray); // <-- vérifier le tableau final

    setAnimals(animalsArray);

    // Mettre en cache
    cacheAnimals(animalsArray);

  } catch (err) {
    if (isOnline) {
      setError('Erreur lors du chargement des animaux');
      console.error(err);
    } else {
      const cached = getCachedAnimals();
      if (cached && Array.isArray(cached)) {
        setAnimals(cached);
      } else {
        setError('Aucune donnée en cache disponible');
      }
    }
  } finally {
    setLoading(false);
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

  if (loading && animals.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Mes animaux</h2>
        <div className="flex items-center space-x-2">
          {!isOnline && (
            <span className="badge badge-warning">Hors ligne</span>
          )}
          <button
            onClick={loadAnimals}
            className="icon-btn text-primary-600"
            aria-label="Actualiser"
          >
            🔄
          </button>
        </div>
      </div>

      {error && (
        <ErrorMessage message={error} onRetry={loadAnimals} />
      )}

      {animals.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🐄</div>
          <p className="text-gray-600 text-lg mb-4">Aucun animal enregistré</p>
          <button 
            onClick={() => navigate('/animals/add')}
            className="btn btn-primary"
          >
            Ajouter un animal
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {animals.map((animal) => (
            <Link
              key={animal.id}
              to={`/animals/${animal.id}`}
              className="card hover:shadow-lg transition-shadow block"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  <div className="text-5xl">
                    {getAnimalIcon(animal.species)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-xl font-bold text-gray-800">
                        {animal.name}
                      </h3>
                      <span className={getStatusBadgeClass(animal.status)}>
                        {animal.status === 'normal' ? '✓ Normal' : '⚠ Alerte'}
                      </span>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      {animal.last_seen && (
                        <div className="flex items-center space-x-1">
                          <span>📍</span>
                          <span>Vu {formatDate(animal.last_seen)}</span>
                        </div>
                      )}
                      
                      {animal.battery_level !== null && animal.battery_level !== undefined && (
                        <div className="flex items-center space-x-1">
                          <span>🔋</span>
                          <span className={`font-semibold ${getBatteryColorClass(animal.battery_level)}`}>
                            {formatBatteryLevel(animal.battery_level)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-2xl text-gray-400">›</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default AnimalsList;
