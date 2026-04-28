import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { animalService } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useOffline } from '../hooks/useOffline';
import { getCachedAnimals, cacheAnimals } from '../utils/storage';
import { formatDate } from '../utils/format';
import { DEFAULT_COORDINATES, REFRESH_INTERVALS } from '../utils/constants';

// Fix pour les icônes Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  iconRetinaUrl: iconRetina,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Créer une icône personnalisée pour les animaux
const createAnimalIcon = (animalType, status, batteryLevel) => {
  const isAlert = status !== 'normal';
  const isLowBattery = batteryLevel !== null && batteryLevel < 20;
  
  let color = '#4a7c59'; // Vert par défaut
  if (isAlert) color = '#dc2626'; // Rouge si alerte
  else if (isLowBattery) color = '#f59e0b'; // Orange si batterie faible

  const icons = {
    cow: '🐄',
    vache: '🐄',
    sheep: '🐑',
    mouton: '🐑',
    goat: '🐐',
    chèvre: '🐐',
  };

  const emoji = icons[animalType?.toLowerCase()] || '🐄';

  return L.divIcon({
    className: 'custom-animal-marker',
    html: `<div style="
      background-color: ${color};
      width: 40px;
      height: 40px;
      border-radius: 50%;
      border: 4px solid white;
      box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
    ">${emoji}</div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
  });
};

const MapView = () => {
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isOnline = useOffline();

  // Centre par défaut : Dakar, Sénégal
  const [mapCenter] = useState([DEFAULT_COORDINATES.LATITUDE, DEFAULT_COORDINATES.LONGITUDE]);
  const [mapZoom] = useState(DEFAULT_COORDINATES.ZOOM);

  useEffect(() => {
    loadAnimals();
    const interval = setInterval(loadAnimals, REFRESH_INTERVALS.MAP);
    return () => clearInterval(interval);
  }, []);

  const loadAnimals = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await animalService.getAll();
      const animalsData = data.results || data;
      console.log('API Response MapView:', data);
      console.log('Animals Data:', animalsData);
      console.log('Animals with last_location:', animalsData.map(a => ({name: a.name, last_location: a.last_location})));
      setAnimals(animalsData);
      cacheAnimals(animalsData);
    } catch (err) {
      if (isOnline) {
        setError('Erreur lors du chargement des animaux');
        console.error(err);
      } else {
        // Mode offline : utiliser le cache
        const cached = getCachedAnimals();
        if (cached) {
          setAnimals(cached);
        } else {
          setError('Aucune donnée en cache disponible');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  // Filtrer les animaux qui ont une position
  const animalsWithLocation = animals.filter(
    animal => {
      const location = animal.last_location;
      console.log(`Checking ${animal.name}:`, location);
      return location && 
             location.latitude !== undefined && 
             location.latitude !== null && 
             location.longitude !== undefined && 
             location.longitude !== null;
    }
  );
  
  console.log('Total animals:', animals.length);
  console.log('Animals with location:', animalsWithLocation.length);
  console.log('Filtered animals:', animalsWithLocation.map(a => ({name: a.name, hasLocation: !!(a.last_location?.latitude && a.last_location?.longitude)})));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Carte en temps réel</h2>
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

      {loading && animals.length === 0 ? (
        <div className="flex items-center justify-center h-96">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="h-[600px] w-full">
            <MapContainer
              center={mapCenter}
              zoom={mapZoom}
              style={{ height: '100%', width: '100%', zIndex: 0 }}
              scrollWheelZoom={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {animalsWithLocation.map((animal) => (
                <Marker
                  key={animal.id}
                  position={[
                    animal.last_location.latitude,
                    animal.last_location.longitude
                  ]}
                  icon={createAnimalIcon(
                    animal.species,
                    animal.status,
                    animal.battery_level
                  )}
                >
                  <Popup>
                    <div className="p-2">
                      <Link
                        to={`/animals/${animal.id}`}
                        className="font-bold text-primary-600 hover:underline block mb-2"
                      >
                        {animal.name}
                      </Link>
                      <div className="text-sm space-y-1">
                        <div className="flex items-center space-x-2">
                          <span>Status:</span>
                          <span className={animal.status === 'normal' ? 'text-green-600' : 'text-red-600'}>
                            {animal.status === 'normal' ? '✓ Normal' : '⚠ Alerte'}
                          </span>
                        </div>
                        {animal.battery_level !== null && (
                          <div className="flex items-center space-x-2">
                            <span>Batterie:</span>
                            <span>{animal.battery_level}%</span>
                          </div>
                        )}
                        {animal.last_seen && (
                          <div className="text-xs text-gray-500">
                            {formatDate(animal.last_seen)}
                          </div>
                        )}
                      </div>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          </div>
        </div>
      )}

      {/* Légende */}
      <div className="card bg-gray-50">
        <h3 className="font-semibold text-gray-800 mb-3">Légende</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-full bg-primary-600 border-2 border-white"></div>
            <span>Normal</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-full bg-yellow-500 border-2 border-white"></div>
            <span>Batterie faible</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-full bg-red-600 border-2 border-white"></div>
            <span>En alerte</span>
          </div>
        </div>
      </div>

      {/* Statistiques rapides */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card text-center">
          <div className="text-2xl font-bold text-gray-800">{animals.length}</div>
          <div className="text-sm text-gray-600">Total animaux</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-primary-600">{animalsWithLocation.length}</div>
          <div className="text-sm text-gray-600">Sur la carte</div>
        </div>
        <div className="card text-center">
          <div className="text-2xl font-bold text-red-600">
            {animals.filter(a => a.status !== 'normal').length}
          </div>
          <div className="text-sm text-gray-600">En alerte</div>
        </div>
      </div>
    </div>
  );
};

export default MapView;
