import { useState, useEffect } from 'react';

const PWAInstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      setShowPrompt(false);
    }

    setDeferredPrompt(null);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    setDeferredPrompt(null);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-24 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50">
      <div className="card bg-primary-600 text-white shadow-2xl">
        <div className="flex items-start space-x-3">
          <span className="text-3xl">📱</span>
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-1">Installer l'application</h3>
            <p className="text-primary-100 text-sm mb-4">
              Installez cette application pour un accès plus rapide et une utilisation hors ligne
            </p>
            <div className="flex space-x-2">
              <button
                onClick={handleInstall}
                className="btn bg-white text-primary-600 hover:bg-primary-50 text-sm px-4 py-2"
              >
                Installer
              </button>
              <button
                onClick={handleDismiss}
                className="btn bg-transparent border-2 border-white text-white hover:bg-primary-700 text-sm px-4 py-2"
              >
                Plus tard
              </button>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-primary-200 hover:text-white"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};

export default PWAInstallPrompt;



