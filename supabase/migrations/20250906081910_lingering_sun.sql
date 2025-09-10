/*
  # Tabla de Movimientos con Descripciones y Videos

  1. Nueva Tabla
    - `movements_detailed`
      - `id` (uuid, primary key)
      - `name` (text, nombre del movimiento)
      - `category` (text, categoría del ejercicio)
      - `unit` (text, unidad de medida)
      - `description` (text, descripción general)
      - `instructions` (jsonb, instrucciones paso a paso)
      - `tips` (jsonb, consejos importantes)
      - `common_mistakes` (jsonb, errores comunes)
      - `video_url` (text, enlace al video explicativo)
      - `image_url` (text, imagen de referencia)
      - `equipment` (jsonb, equipamiento necesario)
      - `muscles` (jsonb, músculos trabajados)
      - `difficulty` (text, nivel de dificultad)
      - `variations` (jsonb, variaciones del ejercicio)
      - `is_public` (boolean, si es público o privado)
      - `created_by` (uuid, creador del movimiento)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Seguridad
    - Enable RLS en `movements_detailed`
    - Políticas para lectura pública y creación por usuarios autenticados

  3. Datos Iniciales
    - Movimientos básicos de CrossFit con descripciones completas
    - Enlaces a videos explicativos
    - Instrucciones detalladas paso a paso
*/

-- Crear tabla de movimientos detallados
CREATE TABLE IF NOT EXISTS movements_detailed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('strength', 'cardio', 'gymnastics', 'olympic', 'accessory')),
  unit text NOT NULL CHECK (unit IN ('weight', 'reps', 'time', 'distance')),
  description text NOT NULL,
  instructions jsonb DEFAULT '[]'::jsonb,
  tips jsonb DEFAULT '[]'::jsonb,
  common_mistakes jsonb DEFAULT '[]'::jsonb,
  video_url text,
  image_url text,
  equipment jsonb DEFAULT '[]'::jsonb,
  muscles jsonb DEFAULT '[]'::jsonb,
  difficulty text NOT NULL DEFAULT 'intermediate' CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  variations jsonb DEFAULT '[]'::jsonb,
  is_public boolean DEFAULT true,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Índices para optimizar consultas
CREATE INDEX IF NOT EXISTS idx_movements_detailed_category ON movements_detailed(category);
CREATE INDEX IF NOT EXISTS idx_movements_detailed_difficulty ON movements_detailed(difficulty);
CREATE INDEX IF NOT EXISTS idx_movements_detailed_name ON movements_detailed(name);
CREATE INDEX IF NOT EXISTS idx_movements_detailed_public ON movements_detailed(is_public) WHERE is_public = true;

-- Enable RLS
ALTER TABLE movements_detailed ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad
CREATE POLICY "Movimientos públicos son visibles para todos"
  ON movements_detailed
  FOR SELECT
  TO public
  USING (is_public = true);

CREATE POLICY "Usuarios pueden ver sus propios movimientos"
  ON movements_detailed
  FOR SELECT
  TO authenticated
  USING (created_by = auth.uid());

CREATE POLICY "Usuarios pueden crear movimientos"
  ON movements_detailed
  FOR INSERT
  TO authenticated
  WITH CHECK (created_by = auth.uid());

CREATE POLICY "Usuarios pueden actualizar sus propios movimientos"
  ON movements_detailed
  FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid());

-- Trigger para actualizar updated_at
CREATE TRIGGER update_movements_detailed_updated_at
  BEFORE UPDATE ON movements_detailed
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insertar movimientos básicos con descripciones completas
INSERT INTO movements_detailed (name, category, unit, description, instructions, tips, common_mistakes, video_url, image_url, equipment, muscles, difficulty, variations, is_public) VALUES

-- MOVIMIENTOS DE FUERZA
(
  'Back Squat',
  'strength',
  'weight',
  'Ejercicio fundamental de fuerza para piernas y core. La barra se coloca en la parte superior de la espalda.',
  '[
    "Coloca la barra en el rack a la altura de tus hombros",
    "Posiciónate bajo la barra y apóyala en tus trapecios superiores",
    "Agarra la barra con las manos más anchas que los hombros",
    "Da 2-3 pasos hacia atrás y coloca los pies al ancho de hombros",
    "Mantén el pecho alto y la mirada al frente",
    "Desciende flexionando caderas y rodillas hasta que los muslos estén paralelos al suelo",
    "Empuja el suelo con los pies para volver a la posición inicial"
  ]'::jsonb,
  '[
    "Mantén las rodillas alineadas con los pies",
    "No dejes que las rodillas se vayan hacia adentro",
    "Respira profundo antes de bajar, exhala al subir",
    "Mantén el core activado durante todo el movimiento"
  ]'::jsonb,
  '[
    "Inclinar demasiado el torso hacia adelante",
    "No bajar lo suficiente (por debajo del paralelo)",
    "Permitir que las rodillas colapsen hacia adentro",
    "Levantar los talones del suelo"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-backsquat',
  'https://images.pexels.com/photos/841130/pexels-photo-841130.jpeg',
  '["Barra olímpica", "Discos", "Rack de sentadillas"]'::jsonb,
  '["Cuádriceps", "Glúteos", "Isquiotibiales", "Core"]'::jsonb,
  'intermediate',
  '[
    {"name": "Goblet Squat", "description": "Con mancuerna o kettlebell en el pecho", "difficulty": "easier"},
    {"name": "Front Squat", "description": "Barra en la parte frontal de los hombros", "difficulty": "harder"}
  ]'::jsonb,
  true
),

(
  'Deadlift',
  'strength',
  'weight',
  'Levantamiento de peso muerto desde el suelo. Uno de los ejercicios más completos para fuerza general.',
  '[
    "Coloca la barra en el suelo con discos de 20kg mínimo",
    "Párate con los pies al ancho de caderas, barra sobre el medio del pie",
    "Inclínate y agarra la barra con las manos al ancho de hombros",
    "Mantén la espalda recta y el pecho alto",
    "Activa el core y levanta la barra manteniendo la espalda neutra",
    "Extiende caderas y rodillas simultáneamente",
    "Termina de pie con hombros hacia atrás",
    "Baja la barra controladamente siguiendo el mismo patrón"
  ]'::jsonb,
  '[
    "La barra debe mantenerse cerca del cuerpo en todo momento",
    "Imagina que empujas el suelo con los pies",
    "Mantén los hombros por encima de la barra al inicio",
    "No hiperextiendas la espalda al final del movimiento"
  ]'::jsonb,
  '[
    "Redondear la espalda baja",
    "Alejar la barra del cuerpo",
    "Usar solo la espalda en lugar de piernas y caderas",
    "Mirar hacia arriba durante el levantamiento"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-deadlift',
  'https://images.pexels.com/photos/1552252/pexels-photo-1552252.jpeg',
  '["Barra olímpica", "Discos"]'::jsonb,
  '["Isquiotibiales", "Glúteos", "Espalda baja", "Trapecios", "Core"]'::jsonb,
  'intermediate',
  '[
    {"name": "Romanian Deadlift", "description": "Enfoque en isquiotibiales, sin tocar el suelo", "difficulty": "easier"},
    {"name": "Sumo Deadlift", "description": "Posición más ancha de pies y agarre interno", "difficulty": "harder"}
  ]'::jsonb,
  true
),

-- MOVIMIENTOS DE GIMNASIA
(
  'Pull-ups',
  'gymnastics',
  'reps',
  'Ejercicio de tracción vertical que desarrolla la fuerza de espalda y brazos.',
  '[
    "Cuelga de la barra con agarre prono (palmas hacia afuera)",
    "Manos ligeramente más anchas que los hombros",
    "Activa el core y mantén las piernas rectas o ligeramente flexionadas",
    "Tira hacia arriba hasta que la barbilla pase por encima de la barra",
    "Baja controladamente hasta extensión completa de brazos",
    "Mantén los hombros activos, no cuelgues pasivamente"
  ]'::jsonb,
  '[
    "Imagina que tiras los codos hacia abajo y atrás",
    "Mantén el pecho alto durante todo el movimiento",
    "No uses impulso con las piernas (kipping solo en CrossFit)",
    "Controla tanto la subida como la bajada"
  ]'::jsonb,
  '[
    "No completar el rango de movimiento completo",
    "Usar demasiado impulso",
    "Encoger los hombros hacia las orejas",
    "Cruzar las piernas o balancearse excesivamente"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-pullups',
  'https://images.pexels.com/photos/1552106/pexels-photo-1552106.jpeg',
  '["Barra de dominadas"]'::jsonb,
  '["Dorsales", "Bíceps", "Romboides", "Core"]'::jsonb,
  'intermediate',
  '[
    {"name": "Assisted Pull-ups", "description": "Con banda elástica o máquina asistida", "difficulty": "easier"},
    {"name": "Weighted Pull-ups", "description": "Con peso adicional en cinturón o chaleco", "difficulty": "harder"}
  ]'::jsonb,
  true
),

(
  'Push-ups',
  'gymnastics',
  'reps',
  'Ejercicio de empuje horizontal que desarrolla pecho, hombros y tríceps.',
  '[
    "Comienza en posición de plancha con manos al ancho de hombros",
    "Mantén el cuerpo en línea recta desde cabeza hasta talones",
    "Baja el pecho hasta casi tocar el suelo",
    "Mantén los codos cerca del cuerpo (45 grados)",
    "Empuja hacia arriba hasta extensión completa de brazos",
    "Mantén el core activado durante todo el movimiento"
  ]'::jsonb,
  '[
    "Mantén la cabeza en posición neutra",
    "No dejes que las caderas se hundan o se eleven",
    "Controla tanto la bajada como la subida",
    "Respira de manera controlada"
  ]'::jsonb,
  '[
    "Arquear demasiado la espalda baja",
    "Elevar las caderas formando una V invertida",
    "No bajar lo suficiente",
    "Separar demasiado los codos del cuerpo"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-pushups',
  'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
  '["Ninguno (peso corporal)"]'::jsonb,
  '["Pectorales", "Hombros", "Tríceps", "Core"]'::jsonb,
  'beginner',
  '[
    {"name": "Knee Push-ups", "description": "Apoyando las rodillas en el suelo", "difficulty": "easier"},
    {"name": "Diamond Push-ups", "description": "Manos formando un diamante", "difficulty": "harder"}
  ]'::jsonb,
  true
),

-- MOVIMIENTOS DE CARDIO
(
  'Burpees',
  'cardio',
  'reps',
  'Ejercicio de cuerpo completo que combina fuerza y cardio. Movimiento explosivo y demandante.',
  '[
    "Comienza de pie con pies al ancho de hombros",
    "Baja a posición de cuclillas y coloca las manos en el suelo",
    "Salta o camina los pies hacia atrás a posición de plancha",
    "Realiza una flexión de pecho (opcional según el estándar)",
    "Salta o camina los pies de vuelta hacia las manos",
    "Salta verticalmente con brazos extendidos sobre la cabeza",
    "Aterriza suavemente y repite"
  ]'::jsonb,
  '[
    "Mantén un ritmo constante, no te agotes al principio",
    "Respira de manera controlada durante todo el ejercicio",
    "Mantén el core activado en la posición de plancha",
    "Aterriza suavemente para proteger las articulaciones"
  ]'::jsonb,
  '[
    "Hacer la plancha con las caderas muy altas o muy bajas",
    "No completar la extensión en el salto final",
    "Ir demasiado rápido y perder la técnica",
    "No mantener la alineación corporal en la plancha"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-burpees',
  'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
  '["Ninguno (peso corporal)"]'::jsonb,
  '["Cuerpo completo", "Core", "Piernas", "Brazos", "Cardiovascular"]'::jsonb,
  'intermediate',
  '[
    {"name": "Step-back Burpees", "description": "Caminar los pies en lugar de saltar", "difficulty": "easier"},
    {"name": "Burpee Box Jump", "description": "Saltar sobre una caja al final", "difficulty": "harder"}
  ]'::jsonb,
  true
),

(
  'Mountain Climbers',
  'cardio',
  'reps',
  'Ejercicio cardiovascular dinámico que simula correr en posición de plancha.',
  '[
    "Comienza en posición de plancha alta",
    "Mantén las manos directamente bajo los hombros",
    "Lleva una rodilla hacia el pecho",
    "Cambia rápidamente de pierna en un movimiento de carrera",
    "Mantén las caderas estables y el core activado",
    "Alterna las piernas de forma continua y controlada"
  ]'::jsonb,
  '[
    "Mantén el peso distribuido entre manos y pies",
    "No dejes que las caderas se eleven demasiado",
    "Respira de manera rítmica",
    "Mantén los hombros estables sobre las manos"
  ]'::jsonb,
  '[
    "Elevar demasiado las caderas",
    "Apoyar demasiado peso en las manos",
    "Mover los hombros hacia adelante y atrás",
    "No llevar las rodillas lo suficientemente cerca del pecho"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-mountain-climbers',
  'https://images.pexels.com/photos/4162451/pexels-photo-4162451.jpeg',
  '["Ninguno (peso corporal)"]'::jsonb,
  '["Core", "Hombros", "Piernas", "Cardiovascular"]'::jsonb,
  'beginner',
  '[
    {"name": "Slow Mountain Climbers", "description": "Movimiento más lento y controlado", "difficulty": "easier"},
    {"name": "Cross-body Mountain Climbers", "description": "Llevar la rodilla hacia el codo opuesto", "difficulty": "harder"}
  ]'::jsonb,
  true
),

-- MOVIMIENTOS OLÍMPICOS
(
  'Thruster',
  'olympic',
  'reps',
  'Combinación de front squat y press overhead. Movimiento compuesto muy demandante.',
  '[
    "Comienza con la barra en posición de front squat (sobre los hombros)",
    "Pies al ancho de hombros, codos altos",
    "Desciende a sentadilla completa manteniendo el torso erguido",
    "Explota hacia arriba desde la sentadilla",
    "Usa el impulso para presionar la barra sobre la cabeza",
    "Termina con brazos completamente extendidos",
    "Baja la barra controladamente a los hombros",
    "Repite sin pausa"
  ]'::jsonb,
  '[
    "Mantén los codos altos durante la sentadilla",
    "Usa las piernas para generar impulso hacia el press",
    "No hagas pausa entre la sentadilla y el press",
    "Mantén el core activado durante todo el movimiento"
  ]'::jsonb,
  '[
    "Separar el front squat del press overhead",
    "Dejar caer los codos durante la sentadilla",
    "No usar suficiente impulso de las piernas",
    "Presionar la barra hacia adelante en lugar de arriba"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-thruster',
  'https://images.pexels.com/photos/1552242/pexels-photo-1552242.jpeg',
  '["Barra olímpica", "Discos"]'::jsonb,
  '["Cuádriceps", "Glúteos", "Hombros", "Core", "Tríceps"]'::jsonb,
  'advanced',
  '[
    {"name": "Dumbbell Thruster", "description": "Con mancuernas en lugar de barra", "difficulty": "easier"},
    {"name": "Single Arm Thruster", "description": "Con una sola mancuerna o kettlebell", "difficulty": "harder"}
  ]'::jsonb,
  true
),

(
  'Kettlebell Swing',
  'olympic',
  'reps',
  'Movimiento balístico que desarrolla potencia de cadera y resistencia. Fundamental en CrossFit.',
  '[
    "Coloca la kettlebell a un brazo de distancia frente a ti",
    "Párate con pies ligeramente más anchos que los hombros",
    "Inclínate hacia adelante y agarra la kettlebell con ambas manos",
    "Inicia el swing llevando la kettlebell entre las piernas",
    "Extiende explosivamente las caderas para impulsar la kettlebell",
    "La kettlebell debe llegar a la altura de los hombros",
    "Deja que la kettlebell caiga naturalmente entre las piernas",
    "Repite el movimiento de cadera explosivo"
  ]'::jsonb,
  '[
    "El poder viene de las caderas, no de los brazos",
    "Mantén la espalda recta durante todo el movimiento",
    "Los brazos actúan como cuerdas, solo guían la kettlebell",
    "Respira explosivamente en la extensión de cadera"
  ]'::jsonb,
  '[
    "Usar los brazos para levantar la kettlebell",
    "No extender completamente las caderas",
    "Llevar la kettlebell demasiado alto (sobre la cabeza)",
    "Redondear la espalda en la posición baja"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-kettlebell-swing',
  'https://images.pexels.com/photos/4162451/pexels-photo-4162451.jpeg',
  '["Kettlebell"]'::jsonb,
  '["Glúteos", "Isquiotibiales", "Core", "Hombros"]'::jsonb,
  'intermediate',
  '[
    {"name": "Single Arm Swing", "description": "Con una sola mano, alternando", "difficulty": "harder"},
    {"name": "American Swing", "description": "Kettlebell llega completamente sobre la cabeza", "difficulty": "harder"}
  ]'::jsonb,
  true
),

-- MOVIMIENTOS ACCESORIOS
(
  'Plank',
  'accessory',
  'time',
  'Ejercicio isométrico fundamental para desarrollar fuerza y estabilidad del core.',
  '[
    "Comienza en posición de flexión con antebrazos en el suelo",
    "Mantén los codos directamente bajo los hombros",
    "Forma una línea recta desde cabeza hasta talones",
    "Activa el core y los glúteos",
    "Mantén la respiración controlada",
    "Sostén la posición el tiempo requerido"
  ]'::jsonb,
  '[
    "Mantén la cabeza en posición neutra",
    "No contengas la respiración",
    "Imagina que empujas el suelo con los antebrazos",
    "Mantén los glúteos activados"
  ]'::jsonb,
  '[
    "Elevar demasiado las caderas",
    "Dejar que las caderas se hundan",
    "Tensar excesivamente el cuello",
    "Olvidar activar los glúteos"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-plank',
  'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
  '["Ninguno (peso corporal)"]'::jsonb,
  '["Core", "Hombros", "Glúteos"]'::jsonb,
  'beginner',
  '[
    {"name": "Knee Plank", "description": "Apoyando las rodillas en el suelo", "difficulty": "easier"},
    {"name": "Single Arm Plank", "description": "Levantando un brazo alternadamente", "difficulty": "harder"}
  ]'::jsonb,
  true
),

(
  'Russian Twists',
  'accessory',
  'reps',
  'Ejercicio rotacional para fortalecer los oblicuos y mejorar la estabilidad del core.',
  '[
    "Siéntate en el suelo con rodillas flexionadas",
    "Inclina ligeramente el torso hacia atrás",
    "Levanta los pies del suelo (opcional para mayor dificultad)",
    "Entrelaza las manos frente al pecho",
    "Rota el torso hacia un lado tocando el suelo",
    "Regresa al centro y rota hacia el otro lado",
    "Mantén el pecho alto durante todo el movimiento"
  ]'::jsonb,
  '[
    "Mantén la espalda recta, no redondees",
    "El movimiento viene del core, no de los brazos",
    "Controla la rotación en ambas direcciones",
    "Respira de manera controlada"
  ]'::jsonb,
  '[
    "Redondear excesivamente la espalda",
    "Usar solo los brazos para el movimiento",
    "Ir demasiado rápido perdiendo control",
    "No mantener la tensión en el core"
  ]'::jsonb,
  'https://www.youtube.com/watch?v=example-russian-twists',
  'https://images.pexels.com/photos/4162449/pexels-photo-4162449.jpeg',
  '["Ninguno (peso corporal)", "Disco opcional"]'::jsonb,
  '["Oblicuos", "Core", "Flexores de cadera"]'::jsonb,
  'beginner',
  '[
    {"name": "Feet on Ground", "description": "Manteniendo los pies en el suelo", "difficulty": "easier"},
    {"name": "Weighted Russian Twists", "description": "Sosteniendo un disco o mancuerna", "difficulty": "harder"}
  ]'::jsonb,
  true
);