import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { alertService } from '../services/api';
import { formatDate } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useOffline } from '../hooks/useOffline';
import { REFRESH_INTERVALS } from '../utils/constants';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, unread, read
  const isOnline = useOffline();

  useEffect(() => {
    loadAlerts();
    const interval = setInterval(loadAlerts, REFRESH_INTERVALS.ALERTS);
    return () => clearInterval(interval);
  }, [filter]);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      setError('');

      const params = {};
      if (filter === 'unread') params.is_read = false;
      else if (filter === 'read') params.is_read = true;

      const data = await alertService.getAll(params);
      setAlerts(data.results || data);
    } catch (err) {
      setError('Erreur lors du chargement des alertes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await alertService.markAsRead(id);
      loadAlerts();
    } catch (err) {
      console.error('Erreur lors de la mise à jour de l\'alerte:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await alertService.markAllAsRead();
      loadAlerts();
    } catch (err) {
      console.error('Erreur lors de la mise à jour des alertes:', err);
    }
  };

  const getAlertIcon = (type) => {
    const icons = {
      zone_exit: '🚨',
      sortie_zone: '🚨',
      low_battery: '🔋',
      batterie_faible: '🔋',
      suspicious_movement: '⚠️',
      mouvement_suspect: '⚠️',
    };
    return icons[type?.toLowerCase()] || '🔔';
  };

  const getAlertColor = (type, severity) => {
    if (severity === 'critical' || type?.toLowerCase().includes('vol')) {
      return 'border-red-500 bg-red-50';
    }
    if (severity === 'warning' || type?.toLowerCase().includes('batterie')) {
      return 'border-yellow-500 bg-yellow-50';
    }
    return 'border-blue-500 bg-blue-50';
  };

  const unreadCount = alerts.filter(a => !a.is_read).length;

  if (loading && alerts.length === 0) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Alertes</h2>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-600 mt-1">
              {unreadCount} alerte{unreadCount > 1 ? 's' : ''} non lue{unreadCount > 1 ? 's' : ''}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              className="btn btn-outline text-sm"
            >
              Tout marquer comme lu
            </button>
          )}
          <button
            onClick={loadAlerts}
            className="icon-btn text-primary-600"
            aria-label="Actualiser"
          >
            🔄
          </button>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex space-x-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap ${
            filter === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Toutes ({alerts.length})
        </button>
        <button
          onClick={() => setFilter('unread')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap ${
            filter === 'unread'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Non lues ({unreadCount})
        </button>
        <button
          onClick={() => setFilter('read')}
          className={`px-4 py-2 rounded-lg font-semibold whitespace-nowrap ${
            filter === 'read'
              ? 'bg-primary-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          Lues ({alerts.length - unreadCount})
        </button>
      </div>

      {error && (
        <ErrorMessage message={error} onRetry={loadAlerts} />
      )}

      {alerts.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🔔</div>
          <p className="text-gray-600 text-lg mb-2">Aucune alerte</p>
          <p className="text-sm text-gray-500">
            Vous recevrez des notifications ici en cas d'événement
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {alerts.map((alert) => (
            <div
              key={alert.id}
              className={`card border-l-4 ${
                alert.is_read
                  ? getAlertColor(alert.type, alert.severity)
                  : getAlertColor(alert.type, alert.severity) + ' shadow-lg'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4 flex-1">
                  <div className="text-4xl">
                    {getAlertIcon(alert.type)}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <h3 className="text-lg font-bold text-gray-800">
                        {alert.title || 'Alerte'}
                      </h3>
                      {!alert.is_read && (
                        <span className="badge badge-danger text-xs">Nouveau</span>
                      )}
                    </div>
                    
                    <p className="text-gray-700 mb-3">{alert.message}</p>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <span>🕐</span>
                        <span>{formatDate(alert.created_at)}</span>
                      </div>
                      
                      {alert.animal && (
                        <Link
                          to={`/animals/${alert.animal.id || alert.animal}`}
                          className="flex items-center space-x-1 text-primary-600 hover:underline"
                        >
                          <span>🐄</span>
                          <span>
                            {alert.animal.name || `Animal #${alert.animal.id || alert.animal}`}
                          </span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {!alert.is_read && (
                  <button
                    onClick={() => handleMarkAsRead(alert.id)}
                    className="icon-btn text-primary-600 ml-4"
                    aria-label="Marquer comme lu"
                    title="Marquer comme lu"
                  >
                    ✓
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Alerts;
