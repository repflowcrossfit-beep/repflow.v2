import React, { useState } from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardHeader } from '../ui/Card';

interface SessionCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateSession: (sessionData: {
    sessionName: string;
    sessionDescription: string;
    duration: number;
    scheduledDate?: string;
  }) => void;
  dayOfWeek: string;
  weekNumber: number;
}

const dayNames: { [key: string]: string } = {
  'monday': 'Lunes',
  'tuesday': 'Martes',
  'wednesday': 'Miércoles',
  'thursday': 'Jueves',
  'friday': 'Viernes',
  'saturday': 'Sábado',
  'sunday': 'Domingo'
};

export const SessionCreationModal: React.FC<SessionCreationModalProps> = ({
  isOpen,
  onClose,
  onCreateSession,
  dayOfWeek,
  weekNumber
}) => {
  const [sessionName, setSessionName] = useState('');
  const [sessionDescription, setSessionDescription] = useState('');
  const [duration, setDuration] = useState(60);
  const [scheduledDate, setScheduledDate] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Función para convertir fecha española a formato ISO
  const convertDateToISO = (dateString: string): string => {
    if (!dateString) return '';
    
    // Si ya está en formato ISO (YYYY-MM-DD), devolverlo tal como está
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      return dateString;
    }
    
    // Si está en formato español (DD/MM/YYYY), convertir
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateString)) {
      const [day, month, year] = dateString.split('/');
      return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
    }
    
    return dateString;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    console.log('🚀 SessionCreationModal handleSubmit iniciado');
    e.preventDefault();
    if (!sessionName.trim()) {
      console.log('❌ SessionCreationModal: nombre de sesión vacío');
      return;
    }

    console.log('⏳ SessionCreationModal: iniciando carga...');
    setIsLoading(true);
    try {
      const convertedDate = convertDateToISO(scheduledDate);
      console.log('📤 SessionCreationModal enviando datos:', {
        sessionName: sessionName.trim(),
        sessionDescription: sessionDescription.trim(),
        duration,
        originalDate: scheduledDate,
        convertedDate: convertedDate
      });
      
      await onCreateSession({
        sessionName: sessionName.trim(),
        sessionDescription: sessionDescription.trim(),
        duration,
        scheduledDate: convertedDate || undefined
      });
      
      console.log('✅ SessionCreationModal: onCreateSession completado');
      
      // Reset form pero NO cerrar el modal - eso lo maneja el padre
      setSessionName('');
      setSessionDescription('');
      setDuration(60);
      setScheduledDate('');
      
      console.log('✅ SessionCreationModal completado, el padre manejará el cierre');
    } catch (error) {
      console.error('💥 Error en SessionCreationModal:', error);
    } finally {
      console.log('🏁 SessionCreationModal: finalizando carga...');
      setIsLoading(false);
    }
  };

  console.log('🎭 SessionCreationModal render:', { 
    isOpen, 
    dayOfWeek, 
    weekNumber,
    sessionName,
    isLoading
  });

  if (!isOpen) {
    console.log('❌ SessionCreationModal no se muestra porque isOpen = false');
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999]">
      <Card className="w-full max-w-md mx-4 relative z-[10000]">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <h3 className="text-lg font-semibold">
            Crear Entrenamiento - {dayNames[dayOfWeek]} (Semana {weekNumber})
          </h3>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del Entrenamiento *
              </label>
              <Input
                type="text"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                placeholder={`Entrenamiento ${dayNames[dayOfWeek]}`}
                required
                disabled={isLoading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                value={sessionDescription}
                onChange={(e) => setSessionDescription(e.target.value)}
                placeholder="Descripción del entrenamiento..."
                rows={3}
                disabled={isLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Fecha Programada
              </label>
              <Input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                disabled={isLoading}
                placeholder="Selecciona una fecha"
              />
              <p className="text-xs text-gray-500 mt-1">
                Usa el selector de fecha para elegir cuando entrenar
              </p>
              {scheduledDate && (
                <p className="text-xs text-blue-600 mt-1">
                  Fecha seleccionada: {new Date(scheduledDate + 'T00:00:00').toLocaleDateString('es-ES')}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duración (minutos)
              </label>
              <Input
                type="number"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 60)}
                min="15"
                max="180"
                step="15"
                disabled={isLoading}
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !sessionName.trim()}
                className="flex-1"
                onClick={() => console.log('🔘 Botón "Crear Entrenamiento" clickeado')}
              >
                {isLoading ? 'Creando...' : 'Crear Entrenamiento'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
