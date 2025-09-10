export const formatTime = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const milliseconds = Math.floor((seconds % 1) * 100);

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  } else if (minutes > 0) {
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  } else if (seconds >= 10) {
    return `${secs.toString()}`;
  } else {
    return `${secs}.${milliseconds.toString().padStart(2, '0')}`;
  }
};

export const formatWeight = (weight: number, unit: 'metric' | 'imperial' = 'metric'): string => {
  if (unit === 'imperial') {
    return `${Math.round(weight * 2.20462)}lb`;
  }
  return `${weight}kg`;
};

export const formatDistance = (distance: number, unit: 'metric' | 'imperial' = 'metric'): string => {
  if (unit === 'imperial') {
    if (distance >= 1609.34) {
      return `${(distance / 1609.34).toFixed(2)}mi`;
    }
    return `${Math.round(distance * 3.28084)}ft`;
  }
  if (distance >= 1000) {
    return `${(distance / 1000).toFixed(2)}km`;
  }
  return `${distance}m`;
};

export const formatDate = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatDateTime = (date: Date | string): string => {
  const d = new Date(date);
  return d.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatRPE = (rpe: number): string => {
  const descriptions = {
    1: 'Muy fácil',
    2: 'Fácil',
    3: 'Fácil+',
    4: 'Moderado',
    5: 'Moderado+',
    6: 'Algo duro',
    7: 'Duro',
    8: 'Muy duro',
    9: 'Extremo',
    10: 'Máximo'
  };
  
  return `RPE ${rpe} (${descriptions[rpe as keyof typeof descriptions] || 'N/A'})`;
};