import { EnhancedPlan, TrainingSession } from '../types/enhancedTrainingTypes';
import { storage } from '../data/storage';

export interface ActivePlanState {
  plan: EnhancedPlan | null;
  currentWeek: number;
  currentDay: number;
  startDate: Date;
  scheduledDates: { [sessionId: string]: Date }; // Fechas programadas para cada sesión
  completedSessions: string[]; // Array of session IDs that have been completed
  progress: {
    [sessionId: string]: {
      completed: boolean;
      completedAt?: Date;
      scheduledDate?: Date;
      prs: Array<{
        exerciseId: string;
        movementName: string;
        value: number;
        type: 'weight' | 'reps' | 'time';
        date: Date;
      }>;
      notes?: string;
      workoutData?: {
        duration: number; // minutes
        intensity: 'low' | 'medium' | 'high';
        feeling: 1 | 2 | 3 | 4 | 5; // 1 = terrible, 5 = excellent
      };
    };
  };
  stats: {
    totalWorkouts: number;
    completedWorkouts: number;
    weeklyStreak: number;
    totalPRs: number;
    averageWorkoutDuration: number;
    lastWorkoutDate?: Date;
  };
}

class ActivePlanService {
  private storageKey = 'activePlan';

  // Obtener el plan activo actual
  getActivePlan(): ActivePlanState | null {
    const stored = localStorage.getItem(this.storageKey);
    if (!stored) return null;
    
    const parsed = JSON.parse(stored);
    
    // Convertir fechas de string a Date
    const scheduledDates: { [sessionId: string]: Date } = {};
    if (parsed.scheduledDates) {
      Object.entries(parsed.scheduledDates).forEach(([sessionId, dateString]) => {
        scheduledDates[sessionId] = new Date(dateString as string);
      });
    }

    // Asegurar que las estadísticas existan
    const stats = parsed.stats || {
      totalWorkouts: 0,
      completedWorkouts: 0,
      weeklyStreak: 0,
      totalPRs: 0,
      averageWorkoutDuration: 0,
      lastWorkoutDate: undefined
    };

    // Convertir fechas en progress
    const progress = { ...parsed.progress };
    Object.keys(progress).forEach(sessionId => {
      if (progress[sessionId].completedAt) {
        progress[sessionId].completedAt = new Date(progress[sessionId].completedAt);
      }
      if (progress[sessionId].scheduledDate) {
        progress[sessionId].scheduledDate = new Date(progress[sessionId].scheduledDate);
      }
      if (progress[sessionId].prs) {
        progress[sessionId].prs = progress[sessionId].prs.map((pr: { exerciseId: string; movementName: string; value: number; type: string; date: string | Date }) => ({
          ...pr,
          date: new Date(pr.date)
        }));
      }
    });

    // Recalcular estadísticas si están desactualizadas
    if (parsed.plan) {
      stats.totalWorkouts = this.calculateTotalWorkouts(parsed.plan);
      stats.completedWorkouts = parsed.completedSessions?.length || 0;
      // Calcular PRs totales
      let totalPRs = 0;
      Object.values(progress).forEach((sessionProgress) => {
        if (sessionProgress && typeof sessionProgress === 'object' && 'prs' in sessionProgress) {
          const prs = (sessionProgress as { prs?: Array<unknown> }).prs;
          if (prs) {
            totalPRs += prs.length;
          }
        }
      });
      stats.totalPRs = totalPRs;
    }

    return {
      ...parsed,
      startDate: new Date(parsed.startDate),
      scheduledDates,
      progress,
      stats
    };
  }

  // Activar un plan
  activatePlan(plan: EnhancedPlan, startDate: Date = new Date()): ActivePlanState {
    console.log('🔍 DEBUG: Activating plan structure:', plan);
    console.log('🔍 DEBUG: Plan weeks:', plan.plan_weeks);
    
    // Generar fechas programadas para todas las sesiones
    const scheduledDates: { [sessionId: string]: Date } = {};
    
    if (plan.plan_weeks) {
      plan.plan_weeks.forEach((week, weekIndex) => {
        if (week.training_sessions) {
          // Ordenar sesiones por día de la semana
          const sortedSessions = [...week.training_sessions].sort((a, b) => a.day_of_week - b.day_of_week);
          
          sortedSessions.forEach((session) => {
            // Calcular la fecha basada en la semana y día de la semana
            const sessionDate = new Date(startDate);
            sessionDate.setDate(startDate.getDate() + (weekIndex * 7) + (session.day_of_week - 1));
            scheduledDates[session.id] = sessionDate;
          });
        }
      });
    }

    const activePlan: ActivePlanState = {
      plan,
      currentWeek: 1,
      currentDay: 1,
      startDate,
      scheduledDates,
      completedSessions: [],
      progress: {},
      stats: {
        totalWorkouts: this.calculateTotalWorkouts(plan),
        completedWorkouts: 0,
        weeklyStreak: 0,
        totalPRs: 0,
        averageWorkoutDuration: 0,
        lastWorkoutDate: undefined
      }
    };

    localStorage.setItem(this.storageKey, JSON.stringify(activePlan));
    return activePlan;
  }

  private calculateTotalWorkouts(plan: EnhancedPlan): number {
    if (!plan.plan_weeks) return 0;
    return plan.plan_weeks.reduce((total, week) => {
      return total + (week.training_sessions?.filter(s => !s.is_rest_day).length || 0);
    }, 0);
  }

  // Marcar una sesión como completada
  completeSession(
    sessionId: string, 
    prs: Array<{ exerciseId: string; movementName: string; value: number; type: 'weight' | 'reps' | 'time' }> = [], 
    notes?: string,
    workoutData?: {
      duration: number;
      intensity: 'low' | 'medium' | 'high';
      feeling: 1 | 2 | 3 | 4 | 5;
    }
  ): void {
    const activePlan = this.getActivePlan();
    if (!activePlan) return;

    const completedAt = new Date();

    // Marcar la sesión como completada
    activePlan.progress[sessionId] = {
      completed: true,
      completedAt,
      scheduledDate: activePlan.scheduledDates[sessionId],
      prs: prs.map(pr => ({ ...pr, date: completedAt })),
      notes,
      workoutData
    };

    // Agregar a la lista de sesiones completadas si no está ya
    if (!activePlan.completedSessions.includes(sessionId)) {
      activePlan.completedSessions.push(sessionId);
    }

    // Actualizar estadísticas
    this.updateStats(activePlan);

    // Guardar PRs en el almacenamiento general
    prs.forEach(pr => {
      storage.addPR({
        id: `pr-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        movementId: pr.exerciseId || '',
        movementName: pr.movementName,
        type: pr.type,
        value: pr.value,
        date: completedAt,
        sessionId: sessionId
      });
    });

    // Actualizar progreso del plan (semana y día actual)
    this.updateCurrentPosition(activePlan);

    localStorage.setItem(this.storageKey, JSON.stringify(activePlan));
  }

  // Actualizar estadísticas del plan
  private updateStats(activePlan: ActivePlanState): void {
    const stats = activePlan.stats;
    stats.completedWorkouts = activePlan.completedSessions.length;
    stats.totalPRs = Object.values(activePlan.progress).reduce((total, progress) => {
      return total + (progress.prs?.length || 0);
    }, 0);
    
    // Calcular duración promedio
    const workoutDurations = Object.values(activePlan.progress)
      .filter(p => p.workoutData?.duration)
      .map(p => p.workoutData!.duration);
    
    if (workoutDurations.length > 0) {
      stats.averageWorkoutDuration = workoutDurations.reduce((sum, duration) => sum + duration, 0) / workoutDurations.length;
    }

    // Actualizar racha semanal
    stats.weeklyStreak = this.calculateWeeklyStreak(activePlan);
    stats.lastWorkoutDate = new Date();
  }

  // Calcular racha de entrenamientos semanales
  private calculateWeeklyStreak(activePlan: ActivePlanState): number {
    if (!activePlan.plan?.plan_weeks) return 0;
    
    let streak = 0;
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    // Contar semanas consecutivas con al menos un entrenamiento completado
    for (let weekOffset = 0; weekOffset < activePlan.plan.plan_weeks.length; weekOffset++) {
      const weekStart = new Date(startOfWeek);
      weekStart.setDate(startOfWeek.getDate() - (weekOffset * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      const hasWorkoutThisWeek = Object.values(activePlan.progress).some(progress => {
        if (!progress.completed || !progress.completedAt) return false;
        const completedDate = new Date(progress.completedAt);
        return completedDate >= weekStart && completedDate <= weekEnd;
      });
      
      if (hasWorkoutThisWeek) {
        streak++;
      } else {
        break;
      }
    }
    
    return streak;
  }

  // Actualizar posición actual en el plan
  private updateCurrentPosition(activePlan: ActivePlanState): void {
    if (!activePlan.plan || !activePlan.plan.plan_weeks) return;

    // Buscar la próxima sesión no completada
    for (let weekIndex = 0; weekIndex < activePlan.plan.plan_weeks.length; weekIndex++) {
      const week = activePlan.plan.plan_weeks[weekIndex];
      if (!week.training_sessions) continue;

      for (let sessionIndex = 0; sessionIndex < week.training_sessions.length; sessionIndex++) {
        const session = week.training_sessions[sessionIndex];
        if (!activePlan.progress[session.id]?.completed) {
          activePlan.currentWeek = week.week_number;
          activePlan.currentDay = sessionIndex + 1;
          return;
        }
      }
    }

    // Si todas las sesiones están completadas, mantener en la última posición
    const lastWeek = activePlan.plan.plan_weeks[activePlan.plan.plan_weeks.length - 1];
    activePlan.currentWeek = lastWeek.week_number;
    activePlan.currentDay = lastWeek.training_sessions?.length || 1;
  }

  // Obtener la sesión actual
  getCurrentSession(): TrainingSession | null {
    const activePlan = this.getActivePlan();
    if (!activePlan || !activePlan.plan || !activePlan.plan.plan_weeks) return null;

    const currentWeek = activePlan.plan.plan_weeks.find(w => w.week_number === activePlan.currentWeek);
    if (!currentWeek || !currentWeek.training_sessions) return null;

    return currentWeek.training_sessions[activePlan.currentDay - 1] || null;
  }

  // Obtener estadísticas del progreso
  getProgressStats(): {
    totalSessions: number;
    completedSessions: number;
    percentageComplete: number;
    currentWeek: number;
    totalWeeks: number;
    streak: number;
    totalPRs: number;
  } {
    const activePlan = this.getActivePlan();
    if (!activePlan || !activePlan.plan) {
      return {
        totalSessions: 0,
        completedSessions: 0,
        percentageComplete: 0,
        currentWeek: 0,
        totalWeeks: 0,
        streak: 0,
        totalPRs: 0
      };
    }

    const totalSessions = activePlan.plan.plan_weeks?.reduce((total, week) => 
      total + (week.training_sessions?.length || 0), 0) || 0;
    
    const completedSessions = activePlan.completedSessions.length;
    const percentageComplete = totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0;

    // Calcular racha (días consecutivos completados)
    const streak = this.calculateCurrentStreak(activePlan);

    // Contar PRs totales en este plan
    const totalPRs = Object.values(activePlan.progress).reduce((total, session) => 
      total + (session.prs?.length || 0), 0);

    return {
      totalSessions,
      completedSessions,
      percentageComplete,
      currentWeek: activePlan.currentWeek,
      totalWeeks: activePlan.plan.plan_weeks?.length || 0,
      streak,
      totalPRs
    };
  }

  // Calcular racha actual
  private calculateCurrentStreak(activePlan: ActivePlanState): number {
    const today = new Date();
    let streak = 0;
    
    // Buscar sesiones completadas en orden cronológico inverso
    const completedDates = Object.values(activePlan.progress)
      .filter(session => session.completed && session.completedAt)
      .map(session => new Date(session.completedAt!))
      .sort((a, b) => b.getTime() - a.getTime());

    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(today.getDate() - i);
      checkDate.setHours(0, 0, 0, 0);

      const hasSessionThisDay = completedDates.some(date => {
        const sessionDate = new Date(date);
        sessionDate.setHours(0, 0, 0, 0);
        return sessionDate.getTime() === checkDate.getTime();
      });

      if (hasSessionThisDay) {
        streak++;
      } else if (i > 0) {
        break;
      }
    }

    return streak;
  }

  // Obtener próximas sesiones
  getUpcomingSessions(limit: number = 3): TrainingSession[] {
    const activePlan = this.getActivePlan();
    if (!activePlan || !activePlan.plan || !activePlan.plan.plan_weeks) return [];

    const upcomingSessions: TrainingSession[] = [];
    let found = 0;

    for (const week of activePlan.plan.plan_weeks) {
      if (!week.training_sessions) continue;

      for (const session of week.training_sessions) {
        if (!activePlan.progress[session.id]?.completed && found < limit) {
          upcomingSessions.push(session);
          found++;
        }
      }
    }

    return upcomingSessions;
  }

  // Desactivar plan actual
  deactivatePlan(): void {
    localStorage.removeItem(this.storageKey);
  }

  // Verificar si hay un plan activo
  hasActivePlan(): boolean {
    return this.getActivePlan() !== null;
  }

  // Obtener resumen de la semana actual
  getCurrentWeekSummary(): {
    weekNumber: number;
    totalSessions: number;
    completedSessions: number;
    remainingSessions: number;
    sessions: Array<{
      session: TrainingSession;
      completed: boolean;
      dayOfWeek: string;
    }>;
  } | null {
    const activePlan = this.getActivePlan();
    if (!activePlan || !activePlan.plan || !activePlan.plan.plan_weeks) return null;

    const currentWeek = activePlan.plan.plan_weeks.find(w => w.week_number === activePlan.currentWeek);
    if (!currentWeek || !currentWeek.training_sessions) return null;

    const daysOfWeek = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    
    const sessions = currentWeek.training_sessions.map((session, index) => ({
      session,
      completed: activePlan.progress[session.id]?.completed || false,
      dayOfWeek: daysOfWeek[index] || `Día ${index + 1}`
    }));

    const completedSessions = sessions.filter(s => s.completed).length;

    return {
      weekNumber: currentWeek.week_number,
      totalSessions: sessions.length,
      completedSessions,
      remainingSessions: sessions.length - completedSessions,
      sessions
    };
  }

  // Obtener calendario del plan con fechas
  getPlanCalendar(): Array<{
    date: Date;
    session: TrainingSession | null;
    completed: boolean;
    isToday: boolean;
    isPast: boolean;
    isFuture: boolean;
  }> {
    const activePlan = this.getActivePlan();
    if (!activePlan || !activePlan.plan?.plan_weeks) return [];

    const calendar: Array<{
      date: Date;
      session: TrainingSession | null;
      completed: boolean;
      isToday: boolean;
      isPast: boolean;
      isFuture: boolean;
    }> = [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Recorrer todas las semanas y sesiones
    activePlan.plan.plan_weeks.forEach((week) => {
      week.training_sessions?.forEach((session) => {
        const sessionDate = activePlan.scheduledDates[session.id];
        if (sessionDate) {
          const date = new Date(sessionDate);
          date.setHours(0, 0, 0, 0);

          calendar.push({
            date: new Date(sessionDate),
            session,
            completed: activePlan.progress[session.id]?.completed || false,
            isToday: date.getTime() === today.getTime(),
            isPast: date.getTime() < today.getTime(),
            isFuture: date.getTime() > today.getTime()
          });
        }
      });
    });

    return calendar.sort((a, b) => a.date.getTime() - b.date.getTime());
  }

  // Obtener sesiones de una fecha específica
  getSessionsByDate(date: Date): Array<{
    session: TrainingSession;
    completed: boolean;
    progress: ActivePlanState['progress'][string] | null;
  }> {
    const activePlan = this.getActivePlan();
    if (!activePlan) return [];

    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);

    const sessions: Array<{
      session: TrainingSession;
      completed: boolean;
      progress: ActivePlanState['progress'][string] | null;
    }> = [];

    Object.entries(activePlan.scheduledDates).forEach(([sessionId, sessionDate]) => {
      const schedDate = new Date(sessionDate);
      schedDate.setHours(0, 0, 0, 0);

      if (schedDate.getTime() === targetDate.getTime()) {
        // Buscar la sesión en el plan
        const session = this.findSessionById(activePlan.plan!, sessionId);
        if (session) {
          sessions.push({
            session,
            completed: activePlan.progress[sessionId]?.completed || false,
            progress: activePlan.progress[sessionId] || null
          });
        }
      }
    });

    return sessions;
  }

  // Buscar sesión por ID en el plan
  private findSessionById(plan: EnhancedPlan, sessionId: string): TrainingSession | null {
    if (!plan.plan_weeks) return null;

    for (const week of plan.plan_weeks) {
      if (week.training_sessions) {
        const session = week.training_sessions.find(s => s.id === sessionId);
        if (session) return session;
      }
    }
    return null;
  }

  // Obtener resumen de progreso semanal
  getWeeklyProgress(): Array<{
    weekNumber: number;
    totalSessions: number;
    completedSessions: number;
    percentage: number;
    startDate: Date;
    endDate: Date;
  }> {
    const activePlan = this.getActivePlan();
    if (!activePlan || !activePlan.plan?.plan_weeks) return [];

    return activePlan.plan.plan_weeks.map((week, index) => {
      const weekStartDate = new Date(activePlan.startDate);
      weekStartDate.setDate(activePlan.startDate.getDate() + (index * 7));
      
      const weekEndDate = new Date(weekStartDate);
      weekEndDate.setDate(weekStartDate.getDate() + 6);

      const totalSessions = week.training_sessions?.filter(s => !s.is_rest_day).length || 0;
      const completedSessions = week.training_sessions?.filter(session => 
        activePlan.progress[session.id]?.completed
      ).length || 0;

      return {
        weekNumber: week.week_number,
        totalSessions,
        completedSessions,
        percentage: totalSessions > 0 ? Math.round((completedSessions / totalSessions) * 100) : 0,
        startDate: weekStartDate,
        endDate: weekEndDate
      };
    });
  }

  // Obtener próximos entrenamientos
  getUpcomingWorkouts(limit: number = 5): Array<{
    session: TrainingSession;
    scheduledDate: Date;
    daysUntil: number;
    weekNumber: number;
  }> {
    const activePlan = this.getActivePlan();
    if (!activePlan) return [];

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const upcoming: Array<{
      session: TrainingSession;
      scheduledDate: Date;
      daysUntil: number;
      weekNumber: number;
    }> = [];

    Object.entries(activePlan.scheduledDates).forEach(([sessionId, sessionDate]) => {
      const schedDate = new Date(sessionDate);
      schedDate.setHours(0, 0, 0, 0);

      // Solo entrenamientos futuros no completados
      if (schedDate >= today && !activePlan.progress[sessionId]?.completed) {
        const session = this.findSessionById(activePlan.plan!, sessionId);
        if (session && !session.is_rest_day) {
          const daysUntil = Math.ceil((schedDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
          
          // Encontrar número de semana
          const weekNumber = activePlan.plan?.plan_weeks?.find(week => 
            week.training_sessions?.some(s => s.id === sessionId)
          )?.week_number || 0;

          upcoming.push({
            session,
            scheduledDate: new Date(sessionDate),
            daysUntil,
            weekNumber
          });
        }
      }
    });

    return upcoming
      .sort((a, b) => a.scheduledDate.getTime() - b.scheduledDate.getTime())
      .slice(0, limit);
  }

  // Reprogramar una sesión
  rescheduleSession(sessionId: string, newDate: Date): void {
    const activePlan = this.getActivePlan();
    if (!activePlan) return;

    activePlan.scheduledDates[sessionId] = newDate;
    localStorage.setItem(this.storageKey, JSON.stringify(activePlan));
  }
}

export const activePlanService = new ActivePlanService();
