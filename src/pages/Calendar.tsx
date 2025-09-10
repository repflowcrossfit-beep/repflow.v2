import React, { useState } from 'react';
import { WOD } from '../types';
import { TrainingSession } from '../types/enhancedTrainingTypes';
import { SimpleCalendarView } from '../components/calendar/SimpleCalendarView';
import { WODExplanation } from '../components/wod/WODExplanation';
import { WorkoutDetailsModal } from '../components/workout/WorkoutDetailsModal';

export const Calendar: React.FC = () => {
  const [selectedWOD, setSelectedWOD] = useState<WOD | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSession, setSelectedSession] = useState<TrainingSession | null>(null);
  const [showWODExplanation, setShowWODExplanation] = useState(false);
  const [showWorkoutDetails, setShowWorkoutDetails] = useState(false);

  const handleWODSelect = (wod: WOD, date: Date) => {
    setSelectedWOD(wod);
    setSelectedDate(date);
    setShowWODExplanation(true);
  };

  const handleSessionSelect = (session: TrainingSession) => {
    setSelectedSession(session);
    setShowWorkoutDetails(true);
  };

  const handleCreateWOD = (date: Date) => {
    setSelectedDate(date);
    // TODO: Open WOD creator
    console.log('Create WOD for date:', date);
  };

  const handleStartWOD = (wod: WOD) => {
    // TODO: Start WOD with timer
    console.log('Start WOD:', wod);
  };

  const handleStartWorkout = () => {
    if (selectedSession) {
      // TODO: Start workout with timer
      console.log('Start workout:', selectedSession);
      setShowWorkoutDetails(false);
    }
  };

  return (
    <div className="space-y-6 p-4 lg:p-6">
      <SimpleCalendarView
        onWODSelect={handleWODSelect}
        onCreateWOD={handleCreateWOD}
        onSessionSelect={handleSessionSelect}
      />

      {/* WOD Explanation Modal */}
      {showWODExplanation && selectedWOD && (
        <WODExplanation
          wod={selectedWOD}
          onStartWOD={() => {
            setShowWODExplanation(false);
            handleStartWOD(selectedWOD);
          }}
          onClose={() => {
            setShowWODExplanation(false);
            setSelectedWOD(null);
            setSelectedDate(null);
          }}
        />
      )}

      {/* Workout Details Modal */}
      {showWorkoutDetails && selectedSession && (
        <WorkoutDetailsModal
          session={selectedSession}
          onStartWorkout={handleStartWorkout}
          onClose={() => {
            setShowWorkoutDetails(false);
            setSelectedSession(null);
          }}
        />
      )}
    </div>
  );
};