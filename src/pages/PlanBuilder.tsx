import React, { useState } from 'react';
import { ArrowLeft, Save, Calendar, Target } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { EnhancedPlan } from '../types/enhancedTrainingTypes';

interface PlanBuilderProps {
  onSave: (plan: EnhancedPlan) => void;
  onBack: () => void;
  editingPlan?: EnhancedPlan;
}

export const PlanBuilder: React.FC<PlanBuilderProps> = ({ onSave, onBack, editingPlan }) => {
  const [planData, setPlanData] = useState({
    name: editingPlan?.name || '',
    description: editingPlan?.description || '',
    weeks: editingPlan?.weeks || 4,
    target_days: editingPlan?.target_days || 3,
    difficulty: editingPlan?.difficulty || 'RX' as 'RX' | 'Scaled' | 'Beginner'
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!planData.name.trim()) {
      alert('El nombre del plan es requerido');
      return;
    }

    setSaving(true);
    try {
      const newPlan: EnhancedPlan = {
        id: editingPlan?.id || `plan-${Date.now()}`,
        name: planData.name,
        description: planData.description,
        weeks: planData.weeks,
        target_days: planData.target_days,
        difficulty: planData.difficulty,
        is_public: false,
        created_by: 'current-user', // TODO: Get from auth context
        created_at: editingPlan?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
        plan_weeks: editingPlan?.plan_weeks || []
      };

      onSave(newPlan);
    } catch (error) {
      console.error('Error saving plan:', error);
      alert('Error al guardar el plan');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-2xl font-bold text-gray-900">
              {editingPlan ? 'Editar Plan' : 'Nuevo Plan de Entrenamiento'}
            </h1>
          </div>
          <Button 
            onClick={handleSave}
            disabled={saving || !planData.name.trim()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? 'Guardando...' : 'Guardar Plan'}
          </Button>
        </div>

        {/* Plan Configuration */}
        <Card className="mb-6">
          <CardHeader>
            <h3 className="text-lg font-semibold flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Configuración del Plan
            </h3>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nombre del Plan *
              </label>
              <Input
                type="text"
                value={planData.name}
                onChange={(e) => setPlanData({ ...planData, name: e.target.value })}
                placeholder="Ej: Plan CrossFit Principiantes"
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Descripción
              </label>
              <textarea
                value={planData.description}
                onChange={(e) => setPlanData({ ...planData, description: e.target.value })}
                placeholder="Describe los objetivos y características del plan..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duración (semanas)
                </label>
                <Input
                  type="number"
                  min="1"
                  max="52"
                  value={planData.weeks}
                  onChange={(e) => setPlanData({ ...planData, weeks: parseInt(e.target.value) || 1 })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Días por semana
                </label>
                <Input
                  type="number"
                  min="1"
                  max="7"
                  value={planData.target_days}
                  onChange={(e) => setPlanData({ ...planData, target_days: parseInt(e.target.value) || 1 })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nivel de dificultad
                </label>
                <select
                  value={planData.difficulty}
                  onChange={(e) => setPlanData({ ...planData, difficulty: e.target.value as 'RX' | 'Scaled' | 'Beginner' })}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="Beginner">Principiante</option>
                  <option value="Scaled">Escalado</option>
                  <option value="RX">RX (Avanzado)</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Plan Summary */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Resumen del Plan
            </h3>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{planData.weeks}</div>
                <div className="text-sm text-gray-600">Semanas</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{planData.target_days}</div>
                <div className="text-sm text-gray-600">Días/semana</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <Badge className="text-purple-600">
                  {planData.difficulty}
                </Badge>
                <div className="text-sm text-gray-600 mt-1">Nivel</div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">¿Qué sigue?</h4>
              <p className="text-sm text-gray-600">
                Una vez guardado el plan, podrás agregar semanas de entrenamiento, 
                sesiones específicas y ejercicios detallados para crear un programa completo.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
