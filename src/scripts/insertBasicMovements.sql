-- Insertar movimientos básicos para pruebas
INSERT INTO movements (id, name, category, unit, description, instructions, tips, common_mistakes, equipment, muscles, difficulty, variations, is_public, created_at, updated_at) VALUES
  ('1', 'Push-ups', 'gymnastics', 'reps', 'Flexiones de brazos clásicas', '["Posición de plancha", "Descender hasta tocar el suelo", "Empujar hacia arriba"]'::jsonb, '["Mantener línea recta", "No arquear la espalda"]'::jsonb, '["Cadera elevada", "Brazos muy separados"]'::jsonb, '["Sin equipamiento"]'::jsonb, '["Pectorales", "Tríceps", "Core"]'::jsonb, 'beginner', '[{"name": "Knee push-ups", "description": "Flexiones con rodillas", "difficulty": "easier"}]'::jsonb, true, now(), now()),
  
  ('2', 'Air Squats', 'gymnastics', 'reps', 'Sentadillas con peso corporal', '["Pies separados al ancho de hombros", "Descender como si te sentaras", "Mantener pecho arriba"]'::jsonb, '["Rodillas hacia afuera", "Peso en talones"]'::jsonb, '["Rodillas hacia dentro", "Inclinarse mucho hacia adelante"]'::jsonb, '["Sin equipamiento"]'::jsonb, '["Cuádriceps", "Glúteos", "Core"]'::jsonb, 'beginner', '[{"name": "Box squats", "description": "Sentadillas con cajón", "difficulty": "easier"}]'::jsonb, true, now(), now()),
  
  ('3', 'Pull-ups', 'gymnastics', 'reps', 'Dominadas estrictas', '["Colgarse de la barra", "Tirar hasta que el mentón pase la barra", "Descender controlado"]'::jsonb, '["Activar el core", "Hombros hacia atrás"]'::jsonb, '["Balancearse", "No bajar completamente"]'::jsonb, '["Barra de dominadas"]'::jsonb, '["Dorsales", "Bíceps", "Core"]'::jsonb, 'intermediate', '[{"name": "Assisted pull-ups", "description": "Dominadas asistidas", "difficulty": "easier"}]'::jsonb, true, now(), now()),
  
  ('4', 'Thruster', 'olympic', 'weight', 'Sentadilla frontal + press militar', '["Front squat completo", "Impulsar la barra hacia arriba", "Bloquear brazos arriba"]'::jsonb, '["Codos altos en squat", "Usar piernas para impulso"]'::jsonb, '["No bajar completo en squat", "Solo usar brazos"]'::jsonb, '["Barra", "Discos"]'::jsonb, '["Piernas", "Hombros", "Core"]'::jsonb, 'intermediate', '[{"name": "Dumbbell thruster", "description": "Thruster con mancuernas", "difficulty": "easier"}]'::jsonb, true, now(), now()),
  
  ('5', 'Burpees', 'cardio', 'reps', 'Ejercicio completo de cardio', '["Plancha", "Flexión", "Salto hacia pies", "Salto con brazos arriba"]'::jsonb, '["Mantener ritmo constante", "Respirar en el salto"]'::jsonb, '["Ir muy rápido al inicio", "No extender completamente"]'::jsonb, '["Sin equipamiento"]'::jsonb, '["Todo el cuerpo"]'::jsonb, 'intermediate', '[{"name": "Step-up burpees", "description": "Sin salto", "difficulty": "easier"}]'::jsonb, true, now(), now()),
  
  ('6', 'Deadlift', 'strength', 'weight', 'Peso muerto convencional', '["Barra en el suelo", "Espalda recta", "Levantar hasta cadera"]'::jsonb, '["Chest up", "Activar glúteos arriba"]'::jsonb, '["Espalda redonda", "Barra lejos del cuerpo"]'::jsonb, '["Barra", "Discos"]'::jsonb, '["Isquiotibiales", "Glúteos", "Espalda"]'::jsonb, 'intermediate', '[{"name": "Romanian deadlift", "description": "RDL", "difficulty": "easier"}]'::jsonb, true, now(), now()),
  
  ('7', 'Back Squat', 'strength', 'weight', 'Sentadilla con barra en espalda', '["Barra en trapecio", "Sentadilla profunda", "Empujar hacia arriba"]'::jsonb, '["Rodillas hacia afuera", "Core activado"]'::jsonb, '["Inclinarse hacia adelante", "No bajar lo suficiente"]'::jsonb, '["Barra", "Rack", "Discos"]'::jsonb, '["Cuádriceps", "Glúteos", "Core"]'::jsonb, 'intermediate', '[{"name": "Goblet squat", "description": "Sentadilla con kettlebell", "difficulty": "easier"}]'::jsonb, true, now(), now())

ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  unit = EXCLUDED.unit,
  description = EXCLUDED.description,
  updated_at = now();
