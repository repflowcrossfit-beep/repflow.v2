import React from 'react';
import { Loader2 } from 'lucide-react';

export const LoadingScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center">
      <div className="text-center">
        {/* Logo */}
        <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <span className="text-white font-bold text-3xl">CF</span>
        </div>
        
        {/* Loading spinner */}
        <div className="flex items-center justify-center space-x-3 mb-4">
          <Loader2 size={24} className="animate-spin text-primary-600" />
          <span className="text-lg font-medium text-dark-800">Cargando CrossFit Pro...</span>
        </div>
        
        {/* Loading message */}
        <p className="text-gray-600 max-w-sm">
          Preparando tu experiencia de entrenamiento personalizada
        </p>
      </div>
    </div>
  );
};