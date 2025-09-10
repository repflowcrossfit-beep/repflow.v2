import React, { useState, useEffect } from 'react';
import { Save, User, Globe, Dumbbell, Bell, Target, Shield, ArrowLeft, Wrench } from 'lucide-react';
import { UserPreferences } from '../types';
import { storage } from '../data/storage';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../contexts/AuthContext';
import { EnhancedStructureTest } from '../components/debug/EnhancedStructureTest';

interface SettingsProps {
  onBack: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [userInfo, setUserInfo] = useState({
    name: '',
    email: '',
    avatar: ''
  });

  const [preferences, setPreferences] = useState<Partial<UserPreferences>>({
    units: 'metric',
    language: 'es',
    material: ['barbell', 'dumbbells', 'kettlebell', 'pullup'],
    notifications: true,
    targetDays: 4,
    experience: 'intermediate'
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    // Load user data from Supabase authentication
    if (user) {
      setUserInfo({
        name: user.user_metadata?.name || user.email?.split('@')[0] || '',
        email: user.email || '',
        avatar: user.user_metadata?.avatar_url || ''
      });
    }

    // Load user preferences from storage
    const userData = storage.getUser();
    if (userData && userData.preferences) {
      setPreferences(userData.preferences);
    }
  }, [user]);

  const handleSave = () => {
    // Save user info and preferences
    if (user) {
      const updatedUser = {
        id: user.id,
        name: userInfo.name,
        email: userInfo.email,
        preferences: preferences as UserPreferences,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      storage.setUser(updatedUser);
      setSaved(true);
      
      // Hide saved message after 3 seconds
      setTimeout(() => setSaved(false), 3000);
    }
  };

  const availableMaterials = [
    { id: 'barbell', label: 'Barra Olímpica', icon: '🏋️‍♂️' },
    { id: 'dumbbells', label: 'Mancuernas', icon: '💪' },
    { id: 'kettlebell', label: 'Kettlebells', icon: '⚫' },
    { id: 'pullup', label: 'Barra Dominadas', icon: '🤸‍♂️' },
    { id: 'rings', label: 'Anillas', icon: '⭕' },
    { id: 'box', label: 'Cajón Pliométrico', icon: '📦' },
    { id: 'rope', label: 'Cuerda', icon: '🪢' },
    { id: 'rower', label: 'Remo', icon: '🚣‍♂️' },
    { id: 'bike', label: 'Bicicleta', icon: '🚴‍♂️' },
    { id: 'skierg', label: 'SkiErg', icon: '⛷️' }
  ];

  const toggleMaterial = (materialId: string) => {
    setPreferences(prev => ({
      ...prev,
      material: (prev.material || []).includes(materialId)
        ? (prev.material || []).filter(m => m !== materialId)
        : [...(prev.material || []), materialId]
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 lg:py-4">
        <div className="flex items-center justify-between">
          <button
            onClick={onBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
          >
            <ArrowLeft size={20} />
          </button>
          
          <div className="flex-1 lg:flex-none">
            <h1 className="text-lg lg:text-2xl font-bold text-gray-900">
              Configuración
            </h1>
            <p className="text-xs lg:text-sm text-gray-600 mt-1">
              Personaliza tu experiencia de entrenamiento
            </p>
          </div>

          {saved && (
            <Badge variant="success" className="flex items-center">
              <Save size={16} className="mr-1" />
              Guardado
            </Badge>
          )}
        </div>
      </div>

      <div className="p-4 lg:p-6 space-y-6 pb-20 lg:pb-6">
        {/* Profile Information */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center">
              <User size={20} className="mr-2 text-primary-600" />
              Información Personal
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                <User size={24} className="text-white" />
              </div>
              <div className="flex-1">
                <Button variant="outline" size="sm">
                  Cambiar Avatar
                </Button>
              </div>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2">
              <Input
                label="Nombre"
                value={userInfo.name}
                onChange={(e) => setUserInfo(prev => ({ ...prev, name: e.target.value }))}
              />
              <Input
                label="Email"
                type="email"
                value={userInfo.email}
                onChange={(e) => setUserInfo(prev => ({ ...prev, email: e.target.value }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Training Preferences */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center">
              <Target size={20} className="mr-2 text-green-600" />
              Preferencias de Entrenamiento
            </h2>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Experience Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Nivel de Experiencia
              </label>
              <div className="flex space-x-2">
                {[
                  { id: 'beginner', label: 'Principiante', color: 'success' },
                  { id: 'intermediate', label: 'Intermedio', color: 'warning' },
                  { id: 'advanced', label: 'Avanzado', color: 'danger' }
                ].map((level) => (
                  <Button
                    key={level.id}
                    variant={preferences.experience === level.id ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => setPreferences(prev => ({ ...prev, experience: level.id as 'beginner' | 'intermediate' | 'advanced' }))}
                  >
                    {level.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Target Days */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Días de Entrenamiento por Semana: {preferences.targetDays}
              </label>
              <input
                type="range"
                min="1"
                max="7"
                value={preferences.targetDays}
                onChange={(e) => setPreferences(prev => ({ ...prev, targetDays: parseInt(e.target.value) }))}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="flex justify-between text-xs text-gray-500 mt-1">
                <span>1 día</span>
                <span>7 días</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Equipment Available */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center">
              <Dumbbell size={20} className="mr-2 text-blue-600" />
              Material Disponible
            </h2>
            <p className="text-sm text-gray-600">
              Selecciona el equipamiento que tienes disponible para personalizar tus WODs
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {availableMaterials.map((material) => (
                <button
                  key={material.id}
                  onClick={() => toggleMaterial(material.id)}
                  className={`
                    p-3 rounded-lg border-2 transition-all duration-200 text-left
                    ${(preferences.material || []).includes(material.id)
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <div className="text-2xl mb-2">{material.icon}</div>
                  <div className="text-sm font-medium">{material.label}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* System Preferences */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center">
              <Globe size={20} className="mr-2 text-purple-600" />
              Preferencias del Sistema
            </h2>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Units */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Sistema de Unidades
              </label>
              <div className="flex space-x-2">
                <Button
                  variant={preferences.units === 'metric' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setPreferences(prev => ({ ...prev, units: 'metric' }))}
                >
                  Métrico (kg, m)
                </Button>
                <Button
                  variant={preferences.units === 'imperial' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setPreferences(prev => ({ ...prev, units: 'imperial' }))}
                >
                  Imperial (lb, ft)
                </Button>
              </div>
            </div>

            {/* Language */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Idioma
              </label>
              <div className="flex space-x-2">
                <Button
                  variant={preferences.language === 'es' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setPreferences(prev => ({ ...prev, language: 'es' }))}
                >
                  🇪🇸 Español
                </Button>
                <Button
                  variant={preferences.language === 'en' ? 'primary' : 'outline'}
                  size="sm"
                  onClick={() => setPreferences(prev => ({ ...prev, language: 'en' }))}
                >
                  🇺🇸 English
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center">
              <Bell size={20} className="mr-2 text-orange-600" />
              Notificaciones
            </h2>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Recordatorios de Entrenamiento
                </h3>
                <p className="text-sm text-gray-600">
                  Recibe notificaciones para no perderte tus entrenamientos
                </p>
              </div>
              <button
                onClick={() => setPreferences(prev => ({ ...prev, notifications: !prev.notifications }))}
                className={`
                  relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                  ${preferences.notifications ? 'bg-primary-600' : 'bg-gray-200'}
                `}
              >
                <span
                  className={`
                    inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                    ${preferences.notifications ? 'translate-x-6' : 'translate-x-1'}
                  `}
                />
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Data & Privacy */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center">
              <Shield size={20} className="mr-2 text-red-600" />
              Datos y Privacidad
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Exportar Datos
                </h3>
                <p className="text-sm text-gray-600">
                  Descarga todos tus datos de entrenamiento
                </p>
              </div>
              <Button variant="outline" size="sm">
                Exportar
              </Button>
            </div>
            
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-medium text-gray-900">
                  Borrar Todos los Datos
                </h3>
                <p className="text-sm text-gray-600">
                  Elimina permanentemente todos tus datos
                </p>
              </div>
              <Button 
                variant="danger" 
                size="sm"
                onClick={() => {
                  if (confirm('¿Estás seguro? Esta acción no se puede deshacer.')) {
                    storage.clearAll();
                    alert('Todos los datos han sido eliminados');
                  }
                }}
              >
                Borrar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Structure Test - Development Only */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold flex items-center">
              <Wrench size={20} className="mr-2 text-indigo-600" />
              🧪 Test de Estructura Mejorada
            </h2>
            <p className="text-sm text-gray-600">
              Herramientas de desarrollo para probar la nueva estructura CrossFit
            </p>
          </CardHeader>
          <CardContent>
            <EnhancedStructureTest />
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
          <Button variant="outline" onClick={onBack}>
            Cancelar
          </Button>
          <Button variant="primary" onClick={handleSave}>
            <Save size={20} />
            Guardar Cambios
          </Button>
        </div>
      </div>
    </div>
  );
};