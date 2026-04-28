// Utilitaires de formatage

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'À l\'instant';
  if (diffMins < 60) return `Il y a ${diffMins} min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  if (diffDays < 7) return `Il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
  
  return date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatBatteryLevel = (level) => {
  if (level === null || level === undefined) return 'N/A';
  
  const percentage = Math.round(level);
  
  if (percentage >= 50) return `${percentage}%`;
  if (percentage >= 20) return `${percentage}%`;
  return `${percentage}%`;
};

export const getBatteryColor = (level) => {
  if (level === null || level === undefined) return 'gray';
  
  if (level >= 50) return 'green';
  if (level >= 20) return 'yellow';
  return 'red';
};

export const getBatteryColorClass = (level) => {
  const color = getBatteryColor(level);
  const colorMap = {
    green: 'text-green-600',
    yellow: 'text-yellow-600',
    red: 'text-red-600',
    gray: 'text-gray-600',
  };
  return colorMap[color] || 'text-gray-600';
};

export const getBatteryBgColorClass = (level) => {
  const color = getBatteryColor(level);
  const colorMap = {
    green: 'bg-green-600',
    yellow: 'bg-yellow-600',
    red: 'bg-red-600',
    gray: 'bg-gray-600',
  };
  return colorMap[color] || 'bg-gray-600';
};

export const getStatusBadgeClass = (status) => {
  switch (status?.toLowerCase()) {
    case 'normal':
    case 'ok':
      return 'badge-success';
    case 'alert':
    case 'warning':
      return 'badge-warning';
    case 'danger':
    case 'critical':
      return 'badge-danger';
    default:
      return 'badge-info';
  }
};

export const formatDistance = (meters) => {
  if (!meters) return '0 m';
  
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  
  return `${(meters / 1000).toFixed(2)} km`;
};
