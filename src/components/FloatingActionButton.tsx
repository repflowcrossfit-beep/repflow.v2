import React, { useState } from 'react';
import { Plus, Play, Timer, Dumbbell } from 'lucide-react';

interface FloatingActionButtonProps {
  onStartTimer: () => void;
  onCreateWOD: () => void;
  onQuickLog: () => void;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onStartTimer,
  onCreateWOD,
  onQuickLog,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    {
      icon: Timer,
      label: 'Iniciar Timer',
      action: onStartTimer,
      color: 'bg-red-600 hover:bg-red-700',
    },
    {
      icon: Dumbbell,
      label: 'Crear WOD',
      action: () => {
        onCreateWOD();
        window.dispatchEvent(new CustomEvent('createWOD'));
      },
      color: 'bg-blue-600 hover:bg-blue-700',
    },
    {
      icon: Play,
      label: 'Registro Rápido',
      action: onQuickLog,
      color: 'bg-green-600 hover:bg-green-700',
    },
  ];

  const handleMainClick = () => {
    if (!isOpen) {
      setIsOpen(true);
    } else {
      // Default action when opened: start timer
      onStartTimer();
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Action buttons */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 flex flex-col space-y-3 z-50">
          {actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <div
                key={index}
                className="flex items-center space-x-3"
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? 'translateY(0)' : 'translateY(20px)',
                  transition: `all 200ms ease-out ${index * 50}ms`,
                }}
              >
                <div className="bg-white px-3 py-2 rounded-lg shadow-lg text-sm font-medium text-gray-900">
                  {action.label}
                </div>
                <button
                  onClick={() => {
                    action.action();
                    setIsOpen(false);
                  }}
                  className={`
                    w-12 h-12 rounded-full ${action.color} text-white
                    flex items-center justify-center shadow-lg
                    transform active:scale-95 transition-all duration-200
                  `}
                >
                  <Icon size={20} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Main FAB */}
      <button
        onClick={handleMainClick}
        className={`
          fixed bottom-24 right-4 w-14 h-14 rounded-full z-50
          flex items-center justify-center shadow-lg text-white
          transform active:scale-95 transition-all duration-200
          ${isOpen ? 'bg-gray-600 rotate-45' : 'bg-red-600 hover:bg-red-700'}
        `}
      >
        <Plus size={24} />
      </button>
    </>
  );
};