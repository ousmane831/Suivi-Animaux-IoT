const ErrorMessage = ({ message, onRetry, className = '' }) => {
  return (
    <div className={`bg-red-50 border-2 border-red-200 rounded-lg p-4 ${className}`}>
      <div className="flex items-start space-x-3">
        <span className="text-2xl">⚠️</span>
        <div className="flex-1">
          <h3 className="font-semibold text-red-800 mb-1">Erreur</h3>
          <p className="text-red-700">{message}</p>
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-3 btn btn-primary text-sm"
            >
              Réessayer
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;



