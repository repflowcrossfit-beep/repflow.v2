import React from 'react';
import { TrendingUp, Target, Calendar, Clock, Award, Flame } from 'lucide-react';
import { activePlanService } from '../../services/activePlanService';
import { Card, CardContent } from '../ui/Card';

export const PlanStatsCards: React.FC = () => {
  const activePlan = activePlanService.getActivePlan();
  const weeklyProgress = activePlanService.getWeeklyProgress();
  
  if (!activePlan) return null;

  const { stats } = activePlan;
  const currentWeekProgress = weeklyProgress.find(w => w.weekNumber === activePlan.currentWeek);
  
  const statsCards = [
    {
      title: 'Entrenamientos',
      value: `${stats.completedWorkouts}/${stats.totalWorkouts}`,
      subtitle: `${Math.round((stats.completedWorkouts / stats.totalWorkouts) * 100)}% completado`,
      icon: Target,
      color: 'blue',
      trend: stats.completedWorkouts > 0 ? '+' + stats.completedWorkouts : null
    },
    {
      title: 'Racha Semanal',
      value: stats.weeklyStreak.toString(),
      subtitle: stats.weeklyStreak === 1 ? 'semana' : 'semanas',
      icon: Flame,
      color: 'orange',
      trend: stats.weeklyStreak > 0 ? 'Activa' : null
    },
    {
      title: 'PRs Logrados',
      value: stats.totalPRs.toString(),
      subtitle: 'récords personales',
      icon: Award,
      color: 'green',
      trend: stats.totalPRs > 0 ? 'Excelente' : null
    },
    {
      title: 'Duración Promedio',
      value: stats.averageWorkoutDuration > 0 ? `${Math.round(stats.averageWorkoutDuration)}min` : '---',
      subtitle: 'por entrenamiento',
      icon: Clock,
      color: 'purple',
      trend: null
    },
    {
      title: 'Semana Actual',
      value: currentWeekProgress ? `${currentWeekProgress.completedSessions}/${currentWeekProgress.totalSessions}` : '0/0',
      subtitle: currentWeekProgress ? `${currentWeekProgress.percentage}% completado` : '0% completado',
      icon: Calendar,
      color: 'indigo',
      trend: null
    },
    {
      title: 'Progreso Total',
      value: `${Math.round((stats.completedWorkouts / stats.totalWorkouts) * 100)}%`,
      subtitle: `${stats.totalWorkouts - stats.completedWorkouts} restantes`,
      icon: TrendingUp,
      color: 'cyan',
      trend: stats.completedWorkouts > stats.totalWorkouts * 0.5 ? 'Buen ritmo' : 'Mantén el ritmo'
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: 'bg-blue-500 text-blue-600 bg-blue-50',
      orange: 'bg-orange-500 text-orange-600 bg-orange-50',
      green: 'bg-green-500 text-green-600 bg-green-50',
      purple: 'bg-purple-500 text-purple-600 bg-purple-50',
      indigo: 'bg-indigo-500 text-indigo-600 bg-indigo-50',
      cyan: 'bg-cyan-500 text-cyan-600 bg-cyan-50'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
      {statsCards.map((stat, index) => {
        const colorClass = getColorClasses(stat.color);
        const [iconBg, textColor, cardBg] = colorClass.split(' ');
        
        return (
          <Card key={index} className={`${cardBg} border-0`}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-xs font-medium text-gray-600 mb-1">
                    {stat.title}
                  </p>
                  <p className={`text-2xl font-bold ${textColor} mb-1`}>
                    {stat.value}
                  </p>
                  <p className="text-xs text-gray-500">
                    {stat.subtitle}
                  </p>
                  {stat.trend && (
                    <p className={`text-xs font-medium ${textColor} mt-1`}>
                      {stat.trend}
                    </p>
                  )}
                </div>
                <div className={`${iconBg} p-2 rounded-lg`}>
                  <stat.icon size={16} className="text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
