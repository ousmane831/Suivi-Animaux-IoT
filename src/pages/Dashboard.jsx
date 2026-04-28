import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { statsService, alertService } from '../services/api';
import { formatDate } from '../utils/format';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { useOffline } from '../hooks/useOffline';
import { getCachedAnimals } from '../utils/storage';
import { REFRESH_INTERVALS } from '../utils/constants';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [latestAlert, setLatestAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isOnline = useOffline();

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(loadDashboard, REFRESH_INTERVALS.DASHBOARD);
    return () => clearInterval(interval);
  }, []);

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError('');

      // Charger les statistiques
      const dashboardData = await statsService.getDashboard();
      setStats(dashboardData);

      // Charger la dernière alerte
      const alerts = await alertService.getAll({ limit: 1 });
      if (alerts.results && alerts.results.length > 0) {
        setLatestAlert(alerts.results[0]);
      }
    } catch (err) {
      if (isOnline) {
        setError('Erreur lors du chargement des données');
        console.error(err);
      } else {
        // Mode offline : utiliser le cache
        const cached = getCachedAnimals();
        if (cached) {
          setStats({
            total_animals: cached.length,
            animals_in_alert: cached.filter(a => a.status !== 'normal').length,
          });
        }
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">Tableau de bord</h2>
        {!isOnline && (
          <span className="badge badge-warning">Mode hors ligne</span>
        )}
      </div>

      {error && (
        <ErrorMessage message={error} onRetry={loadDashboard} />
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card bg-gradient-to-br from-primary-500 to-primary-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-100 text-sm mb-1">Total animaux</p>
              <p className="text-4xl font-bold">
                {stats?.total_animals || 0}
              </p>
            </div>
            <span className="text-5xl opacity-80">🐄</span>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-yellow-500 to-orange-500 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-100 text-sm mb-1">En alerte</p>
              <p className="text-4xl font-bold">
                {stats?.animals_in_alert || 0}
              </p>
            </div>
            <span className="text-5xl opacity-80">⚠️</span>
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">Zones sécurisées</p>
              <p className="text-4xl font-bold">
                {stats?.secure_zones || 0}
              </p>
            </div>
            <span className="text-5xl opacity-80">🛡️</span>
          </div>
        </div>
      </div>

      {/* Dernière alerte */}
      {latestAlert && (
        <div className="card border-l-4 border-red-500">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <span className="text-2xl">🔔</span>
                <h3 className="text-lg font-bold text-gray-800">Dernière alerte</h3>
              </div>
              <p className="text-gray-700 mb-2">{latestAlert.message}</p>
              <p className="text-sm text-gray-500">
                {formatDate(latestAlert.created_at)}
              </p>
            </div>
            <Link
              to="/alerts"
              className="btn btn-outline text-sm"
            >
              Voir toutes
            </Link>
          </div>
        </div>
      )}

      {/* Actions rapides */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link
          to="/animals"
          className="card text-center hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="text-4xl mb-2">🐄</div>
          <p className="font-semibold text-gray-800">Mes animaux</p>
        </Link>

        <Link
          to="/map"
          className="card text-center hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="text-4xl mb-2">📍</div>
          <p className="font-semibold text-gray-800">Carte</p>
        </Link>

        <Link
          to="/zones"
          className="card text-center hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="text-4xl mb-2">🛡️</div>
          <p className="font-semibold text-gray-800">Zones</p>
        </Link>

        <Link
          to="/alerts"
          className="card text-center hover:shadow-lg transition-shadow cursor-pointer"
        >
          <div className="text-4xl mb-2">🔔</div>
          <p className="font-semibold text-gray-800">Alertes</p>
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;
