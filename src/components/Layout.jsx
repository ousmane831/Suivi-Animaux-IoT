import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useOffline } from '../hooks/useOffline';
import PWAInstallPrompt from './PWAInstallPrompt';
import logo from "../assets/logo_suivu_animal1.png";

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const isOnline = useOffline();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', icon: '🏠', label: 'Accueil' },
    { path: '/animals', icon: '🐄', label: 'Animaux' },
    { path: '/animals/add', icon: '➕', label: 'Ajouter' },
    { path: '/map', icon: '📍', label: 'Carte' },
    { path: '/zones', icon: '🛡️', label: 'Zones' },
    { path: '/alerts', icon: '🔔', label: 'Alertes' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-primary-600 text-white shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
            <img
              src={logo}
              alt="Logo Suivi Animaux"
              className="w-14 h-14 object-contain"
            />
          </div>

            
            <div className="flex items-center space-x-4">
              {!isOnline && (
                <div className="flex items-center space-x-2 bg-yellow-500 px-3 py-1 rounded-full text-sm">
                  <span>📴</span>
                  <span>Hors ligne</span>
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                <span className="text-sm">{user?.name || user?.email}</span>
                <button
                  onClick={handleLogout}
                  className="icon-btn text-white bg-red-700"
                  aria-label="Déconnexion"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 container mx-auto px-4 py-6 pb-24">
        {children}
      </main>

      {/* Bottom navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 shadow-lg z-40">
        <div className="container mx-auto px-2">
          <div className="flex justify-around items-center py-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex flex-col items-center space-y-1 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'text-primary-600 bg-primary-50'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-xs font-semibold">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  );
};

export default Layout;
