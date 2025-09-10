import React from 'react';
import { Plus, Timer, Search, Bell, Menu, LogOut, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';

interface HeaderProps {
  currentPage: string;
  onOpenSidebar: () => void;
  onStartTimer?: () => void;
  onCreateWOD?: () => void;
}

const pageLabels: { [key: string]: string } = {
  dashboard: 'Dashboard',
  today: 'Entrenamiento de Hoy',
  calendar: 'Calendario',
  history: 'Historial de Entrenamientos',
  metrics: 'Métricas y Análisis',
  plans: 'Planes de Entrenamiento',
  timer: 'Timer',
  movements: 'Diccionario de Movimientos',
  goals: 'Objetivos',
  program: 'Mi Programa CrossFit',
  settings: 'Configuración',
};

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  onOpenSidebar,
  onStartTimer,
  onCreateWOD,
}) => {
  const { user, signOut } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-4 lg:px-6 py-3 lg:py-4">
      <div className="flex items-center justify-between">
        {/* Mobile Menu Button */}
        <button
          onClick={onOpenSidebar}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors lg:hidden"
        >
          <Menu size={20} />
        </button>
        
        {/* Page Title */}
        <div className="flex-1 lg:flex-none">
          <h1 className="text-lg lg:text-2xl font-bold text-dark-800">
            {pageLabels[currentPage] || 'CrossFit Pro'}
          </h1>
          <p className="text-xs lg:text-sm text-gray-600 mt-1 hidden sm:block">
            {currentPage === 'dashboard' && 'Resumen de tu progreso y accesos rápidos'}
            {currentPage === 'today' && 'Tu entrenamiento de hoy te espera'}
            {currentPage === 'calendar' && 'Planifica y visualiza tus entrenamientos'}
            {currentPage === 'history' && 'Revisa tu progreso y rendimiento'}
            {currentPage === 'metrics' && 'Analiza tu evolución y métricas'}
            {currentPage === 'plans' && 'Gestiona tus planes de entrenamiento'}
            {currentPage === 'movements' && 'Aprende la técnica correcta de cada ejercicio'}
            {currentPage === 'program' && 'Programa tu semana de CrossFit con ejercicios clave y seguimiento de PRs'}
          </p>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2 lg:space-x-3">
          {/* Search */}
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors hidden sm:block">
            <Search size={20} />
          </button>

          {/* Notifications */}
          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors relative hidden sm:block">
            <Bell size={20} />
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-primary-500 rounded-full"></div>
          </button>

          {/* User Menu */}
          <div className="relative group">
            <button className="flex items-center space-x-2 p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                <User size={16} className="text-white" />
              </div>
              <span className="hidden lg:block text-sm font-medium">
                {user?.user_metadata?.name || user?.email?.split('@')[0] || 'Usuario'}
              </span>
            </button>
            
            {/* Dropdown Menu */}
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
              <div className="p-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900">
                  {user?.user_metadata?.name || 'Usuario'}
                </p>
                <p className="text-xs text-gray-600">{user?.email}</p>
              </div>
              <div className="p-1">
                <button
                  onClick={signOut}
                  className="w-full flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors"
                >
                  <LogOut size={16} />
                  <span>Cerrar Sesión</span>
                </button>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex space-x-1 lg:space-x-2">
            <Button
              onClick={onStartTimer}
              variant="outline"
              size="sm"
              className="hidden sm:flex"
            >
              <Timer size={16} />
              <span className="hidden lg:inline">Timer</span>
            </Button>
            
            <Button
              onClick={onCreateWOD}
              variant="primary"
              size="sm"
            >
              <Plus size={16} />
              <span className="hidden sm:inline">Crear</span>
              <span className="hidden lg:inline">WOD</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};