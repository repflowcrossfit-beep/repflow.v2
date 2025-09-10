import React, { useState, useEffect } from 'react';
import { TrendingUp, Award, Calendar, Target, Filter } from 'lucide-react';
import { PR, Movement } from '../types';
import { storage } from '../data/storage';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { formatDate } from '../utils/formatters';

export const PRHistory: React.FC = () => {
  const [prs, setPRs] = useState<PR[]>([]);
  const [movements] = useState<Movement[]>(storage.getMovements());
  const [selectedMovement, setSelectedMovement] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [filteredPRs, setFilteredPRs] = useState<PR[]>([]);

  useEffect(() => {
    const allPRs = storage.getPRs().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setPRs(allPRs);
  }, []);

  useEffect(() => {
    let filtered = prs;

    if (selectedMovement !== 'all') {
      filtered = filtered.filter(pr => pr.movementId === selectedMovement);
    }

    if (selectedType !== 'all') {
      filtered = filtered.filter(pr => pr.type === selectedType);
    }

    setFilteredPRs(filtered);
  }, [prs, selectedMovement, selectedType]);

  const getMovementPRHistory = (movementId: string) => {
    return prs
      .filter(pr => pr.movementId === movementId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const getBestPRByMovement = () => {
    const bestPRs: { [movementId: string]: PR } = {};
    
    prs.forEach(pr => {
      const existing = bestPRs[pr.movementId];
      if (!existing || pr.value > existing.value) {
        bestPRs[pr.movementId] = pr;
      }
    });

    return Object.values(bestPRs);
  };

  const getRecentPRs = (days: number = 30) => {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);
    
    return prs.filter(pr => new Date(pr.date) >= cutoffDate);
  };

  const formatPRValue = (pr: PR) => {
    switch (pr.type) {
      case 'weight':
        return `${pr.value}kg`;
      case 'reps':
        return `${pr.value} reps`;
      case 'time':
        const minutes = Math.floor(pr.value / 60);
        const seconds = pr.value % 60;
        return `${minutes}:${seconds.toString().padStart(2, '0')}`;
      default:
        return pr.value.toString();
    }
  };

  const bestPRs = getBestPRByMovement();
  const recentPRs = getRecentPRs();

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Historial de PRs</h1>
        <p className="text-gray-600">
          Seguimiento de tus récords personales y progreso en cada movimiento
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-primary-600">{prs.length}</div>
            <div className="text-sm text-gray-600">PRs Totales</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-green-600">{recentPRs.length}</div>
            <div className="text-sm text-gray-600">Este Mes</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-blue-600">{bestPRs.length}</div>
            <div className="text-sm text-gray-600">Movimientos</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-purple-600">
              {recentPRs.reduce((sum, pr) => sum + (pr.improvement || 0), 0).toFixed(1)}
            </div>
            <div className="text-sm text-gray-600">Mejora Total</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold flex items-center">
            <Filter className="mr-2" size={20} />
            Filtros
          </h3>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Movimiento
              </label>
              <select
                value={selectedMovement}
                onChange={(e) => setSelectedMovement(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="all">Todos los movimientos</option>
                {movements.map(movement => (
                  <option key={movement.id} value={movement.id}>
                    {movement.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tipo de PR
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="all">Todos los tipos</option>
                <option value="weight">Peso (1RM)</option>
                <option value="reps">Repeticiones</option>
                <option value="time">Tiempo</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Best PRs by Movement */}
      {selectedMovement === 'all' && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold flex items-center">
              <Award className="mr-2 text-yellow-600" size={20} />
              Mejores PRs por Movimiento
            </h3>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {bestPRs.map((pr) => (
                <div key={pr.id} className="p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{pr.movementName}</h4>
                    <Badge variant="warning">{pr.type.toUpperCase()}</Badge>
                  </div>
                  <div className="text-2xl font-bold text-yellow-700 mb-1">
                    {formatPRValue(pr)}
                  </div>
                  <div className="text-sm text-gray-600">
                    {formatDate(pr.date)}
                  </div>
                  {pr.improvement && pr.improvement > 0 && (
                    <div className="text-sm text-green-600 mt-1">
                      +{pr.improvement}{pr.type === 'weight' ? 'kg' : pr.type === 'reps' ? ' reps' : 's'} mejora
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* PR History List */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold flex items-center">
            <TrendingUp className="mr-2 text-primary-600" size={20} />
            Historial de PRs
            {selectedMovement !== 'all' && (
              <Badge variant="primary" className="ml-2">
                {movements.find(m => m.id === selectedMovement)?.name}
              </Badge>
            )}
          </h3>
        </CardHeader>
        <CardContent>
          {filteredPRs.length === 0 ? (
            <div className="text-center py-8">
              <Award size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Sin PRs registrados
              </h3>
              <p className="text-gray-600">
                Completa entrenamientos para empezar a registrar tus récords personales
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPRs.map((pr) => (
                <div key={pr.id} className="flex items-center justify-between p-4 bg-white border rounded-lg hover:shadow-md transition-shadow">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-full flex items-center justify-center">
                      <Award size={20} className="text-white" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{pr.movementName}</h4>
                      <div className="flex items-center space-x-2 text-sm text-gray-600">
                        <Calendar size={14} />
                        <span>{formatDate(pr.date)}</span>
                        <Badge size="sm" variant="outline">{pr.type.toUpperCase()}</Badge>
                      </div>
                      {pr.notes && (
                        <p className="text-sm text-gray-500 mt-1">{pr.notes}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-xl font-bold text-primary-600">
                      {formatPRValue(pr)}
                    </div>
                    {pr.improvement && pr.improvement > 0 && (
                      <div className="text-sm text-green-600">
                        +{pr.improvement}{pr.type === 'weight' ? 'kg' : pr.type === 'reps' ? ' reps' : 's'}
                      </div>
                    )}
                    {pr.previousPR && pr.previousPR > 0 && (
                      <div className="text-xs text-gray-500">
                        Anterior: {pr.previousPR}{pr.type === 'weight' ? 'kg' : pr.type === 'reps' ? ' reps' : 's'}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};