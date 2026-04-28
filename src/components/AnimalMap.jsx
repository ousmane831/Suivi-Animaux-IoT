import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix pour les icônes Leaflet avec Vite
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

// Icône personnalisée pour les animaux
const createAnimalIcon = (animalType, isAlert = false) => {
  const colors = {
    cow: '#4a7c59',
    sheep: '#8b9dc3',
    goat: '#d4bdaa',
  };

  const color = colors[animalType?.toLowerCase()] || '#4a7c59';
  const alertColor = isAlert ? '#dc2626' : color;

  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      background-color: ${alertColor};
      width: 30px;
      height: 30px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      border: 3px solid white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.3);
    ">
      <div style="
        transform: rotate(45deg);
        text-align: center;
        line-height: 24px;
        font-size: 16px;
      ">🐄</div>
    </div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
  });
};

const AnimalMap = ({ animal, locations = [], currentLocation, center, zoom = 13 }) => {
  // Déterminer le centre de la carte
  const mapCenter = center || 
    (currentLocation ? [currentLocation.latitude, currentLocation.longitude] : 
     locations.length > 0 ? [locations[0].latitude, locations[0].longitude] : 
     [14.7167, -17.4677]); // Dakar par défaut

  // Créer les points de la polyline pour l'historique
  const pathCoordinates = locations
    .map(loc => [loc.latitude, loc.longitude])
    .reverse(); // Plus récent en premier

  const isAlert = animal?.status !== 'normal';

  return (
    <MapContainer
      center={mapCenter}
      zoom={zoom}
      style={{ height: '100%', width: '100%', zIndex: 0 }}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {/* Position actuelle */}
      {currentLocation && (
        <Marker
          position={[currentLocation.latitude, currentLocation.longitude]}
          icon={createAnimalIcon(animal?.type, isAlert)}
        >
          <Popup>
            <div>
              <strong>{animal?.name}</strong>
              <br />
              <small>{new Date(currentLocation.timestamp).toLocaleString('fr-FR')}</small>
            </div>
          </Popup>
        </Marker>
      )}

      {/* Ligne d'historique des déplacements */}
      {pathCoordinates.length > 1 && (
        <Polyline
          positions={pathCoordinates}
          color={isAlert ? '#dc2626' : '#4a7c59'}
          weight={3}
          opacity={0.6}
        />
      )}

      {/* Marqueurs pour les positions précédentes (optionnel, peut être réduit) */}
      {locations.slice(0, 10).map((location, index) => {
        if (index === 0) return null; // Skip la position actuelle déjà affichée
        
        return (
          <Marker
            key={location.id || index}
            position={[location.latitude, location.longitude]}
            opacity={0.5}
          >
            <Popup>
              <small>{new Date(location.timestamp).toLocaleString('fr-FR')}</small>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

export default AnimalMap;



