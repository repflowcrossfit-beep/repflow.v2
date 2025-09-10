// Local storage management for offline-first approach
import { User, WOD, Session, PR, Plan, Goal, TimerPreset, Movement } from '../types';

class LocalStorage {
  private getItem<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch {
      return null;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  // User data
  getUser(): User | null {
    return this.getItem<User>('crossfit_user');
  }

  setUser(user: User): void {
    this.setItem('crossfit_user', user);
  }

  // WODs
  getWODs(): WOD[] {
    return this.getItem<WOD[]>('crossfit_wods') || [];
  }

  setWODs(wods: WOD[]): void {
    this.setItem('crossfit_wods', wods);
  }

  addWOD(wod: WOD): void {
    const wods = this.getWODs();
    wods.push(wod);
    this.setWODs(wods);
  }

  updateWOD(wodId: string, updates: Partial<WOD>): void {
    const wods = this.getWODs();
    const index = wods.findIndex(w => w.id === wodId);
    if (index !== -1) {
      wods[index] = { ...wods[index], ...updates };
      this.setWODs(wods);
    }
  }

  // Sessions
  getSessions(): Session[] {
    return this.getItem<Session[]>('crossfit_sessions') || [];
  }

  setSessions(sessions: Session[]): void {
    this.setItem('crossfit_sessions', sessions);
  }

  addSession(session: Session): void {
    const sessions = this.getSessions();
    sessions.push(session);
    this.setSessions(sessions);
  }

  // PRs
  getPRs(): PR[] {
    return this.getItem<PR[]>('crossfit_prs') || [];
  }

  setPRs(prs: PR[]): void {
    this.setItem('crossfit_prs', prs);
  }

  addPR(pr: PR): void {
    const prs = this.getPRs();
    prs.push(pr);
    this.setPRs(prs);
  }

  // Plans
  getPlans(): Plan[] {
    return this.getItem<Plan[]>('crossfit_plans') || [];
  }

  setPlans(plans: Plan[]): void {
    this.setItem('crossfit_plans', plans);
  }

  addPlan(plan: Plan): void {
    const plans = this.getPlans();
    plans.push(plan);
    this.setPlans(plans);
  }

  // Goals
  getGoals(): Goal[] {
    return this.getItem<Goal[]>('crossfit_goals') || [];
  }

  setGoals(goals: Goal[]): void {
    this.setItem('crossfit_goals', goals);
  }

  addGoal(goal: Goal): void {
    const goals = this.getGoals();
    goals.push(goal);
    this.setGoals(goals);
  }

  // Timer Presets
  getTimerPresets(): TimerPreset[] {
    return this.getItem<TimerPreset[]>('crossfit_timer_presets') || this.getDefaultPresets();
  }

  setTimerPresets(presets: TimerPreset[]): void {
    this.setItem('crossfit_timer_presets', presets);
  }

  addTimerPreset(preset: TimerPreset): void {
    const presets = this.getTimerPresets();
    presets.push(preset);
    this.setTimerPresets(presets);
  }

  // Movements
  getMovements(): Movement[] {
    return this.getItem<Movement[]>('crossfit_movements') || this.getDefaultMovements();
  }

  setMovements(movements: Movement[]): void {
    this.setItem('crossfit_movements', movements);
  }

  // Week schedule
  getWeekSchedule(): { [date: string]: string } {
    return this.getItem<{ [date: string]: string }>('crossfit_week_schedule') || {};
  }

  setWeekSchedule(schedule: { [date: string]: string }): void {
    this.setItem('crossfit_week_schedule', schedule);
  }

  private getDefaultPresets(): TimerPreset[] {
    return [
      { id: '1', name: 'Cronómetro', type: 'stopwatch' },
      { id: '2', name: 'AMRAP 20:00', type: 'amrap', duration: 1200 },
      { id: '3', name: 'For Time 15:00', type: 'fortime', duration: 900 },
      { id: '4', name: 'EMOM 15:00', type: 'emom', duration: 900, interval: 60 },
      { id: '5', name: 'Tabata', type: 'tabata', workTime: 20, restTime: 10, rounds: 8 },
    ];
  }

  private getDefaultMovements(): Movement[] {
    return [
      { id: '1', name: 'Back Squat', category: 'strength', unit: 'weight' },
      { id: '2', name: 'Deadlift', category: 'strength', unit: 'weight' },
      { id: '3', name: 'Bench Press', category: 'strength', unit: 'weight' },
      { id: '4', name: 'Pull-ups', category: 'gymnastics', unit: 'reps' },
      { id: '5', name: 'Push-ups', category: 'gymnastics', unit: 'reps' },
      { id: '6', name: 'Burpees', category: 'cardio', unit: 'reps' },
      { id: '7', name: 'Box Jumps', category: 'cardio', unit: 'reps' },
      { id: '8', name: 'Kettlebell Swing', category: 'strength', unit: 'reps' },
      { id: '9', name: 'Thruster', category: 'olympic', unit: 'reps' },
      { id: '10', name: 'Clean & Jerk', category: 'olympic', unit: 'weight' },
      { id: '11', name: 'Rowing', category: 'cardio', unit: 'distance' },
      { id: '12', name: 'Running', category: 'cardio', unit: 'distance' },
    ];
  }

  // Clear all data
  clearAll(): void {
    const keys = [
      'crossfit_user', 'crossfit_wods', 'crossfit_sessions', 
      'crossfit_prs', 'crossfit_plans', 'crossfit_goals',
      'crossfit_timer_presets', 'crossfit_movements', 'crossfit_week_schedule'
    ];
    keys.forEach(key => localStorage.removeItem(key));
  }
}

export const storage = new LocalStorage();