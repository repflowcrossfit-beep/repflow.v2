import React from 'react';
import { Calendar, Calendar as CalendarWeek, History, TrendingUp, FileText, Home } from 'lucide-react';

interface Tab {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
}

const tabs: Tab[] = [
  { id: 'today', label: 'Hoy', icon: Home },
  { id: 'week', label: 'Semana', icon: CalendarWeek },
  { id: 'history', label: 'Historial', icon: History },
  { id: 'metrics', label: 'Métricas', icon: TrendingUp },
  { id: 'plans', label: 'Planes', icon: FileText },
];

interface BottomTabsProps {
  activeTab: string;
  onTabChange: (tabId: string) => void;
}

export const BottomTabs: React.FC<BottomTabsProps> = ({
  activeTab,
  onTabChange,
}) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
      <div className="flex">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`
                flex-1 flex flex-col items-center justify-center py-2 px-1 min-h-[60px]
                transition-colors duration-200
                ${isActive 
                  ? 'text-red-600 bg-red-50' 
                  : 'text-gray-500 hover:text-gray-700 active:bg-gray-50'
                }
              `}
            >
              <Icon 
                size={24} 
                className={`mb-1 ${isActive ? 'fill-current' : ''}`} 
              />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};