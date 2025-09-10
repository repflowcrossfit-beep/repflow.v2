export interface Movement {
  id: string;
  name: string;
  category: string;
  description: string;
  instructions: string[];
  tips: string[];
  muscleGroups: string[];
  equipment: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  videoUrl?: string;
  imageUrl?: string;
}

export const movements: Movement[] = [
  {
    id: 'air-squat',
    name: 'Air Squat',
    category: 'Bodyweight',
    description: 'A fundamental bodyweight movement that targets the lower body muscles.',
    instructions: [
      'Stand with feet shoulder-width apart',
      'Keep your chest up and core engaged',
      'Lower your body by bending at hips and knees',
      'Go down until thighs are parallel to floor',
      'Drive through heels to return to starting position'
    ],
    tips: [
      'Keep knees in line with toes',
      'Maintain neutral spine throughout',
      'Full range of motion is key'
    ],
    muscleGroups: ['Quadriceps', 'Glutes', 'Hamstrings', 'Calves'],
    equipment: ['None'],
    difficulty: 'Beginner'
  },
  {
    id: 'push-up',
    name: 'Push-up',
    category: 'Bodyweight',
    description: 'Upper body bodyweight exercise targeting chest, shoulders, and triceps.',
    instructions: [
      'Start in plank position with hands under shoulders',
      'Keep body in straight line from head to heels',
      'Lower body until chest nearly touches ground',
      'Push back up to starting position'
    ],
    tips: [
      'Engage core throughout movement',
      'Control the descent',
      'Full extension at the top'
    ],
    muscleGroups: ['Chest', 'Shoulders', 'Triceps', 'Core'],
    equipment: ['None'],
    difficulty: 'Beginner'
  },
  {
    id: 'deadlift',
    name: 'Deadlift',
    category: 'Weightlifting',
    description: 'Fundamental compound movement for posterior chain development.',
    instructions: [
      'Stand with feet hip-width apart, bar over midfoot',
      'Hinge at hips and knees to grip bar',
      'Keep chest up and shoulders back',
      'Drive through heels to lift bar',
      'Stand tall with hips and knees fully extended'
    ],
    tips: [
      'Keep bar close to body',
      'Neutral spine throughout',
      'Full hip extension at top'
    ],
    muscleGroups: ['Hamstrings', 'Glutes', 'Lower Back', 'Traps'],
    equipment: ['Barbell', 'Plates'],
    difficulty: 'Intermediate'
  },
  {
    id: 'pull-up',
    name: 'Pull-up',
    category: 'Bodyweight',
    description: 'Upper body pulling exercise using body weight.',
    instructions: [
      'Hang from bar with hands shoulder-width apart',
      'Pull body up until chin is over bar',
      'Lower with control to full extension'
    ],
    tips: [
      'Full range of motion',
      'Control the negative',
      'Don\'t swing or kip'
    ],
    muscleGroups: ['Lats', 'Rhomboids', 'Biceps', 'Middle Traps'],
    equipment: ['Pull-up Bar'],
    difficulty: 'Intermediate'
  },
  {
    id: 'burpee',
    name: 'Burpee',
    category: 'Cardio',
    description: 'Full-body exercise combining squat, plank, and jump.',
    instructions: [
      'Start standing',
      'Drop into squat position',
      'Jump feet back to plank',
      'Perform push-up (optional)',
      'Jump feet back to squat',
      'Jump up with arms overhead'
    ],
    tips: [
      'Maintain rhythm',
      'Land softly',
      'Keep core engaged'
    ],
    muscleGroups: ['Full Body'],
    equipment: ['None'],
    difficulty: 'Intermediate'
  }
];

export const getMovementById = (id: string): Movement | undefined => {
  return movements.find(movement => movement.id === id);
};

export const getMovementsByCategory = (category: string): Movement[] => {
  return movements.filter(movement => movement.category === category);
};

export const getMovementsByDifficulty = (difficulty: string): Movement[] => {
  return movements.filter(movement => movement.difficulty === difficulty);
};

export const searchMovements = (query: string): Movement[] => {
  const lowerQuery = query.toLowerCase();
  return movements.filter(movement => 
    movement.name.toLowerCase().includes(lowerQuery) ||
    movement.category.toLowerCase().includes(lowerQuery) ||
    movement.description.toLowerCase().includes(lowerQuery)
  );
};
