import React, { useState, useEffect } from 'react';
import { TrendingUp, Award, Calendar, Target } from 'lucide-react';
import { Session, PR, Goal } from '../types';
import { storage } from '../data/storage';
import { Card, CardContent, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { formatDate, formatWeight } from '../utils/formatters';

export const Metrics: React.FC = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [prs, setPRs] = useState<PR[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('month');

  useEffect(() => {
    setSessions(storage.getSessions());
    setPRs(storage.getPRs());
    setGoals(storage.getGoals());
  }, []);

  const getMetricsForPeriod = () => {
    const now = new Date();
    const periodStart = new Date();
    
    switch (selectedPeriod) {
      case 'week':
        periodStart.setDate(now.getDate() - 7);
        break;
      case 'month':
        periodStart.setMonth(now.getMonth() - 1);
        break;
      case 'year':
        periodStart.setFullYear(now.getFullYear() - 1);
        break;
    }

    const periodSessions = sessions.filter(s => new Date(s.date) >= periodStart);
    const periodPRs = prs.filter(pr => new Date(pr.date) >= periodStart);

    // Calculate total volume (weight * reps)
    let totalVolume = 0;
    let totalMetconTime = 0;
    
    periodSessions.forEach(session => {
      session.blocks.forEach(block => {
        if (block.type === 'strength' && block.weight && block.sets) {
          block.weight.forEach((weight, index) => {
            const sets = block.sets![index];
            if (sets) {
              totalVolume += weight * sets.reps;
            }
          });
        }
        
        if (['fortime', 'amrap', 'emom', 'tabata'].includes(block.type) && block.time) {
          totalMetconTime += block.time;
        }
      });
    });

    const averageRPE = periodSessions.length > 0 
      ? periodSessions.reduce((sum, s) => sum + s.rpe, 0) / periodSessions.length 
      : 0;

    return {
      sessionsCount: periodSessions.length,
      prsCount: periodPRs.length,
      totalVolume: Math.round(totalVolume),
      totalMetconTime: Math.round(totalMetconTime / 60), // in minutes
      averageRPE: Math.round(averageRPE * 10) / 10,
      frequency: Math.round((periodSessions.length / (selectedPeriod === 'week' ? 7 : selectedPeriod === 'month' ? 30 : 365)) * 7 * 10) / 10
    };
  };

  const metrics = getMetricsForPeriod();

  const getTopPRs = () => {
    return prs
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  };

  const getActiveGoals = () => {
    return goals.filter(g => !g.isCompleted).slice(0, 3);
  };

  const calculateStreak = () => {
    const sortedSessions = sessions
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    let streak = 0;
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      
      const hasSession = sortedSessions.some(session => 
        new Date(session.date).toISOString().split('T')[0] === dateStr
      );
      
      if (hasSession) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }
    
    return streak;
  };

  const topPRs = getTopPRs();
  const activeGoals = getActiveGoals();
  const streak = calculateStreak();

  const periodLabels = {
    week: 'Esta semana',
    month: 'Este mes',
    year: 'Este año'
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}

      {/* Period Selector */}
      <div className="flex space-x-2">
        {(['week', 'month', 'year'] as const).map((period) => (
          <button
            key={period}
            onClick={() => setSelectedPeriod(period)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedPeriod === period
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {periodLabels[period]}
          </button>
        ))}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-red-600">{metrics.sessionsCount}</div>
            <div className="text-sm text-gray-600">Entrenamientos</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-green-600">{metrics.prsCount}</div>
            <div className="text-sm text-gray-600">PRs</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-blue-600">{streak}</div>
            <div className="text-sm text-gray-600">Racha días</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="text-center py-6">
            <div className="text-3xl font-bold text-purple-600">{metrics.frequency}</div>
            <div className="text-sm text-gray-600">Días/semana</div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats */}
      <div className="grid gap-4">
        <Card>
          <CardContent className="py-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-gray-600">Volumen Total</div>
                <div className="text-2xl font-bold text-gray-900">
                  {metrics.totalVolume.toLocaleString()} kg
                </div>
              </div>
              <div className="text-4xl">🏋️‍♂️</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-gray-600">Tiempo Metcon</div>
                <div className="text-2xl font-bold text-gray-900">
                  {metrics.totalMetconTime} min
                </div>
              </div>
              <div className="text-4xl">⏱️</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="py-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-gray-600">RPE Promedio</div>
                <div className="text-2xl font-bold text-gray-900">
                  {metrics.averageRPE}/10
                </div>
              </div>
              <div className="text-4xl">💪</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent PRs */}
      {topPRs.length > 0 && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold flex items-center">
              <Award className="mr-2 text-yellow-600" size={20} />
              PRs Recientes
            </h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topPRs.map((pr) => (
                <div key={pr.id} className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">PR #{pr.id.slice(-4)}</div>
                    <div className="text-sm text-gray-600">
                      {formatDate(pr.date)}
                    </div>
                  </div>
                  <Badge variant="success">
                    {pr.type === 'weight' ? formatWeight(pr.value) :
                     pr.type === 'time' ? `${Math.floor(pr.value / 60)}:${(pr.value % 60).toString().padStart(2, '0')}` :
                     `${pr.value} reps`}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Goals */}
      {activeGoals.length > 0 && (
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold flex items-center">
              <Target className="mr-2 text-blue-600" size={20} />
              Objetivos Activos
            </h3>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {activeGoals.map((goal) => {
                const progress = (goal.currentValue / goal.targetValue) * 100;
                
                return (
                  <div key={goal.id}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="font-medium">{goal.title}</div>
                      <div className="text-sm text-gray-600">
                        {Math.round(progress)}%
                      </div>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between text-xs text-gray-600 mt-1">
                      <span>{goal.currentValue} {goal.unit}</span>
                      <span>{goal.targetValue} {goal.unit}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Monthly Frequency Chart */}
      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold flex items-center">
            <Calendar className="mr-2 text-indigo-600" size={20} />
            Frecuencia Mensual
          </h3>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {/* Simple bar chart representation */}
            {Array.from({ length: 12 }, (_, i) => {
              const month = new Date();
              month.setMonth(i);
              const monthSessions = sessions.filter(session => 
                new Date(session.date).getMonth() === i &&
                new Date(session.date).getFullYear() === new Date().getFullYear()
              ).length;
              
              const maxSessions = Math.max(...Array.from({ length: 12 }, (_, j) => 
                sessions.filter(session => 
                  new Date(session.date).getMonth() === j &&
                  new Date(session.date).getFullYear() === new Date().getFullYear()
                ).length
              ));
              
              const width = maxSessions > 0 ? (monthSessions / maxSessions) * 100 : 0;
              
              return (
                <div key={i} className="flex items-center space-x-3">
                  <div className="w-12 text-sm text-gray-600">
                    {month.toLocaleDateString('es-ES', { month: 'short' })}
                  </div>
                  <div className="flex-1 bg-gray-200 rounded-full h-4 relative">
                    <div
                      className="bg-indigo-600 h-4 rounded-full transition-all duration-300"
                      style={{ width: `${width}%` }}
                    />
                  </div>
                  <div className="w-8 text-sm text-gray-900 text-right">
                    {monthSessions}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};