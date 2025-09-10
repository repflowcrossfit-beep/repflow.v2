// Ejercicios organizados por categoría y tipo de bloque
export interface ExerciseOption {
  id: string;
  name: string;
  category: 'strength' | 'cardio' | 'gymnastics' | 'olympic' | 'accessory';
  unit: 'weight' | 'reps' | 'time' | 'distance';
  defaultReps?: number;
  defaultWeight?: number;
  defaultDistance?: number;
  defaultDuration?: number;
}

export const exercisesByBlockType = {
  warmup: [
    { id: 'w1', name: 'Movilidad articular', category: 'accessory', unit: 'time', defaultDuration: 300 },
    { id: 'w2', name: 'Activación dinámica', category: 'cardio', unit: 'time', defaultDuration: 300 },
    { id: 'w3', name: 'Cardio ligero', category: 'cardio', unit: 'time', defaultDuration: 600 },
    { id: 'w4', name: 'Estiramientos dinámicos', category: 'accessory', unit: 'time', defaultDuration: 300 },
    { id: 'w5', name: 'Activación core', category: 'accessory', unit: 'reps', defaultReps: 20 },
    { id: 'w6', name: 'Jumping jacks', category: 'cardio', unit: 'reps', defaultReps: 30 },
    { id: 'w7', name: 'High knees', category: 'cardio', unit: 'time', defaultDuration: 30 },
    { id: 'w8', name: 'Butt kicks', category: 'cardio', unit: 'time', defaultDuration: 30 },
    { id: 'w9', name: 'Arm circles', category: 'accessory', unit: 'reps', defaultReps: 10 },
    { id: 'w10', name: 'Leg swings', category: 'accessory', unit: 'reps', defaultReps: 10 },
  ] as ExerciseOption[],

  strength: [
    { id: 's1', name: 'Back Squat', category: 'strength', unit: 'weight', defaultWeight: 60, defaultReps: 5 },
    { id: 's2', name: 'Front Squat', category: 'strength', unit: 'weight', defaultWeight: 50, defaultReps: 5 },
    { id: 's3', name: 'Deadlift', category: 'strength', unit: 'weight', defaultWeight: 80, defaultReps: 5 },
    { id: 's4', name: 'Bench Press', category: 'strength', unit: 'weight', defaultWeight: 60, defaultReps: 5 },
    { id: 's5', name: 'Overhead Press', category: 'strength', unit: 'weight', defaultWeight: 40, defaultReps: 5 },
    { id: 's6', name: 'Romanian Deadlift', category: 'strength', unit: 'weight', defaultWeight: 60, defaultReps: 8 },
    { id: 's7', name: 'Bulgarian Split Squat', category: 'strength', unit: 'weight', defaultWeight: 20, defaultReps: 10 },
    { id: 's8', name: 'Hip Thrust', category: 'strength', unit: 'weight', defaultWeight: 60, defaultReps: 10 },
    { id: 's9', name: 'Bent Over Row', category: 'strength', unit: 'weight', defaultWeight: 50, defaultReps: 8 },
    { id: 's10', name: 'Overhead Squat', category: 'strength', unit: 'weight', defaultWeight: 30, defaultReps: 5 },
  ] as ExerciseOption[],

  skill: [
    { id: 'sk1', name: 'Pull-ups', category: 'gymnastics', unit: 'reps', defaultReps: 5 },
    { id: 'sk2', name: 'Push-ups', category: 'gymnastics', unit: 'reps', defaultReps: 10 },
    { id: 'sk3', name: 'Handstand practice', category: 'gymnastics', unit: 'time', defaultDuration: 60 },
    { id: 'sk4', name: 'Muscle-ups', category: 'gymnastics', unit: 'reps', defaultReps: 3 },
    { id: 'sk5', name: 'Pistol squats', category: 'gymnastics', unit: 'reps', defaultReps: 5 },
    { id: 'sk6', name: 'Toes-to-bar', category: 'gymnastics', unit: 'reps', defaultReps: 10 },
    { id: 'sk7', name: 'Ring dips', category: 'gymnastics', unit: 'reps', defaultReps: 8 },
    { id: 'sk8', name: 'L-sit', category: 'gymnastics', unit: 'time', defaultDuration: 30 },
    { id: 'sk9', name: 'Hollow body hold', category: 'gymnastics', unit: 'time', defaultDuration: 45 },
    { id: 'sk10', name: 'Plank', category: 'gymnastics', unit: 'time', defaultDuration: 60 },
  ] as ExerciseOption[],

  olympic: [
    { id: 'o1', name: 'Clean & Jerk', category: 'olympic', unit: 'weight', defaultWeight: 50, defaultReps: 3 },
    { id: 'o2', name: 'Snatch', category: 'olympic', unit: 'weight', defaultWeight: 40, defaultReps: 3 },
    { id: 'o3', name: 'Power Clean', category: 'olympic', unit: 'weight', defaultWeight: 45, defaultReps: 5 },
    { id: 'o4', name: 'Power Snatch', category: 'olympic', unit: 'weight', defaultWeight: 35, defaultReps: 5 },
    { id: 'o5', name: 'Clean Pull', category: 'olympic', unit: 'weight', defaultWeight: 60, defaultReps: 5 },
    { id: 'o6', name: 'Snatch Pull', category: 'olympic', unit: 'weight', defaultWeight: 50, defaultReps: 5 },
    { id: 'o7', name: 'Hang Clean', category: 'olympic', unit: 'weight', defaultWeight: 40, defaultReps: 5 },
    { id: 'o8', name: 'Hang Snatch', category: 'olympic', unit: 'weight', defaultWeight: 35, defaultReps: 5 },
    { id: 'o9', name: 'Thruster', category: 'olympic', unit: 'weight', defaultWeight: 40, defaultReps: 10 },
    { id: 'o10', name: 'Clean & Press', category: 'olympic', unit: 'weight', defaultWeight: 35, defaultReps: 5 },
  ] as ExerciseOption[],

  metcon: [
    { id: 'm1', name: 'Burpees', category: 'cardio', unit: 'reps', defaultReps: 10 },
    { id: 'm2', name: 'Box Jumps', category: 'cardio', unit: 'reps', defaultReps: 15 },
    { id: 'm3', name: 'Kettlebell Swings', category: 'strength', unit: 'reps', defaultReps: 20, defaultWeight: 24 },
    { id: 'm4', name: 'Wall Balls', category: 'strength', unit: 'reps', defaultReps: 15, defaultWeight: 9 },
    { id: 'm5', name: 'Double Unders', category: 'cardio', unit: 'reps', defaultReps: 50 },
    { id: 'm6', name: 'Mountain Climbers', category: 'cardio', unit: 'reps', defaultReps: 20 },
    { id: 'm7', name: 'Running', category: 'cardio', unit: 'distance', defaultDistance: 400 },
    { id: 'm8', name: 'Rowing', category: 'cardio', unit: 'distance', defaultDistance: 500 },
    { id: 'm9', name: 'Air Squats', category: 'gymnastics', unit: 'reps', defaultReps: 20 },
    { id: 'm10', name: 'Push-ups', category: 'gymnastics', unit: 'reps', defaultReps: 10 },
    { id: 'm11', name: 'Pull-ups', category: 'gymnastics', unit: 'reps', defaultReps: 5 },
    { id: 'm12', name: 'Sit-ups', category: 'gymnastics', unit: 'reps', defaultReps: 15 },
    { id: 'm13', name: 'Lunges', category: 'gymnastics', unit: 'reps', defaultReps: 20 },
    { id: 'm14', name: 'Bear Crawl', category: 'gymnastics', unit: 'distance', defaultDistance: 20 },
    { id: 'm15', name: 'Bike Erg', category: 'cardio', unit: 'distance', defaultDistance: 1000 },
  ] as ExerciseOption[],

  accessory: [
    { id: 'a1', name: 'Plank', category: 'accessory', unit: 'time', defaultDuration: 60 },
    { id: 'a2', name: 'Side Plank', category: 'accessory', unit: 'time', defaultDuration: 30 },
    { id: 'a3', name: 'Russian Twists', category: 'accessory', unit: 'reps', defaultReps: 20 },
    { id: 'a4', name: 'Glute Bridges', category: 'accessory', unit: 'reps', defaultReps: 15 },
    { id: 'a5', name: 'Band Pull-aparts', category: 'accessory', unit: 'reps', defaultReps: 15 },
    { id: 'a6', name: 'Face Pulls', category: 'accessory', unit: 'reps', defaultReps: 15 },
    { id: 'a7', name: 'Calf Raises', category: 'accessory', unit: 'reps', defaultReps: 20 },
    { id: 'a8', name: 'Tricep Dips', category: 'accessory', unit: 'reps', defaultReps: 10 },
    { id: 'a9', name: 'Bicep Curls', category: 'accessory', unit: 'reps', defaultReps: 12, defaultWeight: 10 },
    { id: 'a10', name: 'Lateral Raises', category: 'accessory', unit: 'reps', defaultReps: 12, defaultWeight: 5 },
  ] as ExerciseOption[],

  cooldown: [
    { id: 'c1', name: 'Estiramientos estáticos', category: 'accessory', unit: 'time', defaultDuration: 300 },
    { id: 'c2', name: 'Foam rolling', category: 'accessory', unit: 'time', defaultDuration: 300 },
    { id: 'c3', name: 'Respiración profunda', category: 'accessory', unit: 'time', defaultDuration: 180 },
    { id: 'c4', name: 'Movilidad de cadera', category: 'accessory', unit: 'time', defaultDuration: 120 },
    { id: 'c5', name: 'Estiramiento de hombros', category: 'accessory', unit: 'time', defaultDuration: 120 },
    { id: 'c6', name: 'Estiramiento de piernas', category: 'accessory', unit: 'time', defaultDuration: 180 },
    { id: 'c7', name: 'Relajación muscular', category: 'accessory', unit: 'time', defaultDuration: 240 },
    { id: 'c8', name: 'Caminar suave', category: 'cardio', unit: 'time', defaultDuration: 300 },
  ] as ExerciseOption[],
};

// Función para obtener ejercicios por tipo de bloque
export const getExercisesByBlockType = (blockType: string): ExerciseOption[] => {
  // Mapear tipos de bloque a categorías de ejercicios
  const blockTypeMapping: { [key: string]: keyof typeof exercisesByBlockType } = {
    'warmup': 'warmup',
    'strength': 'strength',
    'skill': 'skill',
    'fortime': 'metcon',
    'amrap': 'metcon',
    'emom': 'metcon',
    'tabata': 'metcon',
    'interval': 'metcon',
    'cooldown': 'cooldown',
    'note': 'accessory',
  };

  const mappedType = blockTypeMapping[blockType];
  return mappedType ? exercisesByBlockType[mappedType] : exercisesByBlockType.metcon;
};

// Función para convertir ExerciseOption a Movement (para compatibilidad)
export const exerciseOptionToMovement = (exercise: ExerciseOption) => ({
  id: exercise.id,
  name: exercise.name,
  category: exercise.category,
  unit: exercise.unit,
});