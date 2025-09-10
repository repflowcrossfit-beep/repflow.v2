import React from 'react';
import { 
  Home, 
  Calendar, 
  History, 
  BarChart3, 
  BookOpen, 
  Settings,
  CalendarDays,
  Menu,
  X,
  Target,
  TrendingUp,
  FolderOpen
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  showMobile: boolean;
  onCloseMobile: () => void;
}

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'today', label: 'Hoy', icon: Calendar },
  { id: 'calendar', label: 'Calendario', icon: CalendarDays },
  { id: 'program', label: 'Mi Programa', icon: Target },
  { id: 'history', label: 'Historial', icon: History },
  { id: 'metrics', label: 'Métricas', icon: BarChart3 },
  { id: 'prs', label: 'PRs', icon: TrendingUp },
  { id: 'movements', label: 'Movimientos', icon: BookOpen },
  { id: 'plans', label: 'Planes', icon: FolderOpen },
  { id: 'settings', label: 'Configuración', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  isCollapsed,
  onToggleCollapse,
  showMobile,
  onCloseMobile,
}) => {
  return (
    <>
      {/* Desktop Sidebar */}
      <div className={`
        hidden lg:flex flex-col bg-gradient-to-b from-dark-800 to-dark-900 border-r border-dark-700 transition-all duration-300
        ${isCollapsed ? 'w-16' : 'w-64'}
      `}>
        {/* Header */}
        <div className="p-4 border-b border-dark-700">
          <div className="flex items-center justify-between">
            {!isCollapsed && (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">CF</span>
                </div>
                <h1 className="text-xl font-bold text-white">CrossFit Pro</h1>
              </div>
            )}
            <button
              onClick={onToggleCollapse}
              className="p-2 hover:bg-dark-700 rounded-lg transition-colors text-gray-300 hover:text-white"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <li key={item.id}>
                  <button
                    onClick={() => onTabChange(item.id)}
                    className={`
                      w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors
                      ${isActive 
                        ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg transform scale-105' 
                        : 'text-gray-300 hover:bg-dark-700 hover:text-white'
                      }
                    `}
                  >
                    <Icon size={20} />
                    {!isCollapsed && (
                      <span className="font-medium">{item.label}</span>
                    )}
                    {isActive && !isCollapsed && (
                      <div className="ml-auto w-2 h-2 bg-white rounded-full opacity-75"></div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        {!isCollapsed && (
          <div className="p-4 border-t border-dark-700">
            <div className="text-xs text-gray-400 text-center">
              <div className="mb-1">CrossFit Pro</div>
              <div className="text-gray-500">v1.0.0</div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-gradient-to-b from-dark-800 to-dark-900 border-r border-dark-700 transform transition-transform duration-300 lg:hidden
        ${showMobile ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Header */}
        <div className="p-4 border-b border-dark-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">CF</span>
              </div>
              <h1 className="text-xl font-bold text-white">CrossFit Pro</h1>
            </div>
            <button
              onClick={onCloseMobile}
              className="p-2 hover:bg-dark-700 rounded-lg transition-colors text-gray-300 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <li key={item.id}>
                  <button
                    onClick={() => onTabChange(item.id)}
                    className={`
                      w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors
                      ${isActive 
                        ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg' 
                        : 'text-gray-300 hover:bg-dark-700 hover:text-white'
                      }
                    `}
                  >
                    <Icon size={20} />
                    <span className="font-medium">{item.label}</span>
                    {isActive && (
                      <div className="ml-auto w-2 h-2 bg-white rounded-full opacity-75"></div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-dark-700">
          <div className="text-xs text-gray-400 text-center">
            <div className="mb-1">CrossFit Pro</div>
            <div className="text-gray-500">v1.0.0</div>
          </div>
        </div>
      </div>
    </>
  );
};