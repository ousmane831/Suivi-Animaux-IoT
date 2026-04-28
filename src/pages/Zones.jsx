import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Popup } from 'react-leaflet';
import { zoneService, herdService, animalService } from '../services/api';
import { 
  DEFAULT_COORDINATES, 
  DEFAULT_ZONE_RADIUS, 
  LIMITS, 
  validateCoordinates, 
  validateZoneRadius 
} from '../utils/geofence';
import 'leaflet/dist/leaflet.css';

const Zones = () => {
  const [zones, setZones] = useState([]);
  const [herds, setHerds] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showCreateHerdForm, setShowCreateHerdForm] = useState(false);
  const [mapCenter, setMapCenter] = useState([DEFAULT_COORDINATES.LATITUDE, DEFAULT_COORDINATES.LONGITUDE]);
  const [mapZoom, setMapZoom] = useState(10);
  
  const [newZone, setNewZone] = useState({
    name: '',
    zone_type: 'animal', // 'animal' ou 'herd'
    animal: '',
    herd: '',
    center_latitude: DEFAULT_COORDINATES.LATITUDE,
    center_longitude: DEFAULT_COORDINATES.LONGITUDE,
    radius: DEFAULT_ZONE_RADIUS,
  });
  const [editingZone, setEditingZone] = useState(null);
  const [showEditForm, setShowEditForm] = useState(false);

  const [newHerd, setNewHerd] = useState({
    name: '',
    description: '',
  });

  const loadZones = async () => {
    try {
      setLoading(true);
      const data = await zoneService.getAll();
      console.log('Zones API Response:', data);
      console.log('Zones data.results:', data.results);
      console.log('Zones data:', data);
      setZones(data.results || data);
      console.log('Zones state after set:', data.results || data);
    } catch (err) {
      console.error('Zone creation error:', err.response?.data);
      setError(err.response?.data?.message || 'Erreur lors du chargement des zones');
    } finally {
      setLoading(false);
    }
  };

  const loadHerds = async () => {
    try {
      const data = await herdService.getAll();
      setHerds(data.results || data);
    } catch (err) {
      console.error('Error loading herds:', err);
    }
  };

  const loadAnimals = async () => {
    try {
      const data = await animalService.getAll();
      setAnimals(data.results || data);
    } catch (err) {
      console.error('Error loading animals:', err);
    }
  };

  useEffect(() => {
    loadZones();
    loadHerds();
    loadAnimals();
  }, []);

  const handleCreateZone = async (e) => {
    e.preventDefault();
    
    // Validation
    if (newZone.zone_type === 'animal' && (!newZone.animal || newZone.animal === '')) {
      setError('Veuillez sélectionner un animal');
      return;
    }
    
    if (newZone.zone_type === 'herd' && (!newZone.herd || newZone.herd === '')) {
      setError('Veuillez sélectionner un troupeau');
      return;
    }
    
    if (!validateCoordinates(newZone.center_latitude, newZone.center_longitude)) {
      setError('Coordonnées invalides');
      return;
    }
    
    if (!validateZoneRadius(newZone.radius)) {
      setError(`Le rayon doit être entre ${LIMITS.MIN_ZONE_RADIUS}m et ${LIMITS.MAX_ZONE_RADIUS}m`);
      return;
    }
    
    try {
      const zoneData = {
        ...newZone,
        animal: newZone.zone_type === 'animal' ? parseInt(newZone.animal) : null,
        herd: newZone.zone_type === 'herd' ? parseInt(newZone.herd) : null,
      };
      console.log('Zone data being sent:', zoneData);
      const response = await zoneService.create(zoneData);
      console.log('Zone creation response:', response);
      setShowCreateForm(false);
      setNewZone({
        name: '',
        zone_type: 'animal',
        animal: '',
        herd: '',
        center_latitude: DEFAULT_COORDINATES.LATITUDE,
        center_longitude: DEFAULT_COORDINATES.LONGITUDE,
        radius: DEFAULT_ZONE_RADIUS,
      });
      setError('');
      console.log('About to call loadZones()...');
      loadZones();
    } catch (err) {
      console.error('Zone creation error:', err.response?.data);
      setError(err.response?.data?.message || 'Erreur lors de la création de la zone');
      console.error(err);
    }
  };

  const handleCreateHerd = async (e) => {
    e.preventDefault();
    
    if (!newHerd.name.trim()) {
      setError('Le nom du troupeau est requis');
      return;
    }
    
    try {
      const herdData = {
        ...newHerd,
        // L'owner sera automatiquement assigné dans le ViewSet
      };
      console.log('Herd data being sent:', herdData);
      await herdService.create(herdData);
      setShowCreateHerdForm(false);
      setNewHerd({ name: '', description: '' });
      setError('');
      loadHerds();
    } catch (err) {
      console.error('Herd creation error:', err.response?.data);
      setError(err.response?.data?.message || 'Erreur lors de la création du troupeau');
    }
  };

  const handleToggleZone = async (id, isActive) => {
    try {
      await zoneService.update(id, { is_active: isActive });
      loadZones();
    } catch (err) {
      setError('Erreur lors de la mise à jour de la zone');
    }
  };

  const handleDeleteZone = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette zone ?')) {
      return;
    }
    
    try {
      await zoneService.delete(id);
      loadZones();
    } catch (err) {
      setError('Erreur lors de la suppression de la zone');
    }
  };

  const handleEditZone = (zone) => {
    setEditingZone({
      ...zone,
      center_latitude: parseFloat(zone.center_latitude),
      center_longitude: parseFloat(zone.center_longitude),
    });
    setShowEditForm(true);
  };

  const handleUpdateZone = async (e) => {
    e.preventDefault();
    
    // Validation
    if (editingZone.zone_type === 'animal' && (!editingZone.animal || editingZone.animal === '')) {
      setError('Veuillez sélectionner un animal');
      return;
    }
    
    if (editingZone.zone_type === 'herd' && (!editingZone.herd || editingZone.herd === '')) {
      setError('Veuillez sélectionner un troupeau');
      return;
    }
    
    if (!validateCoordinates(editingZone.center_latitude, editingZone.center_longitude)) {
      setError('Coordonnées invalides');
      return;
    }
    
    if (!validateZoneRadius(editingZone.radius)) {
      setError(`Le rayon doit être entre ${LIMITS.MIN_ZONE_RADIUS}m et ${LIMITS.MAX_ZONE_RADIUS}m`);
      return;
    }
    
    try {
      const zoneData = {
        ...editingZone,
        animal: editingZone.zone_type === 'animal' ? parseInt(editingZone.animal) : null,
        herd: editingZone.zone_type === 'herd' ? parseInt(editingZone.herd) : null,
      };
      
      await zoneService.update(editingZone.id, zoneData);
      setShowEditForm(false);
      setEditingZone(null);
      setError('');
      loadZones();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour de la zone');
    }
  };

  const handleAddAnimalToHerd = async (herdId, animalId) => {
    try {
      await herdService.addAnimal(herdId, animalId);
      loadAnimals();
      loadZones();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'ajout de l\'animal au troupeau');
    }
  };

  const handleRemoveAnimalFromHerd = async (herdId, animalId) => {
    try {
      await herdService.removeAnimal(herdId, animalId);
      loadAnimals();
      loadZones();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du retrait de l\'animal du troupeau');
    }
  };

  const getZoneIcon = (zoneType) => {
    return zoneType === 'herd' ? '🐄' : '🛡️';
  };

  const getZoneTypeLabel = (zoneType) => {
    return zoneType === 'herd' ? 'Zone de troupeau' : 'Zone individuelle';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Zones de sécurité</h1>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowCreateHerdForm(true)}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
          >
            + Ajouter un troupeau
          </button>
          <button
            onClick={() => setShowCreateForm(true)}
            className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
          >
            + Ajouter une zone
          </button>
        </div>
      </div>

      {/* Messages d'erreur */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Formulaire de création de troupeau */}
      {showCreateHerdForm && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Créer un troupeau</h3>
            <button
              onClick={() => setShowCreateHerdForm(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleCreateHerd} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom du troupeau *
              </label>
              <input
                type="text"
                value={newHerd.name}
                onChange={(e) => setNewHerd({ ...newHerd, name: e.target.value })}
                className="form-input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description
              </label>
              <textarea
                value={newHerd.description}
                onChange={(e) => setNewHerd({ ...newHerd, description: e.target.value })}
                className="form-input"
                rows={3}
              />
            </div>
            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                Créer le troupeau
              </button>
              <button
                type="button"
                onClick={() => setShowCreateHerdForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Formulaire de création de zone */}
      {showCreateForm && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Créer une zone</h3>
            <button
              onClick={() => setShowCreateForm(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          <form onSubmit={handleCreateZone} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom de la zone *
              </label>
              <input
                type="text"
                value={newZone.name}
                onChange={(e) => setNewZone({ ...newZone, name: e.target.value })}
                className="form-input"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de zone *
              </label>
              <select
                value={newZone.zone_type}
                onChange={(e) => setNewZone({ ...newZone, zone_type: e.target.value })}
                className="form-input"
                required
              >
                <option value="animal">Zone individuelle</option>
                <option value="herd">Zone de troupeau</option>
              </select>
            </div>

            {newZone.zone_type === 'animal' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Animal *
                </label>
                <select
                  value={newZone.animal}
                  onChange={(e) => setNewZone({ ...newZone, animal: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Sélectionner un animal</option>
                  {animals.map((animal) => (
                    <option key={animal.id} value={animal.id}>
                      {animal.name} ({animal.species})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {newZone.zone_type === 'herd' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Troupeau *
                </label>
                <select
                  value={newZone.herd}
                  onChange={(e) => setNewZone({ ...newZone, herd: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Sélectionner un troupeau</option>
                  {Array.isArray(herds) && herds.map((herd) => (
                    <option key={herd.id} value={herd.id}>
                      {herd.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  value={newZone.center_latitude}
                  onChange={(e) => setNewZone({ ...newZone, center_latitude: parseFloat(e.target.value) })}
                  className="form-input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  value={newZone.center_longitude}
                  onChange={(e) => setNewZone({ ...newZone, center_longitude: parseFloat(e.target.value) })}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rayon (mètres) *
              </label>
              <input
                type="number"
                min={LIMITS.MIN_ZONE_RADIUS}
                max={LIMITS.MAX_ZONE_RADIUS}
                value={newZone.radius}
                onChange={(e) => setNewZone({ ...newZone, radius: parseInt(e.target.value) })}
                className="form-input"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Entre {LIMITS.MIN_ZONE_RADIUS}m et {LIMITS.MAX_ZONE_RADIUS}m
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors"
              >
                Créer la zone
              </button>
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Formulaire de modification de zone */}
      {showEditForm && editingZone && (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold">Modifier une zone</h3>
            <button
              onClick={() => setShowEditForm(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
          
          <form onSubmit={handleUpdateZone} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nom de la zone *
              </label>
              <input
                type="text"
                value={editingZone.name}
                onChange={(e) => setEditingZone({ ...editingZone, name: e.target.value })}
                className="form-input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type de zone *
              </label>
              <select
                value={editingZone.zone_type}
                onChange={(e) => setEditingZone({ ...editingZone, zone_type: e.target.value })}
                className="form-input"
                required
              >
                <option value="animal">Zone individuelle</option>
                <option value="herd">Zone de troupeau</option>
              </select>
            </div>

            {editingZone.zone_type === 'animal' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Animal *
                </label>
                <select
                  value={editingZone.animal}
                  onChange={(e) => setEditingZone({ ...editingZone, animal: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Sélectionner un animal</option>
                  {Array.isArray(animals) && animals.map((animal) => (
                    <option key={animal.id} value={animal.id}>
                      {animal.name} ({animal.species})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {editingZone.zone_type === 'herd' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Troupeau *
                </label>
                <select
                  value={editingZone.herd}
                  onChange={(e) => setEditingZone({ ...editingZone, herd: e.target.value })}
                  className="form-input"
                  required
                >
                  <option value="">Sélectionner un troupeau</option>
                  {Array.isArray(herds) && herds.map((herd) => (
                    <option key={herd.id} value={herd.id}>
                      {herd.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Latitude *
                </label>
                <input
                  type="number"
                  step="any"
                  value={editingZone.center_latitude}
                  onChange={(e) => setEditingZone({ ...editingZone, center_latitude: parseFloat(e.target.value) })}
                  className="form-input"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Longitude *
                </label>
                <input
                  type="number"
                  step="any"
                  value={editingZone.center_longitude}
                  onChange={(e) => setEditingZone({ ...editingZone, center_longitude: parseFloat(e.target.value) })}
                  className="form-input"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rayon (mètres) *
              </label>
              <input
                type="number"
                min={LIMITS.MIN_ZONE_RADIUS}
                max={LIMITS.MAX_ZONE_RADIUS}
                value={editingZone.radius}
                onChange={(e) => setEditingZone({ ...editingZone, radius: parseInt(e.target.value) })}
                className="form-input"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Entre {LIMITS.MIN_ZONE_RADIUS}m et {LIMITS.MAX_ZONE_RADIUS}m
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Mettre à jour la zone
              </button>
              <button
                type="button"
                onClick={() => setShowEditForm(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Carte */}
      <div className="card p-0 overflow-hidden">
        <div className="h-[500px] w-full">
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

            {Array.isArray(zones) && zones.filter(zone => zone.center_latitude && zone.center_longitude).map((zone) => (
              <Circle
                key={zone.id}
                center={[parseFloat(zone.center_latitude), parseFloat(zone.center_longitude)]}
                radius={zone.radius}
                pathOptions={{
                  color: zone.zone_type === 'herd' ? '#10b981' : '#4a7c59',
                  fillColor: zone.zone_type === 'herd' ? '#86efac' : '#4a7c59',
                  fillOpacity: 0.2,
                  weight: 2,
                }}
              >
                <Popup>
                  <div className="text-sm">
                    <h4 className="font-semibold">{zone.name}</h4>
                    <p><strong>Type:</strong> {getZoneTypeLabel(zone.zone_type)}</p>
                    <p><strong>Rayon:</strong> {zone.radius}m</p>
                    <p><strong>Statut:</strong> {zone.is_active ? '✅ Active' : '⏸️ Inactive'}</p>
                    {zone.zone_type === 'herd' && zone.herd_name && (
                      <p><strong>Troupeau:</strong> {zone.herd_name}</p>
                    )}
                    {zone.zone_type === 'animal' && zone.animal_name && (
                      <p><strong>Animal:</strong> {zone.animal_name}</p>
                    )}
                  </div>
                </Popup>
              </Circle>
            ))}
          </MapContainer>
        </div>
      </div>

      {/* Liste des zones */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Mes zones ({zones.length})</h2>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            <p className="mt-2 text-gray-600">Chargement des zones...</p>
          </div>
        ) : zones.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">🛡️</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucune zone de sécurité définie</h3>
            <p className="text-gray-600 mb-4">Créez une zone pour recevoir des alertes quand vos animaux en sortent</p>
            <button
              onClick={() => setShowCreateForm(true)}
              className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition-colors"
            >
              Créer une zone
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {Array.isArray(zones) && zones.map((zone) => (
              <div key={zone.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg flex items-center">
                      {getZoneIcon(zone.zone_type)} {zone.name}
                    </h3>
                    <span className="text-sm bg-gray-100 text-gray-800 px-2 py-1 rounded ml-2">
                      {getZoneTypeLabel(zone.zone_type)}
                    </span>
                    {zone.zone_type === 'herd' && zone.herd_name && (
                      <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded ml-2">
                        🐄 {zone.herd_name}
                      </span>
                    )}
                    {zone.zone_type === 'animal' && zone.animal_name && (
                      <span className="text-sm bg-primary-100 text-primary-800 px-2 py-1 rounded ml-2">
                        🐄 {zone.animal_name}
                      </span>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handleEditZone(zone)}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded text-sm hover:bg-blue-200"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleToggleZone(zone.id, !zone.is_active)}
                      className={`px-3 py-1 rounded text-sm ${
                        zone.is_active 
                          ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200' 
                          : 'bg-green-100 text-green-800 hover:bg-green-200'
                      }`}
                    >
                      {zone.is_active ? '⏸️' : '▶️'}
                    </button>
                    <button
                      onClick={() => handleDeleteZone(zone.id)}
                      className="bg-red-100 text-red-800 px-3 py-1 rounded text-sm hover:bg-red-200"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Centre</p>
                    <p className="font-semibold">
                      {parseFloat(zone.center_latitude)?.toFixed(6) || 'N/A'}, {parseFloat(zone.center_longitude)?.toFixed(6) || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Rayon</p>
                    <p className="font-semibold">{zone.radius}m</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Statut</p>
                    <p className="font-semibold">
                      {zone.is_active ? '✅ Active' : '⏸️ Inactive'}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Créée le</p>
                    <p className="font-semibold">
                      {new Date(zone.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Liste des troupeaux */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Mes troupeaux ({herds.length})</h2>
        
        {herds.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">🐄</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Aucun troupeau défini</h3>
            <p className="text-gray-600 mb-4">Créez un troupeau pour regrouper vos animaux</p>
            <button
              onClick={() => setShowCreateHerdForm(true)}
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              Créer un troupeau
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {Array.isArray(herds) && herds.map((herd) => (
              <div key={herd.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg flex items-center">
                      🐄 {herd.name}
                    </h3>
                    <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded ml-2">
                      {herd.animals_count} animaux
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setNewZone({ ...newZone, zone_type: 'herd', herd: herd.id });
                      setShowCreateForm(true);
                    }}
                    className="bg-primary-100 text-primary-800 px-3 py-1 rounded text-sm hover:bg-primary-200"
                  >
                    + Zone
                  </button>
                </div>
                
                {herd.description && (
                  <p className="text-gray-600 mb-3">{herd.description}</p>
                )}
                
                <div className="text-sm text-gray-500">
                  Créé le {new Date(herd.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Zones;
